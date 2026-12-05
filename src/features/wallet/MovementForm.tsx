import { Plus, Trash2 } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Field, Input, Select, Textarea } from '@/components/ui/form'
import type { Box, GeneralExpense, Member, Project } from '@/data/api'
import { todayIso } from '@/domain/dates'
import { splitGeneralExpensePayment, suggestBoxAmounts } from '@/domain/generalExpenses'
import { formatEuros, parseEuros } from '@/domain/money'
import { MEMBER_MOVEMENT_TYPES, MovementDataSchema, shapeMovement, type MovementData, type MovementType } from '@/model'
import { BoxAmountsEditor } from './BoxAmountsEditor'
import { FORM_TYPES, TYPE_LABELS } from './labels'

const toInput = (cents: number) => formatEuros(cents).replace(/\s?€/, '')

/** Errores que ya se muestran junto a su campo. */
const SHOWN_INLINE = new Set([
  'amountCents',
  'date',
  'projectId',
  'projectSplits',
  'boxId',
  'toBoxId',
  'paidBy',
  'memberEmail',
  'category',
  'description',
  'generalExpenseId',
  'boxAmounts',
  'partnerAmount',
])

interface SplitRow {
  projectId: string
  amount: string
}

export interface MovementFormProps {
  boxes: Box[]
  members: Member[]
  projects: Project[]
  /** Lo que el taller le debe a cada socio (para el reintegro). */
  debts?: Record<string, number>
  /** Gastos generales (habilita el tipo "Gasto general"). */
  generalExpenses?: GeneralExpense[]
  initial?: Partial<MovementData>
  submitLabel: string
  /** Devuelve true si la escritura se inició (el botón queda bloqueado para no duplicarla). */
  onSubmit: (data: MovementData) => boolean
  /**
   * Pago de un gasto general repartido (varias cajas y/o parte de un socio):
   * recibe un movimiento por parte. Sin esto el pago sale de una sola caja o socio.
   */
  onSubmitMany?: (parts: MovementData[]) => boolean
  onCancel?: () => void
  /**
   * Formulario del reparto del fondo del taller (habilita el tipo "reparto").
   * Al elegirlo se muestra este formulario en lugar de los campos del movimiento.
   */
  distribution?: ReactNode
}

export function MovementForm({
  boxes,
  members,
  projects,
  debts = {},
  generalExpenses = [],
  initial,
  submitLabel,
  onSubmit,
  onSubmitMany,
  onCancel,
  distribution,
}: MovementFormProps) {
  // Doble clic / Enter: la navegación no desmonta al instante y se duplicaría el movimiento.
  const submitting = useRef(false)
  const [busy, setBusy] = useState(false)
  const [type, setType] = useState<MovementType>(initial?.type ?? 'cobro')
  const [generalExpenseId, setGeneralExpenseId] = useState(initial?.generalExpenseId ?? '')
  // Lo que la app completó a partir del gasto general elegido (ver chooseGeneralExpense).
  const autoFilled = useRef<{ amount: string; category: string; description: string } | null>(
    (() => {
      const g = generalExpenses.find((x) => x.id === initial?.generalExpenseId)
      return g ? { amount: toInput(g.amountCents), category: g.category, description: g.name } : null
    })(),
  )
  const [amount, setAmount] = useState(initial?.amountCents ? toInput(initial.amountCents) : '')
  const [date, setDate] = useState(initial?.date ?? todayIso())
  const [description, setDescription] = useState(initial?.description ?? '')
  const [category, setCategory] = useState(initial?.category ?? '')
  const [pending, setPending] = useState(initial?.status === 'pendiente_pago')
  // 'mixto': parte la pone un socio de su bolsillo y el resto sale de las cajas (gasto general).
  const [payer, setPayer] = useState<'box' | 'member' | 'mixto'>(initial?.paidBy ? 'member' : 'box')
  const initialPayBoxes = generalExpenses.find((x) => x.id === initial?.generalExpenseId)?.payBoxes ?? {}
  const [boxId, setBoxId] = useState(
    initial?.boxId ?? (Object.keys(initialPayBoxes).length === 1 ? Object.keys(initialPayBoxes)[0] : ''),
  )
  // Pago repartido entre varias cajas (importe por caja). Mientras no se toquen, los
  // importes salen de las cajas habituales del gasto (`payWeights`) aplicadas al resto.
  const [boxSplit, setBoxSplit] = useState(Object.keys(initialPayBoxes).length > 1)
  const [payWeights, setPayWeights] = useState<Record<string, number>>(initialPayBoxes)
  const [boxAmounts, setBoxAmounts] = useState<Record<string, string> | null>(null)
  const [partnerAmount, setPartnerAmount] = useState('')
  const [toBoxId, setToBoxId] = useState(initial?.toBoxId ?? '')
  const [paidBy, setPaidBy] = useState(initial?.paidBy ?? '')
  const [memberEmail, setMemberEmail] = useState(initial?.memberEmail ?? '')
  const [projectId, setProjectId] = useState(initial?.projectId ?? '')
  const [splitMode, setSplitMode] = useState((initial?.projectSplits?.length ?? 0) > 0)
  const [splits, setSplits] = useState<SplitRow[]>(
    initial?.projectSplits?.length
      ? initial.projectSplits.map((s) => ({ projectId: s.projectId, amount: toInput(s.amountCents) }))
      : [
          { projectId: '', amount: '' },
          { projectId: '', amount: '' },
        ],
  )
  const [errors, setErrors] = useState<Record<string, string>>({})

  const isExpense = type === 'gasto_proyecto' || type === 'gasto_general'
  const usesMember = MEMBER_MOVEMENT_TYPES.includes(type)
  // El reparto del fondo del taller no mueve dinero de las cajas.
  const usesMemberBox = usesMember && type !== 'reparto'
  const activeBoxes = boxes.filter((b) => b.active || b.id === initial?.boxId || b.id === initial?.toBoxId)
  const activeMembers = members.filter((m) => m.active || m.email === initial?.paidBy || m.email === initial?.memberEmail)
  const keepProjects = new Set([initial?.projectId, ...(initial?.projectSplits ?? []).map((s) => s.projectId)])
  const selectableProjects = projects.filter((p) => p.status !== 'archivado' || keepProjects.has(p.id))
  const selectableExpenses = generalExpenses.filter((g) => g.active || g.id === initial?.generalExpenseId)
  const types: MovementType[] = [
    ...FORM_TYPES,
    ...(selectableExpenses.length > 0 || initial?.type === 'gasto_general' ? (['gasto_general'] as const) : []),
    ...(distribution || initial?.type === 'reparto' ? (['reparto'] as const) : []),
  ]

  /**
   * Al elegir un gasto general se completan importe, categoría y descripción.
   * Se reemplaza un campo si está vacío o si todavía tiene lo que completó la app
   * con el gasto anterior; nunca lo que escribió el usuario.
   */
  function chooseGeneralExpense(id: string) {
    setGeneralExpenseId(id)
    const g = generalExpenses.find((x) => x.id === id)
    if (!g) return
    const prev = autoFilled.current
    const replaceable = (current: string, auto: string | undefined) => !current.trim() || current === auto
    const next = { amount: toInput(g.amountCents), category: g.category, description: g.name }
    if (replaceable(amount, prev?.amount)) setAmount(next.amount)
    if (replaceable(category, prev?.category)) setCategory(next.category)
    if (replaceable(description, prev?.description)) setDescription(next.description)
    autoFilled.current = next
    // Las cajas de donde se paga habitualmente.
    const usual = Object.keys(g.payBoxes)
    if (usual.length > 0) {
      setBoxSplit(usual.length > 1)
      setPayWeights(g.payBoxes)
      setBoxAmounts(null)
      if (usual.length === 1) setBoxId(usual[0])
    }
  }

  // Solo un gasto general nuevo se puede pagar en partes (varios movimientos).
  const multiPay = type === 'gasto_general' && !!onSubmitMany
  // Si se cambió a otro tipo con «mixto» elegido, vale como caja.
  const payerMode = !multiPay && payer === 'mixto' ? 'box' : payer
  // Lo que tienen que poner las cajas: el total menos lo del socio.
  const totalCents = parseEuros(amount)
  const partnerCents = payerMode === 'mixto' ? (parseEuros(partnerAmount) ?? 0) : 0
  const boxesTarget = totalCents !== null && totalCents > 0 ? totalCents - partnerCents : null
  const shownBoxAmounts =
    boxAmounts ??
    Object.fromEntries(
      Object.entries(suggestBoxAmounts(boxesTarget ?? 0, payWeights)).map(([id, c]) => [id, toInput(c)]),
    )

  /**
   * Pago repartido de un gasto general: un movimiento por caja y, si corresponde,
   * otro por lo que puso el socio. Devuelve null si hay errores (quedan en `errs`).
   */
  function paymentParts(total: number, errs: Record<string, string>): MovementData[] | null {
    let partner: { email: string; amountCents: number } | null = null
    if (payerMode === 'mixto') {
      if (!paidBy) errs.paidBy = 'Elegí el socio'
      const cents = parseEuros(partnerAmount)
      if (cents === null || cents <= 0) errs.partnerAmount = 'Escribí cuánto pone el socio'
      else if (cents >= total) errs.partnerAmount = 'Tiene que ser menos que el total (si lo pagó todo, elegí «Lo pagó un socio»)'
      else partner = { email: paidBy, amountCents: cents }
    }
    const rest = total - (partner?.amountCents ?? 0)
    let boxes: Record<string, number> = {}
    if (boxSplit) {
      for (const [id, raw] of Object.entries(shownBoxAmounts)) {
        if (!raw.trim()) continue
        const cents = parseEuros(raw)
        if (cents === null || cents < 0) errs.boxAmounts = 'Cada caja necesita un importe válido'
        else boxes[id] = cents
      }
    } else if (boxId) boxes = { [boxId]: rest }
    else errs.boxId = 'Elegí la caja'
    if (Object.keys(errs).length > 0) return null
    let parts
    try {
      parts = splitGeneralExpensePayment({ totalCents: total, partner, boxes })
    } catch (e) {
      errs.boxAmounts = e instanceof Error ? e.message : String(e)
      return null
    }
    const out: MovementData[] = []
    for (const p of parts) {
      const parsed = MovementDataSchema.safeParse(
        shapeMovement({
          type,
          pending: false,
          payer: p.paidBy ? 'member' : 'box',
          splitMode: false,
          amountCents: p.amountCents,
          date,
          description,
          category,
          boxId: p.boxId ?? '',
          toBoxId: '',
          paidBy: p.paidBy ?? '',
          memberEmail: '',
          projectId: '',
          projectSplits: [],
          generalExpenseId,
        }),
      )
      if (!parsed.success) {
        for (const issue of parsed.error.issues) errs[String(issue.path[0] ?? 'form')] ??= issue.message
        return null
      }
      out.push(parsed.data)
    }
    return out
  }

  const splitTotal = splits.reduce((s, r) => s + (parseEuros(r.amount) ?? 0), 0)
  const amountCents = parseEuros(amount)

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (amountCents === null || amountCents <= 0) errs.amountCents = 'Escribí un importe mayor a 0'
    const splitCents = splits.map((r) => parseEuros(r.amount))
    if (type === 'gasto_proyecto' && splitMode && splitCents.some((c) => c === null || c <= 0)) {
      errs.projectSplits = 'Cada parte del reparto necesita un importe mayor a 0'
    }

    if (multiPay && onSubmitMany && !pending && (payerMode === 'mixto' || (payerMode === 'box' && boxSplit))) {
      if (!generalExpenseId) errs.generalExpenseId = 'Elegí el gasto general'
      const parts = amountCents !== null && amountCents > 0 && !errs.generalExpenseId ? paymentParts(amountCents, errs) : null
      setErrors(errs)
      if (!parts || Object.keys(errs).length > 0 || submitting.current) return
      submitting.current = true
      setBusy(true)
      if (!(parts.length === 1 ? onSubmit(parts[0]) : onSubmitMany(parts))) {
        submitting.current = false
        setBusy(false)
      }
      return
    }

    // Qué campos lleva cada tipo lo decide el modelo; acá solo se junta lo cargado.
    const data = shapeMovement({
      type,
      pending,
      payer: payerMode === 'member' ? 'member' : 'box',
      splitMode,
      amountCents: amountCents ?? 0,
      date,
      description,
      category,
      boxId,
      toBoxId,
      paidBy,
      memberEmail,
      projectId,
      projectSplits: splits.map((r, i) => ({ projectId: r.projectId, amountCents: splitCents[i] ?? 0 })),
      generalExpenseId,
    })
    const parsed = MovementDataSchema.safeParse(data)
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form')
        errs[key] ??= issue.message
      }
    }
    setErrors(errs)
    if (Object.keys(errs).length > 0 || !parsed.success || submitting.current) return
    submitting.current = true
    setBusy(true)
    if (!onSubmit(parsed.data)) {
      submitting.current = false
      setBusy(false)
    }
  }

  const boxSelect = (id: string, label: string, value: string, set: (v: string) => void, error?: string) => (
    <Field id={id} label={label} error={error}>
      <Select id={id} value={value} onChange={(e) => set(e.target.value)} aria-invalid={!!error}>
        <option value="">Elegí una caja…</option>
        {activeBoxes.map((b) => (
          <option key={b.id} value={b.id}>
            {b.name}
          </option>
        ))}
      </Select>
    </Field>
  )

  const projectOptions = (
    <>
      <option value="">Elegí un proyecto…</option>
      {selectableProjects.map((p) => (
        <option key={p.id} value={p.id}>
          {p.title}
        </option>
      ))}
    </>
  )

  const typeField = (
    <Field id="mv-type" label="Tipo de movimiento" className="md:col-span-2">
      <Select id="mv-type" value={type} onChange={(e) => setType(e.target.value as MovementType)}>
        {types.map((t) => (
          <option key={t} value={t}>
            {TYPE_LABELS[t]}
          </option>
        ))}
      </Select>
    </Field>
  )

  // El reparto entre socios es su propio formulario (calcula las partes iguales).
  if (type === 'reparto' && distribution) {
    return (
      <div className="flex flex-col gap-4">
        {typeField}
        {distribution}
      </div>
    )
  }

  return (
    <form noValidate onSubmit={submit} className="grid gap-4 md:grid-cols-2">
      {typeField}

      {type === 'gasto_general' && (
        <Field id="mv-general" label="Gasto general *" error={errors.generalExpenseId} className="md:col-span-2">
          <Select
            id="mv-general"
            value={generalExpenseId}
            onChange={(e) => chooseGeneralExpense(e.target.value)}
            aria-invalid={!!errors.generalExpenseId}
          >
            <option value="">Elegí un gasto general…</option>
            {selectableExpenses.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name} ({g.category})
              </option>
            ))}
          </Select>
        </Field>
      )}

      <Field id="mv-amount" label="Importe (€) *" error={errors.amountCents}>
        <Input
          id="mv-amount"
          inputMode="decimal"
          placeholder="0,00"
          value={amount}
          aria-invalid={!!errors.amountCents}
          onChange={(e) => setAmount(e.target.value)}
        />
      </Field>
      <Field id="mv-date" label="Fecha" error={errors.date}>
        <Input id="mv-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </Field>

      {(type === 'cobro' || type === 'gasto_proyecto') && (
        <div className="flex flex-col gap-2 md:col-span-2">
          {type === 'gasto_proyecto' && (
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={splitMode} onChange={(e) => setSplitMode(e.target.checked)} className="size-4" />
              Repartir entre varios proyectos (compra compartida)
            </label>
          )}
          {!splitMode || type === 'cobro' ? (
            <Field id="mv-project" label="Proyecto *" error={errors.projectId}>
              <Select id="mv-project" value={projectId} onChange={(e) => setProjectId(e.target.value)} aria-invalid={!!errors.projectId}>
                {projectOptions}
              </Select>
            </Field>
          ) : (
            <fieldset className="flex flex-col gap-2 rounded-md border border-border p-3">
              <legend className="px-1 text-sm font-medium">Reparto entre proyectos</legend>
              {splits.map((row, i) => (
                <div key={i} className="flex flex-wrap items-center gap-2">
                  <Select
                    aria-label={`Proyecto ${i + 1}`}
                    className="min-w-40 flex-1"
                    value={row.projectId}
                    onChange={(e) => setSplits(splits.map((r, j) => (j === i ? { ...r, projectId: e.target.value } : r)))}
                  >
                    {projectOptions}
                  </Select>
                  <Input
                    aria-label={`Importe proyecto ${i + 1}`}
                    inputMode="decimal"
                    placeholder="0,00"
                    className="w-28 text-right"
                    value={row.amount}
                    onChange={(e) => setSplits(splits.map((r, j) => (j === i ? { ...r, amount: e.target.value } : r)))}
                  />
                  {splits.length > 2 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Quitar proyecto ${i + 1}`}
                      onClick={() => setSplits(splits.filter((_, j) => j !== i))}
                    >
                      <Trash2 />
                    </Button>
                  )}
                </div>
              ))}
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <Button size="sm" variant="outline" onClick={() => setSplits([...splits, { projectId: '', amount: '' }])}>
                  <Plus /> Agregar proyecto
                </Button>
                <span className={amountCents !== null && splitTotal !== amountCents ? 'text-destructive' : 'text-muted-foreground'}>
                  Suma de partes: {formatEuros(splitTotal)}
                  {amountCents !== null && ` de ${formatEuros(amountCents)}`}
                </span>
              </div>
              {errors.projectSplits && (
                <p role="alert" className="text-sm text-destructive">
                  {errors.projectSplits}
                </p>
              )}
            </fieldset>
          )}
        </div>
      )}

      {isExpense && (
        <div className="flex flex-col gap-3 md:col-span-2">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={pending} onChange={(e) => setPending(e.target.checked)} className="size-4" />
            Todavía no está pagado (pendiente de pago)
          </label>
          {!pending && (
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1 text-sm font-medium">¿Con qué se pagó?</legend>
              <div className="flex flex-wrap gap-4 text-sm">
                <label className="flex items-center gap-2">
                  <input type="radio" name="payer" checked={payerMode === 'box'} onChange={() => setPayer('box')} />
                  Desde una caja del taller
                </label>
                <label className="flex items-center gap-2">
                  <input type="radio" name="payer" checked={payerMode === 'member'} onChange={() => setPayer('member')} />
                  Lo pagó un socio de su bolsillo
                </label>
                {multiPay && (
                  <label className="flex items-center gap-2">
                    <input type="radio" name="payer" checked={payerMode === 'mixto'} onChange={() => setPayer('mixto')} />
                    Parte un socio y el resto las cajas
                  </label>
                )}
              </div>
              {payerMode === 'mixto' && (
                <div className="grid gap-3 md:grid-cols-2">
                  <Field id="mv-paidby" label="Socio que pone una parte *" error={errors.paidBy}>
                    <Select id="mv-paidby" value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
                      <option value="">Elegí un socio…</option>
                      {activeMembers.map((m) => (
                        <option key={m.email} value={m.email}>
                          {m.name}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field
                    id="mv-partner-amount"
                    label="Cuánto pone el socio (€) *"
                    hint={
                      amountCents !== null && (parseEuros(partnerAmount) ?? 0) > 0
                        ? `El taller le queda debiendo esto. El resto (${formatEuros(Math.max(0, amountCents - (parseEuros(partnerAmount) ?? 0)))}) sale de las cajas.`
                        : 'El taller le queda debiendo este importe; el resto sale de las cajas.'
                    }
                    error={errors.partnerAmount}
                  >
                    <Input
                      id="mv-partner-amount"
                      inputMode="decimal"
                      placeholder="0,00"
                      value={partnerAmount}
                      aria-invalid={!!errors.partnerAmount}
                      onChange={(e) => setPartnerAmount(e.target.value)}
                    />
                  </Field>
                </div>
              )}
              {payerMode === 'box' || payerMode === 'mixto' ? (
                multiPay ? (
                  <div className="flex flex-col gap-2">
                    <label className="flex items-center gap-2 text-sm">
                      <input type="checkbox" checked={boxSplit} onChange={(e) => setBoxSplit(e.target.checked)} className="size-4" />
                      Repartir entre varias cajas
                    </label>
                    {boxSplit ? (
                      <BoxAmountsEditor
                        idPrefix="mv-boxamount"
                        legend={payerMode === 'mixto' ? 'Cuánto sale de cada caja (lo que no pone el socio)' : 'Cuánto sale de cada caja'}
                        boxes={activeBoxes}
                        value={shownBoxAmounts}
                        onChange={setBoxAmounts}
                        targetCents={boxesTarget}
                        error={errors.boxAmounts}
                      />
                    ) : (
                      boxSelect('mv-box', payerMode === 'mixto' ? 'Caja del resto *' : 'Caja *', boxId, setBoxId, errors.boxId)
                    )}
                  </div>
                ) : (
                  boxSelect('mv-box', 'Caja *', boxId, setBoxId, errors.boxId)
                )
              ) : (
                <Field id="mv-paidby" label="Socio que pagó *" hint="El taller le queda debiendo este importe" error={errors.paidBy ?? errors.boxId}>
                  <Select id="mv-paidby" value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
                    <option value="">Elegí un socio…</option>
                    {activeMembers.map((m) => (
                      <option key={m.email} value={m.email}>
                        {m.name}
                      </option>
                    ))}
                  </Select>
                </Field>
              )}
            </fieldset>
          )}
          <Field id="mv-category" label="Categoría" hint="Maderas, ferretería, herrajes, LEDs…" error={errors.category}>
            <Input id="mv-category" value={category} onChange={(e) => setCategory(e.target.value)} />
          </Field>
        </div>
      )}

      {usesMember && (
        <>
          <Field
            id="mv-member"
            label="Socio *"
            error={errors.memberEmail}
            hint={
              type === 'reintegro' && memberEmail && (debts[memberEmail] ?? 0) !== 0
                ? `El taller le debe ${formatEuros(debts[memberEmail] ?? 0)}`
                : undefined
            }
          >
            <Select id="mv-member" value={memberEmail} onChange={(e) => setMemberEmail(e.target.value)} aria-invalid={!!errors.memberEmail}>
              <option value="">Elegí un socio…</option>
              {activeMembers.map((m) => (
                <option key={m.email} value={m.email}>
                  {m.name}
                </option>
              ))}
            </Select>
          </Field>
          {usesMemberBox && boxSelect('mv-box', 'Caja *', boxId, setBoxId, errors.boxId)}
        </>
      )}

      {type === 'cobro' && boxSelect('mv-box', 'Caja donde entra *', boxId, setBoxId, errors.boxId)}

      {type === 'transferencia' && (
        <>
          {boxSelect('mv-box', 'Desde la caja *', boxId, setBoxId, errors.boxId)}
          {boxSelect('mv-tobox', 'Hacia la caja *', toBoxId, setToBoxId, errors.toBoxId)}
        </>
      )}

      <Field id="mv-description" label="Descripción" className="md:col-span-2" error={errors.description}>
        <Textarea id="mv-description" placeholder="Ej.: seña cocina, compra de bisagras…" value={description} onChange={(e) => setDescription(e.target.value)} />
      </Field>

      {/* Errores sin campo propio (estado, tipo…): que nunca quede un "no hace nada". */}
      {Object.entries(errors)
        .filter(([k]) => !SHOWN_INLINE.has(k))
        .map(([k, msg]) => (
          <p key={k} role="alert" className="text-sm text-destructive md:col-span-2">
            {msg}
          </p>
        ))}

      <div className="flex gap-2 md:col-span-2">
        <Button type="submit" disabled={busy}>
          {submitLabel}
        </Button>
        {onCancel && (
          <Button variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
        )}
      </div>
    </form>
  )
}
