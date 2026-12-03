import { Plus } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { useData, useMyEmail } from '@/data/DataProvider'
import type { Quote } from '@/data/api'
import { todayIso } from '@/domain/dates'
import { formatEuros } from '@/domain/money'
import type { PendingPurchase } from '@/domain/shopping'
import { registerPurchases } from '@/features/quotes/useProjectPurchases'
import { notifyError } from '@/lib/notify'

/**
 * Lo que falta comprar del presupuesto aceptado, para registrarlo como gastos del
 * proyecto pendientes de pago (uno por proveedor). Se usa al registrar un cobro
 * y desde la ficha del proyecto.
 */
export function PurchasesDialog({
  open,
  title,
  intro,
  projectId,
  quote,
  pending,
  onAddNew,
  onClose,
}: {
  open: boolean
  title: string
  /** Texto de arriba (p. ej. «Cobro registrado en…»). */
  intro?: string
  projectId: string
  quote: Quote | null
  pending: PendingPurchase[]
  /** Cargar un gasto que no está en la lista de compras. */
  onAddNew?: () => void
  onClose: () => void
}) {
  const api = useData()
  const me = useMyEmail()
  // Lo que no tiene precio no se puede registrar como gasto.
  const payable = useMemo(() => pending.filter((p) => p.amountCents > 0), [pending])
  const [selected, setSelected] = useState<Set<string>>(() => new Set(payable.map((p) => p.key)))
  const busy = useRef(false)
  const chosen = payable.filter((p) => selected.has(p.key))
  const total = chosen.reduce((s, p) => s + p.amountCents, 0)

  const bySupplier = useMemo(() => {
    const out = new Map<string, PendingPurchase[]>()
    for (const p of pending) out.set(p.supplier, [...(out.get(p.supplier) ?? []), p])
    return [...out.entries()]
  }, [pending])

  const toggle = (key: string, on: boolean) =>
    setSelected((prev) => {
      const next = new Set(prev)
      if (on) next.add(key)
      else next.delete(key)
      return next
    })

  const register = () => {
    if (busy.current || !quote || chosen.length === 0) return
    busy.current = true
    try {
      registerPurchases(api, me, quote, chosen, projectId, todayIso())
      onClose()
    } catch (e) {
      busy.current = false
      notifyError(e)
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            {pending.length > 0 ? 'Ahora no' : 'Listo'}
          </Button>
          {onAddNew && (
            <Button variant="secondary" onClick={onAddNew}>
              <Plus /> Agregar gasto nuevo
            </Button>
          )}
          {pending.length > 0 && (
            <Button disabled={chosen.length === 0} onClick={register}>
              Registrar como pendientes de pago ({formatEuros(total)})
            </Button>
          )}
        </div>
      }
    >
      <div className="flex flex-col gap-3 text-sm">
        {intro && <p>{intro}</p>}
        {pending.length > 0 ? (
          <>
            <p className="text-muted-foreground">
              Esto falta comprar según la lista de compras del presupuesto aceptado. Lo que elijas se registra como gasto del
              proyecto pendiente de pago (uno por proveedor) y queda marcado como comprado en la lista.
            </p>
            {bySupplier.map(([supplier, lines]) => (
              <section key={supplier} aria-label={`Proveedor ${supplier}`} className="rounded-lg border border-border">
                <h3 className="border-b border-border px-3 py-1.5 text-xs font-medium text-muted-foreground">{supplier}</h3>
                <ul className="flex flex-col divide-y divide-border">
                  {lines.map((p) => (
                    <li key={p.key}>
                      <label className="flex items-center gap-3 px-3 py-2">
                        <input
                          type="checkbox"
                          disabled={p.amountCents <= 0}
                          checked={selected.has(p.key)}
                          onChange={(e) => toggle(p.key, e.target.checked)}
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate">{p.name}</span>
                          {p.qtyLabel && <span className="text-xs text-muted-foreground">{p.qtyLabel}</span>}
                        </span>
                        <span className="tabular-nums">{p.amountCents > 0 ? formatEuros(p.amountCents) : 'Sin precio'}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </>
        ) : (
          <p className="text-muted-foreground">
            {quote
              ? 'No falta comprar nada de la lista de compras del presupuesto aceptado.'
              : 'El proyecto todavía no tiene un presupuesto aceptado con lista de compras.'}
            {onAddNew && ' Si hubo otro gasto, podés cargarlo ahora.'}
          </p>
        )}
      </div>
    </Dialog>
  )
}
