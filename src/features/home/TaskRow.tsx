import { CalendarDays, MessageSquare, Pencil, Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/form'
import { useData, useMyEmail } from '@/data/DataProvider'
import { useAllMembers } from '@/data/hooks'
import type { Task } from '@/data/api'
import { periodEnd } from '@/domain/calendar'
import { formatDateEs, todayIso } from '@/domain/dates'
import { newLocalId } from '@/domain/quoteLifecycle'
import { ScheduleDialog } from '@/features/calendar/ScheduleDialog'
import { notifyError, notifyWrite } from '@/lib/notify'
import { TaskCommentSchema, TaskDataSchema, type TaskData } from '@/model'
import { cn } from '@/lib/utils'
import { TaskForm } from './TaskForm'

/** Una tarea: marcar hecha, editar, borrar, fechas y comentarios. */
export function TaskRow({ task }: { task: Task }) {
  const api = useData()
  const me = useMyEmail()
  const members = useAllMembers()
  const [open, setOpen] = useState(false)
  const [comment, setComment] = useState('')
  const [commentError, setCommentError] = useState<string | null>(null)
  const [scheduling, setScheduling] = useState(false)
  const [editing, setEditing] = useState(false)
  const name = (email: string | null) => (email ? (members?.find((m) => m.email === email)?.name ?? email) : '')
  const checkboxId = `task-${task.id}`

  /** Guarda la tarea completa con el `rev` que se está viendo (si otro guardó antes, se rechaza). */
  const save = (patch: Partial<TaskData>, message: string | null) => {
    try {
      const next = TaskDataSchema.parse({ ...task, ...patch })
      const res = api.updateTask(task.id, next, me)
      // Sin mensaje (marcar, comentar): solo avisa si falla (p. ej. otro socio la cambió antes).
      if (message) notifyWrite(res, message)
      else res.committed.catch((e) => notifyError(e))
      return true
    } catch (e) {
      notifyError(e)
      return false
    }
  }

  const toggleDone = () =>
    save(task.done ? { done: false, doneAt: null, doneBy: null } : { done: true, doneAt: todayIso(), doneBy: me }, null)

  const addComment = (e: FormEvent) => {
    e.preventDefault()
    const parsed = TaskCommentSchema.safeParse({ id: newLocalId(), by: me, at: new Date().toISOString(), text: comment })
    if (!parsed.success) return setCommentError(parsed.error.issues[0].message)
    if (save({ comments: [...task.comments, parsed.data] }, null)) {
      setComment('')
      setCommentError(null)
    }
  }

  const remove = () => {
    if (!window.confirm(`¿Eliminar la tarea "${task.title}"? No se puede deshacer.`)) return
    notifyWrite(api.deleteTask(task.id), 'Tarea eliminada')
  }

  const range = task.startDate
    ? task.days && task.days > 1
      ? `${formatDateEs(task.startDate)} → ${formatDateEs(periodEnd(task.startDate, task.days))}`
      : formatDateEs(task.startDate)
    : null
  const when = range && task.startTime ? `${range} · ${task.startTime} h` : range

  return (
    <li className="py-2">
      <div className="flex flex-wrap items-start gap-x-3 gap-y-1">
        <input
          id={checkboxId}
          type="checkbox"
          checked={task.done}
          onChange={toggleDone}
          className="mt-0.5 size-5 shrink-0 accent-primary"
        />
        <div className="min-w-0 flex-1">
          <label htmlFor={checkboxId} className={cn('cursor-pointer text-sm font-medium', task.done && 'text-muted-foreground line-through')}>
            {task.title}
          </label>
          <p className="text-xs text-muted-foreground">
            {when && <span className="tabular-nums">{when}</span>}
            {when && task.done && ' · '}
            {task.done && `Hecha${task.doneBy ? ` por ${name(task.doneBy)}` : ''}${task.doneAt ? ` el ${formatDateEs(task.doneAt)}` : ''}`}
          </p>
        </div>
        <Button size="sm" variant="ghost" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          <MessageSquare /> {task.comments.length > 0 ? `Comentarios (${task.comments.length})` : 'Comentar'}
        </Button>
        <div className="flex">
          <Button size="sm" variant="ghost" className="px-2" aria-label={`Editar ${task.title}`} title="Editar" onClick={() => setEditing(true)}>
            <Pencil />
          </Button>
          <Button size="sm" variant="ghost" className="px-2 text-destructive" aria-label={`Eliminar ${task.title}`} title="Eliminar" onClick={remove}>
            <Trash2 />
          </Button>
        </div>
      </div>

      {open && (
        <div className="mt-2 flex flex-col gap-2 pl-8">
          {task.notes && <p className="whitespace-pre-wrap text-sm">{task.notes}</p>}
          {task.comments.length > 0 && (
            <ul aria-label={`Comentarios de ${task.title}`} className="flex flex-col gap-1.5">
              {task.comments.map((c) => (
                <li key={c.id} className="rounded-lg bg-muted/60 px-3 py-2 text-sm">
                  <p className="text-xs text-muted-foreground">
                    {name(c.by)} · {formatDateEs(c.at.slice(0, 10))}
                  </p>
                  <p className="whitespace-pre-wrap">{c.text}</p>
                </li>
              ))}
            </ul>
          )}
          <form aria-label={`Comentar ${task.title}`} onSubmit={addComment} noValidate className="flex flex-col gap-2">
            <label htmlFor={`${checkboxId}-comment`} className="sr-only">
              Comentario
            </label>
            <Textarea
              id={`${checkboxId}-comment`}
              className="min-h-16"
              value={comment}
              placeholder="Escribí un comentario"
              aria-invalid={!!commentError}
              aria-describedby={commentError ? `${checkboxId}-comment-error` : undefined}
              onChange={(e) => setComment(e.target.value)}
            />
            {commentError && (
              <p id={`${checkboxId}-comment-error`} role="alert" className="text-xs font-medium text-destructive">
                {commentError}
              </p>
            )}
            <Button type="submit" size="sm" className="self-end">
              Comentar
            </Button>
          </form>
          {/* Agendar viendo el calendario (lo ocupado y lo libre) queda acá. */}
          {!task.done && (
            <div className="flex flex-wrap gap-1 border-t border-border pt-2">
              <Button size="sm" variant="ghost" onClick={() => setScheduling(true)}>
                <CalendarDays /> {task.startDate ? 'Cambiar fechas' : 'Agendar'}
              </Button>
            </div>
          )}
        </div>
      )}

      <Dialog open={editing} onClose={() => setEditing(false)} title="Editar tarea" className="sm:max-w-lg">
        {editing && (
          <TaskForm
            label={`Editar ${task.title}`}
            submitLabel="Guardar"
            initial={task}
            onCancel={() => setEditing(false)}
            onSubmit={(fields) => {
              const ok = save(fields, 'Tarea guardada')
              if (ok) setEditing(false)
              return ok
            }}
          />
        )}
      </Dialog>

      <ScheduleDialog
        open={scheduling}
        title={`Fechas de «${task.title}»`}
        initial={{ start: task.startDate ?? undefined, days: task.days ?? (task.startDate ? 1 : undefined) }}
        excludeId={task.id}
        onCancel={() => setScheduling(false)}
        onSkip={() => {
          setScheduling(false)
          if (task.startDate) save({ startDate: null, startTime: null, days: null }, 'Tarea sin fecha')
        }}
        onConfirm={({ start, days }) => {
          setScheduling(false)
          save({ startDate: start, days }, 'Fechas guardadas')
        }}
      />
    </li>
  )
}
