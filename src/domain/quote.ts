/**
 * Cálculo del presupuesto (puro, en céntimos). Reglas acordadas:
 * - m² estructura = 2·alto·prof + 2·ancho·prof + estantes·ancho·prof + divisiones·alto·prof;
 *   frentes = ancho·alto si tiene puertas o cajones (las puertas y los cajones se reparten el
 *   frente, como en la vista 3D); trasera = ancho·alto. Todo × cantidad.
 * - Importes escritos a mano en € (otros herrajes, mano de obra, complejidad, precio final) son
 *   del renglón completo: no se multiplican por la cantidad.
 * - Aceptación parcial: los ajustes se prorratean según la parte aceptada y la señal se calcula
 *   sobre el total aceptado.
 * - Placas enteras: por material se suman los m² × desperdicio de todos los muebles,
 *   se redondea hacia arriba a placas y ese coste se reparte entre los muebles según sus m².
 * - Corte/canteado = m² totales × tarifa; canto = metros × precio.
 * - Herrajes = bisagras + guías (1 por cajón) + otros + extras por metro + otros en €.
 * - Mano de obra sugerida = m² × tarifa + puertas, cajones y herrajes × su tarifa
 *   (o la escrita a mano). Total = suma + complejidad, o el precio final a mano.
 * - El multiplicador sobre materiales se informa como referencia, no cambia el total.
 */
import { canonicalItem } from './item'
import { golaDrawers, itemMaterials, sheetsNeeded } from './materialsList'
import { allocateByWeights } from './percent'
import { distributeQuoteTotal } from './quoteTotal'

// Antes vivían acá; siguen disponibles desde el mismo lugar.
export { drawerGroups, drawerTotal, effectiveItem } from './item'
export { itemAreas } from './materialsList'

interface PanelLike {
  materialId: string | null
  /** Espesor (mm); falta en datos de prueba viejos. */
  thicknessMm?: number
}

export interface ItemLike {
  id: string
  /** 'tabla' = pieza suelta (largo × ancho del material de estructura); falta = mueble. */
  kind?: 'mueble' | 'tabla'
  name: string
  quantity: number
  widthMm: number
  heightMm: number
  depthMm: number
  shelves: number
  /** Divisiones verticales (opcional en datos viejos). */
  dividers?: number
  structure: PanelLike
  back: PanelLike | null
  fronts: PanelLike
  doors: { count: number; layout?: 'horizontal' | 'vertical'; hinges: { hardwareId: string; qty: number }[]; regulationCents?: number }
  drawers: {
    count: number
    slideHardwareId: string | null
    handle?: DrawerHandleLike
    handleHardwareId?: string | null
    /** vertical = uno sobre otro (por defecto); horizontal = uno al lado de otro. */
    layout?: 'vertical' | 'horizontal'
    /** Grupos de cajones distintos; si hay, mandan sobre count/guía/tirador. */
    groups?: DrawerGroupLike[]
  }
  /** `percentBp` (si está) = parte de los bordes del mueble con canto; si no, `meters` a mano. */
  edgeBanding: { edgeBandingId: string | null; meters: number; percentBp?: number | null }
  hardware: { hardwareId: string; qty: number }[]
  linearExtras: { hardwareId: string; meters: number }[]
  otherHardwareCents: number
  laborCents: number | null
  complexityCents: number
  finalPriceCents: number | null
  accepted: boolean
}

export type DrawerHandleLike = 'tirador' | 'gola' | 'push' | 'ninguno'

export interface DrawerGroupLike {
  count: number
  slideHardwareId: string | null
  handle: DrawerHandleLike
  handleHardwareId: string | null
}

export interface CatalogLike {
  materials: Map<
    string,
    {
      name: string
      sheetWidthMm: number
      sheetHeightMm: number
      sheetPriceCents: number
      wasteFactor: number
    }
  >
  hardware: Map<string, { priceCents: number }>
  edgeBanding: Map<string, { pricePerMeterCents: number }>
}

export interface RatesLike {
  cutAndEdgePerM2Cents: number
  laborPerM2Cents: number
  laborPerDoorCents: number
  laborPerDrawerCents: number
  laborPerHardwareUnitCents: number
  materialsMultiplier: number
  /** Cajones con gola: madera de frente extra por cajón (mm de alto). */
  golaHeightMm?: number
  /** Cajones con gola: mano de obra extra por cajón. */
  laborPerGolaCents?: number
}

export interface ItemBreakdown {
  id: string
  m2: number
  materialCents: number
  cutCents: number
  edgeCents: number
  hardwareCents: number
  laborSuggestedCents: number
  laborCents: number
  complexityCents: number
  /** Regulación de puertas (importe a mano del renglón). */
  regulationCents: number
  /** Suma calculada (antes del precio manual). */
  computedCents: number
  /** Precio del mueble (manual si hay, si no el calculado), con lo del total cambiado. */
  totalCents: number
  /** Lo que le sumó (o restó) el total cambiado del presupuesto; 0 si no hay. */
  changeCents: number
}

/** Total cambiado a mano (`totalChange` del presupuesto), ya aplicado. */
export interface AppliedTotalChange {
  /** Total pedido (con IVA). */
  targetCents: number
  /** Total calculado, sin el cambio (con IVA). */
  baseTotalCents: number
  /** Diferencia repartida entre los muebles (sin IVA). */
  diffCents: number
  /** Si ya no se puede aplicar (p. ej. los muebles quedarían en negativo), el motivo; el total es el calculado. */
  error: string | null
}

export interface SheetLine {
  materialId: string
  name: string
  m2WithWaste: number
  sheets: number
  costCents: number
}

export interface QuoteTotals {
  items: ItemBreakdown[]
  sheets: SheetLine[]
  itemsCents: number
  freeLinesCents: number
  adjustmentsCents: number
  subtotalCents: number
  vatCents: number
  totalCents: number
  acceptedTotalCents: number
  depositCents: number
  /** Materiales × multiplicador (solo referencia; 0 si no se usa). */
  multiplierRefCents: number
  /** Lo que se compra: placas, corte y canteado, cantos y herrajes (sin IVA). */
  costCents: number
  /** Ganancia estimada = subtotal sin IVA − costCents (la mano de obra queda como ganancia). */
  profitCents: number
  /** Lo mismo, solo sobre lo aceptado (aceptación parcial). */
  acceptedCostCents: number
  acceptedProfitCents: number
  /**
   * Desglose de cada mueble para lo aceptado (mismo orden que `items`). Igual a
   * `items` salvo con aceptación parcial recalculada: ahí los aceptados tienen el
   * precio calculado como si el presupuesto tuviera solo esos muebles.
   */
  acceptedItems: ItemBreakdown[]
  /** Con aceptación parcial, los precios de lo aceptado se recalcularon. */
  recalculated: boolean
  /** Total cambiado a mano (null si no hay). */
  totalChange: AppliedTotalChange | null
}

/** Redondeo simétrico (lejos de 0): −2,5 → −3 igual que 2,5 → 3. */
const round = (x: number) => (x === 0 ? 0 : Math.sign(x) * Math.round(Math.abs(x)))

export function computeQuote(
  quote: {
    items: ItemLike[]
    freeLines: { amountCents: number; accepted: boolean }[]
    adjustments: { amountCents: number }[]
    depositBp: number
    vatBp: number
    /** Aceptación parcial: recalcular el precio de lo aceptado (placas solo de esos muebles). */
    recalcAccepted?: boolean
    /** Total cambiado a mano (con IVA): la diferencia va a los muebles no exceptuados. */
    totalChange?: { totalCents: number; excludedIds: string[] } | null
  },
  catalog: CatalogLike,
  rates: RatesLike,
): QuoteTotals {
  const quoteItems = quote.items.map(canonicalItem)
  const golaH = rates.golaHeightMm ?? 0
  // 1) Lista de materiales de cada mueble y placas enteras del conjunto.
  const bills = quote.items.map((i) => itemMaterials(i, golaH))

  // 2) Coste de las placas, repartido entre muebles según sus m².
  const materialCost: Record<string, number> = {}
  const sheets: SheetLine[] = []
  for (const { materialId, m2WithWaste, sheets: count, weights } of sheetsNeeded(bills, catalog.materials)) {
    const mat = catalog.materials.get(materialId)!
    const cost = count * mat.sheetPriceCents
    sheets.push({
      materialId,
      name: mat.name,
      m2WithWaste: Math.round(m2WithWaste * 100) / 100,
      sheets: count,
      costCents: cost,
    })
    for (const [itemId, c] of Object.entries(allocateByWeights(cost, weights))) materialCost[itemId] = (materialCost[itemId] ?? 0) + c
  }

  // 3) Resto del desglose por mueble.
  const price = (id: string | null) => (id ? (catalog.hardware.get(id)?.priceCents ?? 0) : 0)
  const baseItems: ItemBreakdown[] = quoteItems.map((i, idx) => {
    const q = i.quantity
    const bill = bills[idx]
    const a = bill.areas
    const hingeUnits = i.doors.hinges.reduce((s, h) => s + h.qty, 0)
    const otherUnits = i.hardware.reduce((s, h) => s + h.qty, 0)
    const groups = i.drawers.groups
    const drawers = i.drawers.total
    // Guía y tirador del catálogo, grupo por grupo (un tirador por cajón).
    const withHandle = groups.filter((g) => g.handle === 'tirador' && g.handleHardwareId)
    const handleUnits = withHandle.reduce((s, g) => s + g.count, 0)
    const hardwareCents = round(bill.hardware.reduce((s, h) => s + h.qty * price(h.hardwareId), 0)) * q + i.otherHardwareCents
    const cutCents = round(a.total * rates.cutAndEdgePerM2Cents)
    const edge = bill.edge ? catalog.edgeBanding.get(bill.edge.edgeBandingId) : undefined
    const edgeCents = bill.edge ? round(bill.edge.meters * (edge?.pricePerMeterCents ?? 0)) * q : 0
    const laborSuggestedCents =
      round(a.total * rates.laborPerM2Cents) +
      (i.doors.count * rates.laborPerDoorCents +
        drawers * rates.laborPerDrawerCents +
        golaDrawers(i) * (rates.laborPerGolaCents ?? 0) +
        (hingeUnits + otherUnits + handleUnits) * rates.laborPerHardwareUnitCents) *
        q
    const laborCents = i.laborCents ?? laborSuggestedCents
    const materialCents = materialCost[i.id] ?? 0
    const regulationCents = i.doors.regulationCents ?? 0
    const computedCents = materialCents + cutCents + edgeCents + hardwareCents + laborCents + i.complexityCents + regulationCents
    return {
      id: i.id,
      m2: Math.round(a.total * 100) / 100,
      materialCents,
      cutCents,
      edgeCents,
      hardwareCents,
      laborSuggestedCents,
      laborCents,
      complexityCents: i.complexityCents,
      regulationCents,
      computedCents,
      totalCents: i.finalPriceCents ?? computedCents,
      changeCents: 0,
    }
  })

  const freeLinesCents = quote.freeLines.reduce((s, l) => s + l.amountCents, 0)
  const adjustmentsCents = quote.adjustments.reduce((s, a) => s + a.amountCents, 0)

  // 4) Total cambiado a mano: la diferencia se reparte entre los muebles (sin tocar lo guardado).
  let items = baseItems
  let totalChange: AppliedTotalChange | null = null
  if (quote.totalChange) {
    const baseSubtotal = baseItems.reduce((s, b) => s + b.totalCents, 0) + freeLinesCents + adjustmentsCents
    const base = { targetCents: quote.totalChange.totalCents, baseTotalCents: baseSubtotal + round((baseSubtotal * quote.vatBp) / 10000) }
    const ids = new Set(baseItems.map((b) => b.id))
    try {
      const r = distributeQuoteTotal(
        baseItems,
        baseSubtotal,
        quote.totalChange.totalCents,
        quote.vatBp,
        quote.totalChange.excludedIds.filter((id) => ids.has(id)),
      )
      items = baseItems.map((b) => (b.id in r.prices ? { ...b, totalCents: r.prices[b.id], changeCents: r.prices[b.id] - b.totalCents } : b))
      totalChange = { ...base, diffCents: r.diffCents, error: null }
    } catch (e) {
      totalChange = { ...base, diffCents: 0, error: e instanceof Error ? e.message : String(e) }
    }
  }

  const itemsCents = items.reduce((s, b) => s + b.totalCents, 0)
  const subtotalCents = itemsCents + freeLinesCents + adjustmentsCents
  const vatCents = round((subtotalCents * quote.vatBp) / 10000)
  const totalCents = subtotalCents + vatCents

  const acceptedItems = items.filter((_, idx) => quote.items[idx].accepted).reduce((s, b) => s + b.totalCents, 0)
  const acceptedLines = quote.freeLines.filter((l) => l.accepted).reduce((s, l) => s + l.amountCents, 0)
  const acceptedBase = acceptedItems + acceptedLines
  const fullBase = itemsCents + freeLinesCents
  const allAccepted = quote.items.every((i) => i.accepted) && quote.freeLines.every((l) => l.accepted)
  // Los ajustes (descuentos, diseño…) se prorratean según la parte aceptada.
  const acceptedAdjustments = allAccepted || fullBase === 0 ? adjustmentsCents : round((adjustmentsCents * acceptedBase) / fullBase)
  const acceptedSub = Math.max(0, acceptedBase + acceptedAdjustments)
  const acceptedTotalCents = allAccepted ? totalCents : acceptedSub + round((acceptedSub * quote.vatBp) / 10000)

  const materialsTotal = sheets.reduce((s, x) => s + x.costCents, 0)
  // Ganancia estimada: lo cobrado sin IVA menos lo que se compra (la mano de obra es del taller).
  const costOf = (b: ItemBreakdown) => b.materialCents + b.cutCents + b.edgeCents + b.hardwareCents
  const costCents = items.reduce((s, b) => s + costOf(b), 0)
  let acceptedCostCents = allAccepted ? costCents : items.filter((_, idx) => quote.items[idx].accepted).reduce((s, b) => s + costOf(b), 0)
  let acceptedTotal = acceptedTotalCents
  let acceptedSubtotal = allAccepted ? subtotalCents : acceptedSub
  let acceptedBreakdown = items
  const recalculated = !allAccepted && quote.recalcAccepted === true && quote.items.some((i) => i.accepted)
  if (recalculated) {
    // Con menos muebles cambia el aprovechamiento de las placas: se calcula de nuevo
    // solo con lo aceptado. Los ajustes se prorratean igual que sin recalcular.
    const sub = computeQuote(
      { items: quote.items.filter((i) => i.accepted), freeLines: [], adjustments: [], depositBp: 0, vatBp: 0 },
      catalog,
      rates,
    )
    const byId = new Map(sub.items.map((b) => [b.id, b]))
    // Lo que el total cambiado le sumó a cada mueble se mantiene sobre el precio recalculado.
    acceptedBreakdown = items.map((b, idx) => {
      const r = quote.items[idx].accepted ? byId.get(b.id) : undefined
      return r ? { ...r, totalCents: r.totalCents + b.changeCents, changeCents: b.changeCents } : b
    })
    const subItems = acceptedBreakdown.filter((_, idx) => quote.items[idx].accepted).reduce((s, b) => s + b.totalCents, 0)
    acceptedSubtotal = Math.max(0, subItems + acceptedLines + acceptedAdjustments)
    acceptedTotal = acceptedSubtotal + round((acceptedSubtotal * quote.vatBp) / 10000)
    acceptedCostCents = sub.costCents
  }
  return {
    items,
    sheets,
    itemsCents,
    freeLinesCents,
    adjustmentsCents,
    subtotalCents,
    vatCents,
    totalCents,
    acceptedTotalCents: acceptedTotal,
    // Señal sobre lo que el cliente aceptó (si aceptó todo, es el total).
    depositCents: round((acceptedTotal * quote.depositBp) / 10000),
    multiplierRefCents: rates.materialsMultiplier > 0 ? round(materialsTotal * rates.materialsMultiplier) : 0,
    costCents,
    profitCents: subtotalCents - costCents,
    acceptedCostCents,
    acceptedProfitCents: acceptedSubtotal - acceptedCostCents,
    acceptedItems: acceptedBreakdown,
    recalculated,
    totalChange,
  }
}
