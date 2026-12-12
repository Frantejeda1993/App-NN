import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/form'
import { MoneyInput } from '@/components/ui/money-input'
import { formatEuros, parseEuros } from '@/domain/money'
import type { ItemBreakdown, QuoteTotals } from '@/domain/quote'
import { formatPercent } from '@/domain/percent'
import { newLocalId } from '@/domain/quoteLifecycle'
import type { QuoteData } from '@/model'

/** Desglose de un mueble (materiales, corte, canto, herrajes, mano de obra…). */
export function Breakdown({ b }: { b: ItemBreakdown }) {
  const rows: [string, number][] = [
    ['Materiales (placas)', b.materialCents],
    ['Corte y canteado', b.cutCents],
    ['Canto', b.edgeCents],
    ['Herrajes', b.hardwareCents],
    [
      b.laborCents === b.laborSuggestedCents ? 'Mano de obra (sugerida)' : `Mano de obra (sugerida ${formatEuros(b.laborSuggestedCents)})`,
      b.laborCents,
    ],
    ['Complejidad', b.complexityCents],
    ...(b.regulationCents > 0 ? ([['Regulación de puertas', b.regulationCents]] as [string, number][]) : []),
  ]
  return (
    <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-0.5 text-xs">
      <dt className="text-muted-foreground">Superficie</dt>
      <dd className="text-right tabular-nums">{b.m2.toLocaleString('es-ES')} m²</dd>
      {rows.map(([label, cents]) => (
        <div key={label} className="contents">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="text-right tabular-nums">{formatEuros(cents)}</dd>
        </div>
      ))}
      <dt className="font-medium">Calculado</dt>
      <dd className="text-right font-medium tabular-nums">{formatEuros(b.computedCents)}</dd>
      {b.totalCents !== b.computedCents && (
        <>
          <dt className="font-medium">Precio a mano</dt>
          <dd className="text-right font-medium tabular-nums">{formatEuros(b.totalCents)}</dd>
        </>
      )}
    </dl>
  )
}

/** Resumen: placas a comprar, subtotales, total, seña y aceptado. */
export function QuoteSummary({
  totals,
  depositBp,
  partial,
  recalc,
  onRecalcChange,
  onTotalChange,
  totalItems = [],
}: {
  totals: QuoteTotals
  depositBp: number
  partial: boolean
  /**
   * Cambiar el total (con IVA): la diferencia se reparte entre los muebles.
   * Devuelve un mensaje de error o null si se aplicó. Sin esto no se puede cambiar.
   */
  onTotalChange?: (totalCents: number, excludedIds: string[]) => string | null
  /** Muebles (nombre y precio) para elegir entre cuáles se reparte la diferencia. */
  totalItems?: { id: string; name: string; totalCents: number }[]
  /** Aceptación parcial: precios de lo aceptado recalculados (con `onRecalcChange`, se puede cambiar). */
  recalc?: boolean
  onRecalcChange?: (recalc: boolean) => void
}) {
  const materials = totals.sheets.reduce((s, x) => s + x.costCents, 0)
  const row = (label: string, cents: number, strong = false) => (
    <div className={strong ? 'flex justify-between font-semibold' : 'flex justify-between'}>
      <span className={strong ? '' : 'text-muted-foreground'}>{label}</span>
      <span className="tabular-nums">{formatEuros(cents)}</span>
    </div>
  )
  return (
    <div className="flex flex-col gap-3 text-sm">
      <div>
        <h3 className="mb-1 font-semibold">Placas</h3>
        {totals.sheets.length === 0 ? (
          <p className="text-xs text-muted-foreground">Ningún mueble tiene material asignado.</p>
        ) : (
          <ul aria-label="Placas por material" className="flex flex-col gap-0.5 text-xs">
            {totals.sheets.map((s) => (
              <li key={s.materialId} className="flex justify-between gap-2">
                <span className="min-w-0 truncate">
                  {s.name} · {s.m2WithWaste.toLocaleString('es-ES')} m² →{' '}
                  <strong>
                    {s.sheets} placa{s.sheets === 1 ? '' : 's'}
                  </strong>
                </span>
                <span className="tabular-nums">{formatEuros(s.costCents)}</span>
              </li>
            ))}
          </ul>
        )}
        {totals.multiplierRefCents > 0 && (
          <p className="mt-1 text-xs text-muted-foreground">
            Referencia: materiales {formatEuros(materials)} × multiplicador = {formatEuros(totals.multiplierRefCents)} (no cambia el total)
          </p>
        )}
      </div>
      <div className="flex flex-col gap-0.5 border-t border-border pt-2">
        {row('Muebles', totals.itemsCents)}
        {totals.freeLinesCents !== 0 && row('Líneas libres', totals.freeLinesCents)}
        {totals.adjustmentsCents !== 0 && row('Ajustes', totals.adjustmentsCents)}
        {totals.vatCents !== 0 && row('IVA', totals.vatCents)}
        {row('Total', totals.totalCents, true)}
        {onTotalChange && <TotalEditor current={totals.totalCents} items={totalItems} onApply={onTotalChange} />}
        {depositBp > 0 && row(`Seña (${formatPercent(depositBp)})`, totals.depositCents)}
        {partial && row(totals.recalculated ? 'Total aceptado (recalculado)' : 'Total aceptado', totals.acceptedTotalCents, true)}
        {partial && onRecalcChange && (
          <label className="mt-1 flex items-start gap-2 text-xs text-muted-foreground">
            <input type="checkbox" className="mt-0.5" checked={recalc ?? false} onChange={(e) => onRecalcChange(e.target.checked)} />
            <span>Recalcular los precios de lo aceptado (placas solo de esos muebles)</span>
          </label>
        )}
      </div>
      <Profit totals={totals} partial={partial} />
    </div>
  )
}

/** «Cambiar total»: escribir el total que se quiere y repartir la diferencia entre los muebles. */
function TotalEditor({
  current,
  items,
  onApply,
}: {
  current: number
  items: { id: string; name: string; totalCents: number }[]
  onApply: (totalCents: number, excludedIds: string[]) => string | null
}) {
  const [text, setText] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  // Muebles que no entran en el reparto (conservan su precio).
  const [excluded, setExcluded] = useState<string[]>([])
  const toggle = (id: string, shared: boolean) => {
    setExcluded((prev) => (shared ? prev.filter((x) => x !== id) : [...prev, id]))
    setError(null)
  }
  const toInput = (c: number) => formatEuros(c).replace(/\s?€/, '')

  if (text === null) {
    return (
      <Button
        size="sm"
        variant="ghost"
        className="self-end"
        onClick={() => {
          setText(toInput(current))
          setExcluded([])
        }}
      >
        <Pencil /> Cambiar total
      </Button>
    )
  }
  const cents = parseEuros(text)
  const diff = cents !== null ? cents - current : null
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (cents === null || cents < 0) return setError('Escribí un importe válido')
    const err = onApply(cents, excluded.filter((id) => items.some((i) => i.id === id)))
    if (err) return setError(err)
    setText(null)
    setError(null)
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
          ? `${diff > 0 ? 'Sube' : 'Baja'} ${formatEuros(Math.abs(diff))}: se reparte entre los muebles${excluded.length > 0 ? ' elegidos' : ''} en proporción a su precio.`
          : 'La diferencia se reparte entre los muebles en proporción a su precio.'}
      </p>
      {items.length > 1 && (
        <fieldset className="flex flex-col gap-1">
          <legend className="mb-0.5 text-xs font-medium">Repartir entre</legend>
          {items.map((i, idx) => (
            <label key={i.id} className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                className="size-4"
                checked={!excluded.includes(i.id)}
                onChange={(e) => toggle(i.id, e.target.checked)}
              />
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
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setText(null)
            setError(null)
          }}
        >
          Cancelar
        </Button>
        <Button size="sm" type="submit">
          Aplicar
        </Button>
      </div>
    </form>
  )
}

/**
 * Ganancia estimada: lo cobrado sin IVA menos lo que se compra (placas, corte,
 * cantos y herrajes). La mano de obra queda como ganancia del taller.
 */
function Profit({ totals, partial }: { totals: QuoteTotals; partial: boolean }) {
  const cost = partial ? totals.acceptedCostCents : totals.costCents
  const profit = partial ? totals.acceptedProfitCents : totals.profitCents
  const base = cost + profit
  const margin = base > 0 ? Math.round((profit / base) * 1000) / 10 : 0
  if (base === 0) return null
  return (
    <section aria-label="Ganancia estimada" className="flex flex-col gap-0.5 rounded-lg bg-muted/60 p-3">
      <h3 className="mb-0.5 text-xs font-medium text-muted-foreground">Ganancia estimada{partial ? ' (de lo aceptado)' : ''}</h3>
      <div className="flex justify-between">
        <span className="text-muted-foreground">Costo de compra</span>
        <span className="tabular-nums">{formatEuros(cost)}</span>
      </div>
      <div className="flex items-baseline justify-between font-semibold">
        <span>Ganancia</span>
        <span className={profit < 0 ? 'tabular-nums text-destructive' : 'tabular-nums text-success'}>
          {formatEuros(profit)} <span className="text-xs font-normal text-muted-foreground">({margin.toLocaleString('es-ES')} %)</span>
        </span>
      </div>
      <p className="text-xs text-muted-foreground">Sin IVA. Costo = placas, corte, cantos y herrajes; la mano de obra queda como ganancia.</p>
    </section>
  )
}

type FreeLine = QuoteData['freeLines'][number]
type Adjustment = QuoteData['adjustments'][number]

export function FreeLinesEditor({
  lines,
  onChange,
  readOnly,
  acceptable,
}: {
  lines: FreeLine[]
  onChange: (l: FreeLine[]) => void
  readOnly: boolean
  acceptable: boolean
}) {
  const set = (i: number, patch: Partial<FreeLine>) => onChange(lines.map((l, j) => (j === i ? { ...l, ...patch } : l)))
  return (
    <div className="flex flex-col gap-2">
      {lines.length === 0 && <p className="text-xs text-muted-foreground">Flete, colocación, diseño… lo que no es un mueble.</p>}
      {lines.map((l, i) => (
        <div key={l.id} className="grid grid-cols-[auto_1fr_8rem_auto] items-center gap-2">
          {acceptable ? (
            <input
              type="checkbox"
              aria-label={`Aceptada: ${l.description || `línea ${i + 1}`}`}
              checked={l.accepted}
              onChange={(e) => set(i, { accepted: e.target.checked })}
            />
          ) : (
            <span />
          )}
          <Input
            aria-label={`Descripción línea ${i + 1}`}
            value={l.description}
            disabled={readOnly}
            onChange={(e) => set(i, { description: e.target.value })}
            placeholder="Descripción"
          />
          {readOnly ? (
            <span className="text-right tabular-nums">{formatEuros(l.amountCents)}</span>
          ) : (
            <MoneyInput id={`fl-${l.id}`} aria-label={`Importe línea ${i + 1}`} cents={l.amountCents} onChange={(c) => set(i, { amountCents: c ?? 0 })} />
          )}
          {!readOnly ? (
            <Button size="icon" variant="ghost" aria-label={`Quitar línea ${i + 1}`} onClick={() => onChange(lines.filter((_, j) => j !== i))}>
              <Trash2 />
            </Button>
          ) : (
            <span />
          )}
        </div>
      ))}
      {!readOnly && (
        <div>
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              onChange([
                ...lines,
                {
                  id: newLocalId(),
                  description: '',
                  amountCents: 0,
                  accepted: true,
                },
              ])
            }
          >
            <Plus /> Línea libre
          </Button>
        </div>
      )}
    </div>
  )
}

export function AdjustmentsEditor({
  items,
  onChange,
  readOnly,
}: {
  items: Adjustment[]
  onChange: (a: Adjustment[]) => void
  readOnly: boolean
}) {
  const set = (i: number, patch: Partial<Adjustment>) => onChange(items.map((a, j) => (j === i ? { ...a, ...patch } : a)))
  return (
    <div className="flex flex-col gap-2">
      {items.length === 0 && <p className="text-xs text-muted-foreground">Descuentos (negativos) o recargos, con su motivo.</p>}
      {items.map((a, i) => (
        <div key={a.id} className="grid grid-cols-[1fr_8rem_auto] items-center gap-2">
          <Input
            aria-label={`Motivo ajuste ${i + 1}`}
            value={a.reason}
            disabled={readOnly}
            onChange={(e) => set(i, { reason: e.target.value })}
            placeholder="Motivo"
          />
          {readOnly ? (
            <span className="text-right tabular-nums">{formatEuros(a.amountCents)}</span>
          ) : (
            <MoneyInput
              id={`adj-${a.id}`}
              aria-label={`Importe del ajuste ${i + 1}`}
              allowNegative
              cents={a.amountCents}
              onChange={(c) => set(i, { amountCents: c ?? 0 })}
            />
          )}
          {!readOnly ? (
            <Button size="icon" variant="ghost" aria-label={`Quitar ajuste ${i + 1}`} onClick={() => onChange(items.filter((_, j) => j !== i))}>
              <Trash2 />
            </Button>
          ) : (
            <span />
          )}
        </div>
      ))}
      {!readOnly && (
        <div>
          <Button size="sm" variant="outline" onClick={() => onChange([...items, { id: newLocalId(), reason: '', amountCents: 0 }])}>
            <Plus /> Ajuste
          </Button>
        </div>
      )}
    </div>
  )
}
