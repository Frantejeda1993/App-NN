/**
 * Cálculo del presupuesto (puro, en céntimos). Reglas acordadas:
 * - m² estructura = 2·alto·prof + 2·ancho·prof + estantes·ancho·prof + divisiones·alto·prof;
 *   frentes = ancho·alto si tiene puertas o cajones (las puertas y los cajones se reparten el
 *   frente, como en la vista 3D); trasera = ancho·alto. Todo × cantidad.
 * - Importes escritos a mano en € (otros herrajes, mano de obra, complejidad, precio final) son
 *   del renglón completo: no se multiplican por la cantidad.
 * - Aceptación parcial: los ajustes se prorratean según la parte aceptada y la seña se calcula
 *   sobre el total aceptado.
 * - Placas enteras: por material se suman los m² × desperdicio de todos los muebles,
 *   se redondea hacia arriba a placas y ese coste se reparte entre los muebles según sus m².
 * - Corte/canteado = m² totales × tarifa; canto = metros × precio.
 * - Herrajes = bisagras + guías (1 por cajón) + otros + extras por metro + otros en €.
 * - Mano de obra sugerida = m² × tarifa + puertas, cajones y herrajes × su tarifa
 *   (o la escrita a mano). Total = suma + complejidad, o el precio final a mano.
 * - El multiplicador sobre materiales se informa como referencia, no cambia el total.
 */
import { allocateByWeights } from './percent'

interface PanelLike {
  materialId: string | null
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
  doors: { count: number; hinges: { hardwareId: string; qty: number }[]; regulationCents?: number }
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
  edgeBanding: { edgeBandingId: string | null; meters: number }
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
  /** Precio del mueble (manual si hay, si no el calculado). */
  totalCents: number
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
}

const m2 = (a: number, b: number) => (a * b) / 1_000_000
/** Redondeo simétrico (lejos de 0): −2,5 → −3 igual que 2,5 → 3. */
const round = (x: number) => (x === 0 ? 0 : Math.sign(x) * Math.round(Math.abs(x)))

/**
 * Una tabla es una sola pieza: nunca cuenta puertas, cajones, estantes,
 * divisiones ni trasera (aunque hayan quedado cargados de cuando era un mueble).
 */
export function effectiveItem<T extends ItemLike>(i: T): T {
  if (i.kind !== 'tabla') return i
  return {
    ...i,
    shelves: 0,
    dividers: 0,
    back: null,
    doors: { ...i.doors, count: 0, hinges: [], regulationCents: 0 },
    drawers: { ...i.drawers, count: 0, slideHardwareId: null, handleHardwareId: null, groups: [] },
  }
}

/**
 * Los cajones del mueble agrupados por características. Sin grupos cargados, es
 * un único grupo con count/guía/tirador del mueble (así funcionan los datos viejos).
 */
export function drawerGroups(i: Pick<ItemLike, 'drawers'>): DrawerGroupLike[] {
  const d = i.drawers
  if (d.groups && d.groups.length > 0) return d.groups.filter((g) => g.count > 0)
  if (d.count <= 0) return []
  return [{ count: d.count, slideHardwareId: d.slideHardwareId, handle: d.handle ?? 'tirador', handleHardwareId: d.handleHardwareId ?? null }]
}

/** Total de cajones del mueble (la suma de los grupos, si hay). */
export const drawerTotal = (i: Pick<ItemLike, 'drawers'>) => drawerGroups(i).reduce((s, g) => s + g.count, 0)

/** Cajones con gola (madera y mano de obra extra). */
const golaDrawers = (i: ItemLike) => drawerGroups(i).reduce((s, g) => s + (g.handle === 'gola' ? g.count : 0), 0)

/** Ancho de cada frente de cajón: el del mueble, o una parte si van uno al lado de otro. */
const drawerWidthMm = (i: ItemLike) => {
  const n = drawerTotal(i)
  return i.drawers.layout === 'horizontal' && n > 0 ? i.widthMm / n : i.widthMm
}

/**
 * m² por panel (ya multiplicado por la cantidad). `golaHeightMm`: madera de frente
 * extra por cada cajón con gola (ancho × alto de gola).
 */
export function itemAreas(i: ItemLike, golaHeightMm = 0) {
  const q = i.quantity
  if (i.kind === 'tabla') {
    const structure = m2(i.widthMm, i.heightMm) * q
    return { structure, fronts: 0, back: 0, total: structure }
  }
  const structure =
    (2 * m2(i.heightMm, i.depthMm) +
      2 * m2(i.widthMm, i.depthMm) +
      i.shelves * m2(i.widthMm, i.depthMm) +
      (i.dividers ?? 0) * m2(i.heightMm, i.depthMm)) *
    q
  const hasFronts = i.doors.count + drawerTotal(i) > 0
  const gola = golaDrawers(i) * m2(drawerWidthMm(i), golaHeightMm)
  const fronts = hasFronts ? (m2(i.widthMm, i.heightMm) + gola) * q : 0
  const back = i.back ? m2(i.widthMm, i.heightMm) * q : 0
  return { structure, fronts, back, total: structure + fronts + back }
}

export function computeQuote(
  quote: {
    items: ItemLike[]
    freeLines: { amountCents: number; accepted: boolean }[]
    adjustments: { amountCents: number }[]
    depositBp: number
    vatBp: number
  },
  catalog: CatalogLike,
  rates: RatesLike,
): QuoteTotals {
  const quoteItems = quote.items.map(effectiveItem)
  // 1) m² con desperdicio por material y por mueble.
  const byMaterial = new Map<string, Record<string, number>>()
  const golaH = rates.golaHeightMm ?? 0
  for (const item of quoteItems) {
    const a = itemAreas(item, golaH)
    const parts: [PanelLike | null, number][] = [
      [item.structure, a.structure],
      [item.fronts, a.fronts],
      [item.back, a.back],
    ]
    for (const [panel, area] of parts) {
      const mat = panel?.materialId ? catalog.materials.get(panel.materialId) : undefined
      if (!panel?.materialId || !mat || area <= 0) continue
      const w = byMaterial.get(panel.materialId) ?? {}
      w[item.id] = (w[item.id] ?? 0) + area * mat.wasteFactor
      byMaterial.set(panel.materialId, w)
    }
  }

  // 2) Placas enteras y su coste repartido entre muebles según m².
  const materialCost: Record<string, number> = {}
  const sheets: SheetLine[] = []
  for (const [materialId, weights] of byMaterial) {
    const mat = catalog.materials.get(materialId)!
    const total = Object.values(weights).reduce((s, v) => s + v, 0)
    const sheetArea = m2(mat.sheetWidthMm, mat.sheetHeightMm)
    const count = sheetArea > 0 ? Math.ceil(total / sheetArea - 1e-9) : 0
    const cost = count * mat.sheetPriceCents
    sheets.push({
      materialId,
      name: mat.name,
      m2WithWaste: Math.round(total * 100) / 100,
      sheets: count,
      costCents: cost,
    })
    for (const [itemId, c] of Object.entries(allocateByWeights(cost, weights))) materialCost[itemId] = (materialCost[itemId] ?? 0) + c
  }

  // 3) Resto del desglose por mueble.
  const price = (id: string | null) => (id ? (catalog.hardware.get(id)?.priceCents ?? 0) : 0)
  const items: ItemBreakdown[] = quoteItems.map((i) => {
    const q = i.quantity
    const a = itemAreas(i, golaH)
    const hingeUnits = i.doors.hinges.reduce((s, h) => s + h.qty, 0)
    const otherUnits = i.hardware.reduce((s, h) => s + h.qty, 0)
    const groups = drawerGroups(i)
    const drawers = drawerTotal(i)
    // Guía y tirador del catálogo, grupo por grupo (un tirador por cajón).
    const withHandle = groups.filter((g) => g.handle === 'tirador' && g.handleHardwareId)
    const handleUnits = withHandle.reduce((s, g) => s + g.count, 0)
    const hardwareCents =
      round(
        i.doors.hinges.reduce((s, h) => s + h.qty * price(h.hardwareId), 0) +
          groups.reduce((s, g) => s + g.count * price(g.slideHardwareId), 0) +
          withHandle.reduce((s, g) => s + g.count * price(g.handleHardwareId), 0) +
          i.hardware.reduce((s, h) => s + h.qty * price(h.hardwareId), 0) +
          i.linearExtras.reduce((s, h) => s + h.meters * price(h.hardwareId), 0),
      ) *
        q +
      i.otherHardwareCents
    const cutCents = round(a.total * rates.cutAndEdgePerM2Cents)
    const edge = i.edgeBanding.edgeBandingId ? catalog.edgeBanding.get(i.edgeBanding.edgeBandingId) : undefined
    const edgeCents = round(i.edgeBanding.meters * (edge?.pricePerMeterCents ?? 0)) * q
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
    }
  })

  const itemsCents = items.reduce((s, b) => s + b.totalCents, 0)
  const freeLinesCents = quote.freeLines.reduce((s, l) => s + l.amountCents, 0)
  const adjustmentsCents = quote.adjustments.reduce((s, a) => s + a.amountCents, 0)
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
  const acceptedCostCents = allAccepted ? costCents : items.filter((_, idx) => quote.items[idx].accepted).reduce((s, b) => s + costOf(b), 0)
  return {
    items,
    sheets,
    itemsCents,
    freeLinesCents,
    adjustmentsCents,
    subtotalCents,
    vatCents,
    totalCents,
    acceptedTotalCents,
    // Seña sobre lo que el cliente aceptó (si aceptó todo, es el total).
    depositCents: round((acceptedTotalCents * quote.depositBp) / 10000),
    multiplierRefCents: rates.materialsMultiplier > 0 ? round(materialsTotal * rates.materialsMultiplier) : 0,
    costCents,
    profitCents: subtotalCents - costCents,
    acceptedCostCents,
    acceptedProfitCents: (allAccepted ? subtotalCents : acceptedSub) - acceptedCostCents,
  }
}
