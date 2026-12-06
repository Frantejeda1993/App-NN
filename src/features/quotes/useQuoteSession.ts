/**
 * Conecta la sesión de edición de un presupuesto (`quoteSession.ts`) a React y a
 * la capa de datos: guarda con totales y validación (avisa el primer error) y, si
 * hace falta, actualiza el proyecto en el mismo lote. Crear una versión nueva no
 * pasa por acá.
 */
import { useState } from 'react'
import { useData, useMyEmail } from '@/data/DataProvider'
import type { Project, Quote } from '@/data/api'
import { computeQuote, type RatesLike } from '@/domain/quote'
import { fallbackAcceptedQuote, projectPatchForQuote } from '@/domain/quoteLifecycle'
import type { ShoppingCatalog } from '@/domain/shopping'
import { notifyError, notifyWrite } from '@/lib/notify'
import { ProjectDataSchema, QuoteDataSchema, type ProjectData, type QuoteData } from '@/model'
import {
  CONFLICT_MESSAGE,
  afterSave,
  discardChanges,
  editDraft,
  followServer,
  hasConflict,
  openSession,
  purchaseWrite,
} from './quoteSession'

/** Dónde está el primer error de validación, en palabras del usuario. */
const FIELD_LABELS: Record<string, string> = {
  freeLines: 'Líneas libres',
  adjustments: 'Ajustes',
  items: 'Muebles',
  title: 'Título',
}

export function useQuoteSession({
  quote,
  quotes,
  projects,
  maps,
  rates,
}: {
  quote: Quote
  quotes: Quote[]
  projects: Project[]
  maps: ShoppingCatalog
  rates: RatesLike
}) {
  const api = useData()
  const me = useMyEmail()
  const [state, setState] = useState(() => openSession(quote))

  // Lo que llega del servidor se reconcilia durante el render (sin un render de más).
  const session = followServer(state, quote)
  if (session !== state) setState(session)
  const { draft, dirty } = session
  const conflict = hasConflict(session, quote)

  /**
   * El proyecto a actualizar junto con el presupuesto (mismo lote), si hace falta.
   * `extra`: otros cambios del proyecto (p. ej. las fechas del calendario al aceptar).
   */
  const projectUpdate = (next: QuoteData, extra?: Partial<ProjectData>) => {
    const p = next.projectId ? projects.find((x) => x.id === next.projectId) : undefined
    if (!p) return undefined
    const patch = {
      ...projectPatchForQuote(
        p,
        { id: quote.id, ...next },
        { previousStatus: draft.status, fallbackAcceptedId: fallbackAcceptedQuote(quotes, p.id, quote.id) },
      ),
      ...extra,
    }
    return Object.keys(patch).length > 0 ? { id: p.id, next: ProjectDataSchema.parse({ ...p, ...patch }) } : undefined
  }

  /**
   * Valida y guarda con totales; el proyecto (si cambia) va en el mismo lote.
   * `message` null = guardado silencioso (solo avisa si falla).
   */
  const save = (next: QuoteData, message: string | null, projectExtra?: Partial<ProjectData>) => {
    if (conflict) {
      notifyError(new Error(CONFLICT_MESSAGE))
      return false
    }
    const t = computeQuote(next, maps, rates)
    const parsed = QuoteDataSchema.safeParse({
      ...next,
      totals: {
        subtotalCents: t.subtotalCents,
        totalCents: t.totalCents,
        acceptedTotalCents: t.acceptedTotalCents,
      },
    })
    if (!parsed.success) {
      const i = parsed.error.issues[0]
      const where = FIELD_LABELS[String(i.path[0])] ?? String(i.path[0])
      notifyError(new Error(`${where}: ${i.message}`))
      return false
    }
    try {
      const project = projectUpdate(parsed.data, projectExtra)
      const res = api.updateQuote(quote.id, parsed.data, me, project)
      if (message) notifyWrite(res, project ? `${message} · proyecto actualizado` : message)
      else res.committed.catch(notifyError)
      setState((s) => afterSave(s, parsed.data))
      return true
    } catch (e) {
      notifyError(e)
      return false
    }
  }

  /** Marca o desmarca una compra (solo eso, sobre lo que está en el servidor). */
  const togglePurchased = (key: string, bought: boolean) => {
    if (conflict) return notifyError(new Error(CONFLICT_MESSAGE))
    const { data } = purchaseWrite(session, quote, key, bought)
    try {
      api.updateQuote(quote.id, data, me).committed.catch(notifyError)
      setState((s) => purchaseWrite(s, quote, key, bought).next)
    } catch (e) {
      notifyError(e)
    }
  }

  return {
    draft,
    dirty,
    conflict,
    setDraft: (next: QuoteData) => setState((s) => editDraft(s, next)),
    save,
    togglePurchased,
    discard: () => setState(discardChanges(quote)),
  }
}
