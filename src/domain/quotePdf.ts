/**
 * Contenido del PDF del presupuesto, sin depender de la librería que lo dibuja
 * (así se prueba). Los motivos de los ajustes son internos: el cliente solo ve
 * una línea neta ("Descuento" o "Ajustes").
 */
import type { FurnitureItem, QuoteData } from '@/model'
import { formatDateEs } from './dates'
import { formatEuros } from './money'
import { formatPercent } from './percent'
import { canonicalItem, type CanonicalDrawers, type ItemShape } from './item'
import type { CatalogLike, QuoteTotals } from './quote'

export interface PdfRow {
  description: string
  detail: string
  measures: string
  qty: string
  amount: string
  /** No aceptado (aceptación parcial): se muestra atenuado. */
  excluded: boolean
}

export interface PdfTotal {
  label: string
  amount: string
  strong?: boolean
}

export interface QuotePdfModel {
  workshopLines: string[]
  clientLines: string[]
  title: string
  meta: string[]
  rows: PdfRow[]
  totals: PdfTotal[]
  terms: string
  notes: string
  draft: boolean
}

// Intl usa espacios duros; en el PDF van espacios normales.
const eur = (c: number) => formatEuros(c).replace(/[\u00a0\u202f]/g, ' ')
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

export function quotePdfModel({
  quote,
  totals,
  catalog,
  workshop,
  client,
  today,
}: {
  quote: QuoteData
  totals: QuoteTotals
  catalog: Pick<CatalogLike, 'materials'>
  workshop: { name: string; taxId: string; address: string; phone: string; email: string }
  client: { name: string; phone: string; email: string; address: string } | null
  today: string
}): QuotePdfModel {
  const contact = (phone: string, email: string) => [phone && `Tel. ${phone}`, email].filter(Boolean).join(' · ')
  const lines = (xs: string[]) => xs.filter((x) => x.trim() !== '')

  const partial = quote.items.some((i) => !i.accepted) || quote.freeLines.some((l) => !l.accepted)
  const showExcluded = partial && quote.status !== 'borrador'

  const rows: PdfRow[] = quote.items.map((raw, idx) => {
    const i = canonicalItem(raw)
    const material = i.structure.materialId ? catalog.materials.get(i.structure.materialId)?.name : undefined
    // Una tabla canónica ya no tiene puertas, cajones ni estantes: solo se nombra.
    const detail = [
      i.kind === 'tabla' && 'Tabla',
      material,
      describeDoors(i.doors),
      describeDrawers(i.drawers),
      i.shelves > 0 && plural(i.shelves, 'estante', 'estantes'),
    ]
      .filter(Boolean)
      .join(' · ')
    return {
      description: i.name,
      detail,
      measures: itemMeasures(i),
      qty: String(i.quantity),
      // Con aceptación parcial recalculada, lo aceptado lleva su precio recalculado.
      amount: eur(((showExcluded ? totals.acceptedItems : undefined) ?? totals.items)[idx]?.totalCents ?? 0),
      excluded: showExcluded && !i.accepted,
    }
  })
  for (const l of quote.freeLines) {
    rows.push({ description: l.description, detail: '', measures: '', qty: '', amount: eur(l.amountCents), excluded: showExcluded && !l.accepted })
  }

  const out: PdfTotal[] = []
  const hasAdjust = totals.adjustmentsCents !== 0
  const hasVat = totals.vatCents !== 0
  // Con ajustes o IVA el cliente tiene que ver de qué importe se parte.
  if (hasAdjust || hasVat) out.push({ label: 'Subtotal', amount: eur(totals.itemsCents + totals.freeLinesCents) })
  if (hasAdjust) out.push({ label: totals.adjustmentsCents < 0 ? 'Descuento' : 'Ajustes', amount: eur(totals.adjustmentsCents) })
  if (hasVat) {
    if (hasAdjust) out.push({ label: 'Base imponible', amount: eur(totals.subtotalCents) })
    out.push({ label: 'IVA', amount: eur(totals.vatCents) })
  }
  out.push({ label: 'Total', amount: eur(totals.totalCents), strong: true })
  if (quote.depositBp > 0) out.push({ label: `Señal (${formatPercent(quote.depositBp)})`, amount: eur(totals.depositCents) })
  if (showExcluded) out.push({ label: 'Total aceptado', amount: eur(totals.acceptedTotalCents), strong: true })

  return {
    workshopLines: lines([workshop.name, workshop.taxId && `NIF ${workshop.taxId}`, workshop.address, contact(workshop.phone, workshop.email)]),
    clientLines: client ? lines([client.name, client.address, contact(client.phone, client.email)]) : [],
    title: `Presupuesto: ${quote.title}`,
    meta: lines([
      quote.version > 1 ? `Versión ${quote.version}` : '',
      `Fecha ${formatDateEs(quote.sentAt ?? today)}`,
      quote.validUntil ? `Válido hasta ${formatDateEs(quote.validUntil)}` : '',
    ]),
    rows,
    totals: out,
    terms: quote.terms.trim(),
    notes: quote.notes.trim(),
    draft: quote.status === 'borrador',
  }
}

/** "Presupuesto - Cliente - Título v2.pdf", sin caracteres que rompan el nombre. */
export function pdfFileName(quote: { title: string; version: number }, clientName: string | null): string {
  const clean = (s: string) => s.replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim()
  const parts = ['Presupuesto', clientName && clean(clientName), `${clean(quote.title)}${quote.version > 1 ? ` v${quote.version}` : ''}`]
  return `${parts.filter(Boolean).join(' - ')}.pdf`
}

type DescribableItem = Pick<FurnitureItem, 'kind' | 'widthMm' | 'heightMm' | 'depthMm' | 'structure' | 'doors'>

/** Medidas para mostrar: mueble "ancho × alto × prof."; tabla "largo × ancho · espesor mm". */
export function itemMeasures(i: DescribableItem): string {
  return i.kind === 'tabla'
    ? `${i.widthMm} × ${i.heightMm} · ${i.structure.thicknessMm} mm`
    : `${i.widthMm} × ${i.heightMm} × ${i.depthMm}`
}

/** "2 puertas" o "2 puertas (una sobre otra)"; vacío si no tiene (una tabla nunca tiene). */
export function doorsLabel(i: ItemShape): string {
  return describeDoors(canonicalItem(i).doors)
}

function describeDoors(d: { count: number; layout?: 'horizontal' | 'vertical' }): string {
  if (d.count === 0) return ''
  const base = plural(d.count, 'puerta', 'puertas')
  return d.layout === 'vertical' && d.count > 1 ? `${base} (una sobre otra)` : base
}

const HANDLE_TEXT = { gola: 'gola', push: 'push', ninguno: 'sin tirador' } as const
const GROUP_HANDLE_TEXT = { tirador: 'con tirador', gola: 'con gola', push: 'push', ninguno: 'sin tirador' } as const

/**
 * "3 cajones", "3 cajones (gola)", "2 cajones (uno al lado de otro)",
 * "4 cajones: 2 con gola, 1 con tirador, 1 push"…; vacío si no tiene.
 */
export function drawersLabel(i: ItemShape): string {
  return describeDrawers(canonicalItem(i).drawers)
}

function describeDrawers({ groups, total, layout }: CanonicalDrawers): string {
  if (total === 0) return ''
  const base = plural(total, 'cajón', 'cajones')
  const side = layout === 'horizontal' && total > 1 ? 'uno al lado de otro' : ''
  if (groups.length > 1) {
    const parts = groups.map((g) => `${g.count} ${GROUP_HANDLE_TEXT[g.handle]}`).join(', ')
    return `${side ? `${base} (${side})` : base}: ${parts}`
  }
  const handle = groups[0].handle === 'tirador' ? '' : HANDLE_TEXT[groups[0].handle]
  const notes = [side, handle].filter(Boolean).join(', ')
  return notes ? `${base} (${notes})` : base
}
