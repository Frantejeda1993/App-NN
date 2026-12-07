/**
 * Calendario del taller: qué días ocupan las tareas y los proyectos agendados,
 * si un período nuevo se superpone con algo y desde cuándo quedaría libre.
 * Días corridos (fines de semana incluidos), fechas "AAAA-MM-DD".
 */
import { addDays, daysBetween } from './dates'

export type BusyKind = 'proyecto' | 'tarea'

/** Un período ocupado; `end` incluido. */
export interface Busy {
  kind: BusyKind
  id: string
  title: string
  start: string
  end: string
  /** Tarea hecha o proyecto cerrado: se muestra pero no ocupa para lo que viene. */
  done: boolean
}

export interface ProjectLike {
  id: string
  title: string
  status: string
  scheduleStart: string | null
  scheduleDays: number | null
}

export interface TaskLike {
  id: string
  title: string
  done: boolean
  startDate: string | null
  /** Hora "HH:MM" del primer día (opcional). */
  startTime?: string | null
  days: number | null
}

/** Último día (incluido) de un período que empieza en `start` y dura `days` días (mínimo 1). */
export const periodEnd = (start: string, days: number | null) => addDays(start, Math.max(1, days ?? 1) - 1)

const CLOSED: string[] = ['finalizado', 'cobrado', 'cancelado', 'archivado']
const HIDDEN: string[] = ['cancelado', 'archivado']

/** Períodos del calendario: proyectos agendados (no cancelados ni archivados) y tareas con fecha. */
export function busyPeriods(projects: ProjectLike[], tasks: TaskLike[]): Busy[] {
  const out: Busy[] = []
  for (const p of projects) {
    if (!p.scheduleStart || HIDDEN.includes(p.status)) continue
    out.push({
      kind: 'proyecto',
      id: p.id,
      title: p.title,
      start: p.scheduleStart,
      end: periodEnd(p.scheduleStart, p.scheduleDays),
      done: CLOSED.includes(p.status),
    })
  }
  for (const t of tasks) {
    if (!t.startDate) continue
    const title = t.startTime ? `${t.startTime} · ${t.title}` : t.title
    out.push({ kind: 'tarea', id: t.id, title, start: t.startDate, end: periodEnd(t.startDate, t.days), done: t.done })
  }
  return out.sort((a, b) => a.start.localeCompare(b.start) || a.end.localeCompare(b.end) || a.title.localeCompare(b.title, 'es'))
}

export interface Overlap {
  busy: Busy
  /** Primer y último día en común (incluidos). */
  from: string
  to: string
  days: number
}

/** Con qué se superpone un período nuevo (sin contar lo hecho ni el propio `excludeId`). */
export function overlaps(start: string, days: number, busy: Busy[], excludeId?: string): Overlap[] {
  const end = periodEnd(start, days)
  const out: Overlap[] = []
  for (const b of busy) {
    if (b.done || b.id === excludeId) continue
    const from = b.start > start ? b.start : start
    const to = b.end < end ? b.end : end
    if (from > to) continue
    out.push({ busy: b, from, to, days: daysBetween(from, to) + 1 })
  }
  return out
}

/**
 * Primer día desde `start` en el que un período de `days` días no se superpone
 * con nada (lo hecho y `excludeId` no cuentan).
 */
export function suggestStart(start: string, days: number, busy: Busy[], excludeId?: string): string {
  let candidate = start
  // Cada vuelta salta al día siguiente del final de lo que choca: termina siempre.
  for (let i = 0; i <= busy.length; i++) {
    const hits = overlaps(candidate, days, busy, excludeId)
    if (hits.length === 0) return candidate
    const lastEnd = hits.reduce((m, h) => (h.busy.end > m ? h.busy.end : m), hits[0].busy.end)
    candidate = addDays(lastEnd, 1)
  }
  return candidate
}

/** Lo que ocupa un día. */
export const busyOn = (date: string, busy: Busy[]) => busy.filter((b) => b.start <= date && date <= b.end)

/** Mes "AAAA-MM" de una fecha. */
export const monthOf = (iso: string) => iso.slice(0, 7)

/** Mes anterior o siguiente ("AAAA-MM"). */
export function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split('-').map(Number)
  const total = y * 12 + (m - 1) + delta
  return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, '0')}`
}

/** Semanas (de lunes a domingo) que cubren el mes; cada día con si es del mes. */
export function monthGrid(month: string): { date: string; inMonth: boolean }[][] {
  const first = `${month}-01`
  // 2000-01-03 fue lunes.
  const weekday = (((daysBetween('2000-01-03', first) % 7) + 7) % 7) // 0 = lunes
  let day = addDays(first, -weekday)
  const weeks: { date: string; inMonth: boolean }[][] = []
  while (weeks.length === 0 || monthOf(day) === month) {
    const week = []
    for (let i = 0; i < 7; i++) {
      week.push({ date: day, inMonth: monthOf(day) === month })
      day = addDays(day, 1)
    }
    weeks.push(week)
  }
  return weeks
}

const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']

/** "diciembre de 2026". */
export function monthLabel(month: string): string {
  const [y, m] = month.split('-').map(Number)
  return `${MONTHS[m - 1]} de ${y}`
}
