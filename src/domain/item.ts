/**
 * Ítem canónico (ver GLOSSARY.md): el mueble o tabla tal como lo leen el precio,
 * la lista de compras, el PDF y la vista 3D. Se arma acá, en un solo lugar:
 * - una tabla no conserva estantes, divisiones, trasera, puertas ni cajones de
 *   cuando era un mueble;
 * - los cajones son siempre grupos (los datos viejos sin grupos, un único grupo),
 *   con su distribución y su total.
 * El ítem canónico no tiene los campos sueltos de cajones (cantidad, guía,
 * tirador): quien lo recibe no puede leerlos crudos.
 */
import type { DrawerGroupLike, ItemLike } from './quote'

/** Lo mínimo de un ítem guardado (presupuesto, plantilla o vista 3D) para armar su forma canónica. */
export type ItemShape = Pick<ItemLike, 'kind' | 'shelves' | 'dividers' | 'back' | 'doors' | 'drawers'>

export interface CanonicalDrawers {
  /** vertical = uno sobre otro; horizontal = uno al lado de otro. */
  layout: 'vertical' | 'horizontal'
  /** Grupos con al menos un cajón. */
  groups: DrawerGroupLike[]
  /** Suma de los grupos. */
  total: number
}

export type CanonicalItem<T extends ItemShape = ItemLike> = Omit<T, 'kind' | 'dividers' | 'drawers'> & {
  kind: 'mueble' | 'tabla'
  dividers: number
  drawers: CanonicalDrawers
}

/**
 * Los cajones agrupados por características. Sin grupos cargados, es un único
 * grupo con cantidad/guía/tirador del mueble (así funcionan los datos viejos).
 */
export function drawerGroups(i: Pick<ItemLike, 'drawers'>): DrawerGroupLike[] {
  const d = i.drawers
  if (d.groups && d.groups.length > 0) return d.groups.filter((g) => g.count > 0)
  if (d.count <= 0) return []
  return [{ count: d.count, slideHardwareId: d.slideHardwareId, handle: d.handle ?? 'tirador', handleHardwareId: d.handleHardwareId ?? null }]
}

/** Total de cajones (la suma de los grupos, si hay). */
export const drawerTotal = (i: Pick<ItemLike, 'drawers'>) => drawerGroups(i).reduce((s, g) => s + g.count, 0)

/**
 * Una tabla es una sola pieza: nunca cuenta puertas, cajones, estantes,
 * divisiones ni trasera (aunque hayan quedado cargados de cuando era un mueble).
 * Conserva la forma guardada; para leer, usar `canonicalItem`.
 */
export function effectiveItem<T extends ItemShape>(i: T): T {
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

export function canonicalItem<T extends ItemShape>(raw: T): CanonicalItem<T> {
  const i = effectiveItem(raw)
  // Se descartan los campos sueltos de cajones: en el canónico solo hay grupos.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { count, slideHardwareId, handle, handleHardwareId, groups: _g, layout, ...rest } = i.drawers
  const groups = drawerGroups(i)
  return {
    ...i,
    kind: i.kind ?? 'mueble',
    dividers: i.dividers ?? 0,
    drawers: { ...rest, layout: layout ?? 'vertical', groups, total: groups.reduce((s, g) => s + g.count, 0) },
  }
}

/** Puertas y cajones que se ven en el frente (una tabla no tiene). Para etiquetas y la vista 3D. */
export function itemFronts(raw: ItemShape): { doors: number; drawers: number; hasFronts: boolean } {
  const c = canonicalItem(raw)
  return { doors: c.doors.count, drawers: c.drawers.total, hasFronts: c.doors.count + c.drawers.total > 0 }
}
