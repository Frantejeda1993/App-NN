import { ChevronLeft, ChevronRight, FolderKanban, ListTodo } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { busyOn, monthGrid, monthLabel, shiftMonth, type Busy } from '@/domain/calendar'
import { formatDateEs, todayIso } from '@/domain/dates'
import { cn } from '@/lib/utils'

const WEEKDAYS = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do']
const MAX_PER_DAY = 3

/** Ícono + texto del tipo: la diferencia nunca va solo por color. */
export function BusyIcon({ kind, className }: { kind: Busy['kind']; className?: string }) {
  const Icon = kind === 'proyecto' ? FolderKanban : ListTodo
  return <Icon className={cn('size-3 shrink-0', className)} aria-hidden />
}

/**
 * Grilla de un mes (lunes a domingo) con lo que ocupa cada día. Con `selection`
 * marca un período (el que se está eligiendo); con `onPickDay` cada día es un botón.
 */
export function MonthCalendar({
  month,
  onMonthChange,
  busy,
  selection,
  onPickDay,
}: {
  month: string
  onMonthChange: (month: string) => void
  busy: Busy[]
  selection?: { start: string; end: string } | null
  onPickDay?: (date: string) => void
}) {
  const today = todayIso()
  const label = monthLabel(month)
  const inSelection = (d: string) => !!selection && selection.start <= d && d <= selection.end

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <Button size="icon" variant="ghost" aria-label="Mes anterior" onClick={() => onMonthChange(shiftMonth(month, -1))}>
          <ChevronLeft />
        </Button>
        <p className="font-semibold first-letter:uppercase" aria-live="polite">
          {label}
        </p>
        <Button size="icon" variant="ghost" aria-label="Mes siguiente" onClick={() => onMonthChange(shiftMonth(month, 1))}>
          <ChevronRight />
        </Button>
      </div>
      <table aria-label={`Calendario de ${label}`} className="w-full table-fixed border-collapse text-xs">
        <thead>
          <tr>
            {WEEKDAYS.map((d) => (
              <th key={d} scope="col" className="pb-1 font-medium text-muted-foreground">
                {d}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {monthGrid(month).map((week) => (
            <tr key={week[0].date}>
              {week.map(({ date, inMonth }) => {
                const items = busyOn(date, busy)
                const selected = inSelection(date)
                const dayNumber = Number(date.slice(8))
                return (
                  <td
                    key={date}
                    aria-label={`${formatDateEs(date)}${selected ? ' (elegido)' : ''}${items.length ? `: ${items.map((b) => b.title).join(', ')}` : ''}`}
                    className={cn(
                      'h-16 border border-border p-0.5 align-top sm:h-20 sm:p-1',
                      !inMonth && 'bg-muted/40 text-muted-foreground',
                      selected && 'bg-primary/10 outline-2 -outline-offset-2 outline-primary bw:bg-transparent',
                    )}
                  >
                    {onPickDay ? (
                      <button
                        type="button"
                        onClick={() => onPickDay(date)}
                        aria-label={`Elegir el ${formatDateEs(date)}`}
                        className={cn(
                          'rounded px-1 tabular-nums hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                          date === today && 'font-bold underline',
                        )}
                      >
                        {dayNumber}
                      </button>
                    ) : (
                      <span className={cn('px-1 tabular-nums', date === today && 'font-bold underline')}>{dayNumber}</span>
                    )}
                    <ul className="mt-0.5 flex flex-col gap-0.5">
                      {items.slice(0, MAX_PER_DAY).map((b) => (
                        <li
                          key={`${b.kind}-${b.id}`}
                          title={b.title}
                          className={cn(
                            'flex items-center gap-0.5 truncate rounded px-0.5 leading-4',
                            b.kind === 'proyecto' ? 'bg-primary/12 text-primary' : 'bg-secondary text-secondary-foreground',
                            b.done && 'line-through opacity-60',
                            'bw:bg-transparent bw:text-foreground bw:ring-1 bw:ring-current',
                          )}
                        >
                          <BusyIcon kind={b.kind} />
                          <span className="hidden truncate sm:inline">{b.title}</span>
                        </li>
                      ))}
                      {items.length > MAX_PER_DAY && <li className="px-0.5 text-muted-foreground">+{items.length - MAX_PER_DAY}</li>}
                    </ul>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <BusyIcon kind="proyecto" /> Proyecto
        </span>
        <span className="flex items-center gap-1">
          <BusyIcon kind="tarea" /> Tarea
        </span>
        <span>Tachado: hecho o cerrado</span>
      </p>
    </div>
  )
}
