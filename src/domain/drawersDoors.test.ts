/**
 * Cajones (tipo de tirador, gola con madera y mano de obra extra) y puertas
 * (importe a mano por regulación).
 */
import { describe, expect, it } from 'vitest'
import { FurnitureItemSchema, ServiceRatesSchema } from '@/model'
import { computeQuote, itemAreas, type CatalogLike, type RatesLike } from './quote'
import { quotePdfModel } from './quotePdf'
import { shoppingList } from './shopping'

const close = (a: number, b: number) => expect(a).toBeCloseTo(b, 4)

/** Cajonera 1000 × 1000 × 250 sin trasera: estructura 1 m², frente 1 m². */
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
    drawers: { count: 4, ...drawers },
    ...over,
  })

// Placa de 2 m² a 40 €.
const catalog: CatalogLike = {
  materials: new Map([['m', { name: 'Melamina', sheetWidthMm: 2000, sheetHeightMm: 1000, sheetPriceCents: 4000, wasteFactor: 1 }]]),
  hardware: new Map([
    ['pomo', { priceCents: 350 }],
    ['guia', { priceCents: 1000 }],
  ]),
  edgeBanding: new Map(),
}
const rates: RatesLike = {
  cutAndEdgePerM2Cents: 0,
  laborPerM2Cents: 0,
  laborPerDoorCents: 0,
  laborPerDrawerCents: 0,
  laborPerHardwareUnitCents: 100,
  materialsMultiplier: 0,
  golaHeightMm: 50,
  laborPerGolaCents: 800,
}
const quoteOf = (items: ReturnType<typeof cajonera>[]) => ({ items, freeLines: [], adjustments: [], depositBp: 0, vatBp: 0 })

describe('modelo', () => {
  it('por defecto: cajones con tirador sin elegir y puertas sin regulación', () => {
    const i = cajonera({})
    expect(i.drawers).toMatchObject({ handle: 'tirador', handleHardwareId: null })
    expect(i.doors.regulationCents).toBe(0)
  })

  it('las tarifas de gola tienen valores por defecto', () => {
    const r = ServiceRatesSchema.parse({})
    expect(r.golaHeightMm).toBe(40)
    expect(r.laborPerGolaCents).toBe(0)
  })
})

describe('cajones con gola', () => {
  it('suma madera de frente: alto de gola × ancho por cada cajón', () => {
    const plain = itemAreas(cajonera({ handle: 'push' }), 50)
    const gola = itemAreas(cajonera({ handle: 'gola' }), 50)
    // 4 cajones × 1 m × 0,05 m = 0,2 m² extra de frente.
    close(gola.fronts - plain.fronts, 0.2)
    close(gola.total - plain.total, 0.2)
  })

  it('suma mano de obra por cajón con gola', () => {
    const b = computeQuote(quoteOf([cajonera({ handle: 'gola' })]), catalog, rates).items[0]
    expect(b.laborSuggestedCents).toBe(4 * 800)
  })

  it('la cantidad multiplica la madera y la mano de obra de la gola', () => {
    const one = computeQuote(quoteOf([cajonera({ handle: 'gola' })]), catalog, rates).items[0]
    const two = computeQuote(quoteOf([cajonera({ handle: 'gola' }, { quantity: 2 })]), catalog, rates).items[0]
    expect(two.laborSuggestedCents).toBe(2 * one.laborSuggestedCents)
    expect(two.m2).toBeCloseTo(2 * one.m2, 2)
  })

  it('sin gola no hay madera ni mano de obra extra', () => {
    const b = computeQuote(quoteOf([cajonera({ handle: 'push' })]), catalog, rates).items[0]
    expect(b.laborSuggestedCents).toBe(0)
    expect(b.m2).toBe(2)
  })
})

describe('cajones con tirador del catálogo', () => {
  it('cobra un tirador por cajón y cuenta como herraje para la mano de obra', () => {
    const b = computeQuote(quoteOf([cajonera({ handle: 'tirador', handleHardwareId: 'pomo' })]), catalog, rates).items[0]
    expect(b.hardwareCents).toBe(4 * 350)
    expect(b.laborSuggestedCents).toBe(4 * 100)
  })

  it('si no es "tirador", el herraje elegido no se cobra', () => {
    const b = computeQuote(quoteOf([cajonera({ handle: 'push', handleHardwareId: 'pomo' })]), catalog, rates).items[0]
    expect(b.hardwareCents).toBe(0)
  })

  it('va a la lista de compras', () => {
    const list = shoppingList(
      { items: [cajonera({ handle: 'tirador', handleHardwareId: 'pomo' }, { quantity: 2 })] },
      {
        materials: new Map([['m', { ...catalog.materials.get('m')!, supplier: '', url: '' }]]),
        hardware: new Map([['pomo', { name: 'Pomo', priceCents: 350, unit: 'u', supplier: '', url: '' }]]),
        edgeBanding: new Map(),
      } as never,
    )
    const pomo = list.groups.flatMap((g) => g.lines).find((l) => l.key === 'hw:pomo')
    expect(pomo?.qty).toBe(8)
  })

  it('la lista de compras cuenta la madera de la gola si recibe las tarifas', () => {
    const cat = { materials: new Map([['m', { ...catalog.materials.get('m')!, supplier: '', url: '' }]]), hardware: new Map(), edgeBanding: new Map() } as never
    // 2 m² justos (1 placa) + 0,2 m² de gola → 2 placas.
    const sheets = (r?: Partial<RatesLike>) =>
      shoppingList({ items: [cajonera({ handle: 'gola' })] }, cat, r).groups.flatMap((g) => g.lines).find((l) => l.kind === 'placa')?.qty
    expect(sheets()).toBe(1)
    expect(sheets({ golaHeightMm: 50 })).toBe(2)
  })
})

describe('puertas: regulación', () => {
  it('el importe de regulación suma al mueble una vez (no por cantidad)', () => {
    const item = cajonera({ count: 0 }, { doors: { count: 2, regulationCents: 1500 }, quantity: 3 })
    const b = computeQuote(quoteOf([item]), catalog, rates).items[0]
    const sin = computeQuote(quoteOf([{ ...item, doors: { ...item.doors, regulationCents: 0 } }]), catalog, rates).items[0]
    expect(b.regulationCents).toBe(1500)
    expect(b.computedCents - sin.computedCents).toBe(1500)
  })

  it('una tabla suelta no cobra regulación', () => {
    const tabla = FurnitureItemSchema.parse({
      id: 't',
      kind: 'tabla',
      name: 'Tapa',
      widthMm: 1000,
      heightMm: 500,
      depthMm: 18,
      doors: { count: 0, regulationCents: 900 },
    })
    expect(computeQuote(quoteOf([tabla]), catalog, rates).items[0].regulationCents).toBe(0)
  })
})

describe('PDF', () => {
  it('aclara el tipo de tirador de los cajones', () => {
    const items = [cajonera({ handle: 'gola' })]
    const m = quotePdfModel({
      quote: { title: 'X', version: 1, status: 'borrador', sentAt: null, validUntil: null, items, freeLines: [], adjustments: [], depositBp: 0, terms: '', notes: '' } as never,
      totals: computeQuote(quoteOf(items), catalog, rates),
      catalog: catalog as never,
      workshop: { name: 'T', taxId: '', address: '', phone: '', email: '' },
      client: null,
      today: '2026-12-02',
    })
    expect(m.rows[0].detail).toContain('4 cajones (gola)')
  })
})

describe('ganancia estimada', () => {
  it('es el subtotal sin IVA menos lo que se compra (placas, corte, canto y herrajes)', () => {
    const item = cajonera({ handle: 'tirador', handleHardwareId: 'pomo' }, { finalPriceCents: 30000, otherHardwareCents: 500 })
    const r = computeQuote({ ...quoteOf([item]), vatBp: 2100 }, catalog, { ...rates, cutAndEdgePerM2Cents: 1000 })
    // Placas 2 m² → 1 placa 4000; corte 2 m² × 10 € = 2000; herrajes 4 × 3,50 + 5 = 1900.
    expect(r.costCents).toBe(4000 + 2000 + 1900)
    expect(r.profitCents).toBe(30000 - 7900)
    // El IVA no es ganancia.
    expect(r.totalCents).toBe(36300)
  })

  it('con aceptación parcial también calcula la ganancia de lo aceptado', () => {
    const a = cajonera({ handle: 'push' }, { id: 'a', finalPriceCents: 10000, accepted: true })
    const b = cajonera({ handle: 'push' }, { id: 'b', finalPriceCents: 20000, accepted: false })
    const r = computeQuote(quoteOf([a, b]), catalog, rates)
    // Cada uno 2 m² (comparten placas: 4 m² → 2 placas = 8000, 4000 cada uno).
    expect(r.acceptedCostCents).toBe(4000)
    expect(r.acceptedProfitCents).toBe(10000 - 4000)
  })
})
