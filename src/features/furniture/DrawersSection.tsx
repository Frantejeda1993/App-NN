import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, Select } from '@/components/ui/form'
import type { Hardware } from '@/data/api'
import { formatEuros } from '@/domain/money'
import type { DrawerGroup, FurnitureItem } from '@/model'
import { NumInput } from './NumInput'

type Drawers = FurnitureItem['drawers']
type Handle = DrawerGroup['handle']

const HANDLE_OPTIONS: [Handle, string][] = [
  ['tirador', 'Tirador del catálogo'],
  ['gola', 'Gola'],
  ['push', 'Push / tip-on'],
  ['ninguno', 'Sin tirador'],
]
const GOLA_HINT = 'Suma madera de frente y mano de obra por cajón (Catálogo → Tarifas)'

/**
 * Cajones del mueble: cantidad, distribución (uno sobre otro / uno al lado de
 * otro) y guía + tirador. Si no son todos iguales, se cargan grupos (cada uno
 * con su cantidad, guía y tirador) y el total es la suma.
 */
export function DrawersSection({
  value,
  onChange,
  slides,
  handles,
  idPrefix,
}: {
  value: Drawers
  onChange: (next: Drawers) => void
  slides: Hardware[]
  handles: Hardware[]
  idPrefix: string
}) {
  const id = (s: string) => `${idPrefix}-${s}`
  const mixed = value.groups.length > 0
  const total = mixed ? value.groups.reduce((s, g) => s + g.count, 0) : value.count

  /** Cambia los grupos y mantiene `count` = suma (lo usan la lista y los datos viejos). */
  const setGroups = (groups: DrawerGroup[]) => onChange({ ...value, groups, count: groups.reduce((s, g) => s + g.count, 0) })

  const toggleMixed = (on: boolean) => {
    if (on) {
      // Arranca con un grupo igual a lo que había; después se agregan los distintos.
      setGroups([{ count: Math.max(value.count, 1), slideHardwareId: value.slideHardwareId, handle: value.handle, handleHardwareId: value.handleHardwareId }])
      return
    }
    // Vuelve a "todos iguales" con las características del primer grupo.
    const first = value.groups[0]
    onChange({
      ...value,
      groups: [],
      count: total,
      slideHardwareId: first?.slideHardwareId ?? null,
      handle: first?.handle ?? 'tirador',
      handleHardwareId: first?.handleHardwareId ?? null,
    })
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {mixed ? (
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">Cajones</span>
            <p className="flex h-11 items-center text-sm md:h-10" aria-live="polite">
              {total} en total <span className="ml-1 text-muted-foreground">(suma de los grupos)</span>
            </p>
          </div>
        ) : (
          <Field id={id('count')} label="Cajones">
            <NumInput id={id('count')} value={value.count} onChange={(n) => onChange({ ...value, count: n })} />
          </Field>
        )}
        {total >= 2 && (
          <fieldset className="flex flex-col gap-1.5 sm:col-span-1 lg:col-span-2">
            <legend className="text-sm font-medium">Distribución de cajones</legend>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
              {(
                [
                  ['vertical', 'Uno sobre otro'],
                  ['horizontal', 'Uno al lado de otro'],
                ] as const
              ).map(([layout, label]) => (
                <label key={layout} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name={id('layout')}
                    className="size-4"
                    checked={value.layout === layout}
                    onChange={() => onChange({ ...value, layout })}
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
        )}
      </div>

      {total > 0 && (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="size-4" checked={mixed} onChange={(e) => toggleMixed(e.target.checked)} />
          Los cajones no son todos iguales (guía o tirador distintos)
        </label>
      )}

      {!mixed && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <SlideSelect id={id('slide')} label="Guía de cajón" value={value.slideHardwareId} slides={slides} onChange={(slideHardwareId) => onChange({ ...value, slideHardwareId })} />
          {value.count > 0 && (
            <HandleFields
              idBase={id('handle')}
              handle={value.handle}
              handleHardwareId={value.handleHardwareId}
              handles={handles}
              onChange={(h) => onChange({ ...value, ...h })}
            />
          )}
        </div>
      )}

      {mixed && (
        <ol aria-label="Grupos de cajones" className="flex flex-col gap-3">
          {value.groups.map((g, i) => {
            const n = i + 1
            const update = (patch: Partial<DrawerGroup>) => setGroups(value.groups.map((x, j) => (j === i ? { ...x, ...patch } : x)))
            return (
              <li key={i} className="rounded-lg border border-border bg-muted/30 p-3">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-sm font-medium">Grupo {n}</span>
                  {value.groups.length > 1 && (
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label={`Quitar grupo ${n}`}
                      onClick={() => setGroups(value.groups.filter((_, j) => j !== i))}
                    >
                      <Trash2 />
                    </Button>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <Field id={id(`g${n}-count`)} label={`Cantidad (grupo ${n})`}>
                    <NumInput id={id(`g${n}-count`)} value={g.count} onChange={(count) => update({ count: Math.max(1, count) })} />
                  </Field>
                  <SlideSelect
                    id={id(`g${n}-slide`)}
                    label={`Guía (grupo ${n})`}
                    value={g.slideHardwareId}
                    slides={slides}
                    onChange={(slideHardwareId) => update({ slideHardwareId })}
                  />
                  <HandleFields
                    idBase={id(`g${n}-handle`)}
                    suffix={` (grupo ${n})`}
                    handle={g.handle}
                    handleHardwareId={g.handleHardwareId}
                    handles={handles}
                    onChange={update}
                  />
                </div>
              </li>
            )
          })}
          {value.groups.length < 20 && (
            <li>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setGroups([...value.groups, { count: 1, slideHardwareId: null, handle: 'tirador', handleHardwareId: null }])}
              >
                <Plus /> Agregar grupo
              </Button>
            </li>
          )}
        </ol>
      )}
    </div>
  )
}

function SlideSelect({
  id,
  label,
  value,
  slides,
  onChange,
}: {
  id: string
  label: string
  value: string | null
  slides: Hardware[]
  onChange: (id: string | null) => void
}) {
  return (
    <Field id={id} label={label}>
      <Select id={id} value={value ?? ''} onChange={(e) => onChange(e.target.value || null)}>
        <option value="">Sin guía</option>
        {slides.map((h) => (
          <option key={h.id} value={h.id}>
            {h.name} ({formatEuros(h.priceCents)})
          </option>
        ))}
      </Select>
    </Field>
  )
}

/** Tipo de tirador y, si es del catálogo, cuál (uno por cajón). */
function HandleFields({
  idBase,
  suffix = '',
  handle,
  handleHardwareId,
  handles,
  onChange,
}: {
  idBase: string
  suffix?: string
  handle: Handle
  handleHardwareId: string | null
  handles: Hardware[]
  onChange: (patch: { handle: Handle; handleHardwareId: string | null }) => void
}) {
  return (
    <>
      {/* Dentro de un grupo el rótulo corto: si no, ocupa dos renglones y desalinea la fila. */}
      <Field id={idBase} label={suffix ? `Tirador${suffix}` : 'Tirador de los cajones'} hint={handle === 'gola' ? GOLA_HINT : undefined}>
        <Select
          id={idBase}
          value={handle}
          onChange={(e) => {
            const next = e.target.value as Handle
            onChange({ handle: next, handleHardwareId: next === 'tirador' ? handleHardwareId : null })
          }}
        >
          {HANDLE_OPTIONS.map(([v, label]) => (
            <option key={v} value={v}>
              {label}
            </option>
          ))}
        </Select>
      </Field>
      {handle === 'tirador' && (
        <Field id={`${idBase}-hw`} label={`¿Qué tirador?${suffix}`} hint="Se cobra uno por cajón">
          <Select id={`${idBase}-hw`} value={handleHardwareId ?? ''} onChange={(e) => onChange({ handle, handleHardwareId: e.target.value || null })}>
            <option value="">Elegí un tirador…</option>
            {handles.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name} ({formatEuros(h.priceCents)})
              </option>
            ))}
          </Select>
        </Field>
      )}
    </>
  )
}
