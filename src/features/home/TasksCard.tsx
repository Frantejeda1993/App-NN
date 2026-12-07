import { CalendarDays, ListTodo, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, buttonVariants } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Card } from '@/components/ui/form'
import { Loading } from '@/components/ui/loading'
import { useData, useMyEmail } from '@/data/DataProvider'
import { useTasks } from '@/data/hooks'
import type { Task } from '@/data/api'
import { notifyError, notifyWrite } from '@/lib/notify'
import { TaskForm } from './TaskForm'
import { TaskRow } from './TaskRow'

/** Pendientes: primero las que tienen fecha (la más próxima arriba, sin hora antes que con hora), después las demás por alta. */
function sortPending(a: Task, b: Task): number {
  if (a.startDate && b.startDate) return a.startDate.localeCompare(b.startDate) || (a.startTime ?? '').localeCompare(b.startTime ?? '')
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
  return (
    <TaskForm
      label="Nueva tarea"
      submitLabel="Agregar"
      onCancel={onDone}
      onSubmit={(fields) => {
        try {
          notifyWrite(api.createTask(fields, me), 'Tarea agregada')
          onDone()
          return true
        } catch (err) {
          notifyError(err)
          return false
        }
      }}
    />
  )
}
