import { Input } from '@/components/ui/form'
import type { Box } from '@/data/api'
import { formatPercent } from '@/domain/percent'
import { parsePercentInputs } from '@/domain/projects'
import { cn } from '@/lib/utils'

/**
 * Porcentaje por caja (de dónde sale un pago). Una fila por caja activa y por
 * cualquier caja que ya figure. Vacío = 0 %. Con `optional`, todo vacío es válido
 * (no hay cajas habituales).
 */
export function BoxSharesEditor({
  boxes,
  value,
  onChange,
  legend,
  hint,
  optional = false,
  idPrefix = 'box-share',
}: {
  boxes: Box[]
  value: Record<string, string>
  onChange: (next: Record<string, string>) => void
  legend: string
  hint?: string
  optional?: boolean
  idPrefix?: string
}) {
  const shown = boxes.filter((b) => b.active || (value[b.id] ?? '').trim() !== '')
  const full = Object.fromEntries(shown.map((b) => [b.id, value[b.id] ?? '']))
  const parsed = parsePercentInputs(full)
  const empty = Object.values(full).every((v) => v.trim() === '')

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-sm font-medium">{legend}</legend>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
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
                className="w-24 text-right"
                value={full[b.id]}
                placeholder="0"
                onChange={(e) => onChange({ ...full, [b.id]: e.target.value })}
              />
              <span className="text-sm text-muted-foreground">%</span>
            </div>
          </div>
        )
      })}
      <p
        role="status"
        aria-live="polite"
        className={cn(
          'mt-1 text-right text-sm font-medium',
          optional && empty ? 'text-muted-foreground' : parsed.ok ? 'text-success' : 'text-destructive',
        )}
      >
        {optional && empty ? 'Sin cajas habituales' : parsed.ok ? `Total ${formatPercent(parsed.totalBp)}` : parsed.error}
      </p>
    </fieldset>
  )
}

