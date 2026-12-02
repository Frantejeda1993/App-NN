/**
 * Sesión de edición de un presupuesto (núcleo puro, sin React ni datos): el
 * borrador, sobre qué versión del servidor se edita y qué hacer cuando llega un
 * cambio del servidor.
 *
 * - La versión es el contador `rev`, que solo sube con cada guardado real. (La
 *   hora de modificación no sirve: Firestore primero da una hora estimada y
 *   después la confirmada, y eso parecía un cambio de otro socio.)
 * - Lo último que escribimos nosotros se recuerda para reconocer su eco y no
 *   confundirlo con un cambio de otro socio.
 * - Conflicto de edición (ver GLOSSARY.md): hay cambios sin guardar y el servidor
 *   está en otra versión que no es la nuestra. Solo se sale descartando.
 */
import type { Quote } from '@/data/api'
import type { QuoteData } from '@/model'

export const CONFLICT_MESSAGE = 'Otro socio modificó este presupuesto mientras editabas. Descartá tus cambios para ver los suyos.'

export interface QuoteSession {
  draft: QuoteData
  /** Hay cambios sin guardar. */
  dirty: boolean
  /** Versión del servidor sobre la que se edita. */
  baseRev: number
  /** Lo último que escribimos (clave estable), para reconocer su eco. */
  lastWritten: string | null
}

/** Los datos del presupuesto guardado, sin id ni auditoría (copia). */
export function quoteData(q: Quote): QuoteData {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id, createdBy, createdAt, updatedBy, updatedAt, ...data } = q
  return structuredClone(data) as QuoteData
}

/** JSON con claves ordenadas: compara datos sin depender del orden de los campos. */
const stableKey = (v: unknown): string =>
  JSON.stringify(v, (_k, x: unknown) =>
    x && typeof x === 'object' && !Array.isArray(x)
      ? Object.fromEntries(Object.entries(x as Record<string, unknown>).sort(([a], [b]) => a.localeCompare(b)))
      : x,
  )

export function openSession(server: Quote): QuoteSession {
  return { draft: quoteData(server), dirty: false, baseRev: server.rev, lastWritten: null }
}

/** Descartar: vuelve a lo que está en el servidor. */
export const discardChanges = openSession

/**
 * Llega el presupuesto del servidor. Si cambió de versión y es nuestro eco o no
 * hay cambios sin guardar, se adopta (sin cambios, también el borrador). Si no,
 * queda en conflicto. Devuelve la misma sesión si no hay nada que cambiar.
 */
export function followServer(s: QuoteSession, server: Quote): QuoteSession {
  if (server.rev === s.baseRev) return s
  const mine = s.lastWritten !== null && stableKey(quoteData(server)) === s.lastWritten
  if (s.dirty && !mine) return s
  return { ...s, baseRev: server.rev, draft: s.dirty ? s.draft : quoteData(server) }
}

export const hasConflict = (s: QuoteSession, server: Quote) => s.dirty && server.rev !== s.baseRev

export const editDraft = (s: QuoteSession, draft: QuoteData): QuoteSession => ({ ...s, draft, dirty: true })

/** Se guardó `data` (ya validado): el servidor lo tendrá con rev + 1. */
export function afterSave(s: QuoteSession, data: QuoteData): QuoteSession {
  const written = { ...data, rev: data.rev + 1 }
  return { ...s, draft: written, dirty: false, lastWritten: stableKey(written) }
}

/**
 * Marcar o desmarcar una compra guarda SOLO la lista de compras sobre lo que está
 * en el servidor: nunca se cuelan otros cambios sin guardar del borrador.
 * Devuelve lo que hay que escribir y la sesión después de escribirlo.
 */
export function purchaseWrite(s: QuoteSession, server: Quote, key: string, bought: boolean): { data: QuoteData; next: QuoteSession } {
  const base = quoteData(server)
  const purchased = bought ? [...new Set([...base.purchased, key])] : base.purchased.filter((k) => k !== key)
  const data = { ...base, purchased }
  const rev = base.rev + 1
  return { data, next: { ...s, draft: { ...s.draft, purchased, rev }, lastWritten: stableKey({ ...data, rev }) } }
}
