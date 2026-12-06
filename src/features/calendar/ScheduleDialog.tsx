import { AlertTriangle, CheckCircle2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Field, Input } from '@/components/ui/form'
import { Loading } from '@/components/ui/loading'
import { useProjects, useTasks } from '@/data/hooks'
import { busyPeriods, monthOf, overlaps, periodEnd, suggestStart } from '@/domain/calendar'
import { formatDateEs, todayIso } from '@/domain/dates'
import { isoDateSchema, scheduleDaysSchema } from '@/model'
import { MonthCalendar } from './MonthCalendar'

export interface Schedule {
  start: string
  days: number
}

/**
 * Elegir cuándo se hace algo (p. ej. al aceptar un presupuesto): muestra lo que
 * ya está ocupado, avisa si el período se superpone con algo (qué es y cuántos
 * días), propone el primer día libre y deja seguir igual con la superposición.
 * `excludeId` = el propio proyecto o tarea (no choca consigo mismo).
 */
export function ScheduleDialog({
  open,
  title,
  intro,
  initial,
  excludeId,
  onCancel,
  onSkip,
  onConfirm,
}: {
  open: boolean
  title: string
  intro?: string
  initial?: Partial<Schedule> | null
  excludeId?: string
  onCancel: () => void
  /** «Sin fecha por ahora»: sigue sin agendar. */
  onSkip?: () => void
  onConfirm: (s: Schedule) => void
}) {
  return (
    <Dialog open={open} onClose={onCancel} title={title}>
      {open && <ScheduleBody intro={intro} initial={initial} excludeId={excludeId} onCancel={onCancel} onSkip={onSkip} onConfirm={onConfirm} />}
    </Dialog>
  )
}

function ScheduleBody({
  intro,
  initial,
  excludeId,
  onCancel,
  onSkip,
  onConfirm,
}: {
  intro?: string
  initial?: Partial<Schedule> | null
  excludeId?: string
  onCancel: () => void
  onSkip?: () => void
  onConfirm: (s: Schedule) => void
}) {
  const projects = useProjects()
  const tasks = useTasks()
  const [start, setStart] = useState(initial?.start ?? todayIso())
  const [daysText, setDaysText] = useState(initial?.days ? String(initial.days) : '')
  const [month, setMonth] = useState(monthOf(initial?.start ?? todayIso()))
  const [touched, setTouched] = useState(false)

  const busy = useMemo(() => (projects && tasks ? busyPeriods(projects, tasks) : []), [projects, tasks])
  const startOk = isoDateSchema.safeParse(start).success
  const daysParsed = scheduleDaysSchema.safeParse(Number(daysText))
  const days = daysText.trim() && daysParsed.success ? daysParsed.data : null
  const valid = startOk && days !== null
  const hits = valid ? overlaps(start, days, busy, excludeId) : []
  const proposal = valid && hits.length > 0 ? suggestStart(start, days, busy, excludeId) : null

  if (!projects || !tasks) return <Loading />

  const confirm = () => {
    setTouched(true)
    if (valid) onConfirm({ start, days })
  }
  const pickDay = (d: string) => setStart(d)

  return (
    <div className="flex flex-col gap-4">
      {intro && <p className="text-sm">{intro}</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field id="schedule-start" label="Día de inicio" error={touched && !startOk ? 'Elegí una fecha' : undefined}>
          <Input
            id="schedule-start"
            type="date"
            value={start}
            onChange={(e) => {
              setStart(e.target.value)
              if (isoDateSchema.safeParse(e.target.value).success) setMonth(monthOf(e.target.value))
            }}
          />
        </Field>
        <Field
          id="schedule-days"
          label="Cuántos días dura"
          hint="Días corridos, contando el de inicio"
          error={touched && days === null ? (daysParsed.success || !daysText.trim() ? 'Indicá cuántos días' : daysParsed.error.issues[0].message) : undefined}
        >
          <Input id="schedule-days" type="number" inputMode="numeric" min={1} max={365} value={daysText} onChange={(e) => setDaysText(e.target.value)} />
        </Field>
      </div>

      {valid && (
        <div role="status" className="rounded-lg border border-border p-3 text-sm">
          {hits.length === 0 ? (
            <p className="flex items-center gap-2">
              <CheckCircle2 className="size-4 shrink-0 text-success" aria-hidden />
              Libre: del {formatDateEs(start)} al {formatDateEs(periodEnd(start, days))} no hay nada más.
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              <p className="flex items-center gap-2 font-medium text-warning">
                <AlertTriangle className="size-4 shrink-0" aria-hidden /> Se superpone con:
              </p>
              <ul className="flex list-disc flex-col gap-1 pl-5">
                {hits.map((h) => (
                  <li key={`${h.busy.kind}-${h.busy.id}`}>
                    {h.busy.kind === 'proyecto' ? 'el proyecto' : 'la tarea'} «{h.busy.title}»: {h.days} {h.days === 1 ? 'día' : 'días'} (
                    {h.from === h.to ? `el ${formatDateEs(h.from)}` : `del ${formatDateEs(h.from)} al ${formatDateEs(h.to)}`})
                  </li>
                ))}
              </ul>
              {proposal && (
                <div className="flex flex-wrap items-center gap-2">
                  <span>
                    Sin superponer, podés empezar el <strong>{formatDateEs(proposal)}</strong> (termina el{' '}
                    {formatDateEs(periodEnd(proposal, days))}).
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setStart(proposal)
                      setMonth(monthOf(proposal))
                    }}
                  >
                    Empezar el {formatDateEs(proposal)}
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <MonthCalendar
        month={month}
        onMonthChange={setMonth}
        busy={busy.filter((b) => b.id !== excludeId)}
        selection={valid ? { start, end: periodEnd(start, days) } : startOk ? { start, end: start } : null}
        onPickDay={pickDay}
      />

      {/* Fijos abajo: el calendario es alto y no hace falta desplazarse para guardar. */}
      <div className="sticky -bottom-4 -mx-5 -mb-4 flex flex-wrap justify-end gap-2 border-t border-border bg-card px-5 py-3">
        <Button variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        {onSkip && (
          <Button variant="secondary" onClick={onSkip}>
            Sin fecha por ahora
          </Button>
        )}
        <Button onClick={confirm}>{hits.length > 0 ? 'Guardar igual (superpuesto)' : 'Guardar fechas'}</Button>
      </div>
    </div>
  )
}
