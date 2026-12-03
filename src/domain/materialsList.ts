/**
 * Lista de materiales (ver GLOSSARY.md): las placas enteras, los metros de canto
 * y las unidades de herrajes que lleva un conjunto de ítems, sin precios.
 * El presupuesto le pone precio y la lista de compras la agrupa por proveedor:
 * así lo que se cobra y lo que se compra salen del mismo cálculo.
 *
 * - Por ítem (`itemMaterials`): m² por panel y por material (ya × cantidad), y
 *   herrajes y canto por unidad del mueble (cada consumidor multiplica y redondea
 *   a su manera: el presupuesto por mueble, la lista de compras por renglón).
 * - Por conjunto (`sheetsNeeded`): placas enteras por material, porque las placas
 *   se comparten entre muebles.
 */
import { furnitureBoxes } from './furniture3d'
import { canonicalItem, type CanonicalItem } from './item'
import type { ItemLike } from './quote'

export interface ItemAreas {
  structure: number
  fronts: number
  back: number
  total: number
}

export interface ItemMaterials {
  id: string
  quantity: number
  /** m² por panel, ya multiplicados por la cantidad. */
  areas: ItemAreas
  /** m² por material (solo paneles con material elegido), ya multiplicados por la cantidad. */
  panels: { materialId: string; m2: number }[]
  /**
   * Herrajes por unidad del mueble (sin × cantidad), en este orden: bisagras, guías,
   * tiradores del catálogo, otros herrajes y extras por metro (qty = metros).
   */
  hardware: { hardwareId: string; qty: number }[]
  /** Canto por unidad del mueble, o null si no hay canto elegido. */
  edge: { edgeBandingId: string; meters: number } | null
}

export interface SheetNeed {
  materialId: string
  /** m² × desperdicio de todos los ítems. */
  m2WithWaste: number
  /** Placas enteras. */
  sheets: number
  /** m² × desperdicio de cada ítem (para repartir el coste de las placas). */
  weights: Record<string, number>
}

const m2 = (a: number, b: number) => (a * b) / 1_000_000

/** Cajones con gola (madera y mano de obra extra). */
export const golaDrawers = (i: CanonicalItem) => i.drawers.groups.reduce((s, g) => s + (g.handle === 'gola' ? g.count : 0), 0)

/** Ancho de cada frente de cajón: el del mueble, o una parte si van uno al lado de otro. */
const drawerWidthMm = (i: CanonicalItem) => {
  const n = i.drawers.total
  return i.drawers.layout === 'horizontal' && n > 0 ? i.widthMm / n : i.widthMm
}

/**
 * m² por panel (ya multiplicado por la cantidad). `golaHeightMm`: madera de frente
 * extra por cada cajón con gola (ancho × alto de gola).
 */
export function itemAreas(i: ItemLike, golaHeightMm = 0): ItemAreas {
  return areasOf(canonicalItem(i), golaHeightMm)
}

function areasOf(i: CanonicalItem, golaHeightMm: number): ItemAreas {
  const q = i.quantity
  if (i.kind === 'tabla') {
    const structure = m2(i.widthMm, i.heightMm) * q
    return { structure, fronts: 0, back: 0, total: structure }
  }
  const structure =
    (2 * m2(i.heightMm, i.depthMm) +
      2 * m2(i.widthMm, i.depthMm) +
      i.shelves * m2(i.widthMm, i.depthMm) +
      i.dividers * m2(i.heightMm, i.depthMm)) *
    q
  const hasFronts = i.doors.count + i.drawers.total > 0
  const gola = golaDrawers(i) * m2(drawerWidthMm(i), golaHeightMm)
  const fronts = hasFronts ? (m2(i.widthMm, i.heightMm) + gola) * q : 0
  const back = i.back ? m2(i.widthMm, i.heightMm) * q : 0
  return { structure, fronts, back, total: structure + fronts + back }
}

export function itemMaterials(raw: ItemLike, golaHeightMm = 0): ItemMaterials {
  const i = canonicalItem(raw)
  const areas = areasOf(i, golaHeightMm)
  const panels: ItemMaterials['panels'] = []
  for (const [panel, area] of [
    [i.structure, areas.structure],
    [i.fronts, areas.fronts],
    [i.back, areas.back],
  ] as const) {
    if (panel?.materialId && area > 0) panels.push({ materialId: panel.materialId, m2: area })
  }
  const groups = i.drawers.groups
  const hardware: ItemMaterials['hardware'] = [
    ...i.doors.hinges.map((h) => ({ hardwareId: h.hardwareId, qty: h.qty })),
    // Una guía por cajón.
    ...groups.flatMap((g) => (g.slideHardwareId ? [{ hardwareId: g.slideHardwareId, qty: g.count }] : [])),
    // Un tirador del catálogo por cajón, solo en los grupos con tirador.
    ...groups.flatMap((g) => (g.handle === 'tirador' && g.handleHardwareId ? [{ hardwareId: g.handleHardwareId, qty: g.count }] : [])),
    ...i.hardware.map((h) => ({ hardwareId: h.hardwareId, qty: h.qty })),
    ...i.linearExtras.map((h) => ({ hardwareId: h.hardwareId, qty: h.meters })),
  ]
  const edge = i.edgeBanding.edgeBandingId ? { edgeBandingId: i.edgeBanding.edgeBandingId, meters: edgeMeters(raw) } : null
  return { id: i.id, quantity: i.quantity, areas, panels, hardware, edge }
}

/** Piezas que no se cantean: la trasera y la caja interior del cajón. */
const NO_EDGE = new Set(['trasera', 'cajon_caja'])

/**
 * Metros de borde de una unidad del mueble (100 % del canteado): el perímetro de
 * la cara de cada pieza que se ve (laterales, techo, base, estantes, divisiones,
 * puertas y frentes de cajón; una tabla, su contorno). Sale de las mismas piezas
 * que la vista 3D.
 */
export function itemEdgeLengthMeters(raw: ItemLike): number {
  // Las piezas de la vista 3D (espesores por defecto si faltan: 19 mm cuerpo y frentes).
  const panel = (p: { materialId: string | null; thicknessMm?: number }, mm: number) => ({ materialId: p.materialId, thicknessMm: p.thicknessMm ?? mm })
  const geometry = {
    ...raw,
    structure: panel(raw.structure, 19),
    fronts: panel(raw.fronts, 19),
    back: raw.back ? panel(raw.back, 3) : null,
    doors: { ...raw.doors, layout: raw.doors.layout ?? 'horizontal' },
  } as unknown as Parameters<typeof furnitureBoxes>[0]
  const boxes = furnitureBoxes(geometry, () => undefined)
  let total = 0
  for (const b of boxes) {
    if (NO_EDGE.has(b.kind)) continue
    const [x, y] = [...b.size].sort((p, q) => q - p)
    total += 2 * (x + y)
  }
  return total
}

/** Metros de canto por unidad del mueble: el % de sus bordes, o los metros escritos a mano (ítems viejos). */
export function edgeMeters(raw: ItemLike): number {
  const { percentBp, meters } = raw.edgeBanding
  if (percentBp === null || percentBp === undefined) return meters
  return Math.round(((itemEdgeLengthMeters(raw) * percentBp) / 10000) * 100) / 100
}

/** Placas enteras por material para un conjunto de ítems (solo materiales del catálogo). */
export function sheetsNeeded(
  items: ItemMaterials[],
  materials: Map<string, { sheetWidthMm: number; sheetHeightMm: number; wasteFactor: number }>,
): SheetNeed[] {
  const byMaterial = new Map<string, Record<string, number>>()
  for (const it of items) {
    for (const p of it.panels) {
      const mat = materials.get(p.materialId)
      if (!mat) continue
      const w = byMaterial.get(p.materialId) ?? {}
      w[it.id] = (w[it.id] ?? 0) + p.m2 * mat.wasteFactor
      byMaterial.set(p.materialId, w)
    }
  }
  return [...byMaterial].map(([materialId, weights]) => {
    const mat = materials.get(materialId)!
    const total = Object.values(weights).reduce((s, v) => s + v, 0)
    const sheetArea = m2(mat.sheetWidthMm, mat.sheetHeightMm)
    return { materialId, m2WithWaste: total, sheets: sheetArea > 0 ? Math.ceil(total / sheetArea - 1e-9) : 0, weights }
  })
}
