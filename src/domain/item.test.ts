import { describe, expect, it } from 'vitest'
import { FurnitureItemSchema } from '@/model'
import { canonicalItem, itemFronts } from './item'

function item(over: Record<string, unknown> = {}) {
  return FurnitureItemSchema.parse({ id: 'i1', name: 'Bajo', widthMm: 600, heightMm: 720, depthMm: 560, ...over })
}

describe('canonicalItem', () => {
  it('una tabla no conserva nada de cuando era mueble', () => {
    const c = canonicalItem(
      item({
        kind: 'tabla',
        shelves: 2,
        dividers: 1,
        doors: { count: 2, hinges: [{ hardwareId: 'bisagra', qty: 4 }], regulationCents: 500 },
        drawers: { count: 3, slideHardwareId: 'guia', handle: 'gola' },
      }),
    )
    expect(c).toMatchObject({ kind: 'tabla', shelves: 0, dividers: 0, back: null })
    expect(c.doors).toMatchObject({ count: 0, hinges: [], regulationCents: 0 })
    expect(c.drawers).toEqual({ layout: 'vertical', groups: [], total: 0 })
  })

  it('cajones de datos viejos (sin grupos) quedan como un único grupo', () => {
    const c = canonicalItem(item({ drawers: { count: 3, slideHardwareId: 'guia', handle: 'gola', handleHardwareId: null } }))
    expect(c.drawers).toEqual({
      layout: 'vertical',
      groups: [{ count: 3, slideHardwareId: 'guia', handle: 'gola', handleHardwareId: null }],
      total: 3,
    })
  })

  it('con grupos mandan los grupos (sin los vacíos) y el total es su suma', () => {
    const base = item()
    // Un grupo vacío no pasa el esquema, pero puede llegar de datos sin validar.
    const c = canonicalItem({
      ...base,
      drawers: {
        ...base.drawers,
        count: 99,
        layout: 'horizontal' as const,
        groups: [
          { count: 2, slideHardwareId: 'g1', handle: 'gola' as const, handleHardwareId: null },
          { count: 0, slideHardwareId: 'g2', handle: 'push' as const, handleHardwareId: null },
          { count: 1, slideHardwareId: 'g1', handle: 'tirador' as const, handleHardwareId: 't1' },
        ],
      },
    })
    expect(c.drawers.layout).toBe('horizontal')
    expect(c.drawers.groups.map((g) => g.count)).toEqual([2, 1])
    expect(c.drawers.total).toBe(3)
  })

  it('un mueble conserva estantes, divisiones, trasera y puertas', () => {
    const raw = item({ shelves: 2, dividers: 1, doors: { count: 2, layout: 'vertical', hinges: [{ hardwareId: 'b', qty: 4 }] } })
    const c = canonicalItem(raw)
    expect(c).toMatchObject({ kind: 'mueble', shelves: 2, dividers: 1, back: raw.back })
    expect(c.doors).toEqual(raw.doors)
    expect(c.drawers.total).toBe(0)
  })

  it('datos viejos sin kind ni divisiones cuentan como mueble sin divisiones', () => {
    const { kind: _k, dividers: _d, ...old } = item()
    void _k
    void _d
    expect(canonicalItem(old)).toMatchObject({ kind: 'mueble', dividers: 0 })
  })
})

describe('itemFronts', () => {
  it('una tabla con puertas y cajones de antes no tiene frentes', () => {
    expect(itemFronts(item({ kind: 'tabla', doors: { count: 2 }, drawers: { count: 3 } }))).toEqual({ doors: 0, drawers: 0, hasFronts: false })
  })

  it('cuenta los cajones de todos los grupos', () => {
    const i = item({
      doors: { count: 1 },
      drawers: { count: 0, groups: [{ count: 2, slideHardwareId: null, handle: 'push', handleHardwareId: null }, { count: 1, slideHardwareId: null, handle: 'gola', handleHardwareId: null }] },
    })
    expect(itemFronts(i)).toEqual({ doors: 1, drawers: 3, hasFronts: true })
  })

  it('un mueble sin puertas ni cajones no tiene frentes', () => {
    expect(itemFronts(item())).toEqual({ doors: 0, drawers: 0, hasFronts: false })
  })
})
