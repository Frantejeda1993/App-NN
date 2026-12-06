import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  type DocumentSnapshot,
  type Firestore,
} from 'firebase/firestore'
import { toast } from 'sonner'
import type { z } from 'zod'
import {
  COLLECTIONS,
  ClientDataSchema,
  ContactDataSchema,
  BoxDataSchema,
  EdgeBandingDataSchema,
  HardwareDataSchema,
  MaterialDataSchema,
  ServiceRatesSchema,
  TemplateDataSchema,
  TaskDataSchema,
  GeneralExpenseDataSchema,
  MemberDataSchema,
  MovementBaseSchema,
  MovementControlSchema,
  OpeningBalancesSchema,
  ProjectDataSchema,
  QuoteDataSchema,
  SETTINGS_DOCS,
  WorkshopSettingsSchema,
  type AuditFields,
  type Stored,
  UserPrefsSchema,
} from '@/model'
import { distributionMovements } from '@/domain/distribution'
import { byCreatedDesc, byDateDesc, byMovementDesc, byName, type DataApi } from './api'
import {
  addContact,
  createDocument,
  createMovement,
  createMovements,
  createPurchaseExpense,
  deleteMovement,
  updateDocument,
  updateMovement,
  updateWithRev,
  type RevUpdate,
} from './repo'

const StoredMovementSchema = MovementBaseSchema.extend(MovementControlSchema.shape)

/**
 * Convierte un documento en datos validados + auditoría + id. Un documento que
 * no pasa el esquema se omite (y se avisa en consola) en lugar de romper la UI.
 */
function toStored<S extends z.ZodType>(schema: S, snap: DocumentSnapshot): Stored<z.output<S>> | null {
  // 'estimate': las escrituras locales aún sin confirmar tienen fecha estimada.
  const raw = snap.data({ serverTimestamps: 'estimate' })
  if (!raw) return null
  const parsed = schema.safeParse(raw)
  if (!parsed.success) {
    // Solo campos y códigos de error, nunca los valores (pueden ser datos personales).
    const issues = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.code}`)
    console.warn(`Documento inválido en ${snap.ref.parent.id}`, issues)
    return null
  }
  const audit: AuditFields = {
    createdBy: raw.createdBy,
    createdAt: raw.createdAt,
    updatedBy: raw.updatedBy,
    updatedAt: raw.updatedAt,
  }
  return { ...(parsed.data as object), ...audit, id: snap.id } as Stored<z.output<S>>
}

// Si una lectura falla (sin permiso, socio desactivado…) se avisa en pantalla en
// lugar de quedar "Cargando…" sin explicación.
const onError = (what: string) => (err: Error) => {
  console.error(`Error leyendo ${what}`, err)
  const code = (err as { code?: string }).code
  toast.error(
    code === 'permission-denied'
      ? `Sin acceso a ${what}. Si te desactivaron como socio, pedí que te vuelvan a habilitar.`
      : `No se pudieron cargar ${what}. Revisá la conexión y recargá.`,
    { id: `read-error-${what}` },
  )
}

/**
 * Un documento ilegible queda fuera de listas y saldos: se avisa en pantalla
 * (sin valores, solo cuántos) para que se corrija en la consola.
 */
function warnUnreadable(total: number, read: number, what: string, effect: string) {
  const n = total - read
  if (n <= 0) return
  toast.warning(
    `${n} ${what} con datos inválidos no se ${n > 1 ? 'muestran' : 'muestra'}${effect}. Revisalos en la consola de Firebase.`,
    { id: `unreadable-${what}`, duration: Infinity },
  )
}

/**
 * Colección completa en tiempo real, validada y ordenada por nombre. Los
 * documentos ilegibles se avisan en pantalla (`items`: «cliente(s)», …).
 */
function watchList<S extends z.ZodType>(
  db: Firestore,
  path: string,
  schema: S,
  names: { what: string; items: string },
  cb: (items: Stored<z.output<S>>[]) => void,
) {
  return onSnapshot(
    collection(db, path),
    (snap) => {
      const list = snap.docs.map((d) => toStored(schema, d)).filter((x) => x !== null)
      warnUnreadable(snap.size, list.length, names.items, '')
      cb(list.sort((a, b) => byName(a as unknown as { name: string }, b as unknown as { name: string })))
    },
    onError(names.what),
  )
}

/** Documentos de ajustes: si existen se sabe por la propia lectura en vivo (sirve sin conexión). */
type SettingsDoc = (typeof SETTINGS_DOCS)[keyof typeof SETTINGS_DOCS]

export function createFirestoreDataApi(db: Firestore): DataApi {
  // Lo último que dijo la lectura en vivo de cada documento de ajustes. Sin leer
  // todavía se crea (las pantallas siempre leen antes de guardar); después del
  // primer guardado la escritura local ya lo marca como existente.
  const exists = new Map<SettingsDoc, boolean>()
  const saveSettings = <S extends z.ZodType>(id: SettingsDoc, schema: S, next: z.output<S>, by: string) =>
    exists.get(id)
      ? updateDocument(db, COLLECTIONS.settings, id, schema, next, by)
      : createDocument(db, COLLECTIONS.settings, schema, next as z.input<S>, by, id)

  return {
    watchClients: (cb) => watchList(db, COLLECTIONS.clients, ClientDataSchema, { what: 'clientes', items: 'cliente(s)' }, cb),

    watchClient(id, cb) {
      return onSnapshot(doc(db, COLLECTIONS.clients, id), (snap) => cb(toStored(ClientDataSchema, snap)), onError('cliente'))
    },

    watchContacts(clientId, cb) {
      return onSnapshot(
        collection(db, COLLECTIONS.clients, clientId, COLLECTIONS.contacts),
        (snap) => {
          const list = snap.docs.map((d) => toStored(ContactDataSchema, d)).filter((c) => c !== null)
          cb(list.sort(byDateDesc))
        },
        onError('contactos'),
      )
    },

    watchMembers(cb) {
      return onSnapshot(
        collection(db, COLLECTIONS.members),
        (snap) => {
          const list = snap.docs.flatMap((d) => {
            const parsed = MemberDataSchema.safeParse(d.data())
            return parsed.success ? [{ email: d.id, ...parsed.data }] : []
          })
          cb(list.sort(byName))
        },
        onError('socios'),
      )
    },

    watchWorkshopSettings(cb) {
      return onSnapshot(
        doc(db, COLLECTIONS.settings, SETTINGS_DOCS.workshop),
        (snap) => {
          const raw = snap.data() ?? {}
          let parsed = WorkshopSettingsSchema.safeParse(raw)
          // Un reparto por defecto inválido no debe borrar el resto de los ajustes.
          if (!parsed.success) parsed = WorkshopSettingsSchema.safeParse({ ...raw, defaultShares: null })
          exists.set(SETTINGS_DOCS.workshop, snap.exists())
          cb({
            settings: parsed.success ? parsed.data : WorkshopSettingsSchema.parse({}),
            exists: snap.exists(),
          })
        },
        onError('ajustes'),
      )
    },

    watchProjects(cb) {
      return onSnapshot(
        collection(db, COLLECTIONS.projects),
        (snap) => {
          const list = snap.docs.map((d) => toStored(ProjectDataSchema, d)).filter((p) => p !== null)
          // Un proyecto ilegible haría que su ganancia vaya entera al taller en el panel.
          warnUnreadable(snap.size, list.length, 'proyecto(s)', ' (su ganancia se asigna al taller)')
          cb(list.sort(byCreatedDesc))
        },
        onError('proyectos'),
      )
    },

    watchProject(id, cb) {
      return onSnapshot(doc(db, COLLECTIONS.projects, id), (snap) => cb(toStored(ProjectDataSchema, snap)), onError('proyecto'))
    },

    watchBoxes: (cb) => watchList(db, COLLECTIONS.boxes, BoxDataSchema, { what: 'cajas', items: 'caja(s)' }, cb),

    createBox(input, by) {
      return createDocument(db, COLLECTIONS.boxes, BoxDataSchema, input, by)
    },

    updateBox(id, next, by) {
      return updateDocument(db, COLLECTIONS.boxes, id, BoxDataSchema, next, by)
    },

    watchQuotes(cb) {
      return onSnapshot(
        collection(db, COLLECTIONS.quotes),
        (snap) => {
          const list = snap.docs.map((d) => toStored(QuoteDataSchema, d)).filter((q) => q !== null)
          warnUnreadable(snap.size, list.length, 'presupuesto(s)', ' ni cuentan en el panel')
          cb(list.sort(byCreatedDesc))
        },
        onError('presupuestos'),
      )
    },

    watchQuote(id, cb) {
      return onSnapshot(doc(db, COLLECTIONS.quotes, id), (snap) => cb(toStored(QuoteDataSchema, snap)), onError('presupuesto'))
    },

    createQuote: (input, by) => createDocument(db, COLLECTIONS.quotes, QuoteDataSchema, input, by),
    updateQuote(id, next, by, project) {
      const updates: RevUpdate<z.ZodType>[] = [{ collectionPath: COLLECTIONS.quotes, id, schema: QuoteDataSchema, next }]
      if (project) updates.push({ collectionPath: COLLECTIONS.projects, id: project.id, schema: ProjectDataSchema, next: project.next })
      return updateWithRev(db, by, updates)
    },
    deleteQuote(id) {
      const committed = deleteDoc(doc(db, COLLECTIONS.quotes, id))
      committed.catch(() => {})
      return { id, committed }
    },

    watchGeneralExpenses: (cb) =>
      watchList(db, COLLECTIONS.generalExpenses, GeneralExpenseDataSchema, { what: 'gastos generales', items: 'gasto(s) general(es)' }, cb),

    createGeneralExpense(input, by) {
      return createDocument(db, COLLECTIONS.generalExpenses, GeneralExpenseDataSchema, input, by)
    },

    updateGeneralExpense(id, next, by) {
      return updateDocument(db, COLLECTIONS.generalExpenses, id, GeneralExpenseDataSchema, next, by)
    },

    watchMovements(cb) {
      return onSnapshot(
        collection(db, COLLECTIONS.movements),
        (snap) => {
          // Lectura tolerante (sin reglas cruzadas): un movimiento viejo o editado a
          // mano en la consola se sigue viendo y se puede corregir.
          const list = snap.docs.map((d) => toStored(StoredMovementSchema, d)).filter((m) => m !== null)
          // Un movimiento ilegible quedaría fuera de saldos y totales: se avisa.
          const unreadable = snap.size - list.length
          if (unreadable > 0) {
            toast.warning(
              `${unreadable} movimiento${unreadable > 1 ? 's' : ''} con datos inválidos no se cuenta${unreadable > 1 ? 'n' : ''} en los saldos. Revisalos en la consola de Firebase.`,
              { id: 'unreadable-movements', duration: Infinity },
            )
          }
          cb(list.sort(byMovementDesc))
        },
        onError('movimientos'),
      )
    },

    watchMovementHistory(movementId, cb) {
      return onSnapshot(
        query(collection(db, COLLECTIONS.auditLog), where('entityId', '==', movementId)),
        (snap) => {
          const entries = snap.docs.map((d) => {
            const x = d.data({ serverTimestamps: 'estimate' })
            return {
              id: d.id,
              version: x.version,
              action: x.action,
              before: x.before ?? null,
              after: x.after ?? {},
              by: x.by,
              at: x.at?.toDate?.() ?? null,
              reason: typeof x.reason === 'string' ? x.reason : '',
            }
          })
          cb(entries.sort((a, b) => a.version - b.version))
        },
        onError('historial'),
      )
    },

    createMovement(input, by) {
      return createMovement(db, input, by)
    },

    createMovements(inputs, by) {
      return createMovements(db, inputs, by)
    },

    createDistribution(input, by) {
      return createMovements(db, distributionMovements(input), by)
    },

    createPurchaseExpense(input, quote, by) {
      return createPurchaseExpense(db, input, quote, by)
    },

    updateMovement(current, next, by, reason) {
      return updateMovement(db, current, next, by, reason)
    },

    deleteMovement(current, reason, by) {
      return deleteMovement(db, current, reason, by)
    },

    createProject(input, by) {
      return createDocument(db, COLLECTIONS.projects, ProjectDataSchema, input, by)
    },

    updateProject(id, next, by) {
      return updateWithRev(db, by, [{ collectionPath: COLLECTIONS.projects, id, schema: ProjectDataSchema, next }])
    },

    createClient(input, by) {
      return createDocument(db, COLLECTIONS.clients, ClientDataSchema, input, by)
    },

    updateClient(id, next, by) {
      return updateDocument(db, COLLECTIONS.clients, id, ClientDataSchema, next, by)
    },

    addContact(client, input, nextContactAt, by) {
      return addContact(db, client, input, nextContactAt, by)
    },

    watchMaterials: (cb) => watchList(db, COLLECTIONS.materials, MaterialDataSchema, { what: 'materiales', items: 'material(es)' }, cb),
    createMaterial: (input, by) => createDocument(db, COLLECTIONS.materials, MaterialDataSchema, input, by),
    updateMaterial: (id, next, by) => updateDocument(db, COLLECTIONS.materials, id, MaterialDataSchema, next, by),
    watchEdgeBanding: (cb) => watchList(db, COLLECTIONS.edgeBanding, EdgeBandingDataSchema, { what: 'cantos', items: 'canto(s)' }, cb),
    createEdgeBanding: (input, by) => createDocument(db, COLLECTIONS.edgeBanding, EdgeBandingDataSchema, input, by),
    updateEdgeBanding: (id, next, by) => updateDocument(db, COLLECTIONS.edgeBanding, id, EdgeBandingDataSchema, next, by),
    watchHardware: (cb) => watchList(db, COLLECTIONS.hardware, HardwareDataSchema, { what: 'herrajes', items: 'herraje(s)' }, cb),
    createHardware: (input, by) => createDocument(db, COLLECTIONS.hardware, HardwareDataSchema, input, by),
    updateHardware: (id, next, by) => updateDocument(db, COLLECTIONS.hardware, id, HardwareDataSchema, next, by),
    watchTasks(cb) {
      return onSnapshot(
        collection(db, COLLECTIONS.tasks),
        (snap) => {
          const list = snap.docs.map((d) => toStored(TaskDataSchema, d)).filter((t) => t !== null)
          warnUnreadable(snap.size, list.length, 'tarea(s)', '')
          cb(list.sort(byCreatedDesc))
        },
        onError('tareas'),
      )
    },
    createTask: (input, by) => createDocument(db, COLLECTIONS.tasks, TaskDataSchema, input, by),
    updateTask(id, next, by) {
      return updateWithRev(db, by, [{ collectionPath: COLLECTIONS.tasks, id, schema: TaskDataSchema, next }])
    },
    deleteTask(id) {
      const committed = deleteDoc(doc(db, COLLECTIONS.tasks, id))
      committed.catch(() => {})
      return { id, committed }
    },

    watchTemplates: (cb) => watchList(db, COLLECTIONS.templates, TemplateDataSchema, { what: 'plantillas', items: 'plantilla(s)' }, cb),
    createTemplate: (input, by) => createDocument(db, COLLECTIONS.templates, TemplateDataSchema, input, by),
    updateTemplate: (id, next, by) => updateDocument(db, COLLECTIONS.templates, id, TemplateDataSchema, next, by),
    deleteTemplate(id) {
      const committed = deleteDoc(doc(db, COLLECTIONS.templates, id))
      committed.catch(() => {})
      return { id, committed }
    },

    watchServiceRates(cb) {
      return onSnapshot(
        doc(db, COLLECTIONS.settings, SETTINGS_DOCS.services),
        (snap) => {
          const parsed = ServiceRatesSchema.safeParse(snap.data() ?? {})
          exists.set(SETTINGS_DOCS.services, snap.exists())
          cb({ rates: parsed.success ? parsed.data : ServiceRatesSchema.parse({}), exists: snap.exists() })
        },
        onError('tarifas'),
      )
    },

    saveServiceRates: (next, by) => saveSettings(SETTINGS_DOCS.services, ServiceRatesSchema, next, by),

    watchMyPrefs(email, cb) {
      return onSnapshot(
        doc(db, COLLECTIONS.userPrefs, email.trim().toLowerCase()),
        (snap) => {
          const parsed = UserPrefsSchema.safeParse(snap.data() ?? {})
          cb(snap.exists() && parsed.success ? parsed.data : null)
        },
        // Sin permiso o sin conexión no es grave: solo no se sabe si vio el tour.
        () => {},
      )
    },

    saveMyPrefs(email, prefs) {
      const id = email.trim().toLowerCase()
      const committed = setDoc(doc(db, COLLECTIONS.userPrefs, id), { ...UserPrefsSchema.parse(prefs), updatedAt: serverTimestamp() })
      committed.catch(() => {})
      return { id, committed }
    },

    saveWorkshopSettings: (next, by) => saveSettings(SETTINGS_DOCS.workshop, WorkshopSettingsSchema, next, by),

    watchOpeningBalances(cb) {
      return onSnapshot(
        doc(db, COLLECTIONS.settings, SETTINGS_DOCS.opening),
        (snap) => {
          const parsed = OpeningBalancesSchema.safeParse(snap.data() ?? {})
          if (snap.exists() && !parsed.success) {
            toast.warning('La configuración inicial de la billetera tiene datos inválidos y no se está usando.', {
              id: 'unreadable-opening',
              duration: Infinity,
            })
          }
          exists.set(SETTINGS_DOCS.opening, snap.exists())
          cb({ opening: parsed.success ? parsed.data : OpeningBalancesSchema.parse({}), exists: snap.exists() })
        },
        onError('configuración inicial'),
      )
    },

    saveOpeningBalances: (next, by) => saveSettings(SETTINGS_DOCS.opening, OpeningBalancesSchema, next, by),
  }
}
