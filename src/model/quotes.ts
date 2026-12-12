import { z } from 'zod'
import {
  bpSchema,
  centsSchema,
  idSchema,
  nameSchema,
  nonNegativeCentsSchema,
  nullableId,
  nullableIsoDate,
  revSchema,
  textSchema,
} from './common'

const mmSchema = z.number().positive('La medida debe ser mayor a 0').max(20000)
const qtySchema = z.number().int().min(0).max(1000)

const HardwareLineSchema = z.object({ hardwareId: idSchema, qty: z.number().positive().max(10000) })

const PanelSchema = z.object({
  materialId: nullableId,
  thicknessMm: z.number().positive().max(100).default(19),
})

/**
 * Un mueble del presupuesto (y de las plantillas). Guarda todo lo necesario para
 * calcular el precio y dibujarlo en 3D: medidas exteriores, divisiones, frentes.
 */
/** Mueble (cuerpo con frentes) o tabla suelta (una pieza: largo × ancho × espesor). */
export const ITEM_KINDS = ['mueble', 'tabla'] as const
export type ItemKind = (typeof ITEM_KINDS)[number]

/** Tirador de los cajones: del catálogo, gola (rebaje en el frente), push (tip-on) o sin tirador. */
export const DRAWER_HANDLES = ['tirador', 'gola', 'push', 'ninguno'] as const
export type DrawerHandle = (typeof DRAWER_HANDLES)[number]

/** Un grupo de cajones iguales (cantidad, guía y tirador) dentro del mismo mueble. */
export const DrawerGroupSchema = z.object({
  count: z.number().int().min(1).max(1000),
  slideHardwareId: nullableId,
  handle: z.enum(DRAWER_HANDLES).default('tirador'),
  handleHardwareId: nullableId,
})
export type DrawerGroup = z.infer<typeof DrawerGroupSchema>

/** Cómo se reparten las puertas en el frente: una al lado de otra o una sobre otra. */
export const DOOR_LAYOUTS = ['horizontal', 'vertical'] as const
export type DoorLayout = (typeof DOOR_LAYOUTS)[number]

export const FurnitureItemSchema = z.object({
  id: idSchema,
  /** En una tabla: ancho = largo, alto = ancho, espesor = el de `structure`; la profundidad no se usa. */
  kind: z.enum(ITEM_KINDS).default('mueble'),
  name: nameSchema,
  quantity: z.number().int().min(1).max(1000).default(1),
  widthMm: mmSchema,
  heightMm: mmSchema,
  depthMm: mmSchema,
  shelves: qtySchema.default(0),
  dividers: qtySchema.default(0),
  structure: PanelSchema.default({ materialId: null, thicknessMm: 19 }),
  /** null = sin trasera. */
  back: PanelSchema.nullable().default({ materialId: null, thicknessMm: 3 }),
  fronts: PanelSchema.default({ materialId: null, thicknessMm: 19 }),
  doors: z
    .object({
      count: qtySchema.default(0),
      /** horizontal = una al lado de otra; vertical = una sobre otra. */
      layout: z.enum(DOOR_LAYOUTS).default('horizontal'),
      /** Bisagras (puede haber dos tipos, como en el Excel). */
      hinges: z.array(HardwareLineSchema).max(10).default([]),
      /** Importe a mano por regulación de las puertas (del renglón completo, no × cantidad). */
      regulationCents: nonNegativeCentsSchema.default(0),
    })
    .default({ count: 0, layout: 'horizontal', hinges: [], regulationCents: 0 }),
  drawers: z
    .object({
      count: qtySchema.default(0),
      slideHardwareId: nullableId,
      /** Tipo de tirador; con gola se suma madera de frente y mano de obra (ver tarifas). */
      handle: z.enum(DRAWER_HANDLES).default('tirador'),
      /** Tirador del catálogo (uno por cajón), solo si handle = 'tirador'. */
      handleHardwareId: nullableId,
      /** vertical = uno sobre otro; horizontal = uno al lado de otro. */
      layout: z.enum(DOOR_LAYOUTS).default('vertical'),
      /**
       * Cajones con características distintas: si hay grupos, mandan ellos (el
       * total es la suma) y count/guía/tirador de arriba no se usan.
       */
      groups: z.array(DrawerGroupSchema).max(20).default([]),
    })
    .default({ count: 0, slideHardwareId: null, handle: 'tirador', handleHardwareId: null, layout: 'vertical', groups: [] }),
  edgeBanding: z
    .object({
      edgeBandingId: nullableId,
      /** Metros escritos a mano (ítems viejos); si hay porcentaje, manda el porcentaje. */
      meters: z.number().min(0).max(10000).default(0),
      /** Parte de los bordes del mueble que lleva canto (bp, 10000 = todos); null = usar `meters`. */
      percentBp: bpSchema.nullable().default(null),
    })
    .default({ edgeBandingId: null, meters: 0, percentBp: null }),
  /** Otros herrajes del catálogo (tiradores, tip-on…). */
  hardware: z.array(HardwareLineSchema).max(50).default([]),
  /** Extras por metro lineal: LED, perfiles, zócalo. */
  linearExtras: z
    .array(z.object({ hardwareId: idSchema, meters: z.number().positive().max(10000) }))
    .max(20)
    .default([]),
  /** Otros herrajes cargados a mano (€). */
  otherHardwareCents: nonNegativeCentsSchema.default(0),
  /** Mano de obra final escrita a mano; null = usar la sugerida. */
  laborCents: nonNegativeCentsSchema.nullable().default(null),
  complexityCents: nonNegativeCentsSchema.default(0),
  /** Precio final manual del mueble; null = usar el calculado. */
  finalPriceCents: nonNegativeCentsSchema.nullable().default(null),
  /** Para aceptación parcial del presupuesto. */
  accepted: z.boolean().default(true),
  notes: textSchema,
})
export type FurnitureItem = z.infer<typeof FurnitureItemSchema>

// ---- templates ---------------------------------------------------------------
export const TemplateDataSchema = z.object({
  name: nameSchema,
  category: z.string().max(100).default(''),
  /** Mueble modelo; al usarlo se le asigna un id nuevo. */
  item: FurnitureItemSchema.omit({ id: true, accepted: true }),
})
export type TemplateData = z.infer<typeof TemplateDataSchema>

// ---- quotes ------------------------------------------------------------------
export const QUOTE_STATUSES = [
  'borrador',
  'enviado',
  'aceptado',
  'aceptado_parcial',
  'rechazado',
  'vencido',
  'finalizado',
  'archivado',
] as const
export type QuoteStatus = (typeof QUOTE_STATUSES)[number]

const FreeLineSchema = z.object({
  id: idSchema,
  description: nameSchema,
  amountCents: nonNegativeCentsSchema,
  accepted: z.boolean().default(true),
})

const AdjustmentSchema = z.object({
  id: idSchema,
  /** Motivo visible internamente: "Diseño", "Descuento"… */
  reason: nameSchema,
  /** Con signo: positivo suma, negativo descuenta. */
  amountCents: centsSchema,
})

const uniqueIds = <T extends { id: string }>(arr: T[]) => new Set(arr.map((x) => x.id)).size === arr.length

export const QuoteDataSchema = z.object({
  title: nameSchema,
  projectId: nullableId,
  clientId: nullableId,
  version: z.number().int().min(1).default(1),
  /** Presupuesto del que es una nueva versión. */
  parentQuoteId: nullableId,
  status: z.enum(QUOTE_STATUSES).default('borrador'),
  validUntil: nullableIsoDate,
  sentAt: nullableIsoDate,
  acceptedAt: nullableIsoDate,
  items: z.array(FurnitureItemSchema).max(200).default([]).refine(uniqueIds, 'Ids de muebles repetidos'),
  freeLines: z.array(FreeLineSchema).max(100).default([]).refine(uniqueIds, 'Ids de líneas repetidos'),
  adjustments: z.array(AdjustmentSchema).max(50).default([]).refine(uniqueIds, 'Ids de ajustes repetidos'),
  /** Anticipo / señal pedida (bp). */
  depositBp: bpSchema.default(0),
  /** IVA (bp); 0 = sin IVA (por ahora no se usa). */
  vatBp: bpSchema.default(0),
  terms: textSchema,
  notes: textSchema,
  /**
   * Aceptación parcial: true = el precio de lo aceptado se recalcula como si el
   * presupuesto tuviera solo esos muebles (cambia el aprovechamiento de las placas).
   */
  recalcAccepted: z.boolean().default(false),
  /**
   * Total cambiado a mano (con IVA): la diferencia con el calculado se reparte entre
   * los muebles no exceptuados al calcular (no toca sus precios guardados). null = sin cambio.
   */
  totalChange: z
    .object({
      totalCents: nonNegativeCentsSchema,
      /** Muebles que conservan su precio. */
      excludedIds: z.array(idSchema).max(200).default([]),
      /** Quién y cuándo lo cambió (para seguirlo). */
      by: z.string().max(200).default(''),
      at: z.iso.datetime().nullable().default(null),
    })
    .nullable()
    .default(null),
  /** Lista de compras: claves de lo ya comprado (sheet:<id>, edge:<id>, hw:<id>). */
  purchased: z.array(z.string().min(1).max(200)).max(500).default([]),
  /** Totales calculados y guardados para listar sin recalcular. */
  totals: z
    .object({
      subtotalCents: centsSchema.default(0),
      totalCents: centsSchema.default(0),
      acceptedTotalCents: centsSchema.default(0),
    })
    .default({ subtotalCents: 0, totalCents: 0, acceptedTotalCents: 0 }),
  /** Contador de escrituras: las reglas exigen +1 (si otro socio guardó antes, se rechaza). */
  rev: revSchema,
})
export type QuoteData = z.infer<typeof QuoteDataSchema>
