/**
 * Cajones: distribución (uno sobre otro / uno al lado de otro) y grupos con
 * características distintas dentro del mismo mueble.
 */
import { describe, expect, it } from 'vitest'
import { FurnitureItemSchema } from '@/model'
import { furnitureBoxes } from './furniture3d'
import { computeQuote, drawerGroups, drawerTotal, itemAreas, type CatalogLike, type RatesLike } from './quote'
import { drawersLabel } from './quotePdf'
import { shoppingList } from './shopping'

const close = (a: number, b: number) => expect(a).toBeCloseTo(b, 4)

/** Cajonera 1000 × 1000 × 250 sin trasera. */
const cajonera = (drawers: Record<string, unknown>, over: Record<string, unknown> = {}) =>
  FurnitureItemSchema.parse({
    id: 'c',
    name: 'Cajonera',
    widthMm: 1000,
    heightMm: 1000,
    depthMm: 250,
    back: null,
    structure: { materialId: 'm', thicknessMm: 19 },
    fronts: { materialId: 'm', thicknessMm: 19 },
    drawers,
    ...over,
  })

const catalog: CatalogLike = {
  materials: new Map([['m', { name: 'Melamina', sheetWidthMm: 2000, sheetHeightMm: 1000, sheetPriceCents: 4000, wasteFactor: 1 }]]),
  hardware: new Map([
    ['pomo', { priceCents: 350 }],
    ['guia', { priceCents: 1000 }],
    ['guia-pro', { priceCents: 2500 }],
  ]),
  edgeBanding: new Map(),
}
const rates: RatesLike = {
  cutAndEdgePerM2Cents: 0,
  laborPerM2Cents: 0,
  laborPerDoorCents: 0,
  laborPerDrawerCents: 300,
  laborPerHardwareUnitCents: 100,
  materialsMultiplier: 0,
  golaHeightMm: 50,
  laborPerGolaCents: 800,
}
const breakdown = (item: ReturnType<typeof cajonera>) =>
  computeQuote({ items: [item], freeLines: [], adjustments: [], depositBp: 0, vatBp: 0 }, catalog, rates).items[0]

describe('modelo', () => {
  it('por defecto los cajones van uno sobre otro y sin grupos', () => {
    const i = cajonera({ count: 3 })
    expect(i.drawers.layout).toBe('vertical')
    expect(i.drawers.groups).toEqual([])
  })

  it('sin grupos, el mueble es un único grupo con sus datos de siempre (compatibilidad)', () => {
    const i = cajonera({ count: 3, handle: 'gola', slideHardwareId: 'guia' })
    expect(drawerGroups(i)).toEqual([{ count: 3, handle: 'gola', handleHardwareId: null, slideHardwareId: 'guia' }])
    expect(drawerTotal(i)).toBe(3)
  })

  it('con grupos, el total de cajones es la suma de los grupos', () => {
    const i = cajonera({
      count: 99,
      groups: [
        { count: 2, handle: 'gola' },
        { count: 1, handle: 'tirador', handleHardwareId: 'pomo' },
      ],
    })
    expect(drawerTotal(i)).toBe(3)
  })
})

describe('grupos con características distintas', () => {
  const mixto = (over: Record<string, unknown> = {}) =>
    cajonera(
      {
        groups: [
          { count: 2, handle: 'gola', slideHardwareId: 'guia' },
          { count: 1, handle: 'tirador', handleHardwareId: 'pomo', slideHardwareId: 'guia-pro' },
          { count: 1, handle: 'push' },
        ],
      },
      over,
    )

  it('cada grupo cobra su guía y su tirador', () => {
    // Guías 2 × 10 + 1 × 25; tirador 1 × 3,50.
    expect(breakdown(mixto()).hardwareCents).toBe(2 * 1000 + 2500 + 350)
  })

  it('la gola solo suma en los cajones de su grupo (madera y mano de obra)', () => {
    const b = breakdown(mixto())
    // Mano de obra: 4 cajones × 3 + 2 golas × 8 + 1 tirador (herraje) × 1.
    expect(b.laborSuggestedCents).toBe(4 * 300 + 2 * 800 + 1 * 100)
    const a = itemAreas(mixto(), 50)
    const base = itemAreas(mixto(), 0)
    // 2 golas × 1 m de ancho × 0,05 m.
    close(a.fronts - base.fronts, 0.1)
  })

  it('la lista de compras suma guías y tiradores de cada grupo', () => {
    const list = shoppingList(
      { items: [mixto({ quantity: 2 })] },
      {
        materials: new Map([['m', { ...catalog.materials.get('m')!, supplier: '', url: '' }]]),
        hardware: new Map([
          ['pomo', { name: 'Pomo', priceCents: 350, unit: 'u', supplier: '', url: '' }],
          ['guia', { name: 'Guía', priceCents: 1000, unit: 'par', supplier: '', url: '' }],
          ['guia-pro', { name: 'Guía pro', priceCents: 2500, unit: 'par', supplier: '', url: '' }],
        ]),
        edgeBanding: new Map(),
      } as never,
    )
    const qty = (key: string) => list.groups.flatMap((g) => g.lines).find((l) => l.key === key)?.qty
    expect(qty('hw:guia')).toBe(4)
    expect(qty('hw:guia-pro')).toBe(2)
    expect(qty('hw:pomo')).toBe(2)
  })

  it('el PDF detalla los grupos', () => {
    expect(drawersLabel(mixto())).toBe('4 cajones: 2 con gola, 1 con tirador, 1 push')
  })
})

describe('cajones uno al lado de otro', () => {
  it('en 3D quedan en fila: mismo alto, cada uno con su parte del ancho', () => {
    const boxes = furnitureBoxes(cajonera({ count: 3, layout: 'horizontal' }), () => undefined).filter((b) => b.kind === 'cajon')
    expect(boxes).toHaveLength(3)
    close(boxes[0].position[1], boxes[2].position[1])
    expect(boxes[0].size[0]).toBeLessThan(0.34)
    expect(boxes[1].position[0]).toBeGreaterThan(boxes[0].position[0])
  })

  it('uno sobre otro sigue siendo como antes (todo el ancho, apilados)', () => {
    const boxes = furnitureBoxes(cajonera({ count: 3 }), () => undefined).filter((b) => b.kind === 'cajon')
    close(boxes[0].position[0], boxes[2].position[0])
    expect(boxes[0].size[0]).toBeGreaterThan(0.99)
    expect(boxes[2].position[1]).toBeGreaterThan(boxes[0].position[1])
  })

  it('con gola, la madera extra usa el ancho de cada cajón (no el del mueble)', () => {
    const sobre = itemAreas(cajonera({ count: 2, handle: 'gola' }), 50)
    const lado = itemAreas(cajonera({ count: 2, handle: 'gola', layout: 'horizontal' }), 50)
    const base = itemAreas(cajonera({ count: 2, handle: 'push' }), 50)
    close(sobre.fronts - base.fronts, 2 * 1 * 0.05)
    close(lado.fronts - base.fronts, 2 * 0.5 * 0.05)
  })

  it('el precio de herrajes y mano de obra no cambia con la distribución', () => {
    const v = breakdown(cajonera({ count: 2, handle: 'tirador', handleHardwareId: 'pomo' }))
    const h = breakdown(cajonera({ count: 2, handle: 'tirador', handleHardwareId: 'pomo', layout: 'horizontal' }))
    expect(h.hardwareCents).toBe(v.hardwareCents)
    expect(h.laborSuggestedCents).toBe(v.laborSuggestedCents)
  })

  it('el PDF lo aclara', () => {
    expect(drawersLabel(cajonera({ count: 2, layout: 'horizontal' }))).toBe('2 cajones (uno al lado de otro)')
    expect(drawersLabel(cajonera({ count: 2, layout: 'horizontal', handle: 'gola' }))).toBe('2 cajones (uno al lado de otro, gola)')
  })
})
