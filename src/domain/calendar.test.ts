import { describe, expect, it } from 'vitest'
import { busyOn, busyPeriods, monthGrid, monthLabel, overlaps, periodEnd, shiftMonth, suggestStart, type Busy } from './calendar'

const project = (id: string, start: string | null, days: number | null, status = 'en_proceso') => ({
  id,
  title: `Proyecto ${id}`,
  status,
  scheduleStart: start,
  scheduleDays: days,
})
const task = (id: string, start: string | null, days: number | null, done = false) => ({ id, title: `Tarea ${id}`, done, startDate: start, days })

describe('calendario', () => {
  it('el período incluye el día de inicio', () => {
    expect(periodEnd('2026-12-10', 1)).toBe('2026-12-10')
    expect(periodEnd('2026-12-30', 3)).toBe('2027-01-01')
    expect(periodEnd('2026-12-10', null)).toBe('2026-12-10')
  })

  it('arma los períodos: sin fecha no aparece, cancelados y archivados tampoco; cerrados y hechos quedan como hechos', () => {
    const busy = busyPeriods(
      [project('a', '2026-12-10', 5), project('b', null, 3), project('c', '2026-12-01', 2, 'cancelado'), project('d', '2026-11-01', 2, 'finalizado')],
      [task('t1', '2026-12-12', null), task('t2', null, 2), task('t3', '2026-12-02', 1, true)],
    )
    expect(busy.map((b) => [b.kind, b.id, b.start, b.end, b.done])).toEqual([
      ['proyecto', 'd', '2026-11-01', '2026-11-02', true],
      ['tarea', 't3', '2026-12-02', '2026-12-02', true],
      ['proyecto', 'a', '2026-12-10', '2026-12-14', false],
      ['tarea', 't1', '2026-12-12', '2026-12-12', false],
    ])
  })

  const busy: Busy[] = busyPeriods(
    [project('cocina', '2026-12-10', 5), project('banio', '2026-12-20', 3)],
    [task('placas', '2026-12-16', 2), task('vieja', '2026-12-08', 30, true)],
  )

  it('dice con qué se superpone, desde cuándo y por cuántos días (lo hecho no cuenta)', () => {
    const hits = overlaps('2026-12-13', 5, busy) // 13 al 17
    expect(hits.map((h) => [h.busy.id, h.from, h.to, h.days])).toEqual([
      ['cocina', '2026-12-13', '2026-12-14', 2],
      ['placas', '2026-12-16', '2026-12-17', 2],
    ])
    expect(overlaps('2026-12-01', 5, busy)).toEqual([])
    // El propio proyecto no choca consigo mismo.
    expect(overlaps('2026-12-10', 5, busy, 'cocina')).toEqual([])
  })

  it('propone el primer día libre en el que entra entero', () => {
    // 4 días desde el 13: choca con cocina → 15; choca con placas → 18; 18-21 choca con baño → 23.
    expect(suggestStart('2026-12-13', 4, busy)).toBe('2026-12-23')
    // 1 día desde el 13: el 15 está libre.
    expect(suggestStart('2026-12-13', 1, busy)).toBe('2026-12-15')
    expect(suggestStart('2026-12-01', 5, busy)).toBe('2026-12-01')
  })

  it('lo que ocupa un día', () => {
    expect(busyOn('2026-12-12', busy).map((b) => b.id)).toEqual(['vieja', 'cocina'])
  })

  it('grilla del mes de lunes a domingo', () => {
    const weeks = monthGrid('2026-12')
    // 1/12/2026 es martes.
    expect(weeks[0][0]).toEqual({ date: '2026-11-30', inMonth: false })
    expect(weeks[0][1]).toEqual({ date: '2026-12-01', inMonth: true })
    expect(weeks.at(-1)!.at(-1)!.date).toBe('2027-01-03')
    expect(weeks.every((w) => w.length === 7)).toBe(true)
    // Febrero 2027 empieza en lunes: la primera celda es el 1.
    expect(monthGrid('2027-02')[0][0]).toEqual({ date: '2027-02-01', inMonth: true })
  })

  it('cambia de mes y lo nombra', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01')
    expect(shiftMonth('2027-01', -1)).toBe('2026-12')
    expect(monthLabel('2026-12')).toBe('diciembre de 2026')
  })
})

describe('busyPeriods con hora', () => {
  it('pone la hora delante del título de la tarea', () => {
    const [b] = busyPeriods([], [{ id: 't1', title: 'Medir', done: false, startDate: '2026-12-10', startTime: '09:30', days: 1 }])
    expect(b.title).toBe('09:30 · Medir')
  })
})

