import { describe, expect, it } from 'vitest'
import { MovementDataSchema, shapeMovement, type MovementDraft } from './wallet'

/** Un formulario con TODO cargado: cada caso comprueba qué queda según el tipo. */
const full: MovementDraft = {
  type: 'cobro',
  pending: false,
  payer: 'box',
  splitMode: false,
  amountCents: 1000,
  date: '2026-12-01',
  description: 'Algo',
  category: 'Insumos',
  boxId: 'caja1',
  toBoxId: 'caja2',
  paidBy: 'b@x.com',
  memberEmail: 'a@x.com',
  projectId: 'p1',
  projectSplits: [
    { projectId: 'p1', amountCents: 400 },
    { projectId: 'p2', amountCents: 600 },
  ],
  generalExpenseId: 'g1',
}

const none = { boxId: null, toBoxId: null, paidBy: null, memberEmail: null, projectId: null, projectSplits: [], generalExpenseId: null }

const valid = (d: MovementDraft) => MovementDataSchema.safeParse(shapeMovement(d)).success

describe('shapeMovement: qué campos lleva un movimiento según su tipo', () => {
  it('cobro: proyecto y caja', () => {
    expect(shapeMovement(full)).toEqual({
      type: 'cobro',
      status: 'pagado',
      amountCents: 1000,
      date: '2026-12-01',
      description: 'Algo',
      category: '',
      ...none,
      boxId: 'caja1',
      projectId: 'p1',
    })
    expect(valid(full)).toBe(true)
  })

  it('gasto pendiente: sin origen del dinero', () => {
    const d = { ...full, type: 'gasto_proyecto' as const, pending: true }
    expect(shapeMovement(d)).toMatchObject({ ...none, status: 'pendiente_pago', category: 'Insumos', projectId: 'p1' })
    expect(valid(d)).toBe(true)
  })

  it('gasto pagado desde una caja: caja, sin socio que pagó', () => {
    const d = { ...full, type: 'gasto_proyecto' as const }
    expect(shapeMovement(d)).toMatchObject({ ...none, status: 'pagado', boxId: 'caja1', projectId: 'p1' })
    expect(valid(d)).toBe(true)
  })

  it('gasto pagado por un socio: quién pagó, sin caja', () => {
    const d = { ...full, type: 'gasto_general' as const, payer: 'member' as const }
    expect(shapeMovement(d)).toMatchObject({ ...none, status: 'pagado', paidBy: 'b@x.com', generalExpenseId: 'g1' })
    expect(valid(d)).toBe(true)
  })

  it('gasto repartido entre proyectos: las partes, sin proyecto único', () => {
    const d = { ...full, type: 'gasto_proyecto' as const, splitMode: true }
    expect(shapeMovement(d)).toMatchObject({ ...none, boxId: 'caja1', projectSplits: full.projectSplits })
    expect(valid(d)).toBe(true)
  })

  it('retiro, aporte y reintegro: socio y caja', () => {
    for (const type of ['retiro', 'aporte', 'reintegro'] as const) {
      const d = { ...full, type, pending: true, payer: 'member' as const }
      expect(shapeMovement(d)).toMatchObject({ ...none, status: 'pagado', category: '', memberEmail: 'a@x.com', boxId: 'caja1' })
      expect(valid(d)).toBe(true)
    }
  })

  it('transferencia: caja de origen y destino', () => {
    const d = { ...full, type: 'transferencia' as const }
    expect(shapeMovement(d)).toMatchObject({ ...none, boxId: 'caja1', toBoxId: 'caja2' })
    expect(valid(d)).toBe(true)
  })

  it('reparto: solo el socio, sin caja', () => {
    const d = { ...full, type: 'reparto' as const }
    expect(shapeMovement(d)).toMatchObject({ ...none, memberEmail: 'a@x.com' })
    expect(valid(d)).toBe(true)
  })

  it('un campo vacío del formulario queda en nulo (y la validación avisa)', () => {
    const d = { ...full, type: 'cobro' as const, boxId: '', projectId: '' }
    expect(shapeMovement(d)).toMatchObject({ boxId: null, projectId: null })
    expect(valid(d)).toBe(false)
  })
})
