import { CalendarDays } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import type { Project } from '@/data/api'
import { periodEnd } from '@/domain/calendar'
import { formatDateEs } from '@/domain/dates'
import { ScheduleDialog } from '@/features/calendar/ScheduleDialog'
import type { ProjectData } from '@/model'

/** Ficha del proyecto: sus fechas en el calendario (agendar, cambiar o quitar). */
export function ProjectSchedule({
  project,
  disabled,
  onSave,
}: {
  project: Project
  disabled?: boolean
  onSave: (patch: Partial<ProjectData>, message: string) => boolean
}) {
  const [open, setOpen] = useState(false)
  const { scheduleStart: start, scheduleDays: days } = project

  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <CalendarDays className="size-4 text-muted-foreground" aria-hidden />
      <span>
        {start ? (
          <>
            Calendario: del <span className="tabular-nums">{formatDateEs(start)}</span> al{' '}
            <span className="tabular-nums">{formatDateEs(periodEnd(start, days))}</span> ({days ?? 1} {(days ?? 1) === 1 ? 'día' : 'días'})
          </>
        ) : (
          <span className="text-muted-foreground">Sin fechas en el calendario</span>
        )}
      </span>
      <Button
        size="sm"
        variant="outline"
        disabled={disabled}
        title={disabled ? 'Guardá o cancelá la edición para cambiar las fechas' : undefined}
        onClick={() => setOpen(true)}
      >
        {start ? 'Cambiar fechas' : 'Agendar'}
      </Button>
      <ScheduleDialog
        open={open}
        title={`¿Cuándo se hace «${project.title}»?`}
        initial={{ start: start ?? undefined, days: days ?? undefined }}
        excludeId={project.id}
        onCancel={() => setOpen(false)}
        onSkip={
          start
            ? () => {
                setOpen(false)
                onSave({ scheduleStart: null, scheduleDays: null }, 'Fechas quitadas del calendario')
              }
            : undefined
        }
        onConfirm={(s) => {
          setOpen(false)
          onSave({ scheduleStart: s.start, scheduleDays: s.days }, 'Fechas guardadas')
        }}
      />
    </div>
  )
}
