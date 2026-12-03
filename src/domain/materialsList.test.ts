import { describe, expect, it } from 'vitest'
import { FurnitureItemSchema } from '@/model'
import { edgeMeters, itemEdgeLengthMeters, itemMaterials, sheetsNeeded } from './materialsList'

function item(over: Record<string, unknown> = {}) {
  return FurnitureItemSchema.parse({ id: 'i1', name: 'Bajo', widthMm: 1000, heightMm: 1000, depthMm: 500, ...over })
}

describe('itemMaterials', () => {
  it('herrajes por unidad del mueble: bisagras, guías y tiradores por grupo, extras y lineales', () => {
    const m = itemMaterials(
      item({
        quantity: 2,
        doors: { count: 2, hinges: [{ hardwareId: 'bisagra', qty: 4 }] },
        drawers: {
          count: 0,
          groups: [
            { count: 2, slideHardwareId: 'guia', handle: 'tirador', handleHardwareId: 'tirador' },
            { count: 1, slideHardwareId: 'guia', handle: 'gola', handleHardwareId: 'tirador' },
            { count: 1, slideHardwareId: null, handle: 'tirador', handleHardwareId: null },
          ],
        },
        hardware: [{ hardwareId: 'tipon', qty: 3 }],
        linearExtras: [{ hardwareId: 'led', meters: 1.5 }],
      }),
    )
    expect(m.quantity).toBe(2)
    // Guía por cajón (si tiene); tirador del catálogo solo en los grupos con tirador y artículo elegido.
    expect(m.hardware).toEqual([
      { hardwareId: 'bisagra', qty: 4 },
      { hardwareId: 'guia', qty: 2 },
      { hardwareId: 'guia', qty: 1 },
      { hardwareId: 'tirador', qty: 2 },
      { hardwareId: 'tipon', qty: 3 },
      { hardwareId: 'led', qty: 1.5 },
    ])
  })

  it('m² por material ya multiplicados por la cantidad', () => {
    const m = itemMaterials(
      item({
        quantity: 2,
        structure: { materialId: 'melamina' },
        fronts: { materialId: 'lacado' },
        back: { materialId: 'fibro', thicknessMm: 3 },
        doors: { count: 2 },
      }),
    )
    // Estructura: 2·(1×0,5) + 2·(1×0,5) = 2 m² por mueble.
    expect(m.panels).toEqual([
      { materialId: 'melamina', m2: 4 },
      { materialId: 'lacado', m2: 2 },
      { materialId: 'fibro', m2: 2 },
    ])
    expect(m.areas.total).toBeCloseTo(8)
  })

  it('con gola suma madera de frente por cajón con gola', () => {
    const base = itemMaterials(item({ fronts: { materialId: 'mdf' }, drawers: { count: 2, handle: 'gola' } }), 0)
    const gola = itemMaterials(item({ fronts: { materialId: 'mdf' }, drawers: { count: 2, handle: 'gola' } }), 50)
    expect(gola.areas.fronts - base.areas.fronts).toBeCloseTo(2 * 1 * 0.05)
  })

  it('una tabla no lleva herrajes de frentes ni trasera aunque hayan quedado cargados', () => {
    const m = itemMaterials(
      item({
        kind: 'tabla',
        structure: { materialId: 'roble' },
        back: { materialId: 'fibro', thicknessMm: 3 },
        doors: { count: 2, hinges: [{ hardwareId: 'bisagra', qty: 4 }] },
        drawers: { count: 2, slideHardwareId: 'guia' },
      }),
    )
    expect(m.hardware).toEqual([])
    expect(m.panels).toEqual([{ materialId: 'roble', m2: 1 }])
  })

  it('canto por unidad, o nada si no hay canto elegido', () => {
    expect(itemMaterials(item({ edgeBanding: { edgeBandingId: 'pvc', meters: 12 } })).edge).toEqual({ edgeBandingId: 'pvc', meters: 12 })
    expect(itemMaterials(item({ edgeBanding: { edgeBandingId: null, meters: 12 } })).edge).toBeNull()
  })
})

describe('sheetsNeeded', () => {
  const materials = new Map([
    ['melamina', { sheetWidthMm: 2000, sheetHeightMm: 1000, wasteFactor: 1.1 }],
    ['roble', { sheetWidthMm: 2000, sheetHeightMm: 1000, wasteFactor: 1 }],
  ])

  it('las placas se comparten entre muebles: m² con desperdicio por material, redondeado a placas enteras', () => {
    const a = itemMaterials(item({ id: 'a', structure: { materialId: 'melamina' }, back: null }))
    const b = itemMaterials(item({ id: 'b', structure: { materialId: 'melamina' }, back: null }))
    const [s] = sheetsNeeded([a, b], materials)
    // 2 m² + 2 m² con 10 % de desperdicio = 4,4 m² → 3 placas de 2 m².
    expect(s).toMatchObject({ materialId: 'melamina', sheets: 3 })
    expect(s.m2WithWaste).toBeCloseTo(4.4)
    expect(s.weights.a).toBeCloseTo(2.2)
    expect(s.weights.b).toBeCloseTo(2.2)
  })

  it('ignora paneles sin material o con un material que no está en el catálogo', () => {
    const a = itemMaterials(item({ id: 'a', structure: { materialId: 'otro' }, back: null }))
    const b = itemMaterials(item({ id: 'b', structure: { materialId: null }, back: null }))
    expect(sheetsNeeded([a, b], materials)).toEqual([])
  })
})

describe('canto como porcentaje del mueble', () => {
  it('una tabla: el 100 % es su contorno', () => {
    const t = item({ kind: 'tabla', widthMm: 1000, heightMm: 500, back: null })
    expect(itemEdgeLengthMeters(t)).toBeCloseTo(3)
    expect(edgeMeters({ ...t, edgeBanding: { edgeBandingId: 'pvc', meters: 0, percentBp: 5000 } })).toBe(1.5)
  })

  it('un mueble: laterales, techo y base (sin trasera); los frentes y estantes suman', () => {
    // 1000 × 720 × 560, cuerpo de 19 mm: laterales 2 × 2·(0,72 + 0,56) + techo/base 2 × 2·(0,962 + 0,56).
    const body = item({ widthMm: 1000, heightMm: 720, depthMm: 560 })
    expect(itemEdgeLengthMeters(body)).toBeCloseTo(5.12 + 6.088)
    expect(itemEdgeLengthMeters({ ...body, shelves: 1 })).toBeGreaterThan(itemEdgeLengthMeters(body))
    expect(itemEdgeLengthMeters({ ...body, doors: { ...body.doors, count: 2 } })).toBeGreaterThan(itemEdgeLengthMeters(body))
  })

  it('el porcentaje manda; sin porcentaje se usan los metros escritos a mano (ítems viejos)', () => {
    const t = item({ kind: 'tabla', widthMm: 1000, heightMm: 500 })
    expect(itemMaterials({ ...t, edgeBanding: { edgeBandingId: 'pvc', meters: 7, percentBp: null } }).edge).toEqual({ edgeBandingId: 'pvc', meters: 7 })
    expect(itemMaterials({ ...t, edgeBanding: { edgeBandingId: 'pvc', meters: 7, percentBp: 10000 } }).edge).toEqual({ edgeBandingId: 'pvc', meters: 3 })
  })
})
