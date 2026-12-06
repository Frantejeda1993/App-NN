import { z } from 'zod'
import { emailKeySchema, idSchema, nameSchema, nullableIsoDate, revSchema, textSchema } from './common'

/** Días que puede ocupar algo en el calendario (tarea o proyecto). */
export const scheduleDaysSchema = z
  .number()
  .int('Días enteros')
  .min(1, 'Al menos 1 día')
  .max(365, 'Como mucho 365 días')

// ---- tasks/{id}: tareas por hacer (Inicio y calendario) ----------------------
export const TaskCommentSchema = z.object({
  id: idSchema,
  by: emailKeySchema,
  /** Momento del comentario, ISO con hora (lo pone el dispositivo). */
  at: z.iso.datetime(),
  text: z.string().trim().min(1, 'Escribí el comentario').max(2000),
})
export type TaskComment = z.infer<typeof TaskCommentSchema>

export const TaskDataSchema = z.object({
  title: nameSchema,
  notes: textSchema,
  done: z.boolean().default(false),
  doneAt: nullableIsoDate,
  doneBy: emailKeySchema.nullable().default(null),
  /** Desde cuándo ocupa el calendario (null = sin fecha). */
  startDate: nullableIsoDate,
  /** Cuántos días dura (null con fecha = 1 día). */
  days: scheduleDaysSchema.nullable().default(null),
  comments: z.array(TaskCommentSchema).max(200, 'Demasiados comentarios').default([]),
  /** Contador de escrituras: las reglas exigen +1 (si otro socio guardó antes, se rechaza). */
  rev: revSchema,
})
export type TaskData = z.infer<typeof TaskDataSchema>
