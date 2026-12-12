/**
 * Cambiar el total de un presupuesto: la diferencia se reparte entre todos los
 * muebles en proporción a su precio actual (quedan con precio final manual).
 * Los muebles exceptuados conservan su precio; las líneas libres y los ajustes no se tocan.
 */
import { allocateByWeights } from './percent'

// Mismo redondeo que `computeQuote` para el IVA.
const round = (x: number) => (x === 0 ? 0 : Math.sign(x) * Math.round(Math.abs(x)))
const withVat = (subtotal: number, vatBp: number) => subtotal + round((subtotal * vatBp) / 10000)

/** Subtotal sin IVA cuyo total con IVA queda lo más cerca posible de `totalCents` (exacto casi siempre). */
export function subtotalForTotal(totalCents: number, vatBp: number): number {
  const guess = Math.round((totalCents * 10000) / (10000 + vatBp))
  let best = guess
  for (let d = -2; d <= 2; d++) {
    const s = guess + d
    if (Math.abs(withVat(s, vatBp) - totalCents) < Math.abs(withVat(best, vatBp) - totalCents)) best = s
  }
  return best
}

export interface TotalChange {
  /** Precio final nuevo de cada mueble que absorbe la diferencia (id → céntimos, línea completa). */
  prices: Record<string, number>
  /** Diferencia repartida entre los muebles (sin IVA). */
  diffCents: number
  /** Total con IVA que queda (puede diferir en 1 céntimo si el IVA no permite el exacto). */
  totalCents: number
}

/**
 * Precios de los muebles para que el presupuesto llegue a `targetTotalCents`
 * (con IVA). `items`: precio actual de cada mueble (línea completa, cantidad
 * incluida); `subtotalCents`: subtotal actual sin IVA (muebles + líneas libres + ajustes);
 * `excludedIds`: muebles que no entran en el reparto (quedan con su precio).
 */
export function distributeQuoteTotal(
  items: { id: string; totalCents: number }[],
  subtotalCents: number,
  targetTotalCents: number,
  vatBp: number,
  excludedIds: readonly string[] = [],
): TotalChange {
  if (!Number.isInteger(targetTotalCents) || targetTotalCents < 0) throw new Error('El total tiene que ser un importe válido')
  if (items.length === 0) throw new Error('El presupuesto no tiene muebles para repartir la diferencia')
  const excluded = new Set(excludedIds)
  const shared = items.filter((i) => !excluded.has(i.id))
  if (shared.length === 0) throw new Error('Elegí al menos un mueble para repartir la diferencia')
  const targetSubtotal = subtotalForTotal(targetTotalCents, vatBp)
  const diffCents = targetSubtotal - subtotalCents
  const itemsNow = shared.reduce((s, i) => s + i.totalCents, 0)
  const itemsTarget = itemsNow + diffCents
  if (itemsTarget < 0) {
    throw new Error(
      excluded.size > 0
        ? 'Ese total no alcanza con los muebles exceptuados: los elegidos quedarían en negativo'
        : 'Ese total no alcanza ni para las líneas libres y los ajustes: los muebles quedarían en negativo',
    )
  }
  // En proporción al precio de cada mueble; si todos están en 0, en partes iguales.
  const weights = Object.fromEntries(shared.map((i) => [i.id, itemsNow > 0 ? i.totalCents : 1]))
  const prices = allocateByWeights(itemsTarget, weights)
  return { prices, diffCents, totalCents: withVat(targetSubtotal, vatBp) }
}
