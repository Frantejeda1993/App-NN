import { Plus, Save } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Field, Input, Textarea } from '@/components/ui/form'
import { TaskDataSchema, type TaskData } from '@/model'

/** Lo que se edita de una tarea en el formulario. */
export type TaskFields = Pick<TaskData, 'title' | 'notes' | 'startDate' | 'startTime' | 'days'>

/**
 * Alta o edición de una tarea: título, notas, fecha, hora y días.
 * La hora solo se guarda si hay fecha. `onSubmit` recibe los campos ya validados;
 * si devuelve `false` el formulario queda abierto (p. ej. falló el guardado).
 */
export function TaskForm({
  label,
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  label: string
  initial?: Partial<TaskFields>
  submitLabel: 'Agregar' | 'Guardar'
  onSubmit: (fields: TaskFields) => boolean
  onCancel: () => void
}) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [notes, setNotes] = useState(initial?.notes ?? '')
  const [startDate, setStartDate] = useState(initial?.startDate ?? '')
  const [startTime, setStartTime] = useState(initial?.startTime ?? '')
  const [days, setDays] = useState(initial?.days ? String(initial.days) : '')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const sending = useRef(false)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (sending.current) return
    if (startTime && !startDate) return setErrors({ startTime: 'Poné una fecha para usar la hora' })
    const parsed = TaskDataSchema.safeParse({
      title,
      notes,
      startDate: startDate || null,
      startTime: startDate && startTime ? startTime : null,
      days: days.trim() ? Number(days) : null,
    })
    if (!parsed.success) {
      const next: Record<string, string> = {}
      for (const i of parsed.error.issues) next[String(i.path[0])] ??= i.message
      return setErrors(next)
    }
    sending.current = true
    try {
      const { title: t, notes: n, startDate: d, startTime: h, days: ds } = parsed.data
      if (onSubmit({ title: t, notes: n, startDate: d, startTime: h, days: d ? ds : null })) setErrors({})
    } finally {
      sending.current = false
    }
  }

  return (
    <form aria-label={label} onSubmit={submit} noValidate className="grid gap-3 sm:grid-cols-[1fr_7rem_6rem]">
      <Field id="task-title" label="Qué hay que hacer" error={errors.title} className="sm:col-span-3">
        <Input
          id="task-title"
          value={title}
          placeholder="Ej.: pedir las placas de la cocina"
          aria-invalid={!!errors.title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </Field>
      <Field id="task-notes" label="Notas (opcional)" error={errors.notes} className="sm:col-span-3">
        <Textarea id="task-notes" className="min-h-16" value={notes} onChange={(e) => setNotes(e.target.value)} />
      </Field>
      <Field id="task-start" label="Fecha (opcional)" error={errors.startDate}>
        <Input id="task-start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
      </Field>
      <Field id="task-time" label="Hora" error={errors.startTime}>
        <Input id="task-time" type="time" value={startTime} aria-invalid={!!errors.startTime} onChange={(e) => setStartTime(e.target.value)} />
      </Field>
      <Field id="task-days" label="Días" error={errors.days}>
        <Input id="task-days" type="number" inputMode="numeric" min={1} max={365} value={days} aria-invalid={!!errors.days} onChange={(e) => setDays(e.target.value)} />
      </Field>
      <div className="flex justify-end gap-2 sm:col-span-3">
        <Button variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit">
          {submitLabel === 'Agregar' ? <Plus /> : <Save />} {submitLabel}
        </Button>
      </div>
    </form>
  )
}
