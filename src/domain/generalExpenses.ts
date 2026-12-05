/**
 * Estado mensual de los gastos generales fijos (alquiler, luz…), calculado a
 * partir de los movimientos de tipo `gasto_general` registrados.
 */

import { todayIso } from './dates'
import { formatEuros } from './money'
import { allocateByWeights } from './percent'
import { parsePercentInputs } from './projects'

export const monthKey = (iso: string) => iso.slice(0, 7)

export type FixedStatus = 'pagado' | 'pendiente_pago' | 'vence' | 'proximo'

interface FixedExpenseLike {
  id: string
  kind: 'fijo' | 'esporadico'
  dayOfMonth: number | null
  active: boolean
  /** Alta del gasto: si se creó este mes después de su día, este mes no venció. */
  createdAt?: { toDate(): Date } | null
}

interface MovementLike {
  type: string
  generalExpenseId: string | null
  date: string
  deleted: boolean
  status: 'pagado' | 'pendiente_pago'
}

/**
 * El mes de un pago lo decide la FECHA del movimiento (un alquiler de noviembre
 * pagado el 2 de diciembre cuenta para diciembre).
 * - `pagado`: hay un pago de este mes con fecha hasta hoy.
 * - `pendiente_pago`: se registró este mes pero todavía no se pagó (o tiene fecha futura).
 * - `vence`: llegó el día del mes y no hay nada registrado.
 * - `proximo`: todavía no llegó el día (o el gasto se creó este mes después de su día).
 */
export function fixedExpenseStatus(expense: FixedExpenseLike, movements: MovementLike[], today: string): FixedStatus {
  const month = monthKey(today)
  const thisMonth = movements.filter(
    (m) => !m.deleted && m.type === 'gasto_general' && m.generalExpenseId === expense.id && monthKey(m.date) === month,
  )
  if (thisMonth.some((m) => m.status === 'pagado' && m.date <= today)) return 'pagado'
  if (thisMonth.length > 0) return 'pendiente_pago'
  if (expense.dayOfMonth === null) return 'proximo'
  const created = expense.createdAt?.toDate ? todayIso(expense.createdAt.toDate()) : null
  if (created && monthKey(created) === month && Number(created.slice(8, 10)) > expense.dayOfMonth) return 'proximo'
  return Number(today.slice(8, 10)) >= expense.dayOfMonth ? 'vence' : 'proximo'
}

/** Gastos fijos activos cuyo pago de este mes ya debería estar registrado. */
export function dueFixedExpenses<T extends FixedExpenseLike>(expenses: T[], movements: MovementLike[], today: string): T[] {
  return expenses.filter((g) => g.active && g.kind === 'fijo' && fixedExpenseStatus(g, movements, today) === 'vence')
}

/**
 * Convierte los % escritos por caja en id de caja → bp (sin las de 0 %). Con
 * `optional`, todo vacío da `{}` (sin cajas habituales); si no, tiene que sumar 100 %.
 */
export function parseBoxShares(
  value: Record<string, string>,
  optional = false,
): { ok: true; shares: Record<string, number> } | { ok: false; error: string } {
  if (optional && Object.values(value).every((v) => v.trim() === '')) return { ok: true, shares: {} }
  const parsed = parsePercentInputs(value)
  if (!parsed.ok) return { ok: false, error: parsed.error }
  return { ok: true, shares: Object.fromEntries(Object.entries(parsed.shares).filter(([, bp]) => bp > 0)) }
}

/** Una parte del pago de un gasto general: sale de una caja o del bolsillo de un socio. */
export type PaymentPart = { boxId: string; paidBy: null; amountCents: number } | { boxId: null; paidBy: string; amountCents: number }

/**
 * Importes sugeridos por caja para pagar `restCents` según las cajas habituales
 * del gasto (id → bp). Suman exactamente `restCents`.
 */
export function suggestBoxAmounts(restCents: number, payBoxes: Record<string, number>): Record<string, number> {
  if (restCents <= 0 || !Object.values(payBoxes).some((bp) => bp > 0)) return {}
  return allocateByWeights(restCents, payBoxes)
}

/**
 * Arma el pago de un gasto general: lo que pone un socio de su bolsillo (el
 * taller le queda debiendo) y lo que sale de cada caja (importe por caja). Lo de
 * las cajas tiene que sumar el total menos lo del socio. Las partes de 0 € no se registran.
 */
export function splitGeneralExpensePayment(input: {
  totalCents: number
  partner?: { email: string; amountCents: number } | null
  /** Importe en céntimos que sale de cada caja. */
  boxes: Record<string, number>
}): PaymentPart[] {
  const { totalCents, partner, boxes } = input
  if (!Number.isInteger(totalCents) || totalCents <= 0) throw new Error('El importe tiene que ser mayor a 0')
  const partnerCents = partner?.amountCents ?? 0
  if (!Number.isInteger(partnerCents) || partnerCents < 0) throw new Error('Lo que pone el socio no puede ser negativo')
  if (partnerCents > totalCents) throw new Error('Lo que pone el socio no puede superar el total')
  const amounts = Object.entries(boxes)
  if (amounts.some(([, c]) => !Number.isInteger(c) || c < 0)) throw new Error('Cada caja necesita un importe válido')
  const rest = totalCents - partnerCents
  const boxTotal = amounts.reduce((s, [, c]) => s + c, 0)
  if (rest > 0 && boxTotal === 0) throw new Error('Elegí de qué caja sale el resto')
  if (boxTotal !== rest) {
    throw new Error(`Las cajas suman ${formatEuros(boxTotal)} y tienen que sumar ${formatEuros(rest)}`)
  }
  const parts: PaymentPart[] = []
  if (partner && partnerCents > 0) parts.push({ boxId: null, paidBy: partner.email, amountCents: partnerCents })
  for (const [boxId, amountCents] of amounts) {
    if (amountCents > 0) parts.push({ boxId, paidBy: null, amountCents })
  }
  return parts
}
