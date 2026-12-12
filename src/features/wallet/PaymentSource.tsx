/**
 * «¿Con qué se pagó?»: caja, socio de su bolsillo o (si se puede pagar en partes)
 * parte un socio y el resto las cajas, con importe por caja. Lo usan el pago de un
 * gasto (formulario de movimiento) y el alta de un gasto esporádico, con el mismo formato.
 */
import type { ReactNode } from 'react'
import { Field, Input, Select } from '@/components/ui/form'
import type { Box, Member } from '@/data/api'
import { formatEuros, parseEuros } from '@/domain/money'
import { BoxAmountsEditor } from './BoxAmountsEditor'
import type { PaymentSource } from './usePaymentSource'

/** Selector de caja con el mismo formato que el resto del formulario. */
export function BoxSelect({
  id,
  label,
  boxes,
  value,
  onChange,
  error,
}: {
  id: string
  label: string
  boxes: Box[]
  value: string
  onChange: (v: string) => void
  error?: string
}) {
  return (
    <Field id={id} label={label} error={error}>
      <Select id={id} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error}>
        <option value="">Elegí una caja…</option>
        {boxes.map((b) => (
          <option key={b.id} value={b.id}>
            {b.name}
          </option>
        ))}
      </Select>
    </Field>
  )
}

/** Los campos de «¿Con qué se pagó?». */
export function PaymentSourceFields({
  pay,
  boxes,
  members,
  errors,
  idPrefix = 'mv',
  children,
}: {
  pay: PaymentSource
  boxes: Box[]
  members: Member[]
  errors: Record<string, string>
  idPrefix?: string
  /** Algo más dentro del grupo (al final). */
  children?: ReactNode
}) {
  const { payerMode, allowSplit, totalCents } = pay
  const partnerCents = parseEuros(pay.partnerAmount) ?? 0
  const memberSelect = (id: string, label: string, hint?: string) => (
    <Field id={id} label={label} hint={hint} error={errors.paidBy ?? (payerMode === 'member' ? errors.boxId : undefined)}>
      <Select id={id} value={pay.paidBy} onChange={(e) => pay.setPaidBy(e.target.value)}>
        <option value="">Elegí un socio…</option>
        {members.map((m) => (
          <option key={m.email} value={m.email}>
            {m.name}
          </option>
        ))}
      </Select>
    </Field>
  )

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-sm font-medium">¿Con qué se pagó?</legend>
      <div className="flex flex-wrap gap-4 text-sm">
        <label className="flex items-center gap-2">
          <input type="radio" name={`${idPrefix}-payer`} checked={payerMode === 'box'} onChange={() => pay.setPayer('box')} />
          Desde una caja del taller
        </label>
        <label className="flex items-center gap-2">
          <input type="radio" name={`${idPrefix}-payer`} checked={payerMode === 'member'} onChange={() => pay.setPayer('member')} />
          Lo pagó un socio de su bolsillo
        </label>
        {allowSplit && (
          <label className="flex items-center gap-2">
            <input type="radio" name={`${idPrefix}-payer`} checked={payerMode === 'mixto'} onChange={() => pay.setPayer('mixto')} />
            Parte un socio y el resto las cajas
          </label>
        )}
      </div>
      {payerMode === 'mixto' && (
        <div className="grid gap-3 md:grid-cols-2">
          {memberSelect(`${idPrefix}-paidby`, 'Socio que pone una parte *')}
          <Field
            id={`${idPrefix}-partner-amount`}
            label="Cuánto pone el socio (€) *"
            hint={
              totalCents !== null && partnerCents > 0
                ? `El taller le queda debiendo esto. El resto (${formatEuros(Math.max(0, totalCents - partnerCents))}) sale de las cajas.`
                : 'El taller le queda debiendo este importe; el resto sale de las cajas.'
            }
            error={errors.partnerAmount}
          >
            <Input
              id={`${idPrefix}-partner-amount`}
              inputMode="decimal"
              placeholder="0,00"
              value={pay.partnerAmount}
              aria-invalid={!!errors.partnerAmount}
              onChange={(e) => pay.setPartnerAmount(e.target.value)}
            />
          </Field>
        </div>
      )}
      {payerMode === 'box' || payerMode === 'mixto' ? (
        allowSplit ? (
          <div className="flex flex-col gap-2">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={pay.boxSplit} onChange={(e) => pay.setBoxSplit(e.target.checked)} className="size-4" />
              Repartir entre varias cajas
            </label>
            {pay.boxSplit ? (
              <BoxAmountsEditor
                idPrefix={`${idPrefix}-boxamount`}
                legend={payerMode === 'mixto' ? 'Cuánto sale de cada caja (lo que no pone el socio)' : 'Cuánto sale de cada caja'}
                boxes={boxes}
                value={pay.shownBoxAmounts}
                onChange={pay.setBoxAmounts}
                targetCents={pay.boxesTarget}
                error={errors.boxAmounts}
              />
            ) : (
              <BoxSelect
                id={`${idPrefix}-box`}
                label={payerMode === 'mixto' ? 'Caja del resto *' : 'Caja *'}
                boxes={boxes}
                value={pay.boxId}
                onChange={pay.setBoxId}
                error={errors.boxId}
              />
            )}
          </div>
        ) : (
          <BoxSelect id={`${idPrefix}-box`} label="Caja *" boxes={boxes} value={pay.boxId} onChange={pay.setBoxId} error={errors.boxId} />
        )
      ) : (
        memberSelect(`${idPrefix}-paidby`, 'Socio que pagó *', 'El taller le queda debiendo este importe')
      )}
      {children}
    </fieldset>
  )
}
