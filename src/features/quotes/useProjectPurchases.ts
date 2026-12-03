import { useMemo } from 'react'
import type { DataApi, Quote } from '@/data/api'
import { useProject, useQuote } from '@/data/hooks'
import { pendingPurchases, purchaseExpenses, shoppingList, type PendingPurchase } from '@/domain/shopping'
import { notifyWrite } from '@/lib/notify'
import { quoteData } from './quoteSession'
import { useQuoteCatalog } from './shared'

export interface ProjectPurchases {
  /** Presupuesto aceptado del proyecto (null = no tiene). */
  quote: Quote | null
  /** Lo que todavía no se compró de su lista de compras. */
  pending: PendingPurchase[]
}

/** Lo que falta comprar del presupuesto aceptado de un proyecto. `undefined` = cargando. */
export function useProjectPurchases(projectId: string): ProjectPurchases | undefined {
  const project = useProject(projectId)
  const quote = useQuote(project?.acceptedQuoteId ?? '')
  const catalog = useQuoteCatalog()
  return useMemo(() => {
    if (project === undefined || catalog === undefined) return undefined
    if (!project?.acceptedQuoteId) return { quote: null, pending: [] }
    if (quote === undefined) return undefined
    if (quote === null) return { quote: null, pending: [] }
    const list = shoppingList(quote, catalog.maps, catalog.rates)
    return { quote, pending: pendingPurchases(list, quote.purchased) }
  }, [project, quote, catalog])
}

/**
 * Registra lo elegido de la lista de compras como gastos pendientes de pago (uno
 * por proveedor). Cada gasto se escribe junto con su marca de «comprado» en el
 * presupuesto; los lotes van en orden, cada uno sobre la versión que deja el anterior.
 * Devuelve cuántos gastos se registraron.
 */
export function registerPurchases(
  api: DataApi,
  me: string,
  quote: Quote,
  selected: PendingPurchase[],
  projectId: string,
  date: string,
): number {
  const expenses = purchaseExpenses(selected, projectId, date)
  let next = quoteData(quote)
  for (const e of expenses) {
    next = { ...next, purchased: [...new Set([...next.purchased, ...e.keys])] }
    notifyWrite(api.createPurchaseExpense(e.movement, { id: quote.id, next }, me), 'Gasto registrado (pendiente de pago)')
    next = { ...next, rev: next.rev + 1 }
  }
  return expenses.length
}
