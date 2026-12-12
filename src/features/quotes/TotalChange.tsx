/**
 * «Cambiar total» del resumen del presupuesto: el total pedido queda guardado en el
 * presupuesto (`totalChange`), se puede modificar o deshacer, y la diferencia con el
 * calculado se reparte entre los muebles al calcular (`computeQuote`).
 */
import { Pencil, Undo2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/form'
import { formatEuros, parseEuros } from '@/domain/money'
import type { QuoteTotals } from '@/domain/quote'

export interface TotalChangeValue {
  totalCents: number
  excludedIds: string[]
}

const toInput = (c: number) => formatEuros(c).replace(/\s?€/, '')

export function TotalChangeBlock({
  totals,
  items,
  stored,
  byName = (e) => e,
  onChange,
}: {
  totals: QuoteTotals
  /** Muebles con su precio calculado (sin el cambio), para elegir entre cuáles se reparte. */
  items: { id: string; name: string; totalCents: number }[]
  /** Lo guardado en el presupuesto (null = sin cambio). */
  stored: (TotalChangeValue & { by: string; at: string | null }) | null
  byName?: (email: string) => string
  /** Aplicar (o con null, deshacer). Devuelve un error o null. Sin esto, solo se muestra. */
  onChange?: (next: TotalChangeValue | null) => string | null
}) {
  const [editing, setEditing] = useState(false)
  const change = totals.totalChange
  const base = change ? change.baseTotalCents : totals.totalCents

  if (editing && onChange) {
    return (
      <TotalEditor
        base={base}
        items={items}
        initial={stored ?? { totalCents: base, excludedIds: [] }}
        onApply={(next) => {
          const err = onChange(next)
          if (!err) setEditing(false)
          return err
        }}
        onCancel={() => setEditing(false)}
      />
    )
  }
  if (!stored) {
    return onChange ? (
      <Button size="sm" variant="ghost" className="self-end" onClick={() => setEditing(true)}>
        <Pencil /> Cambiar total
      </Button>
    ) : null
  }

  const kept = items.filter((i) => stored.excludedIds.includes(i.id))
  const when = stored.at ? new Date(stored.at).toLocaleDateString('es-ES') : null
  return (
    <section aria-label="Total cambiado" className="mt-1 flex flex-col gap-1 rounded-lg border border-border p-2 text-xs">
      {change?.error ? (
        <p role="alert" className="font-medium text-destructive">
          El total cambiado a {formatEuros(stored.totalCents)} ya no se puede aplicar: {change.error}. Se muestra el calculado.
        </p>
      ) : (
        <p>
          <strong>Total cambiado a mano</strong> a {formatEuros(stored.totalCents)}: la diferencia se reparte entre los muebles
          {kept.length > 0 ? ` (salvo ${kept.map((i) => i.name).join(', ')})` : ''}.
        </p>
      )}
      {(stored.by || when) && (
        <p className="text-muted-foreground">
          Cambiado{stored.by ? ` por ${byName(stored.by)}` : ''}
          {when ? ` el ${when}` : ''}.
        </p>
      )}
      {onChange && (
        <div className="flex justify-end gap-2">
          <Button size="sm" variant="ghost" onClick={() => onChange(null)}>
            <Undo2 /> Deshacer
          </Button>
          <Button size="sm" variant="outline" onClick={() => setEditing(true)}>
            <Pencil /> Modificar
          </Button>
        </div>
      )}
    </section>
  )
}

/** Escribir el total que se quiere y elegir entre qué muebles se reparte la diferencia. */
function TotalEditor({
  base,
  items,
  initial,
  onApply,
  onCancel,
}: {
  /** Total calculado (sin el cambio). */
  base: number
  items: { id: string; name: string; totalCents: number }[]
  initial: TotalChangeValue
  onApply: (next: TotalChangeValue) => string | null
  onCancel: () => void
}) {
  const [text, setText] = useState(toInput(initial.totalCents))
  const [error, setError] = useState<string | null>(null)
  // Muebles que no entran en el reparto (conservan su precio).
  const [excluded, setExcluded] = useState<string[]>(initial.excludedIds.filter((id) => items.some((i) => i.id === id)))
  const toggle = (id: string, shared: boolean) => {
    setExcluded((prev) => (shared ? prev.filter((x) => x !== id) : [...prev, id]))
    setError(null)
  }
  const cents = parseEuros(text)
  const diff = cents !== null ? cents - base : null
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (cents === null || cents < 0) return setError('Escribí un importe válido')
    const err = onApply({ totalCents: cents, excludedIds: excluded })
    if (err) setError(err)
  }
  return (
    <form aria-label="Cambiar el total" onSubmit={submit} noValidate className="mt-1 flex flex-col gap-1.5 rounded-lg bg-muted/60 p-2">
      <label htmlFor="quote-new-total" className="text-xs font-medium">
        Total nuevo (€, con IVA)
      </label>
      <Input
        id="quote-new-total"
        inputMode="decimal"
        value={text}
        autoFocus
        aria-invalid={!!error}
        aria-describedby={error ? 'quote-new-total-error' : undefined}
        onChange={(e) => {
          setText(e.target.value)
          setError(null)
        }}
      />
      <p className="text-xs text-muted-foreground">
        {diff !== null && diff !== 0
          ? `${formatEuros(Math.abs(diff))} ${diff > 0 ? 'más' : 'menos'} que el calculado (${formatEuros(base)}): se reparte entre los muebles${excluded.length > 0 ? ' elegidos' : ''} en proporción a su precio.`
          : `Igual al calculado (${formatEuros(base)}). La diferencia se reparte entre los muebles en proporción a su precio.`}
      </p>
      {items.length > 1 && (
        <fieldset className="flex flex-col gap-1">
          <legend className="mb-0.5 text-xs font-medium">Repartir entre</legend>
          {items.map((i, idx) => (
            <label key={i.id} className="flex items-center gap-2 text-xs">
              <input type="checkbox" className="size-4" checked={!excluded.includes(i.id)} onChange={(e) => toggle(i.id, e.target.checked)} />
              <span className="min-w-0 flex-1 truncate">
                {idx + 1}. {i.name}
              </span>
              <span className="tabular-nums text-muted-foreground">
                {formatEuros(i.totalCents)}
                {excluded.includes(i.id) && ' (queda igual)'}
              </span>
            </label>
          ))}
        </fieldset>
      )}
      {error && (
        <p id="quote-new-total-error" role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button size="sm" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button size="sm" type="submit">
          Aplicar
        </Button>
      </div>
    </form>
  )
}
