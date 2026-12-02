/**
 * Tablas sueltas (kind 'tabla') y distribución de puertas (horizontal / vertical).
 */
import { describe, expect, it } from 'vitest'
import { FurnitureItemSchema } from '@/model'
import { furnitureBoxes } from './furniture3d'
import { computeQuote, itemAreas, type CatalogLike, type RatesLike } from './quote'
import { quotePdfModel } from './quotePdf'
import { shoppingList } from './shopping'

const nameOf = () => 'Melamina Blanca'
const close = (a: number, b: number) => expect(a).toBeCloseTo(b, 4)

const mueble = (over: Record<string, unknown> = {}) =>
  FurnitureItemSchema.parse({
    id: 'a',
    name: 'Alto',
    widthMm: 600,
    heightMm: 1800,
    depthMm: 400,
    structure: { materialId: 'm', thicknessMm: 19 },
    back: null,
    fronts: { materialId: 'm', thicknessMm: 19 },
    ...over,
  })

const tabla = (over: Record<string, unknown> = {}) =>
  FurnitureItemSchema.parse({
    id: 't',
    kind: 'tabla',
    name: 'Tapa',
    widthMm: 1000,
    heightMm: 500,
    depthMm: 18,
    structure: { materialId: 'm', thicknessMm: 18 },
    ...over,
  })

// Placa de 2 m² a 40 €.
const catalog: CatalogLike & { materials: Map<string, CatalogLike['materials'] extends Map<string, infer V> ? V & { supplier: string; url: string } : never> } = {
  materials: new Map([['m', { name: 'Melamina', sheetWidthMm: 2000, sheetHeightMm: 1000, sheetPriceCents: 4000, wasteFactor: 1, supplier: 'Esteba', url: '' }]]),
  hardware: new Map(),
  edgeBanding: new Map([['c', { pricePerMeterCents: 200 }]]),
}
const rates: RatesLike = {
  cutAndEdgePerM2Cents: 1000,
  laborPerM2Cents: 1000,
  laborPerDoorCents: 500,
  laborPerDrawerCents: 700,
  laborPerHardwareUnitCents: 100,
  materialsMultiplier: 0,
}

describe('modelo', () => {
  it('por defecto es un mueble y las puertas van una al lado de la otra', () => {
    const i = mueble()
    expect(i.kind).toBe('mueble')
    expect(i.doors.layout).toBe('horizontal')
  })
})

describe('tabla suelta', () => {
  it('su superficie es largo × ancho × cantidad, sin frentes ni trasera', () => {
    const a = itemAreas(tabla({ quantity: 3 }))
    close(a.structure, 1 * 0.5 * 3)
    expect(a.fronts).toBe(0)
    expect(a.back).toBe(0)
    close(a.total, 1.5)
  })

  it('ignora puertas, cajones, estantes, divisiones y trasera aunque vengan cargados', () => {
    const a = itemAreas(
      tabla({ shelves: 4, dividers: 2, doors: { count: 2 }, drawers: { count: 3 }, back: { materialId: 'm', thicknessMm: 3 } }),
    )
    close(a.total, 0.5)
    const b = computeQuote({ items: [tabla({ doors: { count: 2 }, drawers: { count: 3 } })], freeLines: [], adjustments: [], depositBp: 0, vatBp: 0 }, catalog, rates).items[0]
    // Mano de obra solo por m² (sin puertas ni cajones).
    expect(b.laborSuggestedCents).toBe(500)
  })

  it('se calcula con placas enteras, corte, canto y mano de obra como un mueble', () => {
    const r = computeQuote(
      { items: [tabla({ quantity: 2, edgeBanding: { edgeBandingId: 'c', meters: 3 } })], freeLines: [], adjustments: [], depositBp: 0, vatBp: 0 },
      catalog,
      rates,
    )
    // 2 tablas de 0,5 m² = 1 m² → 1 placa de 40 €.
    expect(r.sheets).toEqual([{ materialId: 'm', name: 'Melamina', m2WithWaste: 1, sheets: 1, costCents: 4000 }])
    const b = r.items[0]
    expect(b.m2).toBe(1)
    expect(b.cutCents).toBe(1000)
    expect(b.edgeCents).toBe(600 * 2)
    expect(b.laborSuggestedCents).toBe(1000)
    expect(b.totalCents).toBe(4000 + 1000 + 1200 + 1000)
  })

  it('suma placas en la lista de compras', () => {
    const list = shoppingList({ items: [tabla({ quantity: 4 })] }, { ...catalog, hardware: new Map(), edgeBanding: new Map() } as never)
    const placa = list.groups.flatMap((g) => g.lines).find((l) => l.kind === 'placa')
    expect(placa?.qty).toBe(1)
  })

  it('en 3D es una sola pieza plana del espesor del material', () => {
    const boxes = furnitureBoxes(tabla(), nameOf)
    expect(boxes).toHaveLength(1)
    expect(boxes[0].kind).toBe('tabla')
    expect(boxes[0].size).toEqual([1, 0.018, 0.5])
    close(boxes[0].position[1], 0.009)
  })

  it('en el PDF se describe como tabla con su espesor, sin profundidad', () => {
    const m = quotePdfModel({
      quote: { title: 'X', version: 1, status: 'borrador', sentAt: null, validUntil: null, items: [tabla()], freeLines: [], adjustments: [], depositBp: 0, terms: '', notes: '' } as never,
      totals: computeQuote({ items: [tabla()], freeLines: [], adjustments: [], depositBp: 0, vatBp: 0 }, catalog, rates),
      catalog: catalog as never,
      workshop: { name: 'T', taxId: '', address: '', phone: '', email: '' },
      client: null,
      today: '2026-12-02',
    })
    expect(m.rows[0].measures).toBe('1000 × 500 · 18 mm')
    expect(m.rows[0].detail).toMatch(/^Tabla/)
  })
})

describe('distribución de puertas', () => {
  const doorBoxes = (layout: 'horizontal' | 'vertical') =>
    furnitureBoxes(mueble({ doors: { count: 2, layout } }), nameOf).filter((b) => b.kind === 'puerta')

  it('horizontal: una al lado de la otra (mismo alto, la mitad de ancho)', () => {
    const [d1, d2] = doorBoxes('horizontal')
    close(d1.position[1], d2.position[1])
    expect(d1.size[0]).toBeLessThan(0.31)
    expect(d1.size[1]).toBeGreaterThan(1.7)
    expect(d2.position[0]).toBeGreaterThan(d1.position[0])
  })

  it('vertical: una sobre otra (todo el ancho, la mitad de alto)', () => {
    const [d1, d2] = doorBoxes('vertical')
    close(d1.position[0], d2.position[0])
    expect(d1.size[0]).toBeGreaterThan(0.59)
    expect(d1.size[1]).toBeLessThan(0.91)
    expect(d2.position[1]).toBeGreaterThan(d1.position[1])
  })

  it('vertical con cajones: las puertas se apilan arriba de los cajones', () => {
    const boxes = furnitureBoxes(mueble({ doors: { count: 2, layout: 'vertical' }, drawers: { count: 2 } }), nameOf)
    const topDrawer = Math.max(...boxes.filter((b) => b.kind === 'cajon').map((b) => b.position[1] + b.size[1] / 2))
    const lowestDoor = Math.min(...boxes.filter((b) => b.kind === 'puerta').map((b) => b.position[1] - b.size[1] / 2))
    expect(lowestDoor).toBeGreaterThanOrEqual(topDrawer)
  })

  it('el precio no cambia: el frente es el mismo', () => {
    const q = (layout: 'horizontal' | 'vertical') =>
      computeQuote({ items: [mueble({ doors: { count: 2, layout } })], freeLines: [], adjustments: [], depositBp: 0, vatBp: 0 }, catalog, rates).totalCents
    expect(q('vertical')).toBe(q('horizontal'))
  })

  it('en el PDF se aclara cuando van una sobre otra', () => {
    const items = [mueble({ doors: { count: 2, layout: 'vertical' } })]
    const m = quotePdfModel({
      quote: { title: 'X', version: 1, status: 'borrador', sentAt: null, validUntil: null, items, freeLines: [], adjustments: [], depositBp: 0, terms: '', notes: '' } as never,
      totals: computeQuote({ items, freeLines: [], adjustments: [], depositBp: 0, vatBp: 0 }, catalog, rates),
      catalog: catalog as never,
      workshop: { name: 'T', taxId: '', address: '', phone: '', email: '' },
      client: null,
      today: '2026-12-02',
    })
    expect(m.rows[0].detail).toContain('2 puertas (una sobre otra)')
  })
})
