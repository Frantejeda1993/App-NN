import { CalendarDays, ListTodo, Plus } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Button, buttonVariants } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Card, Field, Input } from '@/components/ui/form'
import { Loading } from '@/components/ui/loading'
import { useData, useMyEmail } from '@/data/DataProvider'
import { useTasks } from '@/data/hooks'
import type { Task } from '@/data/api'
import { notifyError, notifyWrite } from '@/lib/notify'
import { TaskDataSchema } from '@/model'
import { TaskRow } from './TaskRow'

/** Pendientes: primero las que tienen fecha (la más próxima arriba), después las demás por alta. */
function sortPending(a: Task, b: Task): number {
  if (a.startDate && b.startDate) return a.startDate.localeCompare(b.startDate)
  if (a.startDate || b.startDate) return a.startDate ? -1 : 1
  return 0 // ya vienen de la más nueva a la más vieja
}

const DONE_SHOWN = 10

/** Inicio: tareas por hacer (marcar hecha, comentarios); el alta va en un diálogo (botón +). */
export function TasksCard() {
  const tasks = useTasks()
  const [showDone, setShowDone] = useState(false)
  const [adding, setAdding] = useState(false)

  if (!tasks) return <Loading />
  const pending = tasks.filter((t) => !t.done).sort(sortPending)
  const done = tasks
    .filter((t) => t.done)
    .sort((a, b) => (b.doneAt ?? '').localeCompare(a.doneAt ?? ''))
    .slice(0, DONE_SHOWN)

  return (
    <Card>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-semibold">
          <ListTodo className="size-4 text-primary" aria-hidden /> Tareas por hacer
        </h2>
        <div className="flex items-center gap-2">
          <Link to="/calendario" className={buttonVariants({ size: 'sm', variant: 'outline' })}>
            <CalendarDays /> Calendario
          </Link>
          <Button size="sm" className="px-2.5" aria-label="Nueva tarea" title="Nueva tarea" onClick={() => setAdding(true)}>
            <Plus />
          </Button>
        </div>
      </div>
      <Dialog open={adding} onClose={() => setAdding(false)} title="Nueva tarea" className="sm:max-w-lg">
        <NewTaskForm onDone={() => setAdding(false)} />
      </Dialog>
      {pending.length === 0 ? (
        <p className="text-sm text-muted-foreground">No hay tareas pendientes.</p>
      ) : (
        <ul aria-label="Tareas pendientes" className="flex flex-col divide-y divide-border">
          {pending.map((t) => (
            <TaskRow key={t.id} task={t} />
          ))}
        </ul>
      )}
      {done.length > 0 && (
        <div className="mt-3">
          <Button size="sm" variant="ghost" aria-expanded={showDone} onClick={() => setShowDone((v) => !v)}>
            {showDone ? 'Ocultar las hechas' : `Ver las hechas (${done.length === DONE_SHOWN ? `últimas ${DONE_SHOWN}` : done.length})`}
          </Button>
          {showDone && (
            <ul aria-label="Tareas hechas" className="mt-1 flex flex-col divide-y divide-border">
              {done.map((t) => (
                <TaskRow key={t.id} task={t} />
              ))}
            </ul>
          )}
        </div>
      )}
    </Card>
  )
}

function NewTaskForm({ onDone }: { onDone: () => void }) {
  const api = useData()
  const me = useMyEmail()
  const [title, setTitle] = useState('')
  const [startDate, setStartDate] = useState('')
  const [days, setDays] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const creating = useRef(false)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (creating.current) return
    const parsed = TaskDataSchema.safeParse({
      title,
      startDate: startDate || null,
      days: days.trim() ? Number(days) : null,
    })
    if (!parsed.success) {
      const next: Record<string, string> = {}
      for (const i of parsed.error.issues) next[String(i.path[0])] ??= i.message
      return setErrors(next)
    }
    creating.current = true
    try {
      notifyWrite(api.createTask(parsed.data, me), 'Tarea agregada')
      setTitle('')
      setStartDate('')
      setDays('')
      setErrors({})
      onDone()
    } catch (err) {
      notifyError(err)
    } finally {
      creating.current = false
    }
  }

  return (
    <form aria-label="Nueva tarea" onSubmit={submit} noValidate className="grid gap-3 sm:grid-cols-[1fr_7rem]">
      <Field id="task-title" label="Qué hay que hacer" error={errors.title} className="sm:col-span-2">
        <Input
          id="task-title"
          value={title}
          placeholder="Ej.: pedir las placas de la cocina"
          aria-invalid={!!errors.title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </Field>
      <Field id="task-start" label="Fecha (opcional)" error={errors.startDate}>
        <Input id="task-start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
      </Field>
      <Field id="task-days" label="Días" error={errors.days}>
        <Input id="task-days" type="number" inputMode="numeric" min={1} max={365} value={days} aria-invalid={!!errors.days} onChange={(e) => setDays(e.target.value)} />
      </Field>
      <div className="flex justify-end gap-2 sm:col-span-2">
        <Button variant="outline" onClick={onDone}>
          Cancelar
        </Button>
        <Button type="submit">
          <Plus /> Agregar
        </Button>
      </div>
    </form>
  )
}
