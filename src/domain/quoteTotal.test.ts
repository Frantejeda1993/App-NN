import { describe, expect, it } from 'vitest'
import { distributeQuoteTotal, subtotalForTotal } from './quoteTotal'

describe('cambiar el total del presupuesto', () => {
  it('saca el subtotal sin IVA que da el total pedido', () => {
    expect(subtotalForTotal(121000, 2100)).toBe(100000)
    expect(subtotalForTotal(50000, 0)).toBe(50000)
    // 1000,01 € con 21 %: el subtotal que más se acerca.
    const s = subtotalForTotal(100001, 2100)
    expect(Math.abs(s + Math.round((s * 2100) / 10000) - 100001)).toBeLessThanOrEqual(1)
  })

  it('reparte la diferencia entre los muebles en proporción a su precio', () => {
    // Muebles 600 + 400 = 1000, línea libre 100 → subtotal 1100; sin IVA, se pide 1300.
    const r = distributeQuoteTotal(
      [
        { id: 'a', totalCents: 60000 },
        { id: 'b', totalCents: 40000 },
      ],
      110000,
      130000,
      0,
    )
    expect(r.diffCents).toBe(20000)
    expect(r.prices).toEqual({ a: 72000, b: 48000 })
    expect(r.totalCents).toBe(130000)
  })

  it('con IVA llega exacto al total y la suma de los muebles no pierde céntimos', () => {
    const r = distributeQuoteTotal(
      [
        { id: 'a', totalCents: 33333 },
        { id: 'b', totalCents: 33333 },
        { id: 'c', totalCents: 33334 },
      ],
      100000,
      150000,
      2100,
    )
    expect(r.totalCents).toBe(150000)
    const items = Object.values(r.prices).reduce((s, c) => s + c, 0)
    expect(items + Math.round((items * 2100) / 10000)).toBe(150000)
  })

  it('también baja el total', () => {
    const r = distributeQuoteTotal([{ id: 'a', totalCents: 30000 }, { id: 'b', totalCents: 10000 }], 40000, 30000, 0)
    expect(r.prices).toEqual({ a: 22500, b: 7500 })
    expect(r.diffCents).toBe(-10000)
  })

  it('muebles en 0: partes iguales', () => {
    expect(distributeQuoteTotal([{ id: 'a', totalCents: 0 }, { id: 'b', totalCents: 0 }], 0, 1000, 0).prices).toEqual({ a: 500, b: 500 })
  })

  it('no deja muebles en negativo ni presupuestos sin muebles', () => {
    // Ajuste de +500: pedir 300 dejaría los muebles en −200.
    expect(() => distributeQuoteTotal([{ id: 'a', totalCents: 1000 }], 1500, 300, 0)).toThrow(/negativo/)
    expect(() => distributeQuoteTotal([], 0, 1000, 0)).toThrow(/no tiene muebles/)
    expect(() => distributeQuoteTotal([{ id: 'a', totalCents: 1000 }], 1000, -1, 0)).toThrow()
  })

  it('los muebles exceptuados conservan su precio y el resto absorbe la diferencia', () => {
    const items = [
      { id: 'a', totalCents: 30000 },
      { id: 'b', totalCents: 10000 },
      { id: 'c', totalCents: 20000 },
    ]
    // 600 → 700: los 100 de diferencia van solo a a y b (3:1).
    const r = distributeQuoteTotal(items, 60000, 70000, 0, ['c'])
    expect(r.prices).toEqual({ a: 37500, b: 12500 })
    expect(r.prices.c).toBeUndefined()
    expect(r.totalCents).toBe(70000)
  })

  it('pide al menos un mueble y no deja los elegidos en negativo', () => {
    const items = [{ id: 'a', totalCents: 1000 }, { id: 'b', totalCents: 5000 }]
    expect(() => distributeQuoteTotal(items, 6000, 7000, 0, ['a', 'b'])).toThrow(/al menos un mueble/)
    // Bajar 2000 solo desde a (10 €) lo dejaría en −10 €.
    expect(() => distributeQuoteTotal(items, 6000, 4000, 0, ['b'])).toThrow(/exceptuados/)
  })
})
