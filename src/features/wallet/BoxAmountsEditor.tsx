import { Input } from '@/components/ui/form'
import type { Box } from '@/data/api'
import { formatEuros, parseEuros } from '@/domain/money'
import { cn } from '@/lib/utils'

/**
 * Importe que sale de cada caja en un pago repartido. Una fila por caja activa
 * (y por cualquier caja con importe). Vacío = 0. Muestra la suma contra lo que
 * tienen que poner las cajas.
 */
export function BoxAmountsEditor({
  boxes,
  value,
  onChange,
  targetCents,
  legend,
  error,
  idPrefix = 'box-amount',
}: {
  boxes: Box[]
  value: Record<string, string>
  onChange: (next: Record<string, string>) => void
  /** Lo que tienen que sumar las cajas (null = todavía no se sabe). */
  targetCents: number | null
  legend: string
  error?: string
  idPrefix?: string
}) {
  const shown = boxes.filter((b) => b.active || (value[b.id] ?? '').trim() !== '')
  const full = Object.fromEntries(shown.map((b) => [b.id, value[b.id] ?? '']))
  const sum = Object.values(full).reduce((s, v) => s + (parseEuros(v) ?? 0), 0)
  const matches = targetCents !== null && sum === targetCents

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-sm font-medium">{legend}</legend>
      {shown.map((b, i) => {
        const id = `${idPrefix}-${i}`
        return (
          <div key={b.id} className="flex items-center justify-between gap-3">
            <label htmlFor={id} className="text-sm">
              {b.name}
              {!b.active && <span className="ml-1 text-xs text-muted-foreground">(inactiva)</span>}
            </label>
            <div className="flex items-center gap-1">
              <Input
                id={id}
                inputMode="decimal"
                className="w-28 text-right"
                value={full[b.id]}
                placeholder="0,00"
                onChange={(e) => onChange({ ...full, [b.id]: e.target.value })}
              />
              <span className="text-sm text-muted-foreground">€</span>
            </div>
          </div>
        )
      })}
      <p
        role="status"
        aria-live="polite"
        className={cn('mt-1 text-right text-sm font-medium', matches ? 'text-success' : 'text-destructive')}
      >
        Suma de cajas: {formatEuros(sum)}
        {targetCents !== null && ` de ${formatEuros(targetCents)}`}
        {targetCents !== null && (matches ? ' ✓' : ' (no coincide)')}
      </p>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </fieldset>
  )
}
