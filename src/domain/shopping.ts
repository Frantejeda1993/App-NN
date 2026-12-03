/**
 * Lista de compras de un presupuesto (solo lo aceptado): placas enteras por
 * material (misma regla que el presupuesto), metros de canto y herrajes,
 * agrupados por proveedor.
 */
import type { MovementData, QuoteData } from '@/model'
import { itemMaterials, sheetsNeeded } from './materialsList'
import type { RatesLike } from './quote'

type Supplier = { supplier: string; url: string }

export interface ShoppingCatalog {
  materials: Map<string, { name: string; sheetWidthMm: number; sheetHeightMm: number; sheetPriceCents: number; wasteFactor: number } & Supplier>
  hardware: Map<string, { name: string; priceCents: number; unit: 'u' | 'par' | 'ml' } & Supplier>
  edgeBanding: Map<string, { name: string; pricePerMeterCents: number } & Supplier>
}

export interface ShoppingLine {
  /** Clave estable (para marcar "comprado"): sheet:<id>, edge:<id>, hw:<id>. */
  key: string
  kind: 'placa' | 'canto' | 'herraje'
  name: string
  qty: number
  unit: 'placa' | 'm' | 'u' | 'par' | 'ml'
  unitPriceCents: number
  totalCents: number
  url: string
}

export interface ShoppingGroup {
  supplier: string
  lines: ShoppingLine[]
  totalCents: number
}

export interface ShoppingList {
  groups: ShoppingGroup[]
  /** "Otros herrajes" cargados a mano en €: no tienen artículo del catálogo. */
  manualCents: number
  totalCents: number
}

export const NO_SUPPLIER = 'Sin proveedor'
const KIND_ORDER = { placa: 0, canto: 1, herraje: 2 }
// Evita errores de coma flotante al sumar metros (1,5 + 1,5…).
const tidy = (n: number) => Math.round(n * 1000) / 1000

/** `rates`: con `golaHeightMm`, las placas incluyen la madera extra de los cajones con gola. */
export function shoppingList(quote: Pick<QuoteData, 'items'>, catalog: ShoppingCatalog, rates: Partial<RatesLike> = {}): ShoppingList {
  const accepted = quote.items.filter((i) => i.accepted)
  // La misma lista de materiales que el presupuesto, solo con lo aceptado.
  const bills = accepted.map((i) => itemMaterials(i, rates.golaHeightMm ?? 0))
  const lines = new Map<string, ShoppingLine & { supplier: string }>()

  // Placas enteras: se comparten entre muebles.
  const sheets = sheetsNeeded(bills, catalog.materials)
  for (const s of sheets) {
    const m = catalog.materials.get(s.materialId)!
    if (s.sheets === 0) continue
    lines.set(`sheet:${s.materialId}`, {
      key: `sheet:${s.materialId}`,
      kind: 'placa',
      name: m.name,
      qty: s.sheets,
      unit: 'placa',
      unitPriceCents: m.sheetPriceCents,
      totalCents: s.sheets * m.sheetPriceCents,
      url: m.url,
      supplier: m.supplier,
    })
  }

  const addHardware = (id: string | null, qty: number) => {
    const h = id ? catalog.hardware.get(id) : undefined
    if (!id || !h || qty <= 0) return
    const key = `hw:${id}`
    const prev = lines.get(key)
    const total = tidy((prev?.qty ?? 0) + qty)
    lines.set(key, {
      key,
      kind: 'herraje',
      name: h.name,
      qty: total,
      unit: h.unit,
      unitPriceCents: h.priceCents,
      totalCents: Math.round(total * h.priceCents),
      url: h.url,
      supplier: h.supplier,
    })
  }

  let manualCents = 0
  for (const [idx, bill] of bills.entries()) {
    const q = bill.quantity
    for (const h of bill.hardware) addHardware(h.hardwareId, h.qty * q)
    manualCents += accepted[idx].otherHardwareCents

    const e = bill.edge ? catalog.edgeBanding.get(bill.edge.edgeBandingId) : undefined
    if (bill.edge && e && bill.edge.meters > 0) {
      const key = `edge:${bill.edge.edgeBandingId}`
      const meters = tidy((lines.get(key)?.qty ?? 0) + bill.edge.meters * q)
      lines.set(key, {
        key,
        kind: 'canto',
        name: e.name,
        qty: meters,
        unit: 'm',
        unitPriceCents: e.pricePerMeterCents,
        totalCents: Math.round(meters * e.pricePerMeterCents),
        url: e.url,
        supplier: e.supplier,
      })
    }
  }

  const bySupplier = new Map<string, ShoppingLine[]>()
  for (const { supplier, ...line } of lines.values()) {
    const name = supplier.trim() || NO_SUPPLIER
    bySupplier.set(name, [...(bySupplier.get(name) ?? []), line])
  }
  const groups = [...bySupplier.entries()]
    .map(([supplier, ls]) => ({
      supplier,
      lines: ls.sort((a, b) => KIND_ORDER[a.kind] - KIND_ORDER[b.kind] || a.name.localeCompare(b.name, 'es')),
      totalCents: ls.reduce((s, l) => s + l.totalCents, 0),
    }))
    // Alfabético, con "Sin proveedor" al final.
    .sort((a, b) => Number(a.supplier === NO_SUPPLIER) - Number(b.supplier === NO_SUPPLIER) || a.supplier.localeCompare(b.supplier, 'es'))

  return { groups, manualCents, totalCents: groups.reduce((s, g) => s + g.totalCents, 0) + manualCents }
}

const UNIT_LABEL: Record<ShoppingLine['unit'], [string, string]> = {
  placa: ['placa', 'placas'],
  m: ['m', 'm'],
  ml: ['m', 'm'],
  u: ['u', 'u'],
  par: ['par', 'pares'],
}

export const formatQty = (l: Pick<ShoppingLine, 'qty' | 'unit'>) =>
  `${l.qty.toLocaleString('es-ES', { maximumFractionDigits: 2 })} ${UNIT_LABEL[l.unit][l.qty === 1 ? 0 : 1]}`

/** Texto del pedido para pegar en WhatsApp o un email. */
export function orderText(group: ShoppingGroup, title: string): string {
  return [`Pedido ${group.supplier} – ${title}`, ...group.lines.map((l) => `- ${l.name}: ${formatQty(l)}`)].join('\n')
}

// ---- Lo que falta comprar → gastos del proyecto ---------------------------------

/** Clave de "comprado" de los herrajes cargados a mano en € (no tienen artículo del catálogo). */
export const MANUAL_PURCHASE_KEY = 'manual:herrajes'

/** Una línea de la lista de compras que todavía no se compró. */
export interface PendingPurchase {
  key: string
  name: string
  supplier: string
  /** Cantidad para mostrar ("2 placas", "12,5 m"); vacío en lo cargado a mano. */
  qtyLabel: string
  amountCents: number
}

/** Líneas de la lista de compras sin marcar como compradas (incluye los herrajes a mano). */
export function pendingPurchases(list: ShoppingList, purchased: string[]): PendingPurchase[] {
  const bought = new Set(purchased)
  const out: PendingPurchase[] = list.groups.flatMap((g) =>
    g.lines
      .filter((l) => !bought.has(l.key))
      .map((l) => ({ key: l.key, name: l.name, supplier: g.supplier, qtyLabel: formatQty(l), amountCents: l.totalCents })),
  )
  if (list.manualCents > 0 && !bought.has(MANUAL_PURCHASE_KEY)) {
    out.push({ key: MANUAL_PURCHASE_KEY, name: 'Herrajes cargados a mano', supplier: NO_SUPPLIER, qtyLabel: '', amountCents: list.manualCents })
  }
  return out
}

export const PURCHASE_CATEGORY = 'Materiales'

/** Un gasto a registrar (pendiente de pago) y las líneas de la lista que cubre. */
export interface PurchaseExpense {
  keys: string[]
  movement: Pick<
    MovementData,
    'type' | 'status' | 'amountCents' | 'date' | 'projectId' | 'boxId' | 'paidBy' | 'category' | 'description'
  >
}

/**
 * Un gasto de proyecto pendiente de pago por proveedor con lo elegido, y las
 * claves que quedan marcadas como compradas. Lo que no tiene precio (0 €) no
 * genera gasto ni se marca.
 */
export function purchaseExpenses(selected: PendingPurchase[], projectId: string, date: string): PurchaseExpense[] {
  const bySupplier = new Map<string, PendingPurchase[]>()
  for (const p of selected) {
    if (p.amountCents <= 0) continue
    bySupplier.set(p.supplier, [...(bySupplier.get(p.supplier) ?? []), p])
  }
  return [...bySupplier.entries()].map(([supplier, lines]) => {
    const what = lines.map((l) => (l.qtyLabel ? `${l.name} (${l.qtyLabel})` : l.name)).join(', ')
    return {
      keys: lines.map((l) => l.key),
      movement: {
        type: 'gasto_proyecto' as const,
        status: 'pendiente_pago' as const,
        amountCents: lines.reduce((s, l) => s + l.amountCents, 0),
        date,
        projectId,
        boxId: null,
        paidBy: null,
        category: PURCHASE_CATEGORY,
        description: `Compra de materiales – ${supplier}: ${what}`.slice(0, 2000),
      },
    }
  })
}
