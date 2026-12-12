/**
 * Estado de «¿Con qué se pagó?» (ver `PaymentSourceFields`): caja, socio o parte
 * un socio y el resto las cajas, con importe por caja.
 */
import { useState } from 'react'
import { splitGeneralExpensePayment, suggestBoxAmounts, type PaymentPart } from '@/domain/generalExpenses'
import { formatEuros, parseEuros } from '@/domain/money'

const toInput = (cents: number) => formatEuros(cents).replace(/\s?€/, '')

export type Payer = 'box' | 'member' | 'mixto'

export function usePaymentSource({
  initialPayer = 'box',
  initialBoxId = '',
  initialPaidBy = '',
  initialPayBoxes = {},
  allowSplit,
  totalCents,
}: {
  initialPayer?: Payer
  initialBoxId?: string
  initialPaidBy?: string
  /** Cajas habituales (id → bp): con más de una, arranca repartido entre ellas. */
  initialPayBoxes?: Record<string, number>
  /** Pago en partes (varias cajas y/o parte de un socio). */
  allowSplit: boolean
  /** Total a pagar (null = todavía no es válido). */
  totalCents: number | null
}) {
  // 'mixto': parte la pone un socio de su bolsillo y el resto sale de las cajas.
  const [payer, setPayer] = useState<Payer>(initialPayer)
  const usual = Object.keys(initialPayBoxes)
  const [boxId, setBoxId] = useState(initialBoxId || (usual.length === 1 ? usual[0] : ''))
  // Pago repartido entre varias cajas (importe por caja). Mientras no se toquen, los
  // importes salen de las cajas habituales (`payWeights`) aplicadas al resto.
  const [boxSplit, setBoxSplit] = useState(usual.length > 1)
  const [payWeights, setPayWeights] = useState<Record<string, number>>(initialPayBoxes)
  const [boxAmounts, setBoxAmounts] = useState<Record<string, string> | null>(null)
  const [partnerAmount, setPartnerAmount] = useState('')
  const [paidBy, setPaidBy] = useState(initialPaidBy)

  // Si no se puede pagar en partes y quedó «mixto» elegido, vale como caja.
  const payerMode: Payer = !allowSplit && payer === 'mixto' ? 'box' : payer
  const partnerCents = payerMode === 'mixto' ? (parseEuros(partnerAmount) ?? 0) : 0
  // Lo que tienen que poner las cajas: el total menos lo del socio.
  const boxesTarget = totalCents !== null && totalCents > 0 ? totalCents - partnerCents : null
  const shownBoxAmounts =
    boxAmounts ??
    Object.fromEntries(Object.entries(suggestBoxAmounts(boxesTarget ?? 0, payWeights)).map(([id, c]) => [id, toInput(c)]))

  /** Precarga las cajas habituales de un gasto general (al elegirlo). */
  function applyUsualBoxes(payBoxes: Record<string, number>) {
    const ids = Object.keys(payBoxes)
    if (ids.length === 0) return
    setBoxSplit(ids.length > 1)
    setPayWeights(payBoxes)
    setBoxAmounts(null)
    if (ids.length === 1) setBoxId(ids[0])
  }

  /** ¿Este pago va en partes (un movimiento por parte)? */
  const isSplit = allowSplit && (payerMode === 'mixto' || (payerMode === 'box' && boxSplit))

  /**
   * Partes del pago: una por caja y, si corresponde, otra por lo que puso el socio.
   * Devuelve null si hay errores (quedan en `errs`, con las claves de los campos).
   */
  function parts(total: number, errs: Record<string, string>): PaymentPart[] | null {
    let partner: { email: string; amountCents: number } | null = null
    if (payerMode === 'member') {
      if (!paidBy) errs.paidBy = 'Elegí el socio'
      return paidBy ? [{ amountCents: total, paidBy, boxId: null }] : null
    }
    if (payerMode === 'mixto') {
      if (!paidBy) errs.paidBy = 'Elegí el socio'
      const cents = parseEuros(partnerAmount)
      if (cents === null || cents <= 0) errs.partnerAmount = 'Escribí cuánto pone el socio'
      else if (cents >= total) errs.partnerAmount = 'Tiene que ser menos que el total (si lo pagó todo, elegí «Lo pagó un socio»)'
      else partner = { email: paidBy, amountCents: cents }
    }
    const rest = total - (partner?.amountCents ?? 0)
    let boxes: Record<string, number> = {}
    if (allowSplit && boxSplit) {
      for (const [id, raw] of Object.entries(shownBoxAmounts)) {
        if (!raw.trim()) continue
        const cents = parseEuros(raw)
        if (cents === null || cents < 0) errs.boxAmounts = 'Cada caja necesita un importe válido'
        else boxes[id] = cents
      }
    } else if (boxId) boxes = { [boxId]: rest }
    else errs.boxId = 'Elegí la caja'
    if (Object.keys(errs).length > 0) return null
    try {
      return splitGeneralExpensePayment({ totalCents: total, partner, boxes })
    } catch (e) {
      errs.boxAmounts = e instanceof Error ? e.message : String(e)
      return null
    }
  }

  return {
    payerMode,
    setPayer,
    boxId,
    setBoxId,
    paidBy,
    setPaidBy,
    boxSplit,
    setBoxSplit,
    shownBoxAmounts,
    setBoxAmounts,
    partnerAmount,
    setPartnerAmount,
    boxesTarget,
    allowSplit,
    totalCents,
    isSplit,
    applyUsualBoxes,
    parts,
  }
}

export type PaymentSource = ReturnType<typeof usePaymentSource>
