import { z } from 'zod'
import {
  SharesSchema,
  idSchema,
  nameSchema,
  nonNegativeCentsSchema,
  nullableId,
  nullableIsoDate,
  revSchema,
  textSchema,
  isoDateSchema,
} from './common'
import { scheduleDaysSchema } from './tasks'

// ---- members/{email} (solo lectura desde la app; se crean en la consola) ----
// `admin` entra y trabaja en la app, pero no es socio: no participa de los repartos,
// los saldos ni los selectores de «quién pagó». Sin `role` = socio.
export const MEMBER_ROLES = ['socio', 'admin'] as const
export type MemberRole = (typeof MEMBER_ROLES)[number]

export const MemberDataSchema = z.object({
  name: nameSchema,
  active: z.boolean(),
  role: z.enum(MEMBER_ROLES).default('socio'),
})
export type MemberData = z.infer<typeof MemberDataSchema>

// ---- userPrefs/{email}: preferencias de cada usuario (solo las ve y cambia él) ----
export const UserPrefsSchema = z.object({
  /** Versión del tour de la app que ya vio (0 = nunca). */
  tourSeenVersion: z.number().int().min(0).max(1000).default(0),
})
export type UserPrefs = z.infer<typeof UserPrefsSchema>

// ---- settings/workshop -------------------------------------------------------
export const WorkshopSettingsSchema = z.object({
  name: nameSchema.default('Taller NN'),
  taxId: z.string().max(50).default(''),
  address: z.string().max(300).default(''),
  phone: z.string().max(50).default(''),
  email: z.union([z.email(), z.literal('')]).default(''),
  logoUrl: z.string().max(2000).default(''),
  /** Condiciones de pago / plazo por defecto en el PDF. */
  defaultQuoteTerms: textSchema,
  /** Observaciones por defecto en el PDF (garantía, qué no incluye…). */
  defaultQuoteNotes: textSchema,
  quoteValidityDays: z.number().int().min(1).max(365).default(15),
  /** Alerta si un cliente activo lleva más de N días sin contacto. */
  contactAlertDays: z.number().int().min(1).max(365).default(14),
  /** Participación con la que arranca un proyecto nuevo; null = partes iguales. */
  defaultShares: SharesSchema.nullable().default(null),
})
export type WorkshopSettings = z.infer<typeof WorkshopSettingsSchema>

// ---- clients -----------------------------------------------------------------
export const ClientDataSchema = z.object({
  name: nameSchema,
  phone: z.string().max(50).default(''),
  email: z.union([z.email(), z.literal('')]).default(''),
  address: z.string().max(300).default(''),
  /** De dónde llegó: Wallapop, recomendación, Instagram… */
  source: z.string().max(100).default(''),
  notes: textSchema,
  /** Seguimiento activo: si está apagado no genera alertas de contacto. */
  followUp: z.boolean().default(true),
  /** Fecha del último contacto (se actualiza al registrar uno). */
  lastContactAt: nullableIsoDate,
  /** Próxima fecha a contactar (alerta). */
  nextContactAt: nullableIsoDate,
})
export type ClientData = z.infer<typeof ClientDataSchema>

// ---- clients/{id}/contacts ---------------------------------------------------
export const CONTACT_CHANNELS = ['whatsapp', 'llamada', 'email', 'presencial', 'otro'] as const
export const ContactDataSchema = z.object({
  date: isoDateSchema,
  channel: z.enum(CONTACT_CHANNELS),
  note: textSchema,
  projectId: nullableId,
})
export type ContactData = z.infer<typeof ContactDataSchema>

// ---- projects ----------------------------------------------------------------
export const PROJECT_STATUSES = [
  'pendiente',
  'en_proceso',
  'entregado',
  'finalizado',
  'cobrado',
  'cancelado',
  'archivado',
] as const
export type ProjectStatus = (typeof PROJECT_STATUSES)[number]

export const ProjectDataSchema = z.object({
  clientId: idSchema,
  title: nameSchema,
  summary: textSchema,
  status: z.enum(PROJECT_STATUSES).default('pendiente'),
  requestedAt: nullableIsoDate,
  quotedAt: nullableIsoDate,
  promisedDeliveryAt: nullableIsoDate,
  deliveredAt: nullableIsoDate,
  /** Participación en la ganancia: socios (email) + "taller", suma 100 %. */
  shares: SharesSchema,
  notes: textSchema,
  acceptedQuoteId: nullableId,
  /** Gastos estimados del proyecto (para comparar con los reales). */
  estimatedCostCents: nonNegativeCentsSchema.nullable().default(null),
  /** Calendario: día en que se empieza a trabajar (null = sin agendar). */
  scheduleStart: nullableIsoDate,
  /** Calendario: cuántos días ocupa desde `scheduleStart`. */
  scheduleDays: scheduleDaysSchema.nullable().default(null),
  /** Contador de escrituras: las reglas exigen +1 (si otro socio guardó antes, se rechaza). */
  rev: revSchema,
})
export type ProjectData = z.infer<typeof ProjectDataSchema>
