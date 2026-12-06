import { ArrowLeft } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/form'
import { Loading } from '@/components/ui/loading'
import { useProjects, useTasks } from '@/data/hooks'
import { busyPeriods, monthOf } from '@/domain/calendar'
import { formatDateEs, todayIso } from '@/domain/dates'
import { BusyIcon, MonthCalendar } from './MonthCalendar'

/** `/calendario`: proyectos agendados y tareas con fecha. */
export function CalendarPage() {
  const projects = useProjects()
  const tasks = useTasks()
  const today = todayIso()
  const [month, setMonth] = useState(monthOf(today))
  const busy = useMemo(() => (projects && tasks ? busyPeriods(projects, tasks) : null), [projects, tasks])

  if (!busy) return <Loading />
  const upcoming = busy.filter((b) => !b.done && b.end >= today)

  return (
    <section className="flex max-w-5xl flex-col gap-4">
      <Link to="/" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Inicio
      </Link>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Calendario</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Proyectos con fechas (se agendan al aceptar el presupuesto o desde la ficha del proyecto) y tareas con fecha.
        </p>
      </div>
      <Card>
        <MonthCalendar month={month} onMonthChange={setMonth} busy={busy} />
      </Card>
      <Card>
        <h2 className="mb-2 font-semibold">Lo que viene</h2>
        {upcoming.length === 0 ? (
          <p className="text-sm text-muted-foreground">No hay nada agendado de hoy en adelante.</p>
        ) : (
          <ul aria-label="Lo que viene" className="flex flex-col divide-y divide-border text-sm">
            {upcoming.map((b) => (
              <li key={`${b.kind}-${b.id}`} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span className="flex items-center gap-2">
                  <BusyIcon kind={b.kind} className="size-4" />
                  <span className="sr-only">{b.kind === 'proyecto' ? 'Proyecto:' : 'Tarea:'}</span>
                  {b.kind === 'proyecto' ? (
                    <Link to={`/proyectos/${b.id}`} className="font-medium text-primary hover:underline">
                      {b.title}
                    </Link>
                  ) : (
                    <span className="font-medium">{b.title}</span>
                  )}
                </span>
                <span className="tabular-nums text-muted-foreground">
                  {b.start === b.end ? formatDateEs(b.start) : `${formatDateEs(b.start)} → ${formatDateEs(b.end)}`}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </section>
  )
}
