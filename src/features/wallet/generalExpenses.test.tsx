import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Timestamp } from 'firebase/firestore'
import { describe, expect, it } from 'vitest'
import { todayIso } from '@/domain/dates'
import { FakeDataApi } from '@/test/fakeApi'
import { renderApp } from '@/test/renderApp'

const today = todayIso()
const SHARES = { 'nacho@gmail.com': 5000, 'nahuel@gmail.com': 5000 }

function seed() {
  const api = new FakeDataApi()
  const efectivo = api.seedBox('Efectivo')
  const banco = api.seedBox('Banco')
  return { api, efectivo, banco }
}

describe('gastos generales', () => {
  it('crea un gasto fijo con reparto', async () => {
    const { api } = seed()
    renderApp('/billetera/gastos/nuevo?tipo=fijo', api)

    await userEvent.type(await screen.findByLabelText(/nombre/i), 'Alquiler del taller')
    await userEvent.type(screen.getByLabelText(/importe habitual/i), '250')
    await userEvent.selectOptions(screen.getByLabelText(/vence el día/i), '1')
    await userEvent.click(screen.getByRole('button', { name: /crear gasto fijo/i }))

    const fixed = await screen.findByRole('list', { name: 'Gastos fijos' })
    expect(within(fixed).getByText('Alquiler del taller')).toBeInTheDocument()
    // Creado hoy: si su día ya pasó este mes, recién vence el mes que viene.
    expect([...api.generalExpenses.values()][0]).toMatchObject({
      kind: 'fijo',
      amountCents: 25000,
      dayOfMonth: 1,
      shares: { 'nacho@gmail.com': 5000, 'nahuel@gmail.com': 5000, taller: 0 },
    })
  })

  it('no deja guardar un reparto que no suma 100 %', async () => {
    const { api } = seed()
    renderApp('/billetera/gastos/nuevo?tipo=fijo', api)
    await userEvent.type(await screen.findByLabelText(/nombre/i), 'Luz')
    await userEvent.type(screen.getByLabelText(/importe habitual/i), '80')
    const nacho = screen.getByLabelText('Nacho')
    await userEvent.clear(nacho)
    await userEvent.type(nacho, '30')
    await userEvent.click(screen.getByRole('button', { name: /crear gasto fijo/i }))
    expect(await screen.findByText(/no se puede guardar/i)).toBeInTheDocument()
    expect(api.generalExpenses.size).toBe(0)
  })

  it('el recordatorio de Inicio lleva al pago ya completo y desaparece al pagar', async () => {
    const { api, efectivo } = seed()
    const g = api.seedGeneralExpense({ name: 'Alquiler', kind: 'fijo', category: 'Taller', amountCents: 25000, dayOfMonth: 1, shares: SHARES })
    // Gasto que existe desde hace meses.
    api.generalExpenses.set(g.id, { ...g, createdAt: Timestamp.fromDate(new Date(2025, 0, 1)) })
    const home = renderApp('/', api)

    const due = await screen.findByRole('list', { name: /gastos fijos por pagar este mes/i })
    expect(within(due).getByText(/alquiler/i)).toBeInTheDocument()
    expect(within(due).getByRole('link', { name: /registrar pago/i })).toHaveAttribute(
      'href',
      `/billetera/nuevo?tipo=gasto_general&gasto=${g.id}`,
    )
    home.unmount()

    renderApp(`/billetera/nuevo?tipo=gasto_general&gasto=${g.id}`, api)
    expect(await screen.findByLabelText(/gasto general \*/i)).toHaveValue(g.id)
    expect(screen.getByLabelText(/importe/i)).toHaveValue('250,00')
    expect(screen.getByLabelText(/categoría/i)).toHaveValue('Taller')
    await userEvent.selectOptions(screen.getByLabelText(/^caja \*/i), efectivo.id)
    await userEvent.click(screen.getByRole('button', { name: /registrar movimiento/i }))

    await waitFor(() => expect(api.movements.size).toBe(1))
    expect([...api.movements.values()][0]).toMatchObject({
      type: 'gasto_general',
      generalExpenseId: g.id,
      amountCents: 25000,
      boxId: efectivo.id,
      date: today,
    })
    expect(await screen.findByText(/pagado este mes/i)).toBeInTheDocument()
  })

  it('un gasto esporádico se crea y se paga en el mismo formulario (una caja)', async () => {
    const { api, banco } = seed()
    renderApp('/billetera/gastos/nuevo?tipo=esporadico', api)

    await userEvent.type(await screen.findByLabelText(/nombre/i), 'Router Dewalt')
    await userEvent.type(screen.getByLabelText(/^importe/i), '263,68')
    // Ya no pide las cajas en %: «¿Con qué se pagó?» como al pagar un fijo.
    expect(screen.queryByText(/cajas de donde se paga/i)).not.toBeInTheDocument()
    expect(screen.getByRole('group', { name: /con qué se pagó/i })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /guardar gasto y pago/i }))
    expect(await screen.findByText('Elegí la caja')).toBeInTheDocument()

    await userEvent.selectOptions(screen.getByLabelText(/^caja \*/i), banco.id)
    await userEvent.click(screen.getByRole('button', { name: /guardar gasto y pago/i }))

    await waitFor(() => expect(api.movements.size).toBe(1))
    const g = [...api.generalExpenses.values()][0]
    expect(g).toMatchObject({ kind: 'esporadico', dayOfMonth: null, category: 'Herramientas', payBoxes: {} })
    expect([...api.movements.values()][0]).toMatchObject({
      type: 'gasto_general',
      generalExpenseId: g.id,
      amountCents: 26368,
      boxId: banco.id,
      paidBy: null,
      date: today,
      description: 'Router Dewalt',
      status: 'pagado',
    })
    // Vuelve a la lista de gastos generales.
    expect(await screen.findByRole('list', { name: 'Gastos esporádicos' })).toBeInTheDocument()
  })

  it('el esporádico se divide 50/50 aunque lo paguen un socio y las cajas', async () => {
    const { api, efectivo, banco } = seed()
    renderApp('/billetera/gastos/nuevo?tipo=esporadico', api)

    await userEvent.type(await screen.findByLabelText(/nombre/i), 'Sierra')
    await userEvent.type(screen.getByLabelText(/^importe/i), '100')
    await userEvent.click(screen.getByLabelText(/parte un socio y el resto las cajas/i))
    await userEvent.selectOptions(screen.getByLabelText(/socio que pone una parte/i), 'nacho@gmail.com')
    await userEvent.type(screen.getByLabelText(/cuánto pone el socio/i), '30')
    await userEvent.click(screen.getByLabelText(/repartir entre varias cajas/i))
    await userEvent.type(screen.getByLabelText('Efectivo'), '50')
    await userEvent.type(screen.getByLabelText('Banco'), '20')
    await userEvent.click(screen.getByRole('button', { name: /guardar gasto y pago/i }))

    await waitFor(() => expect(api.movements.size).toBe(3))
    const g = [...api.generalExpenses.values()][0]
    // Cómo se divide (50/50) es del gasto; de dónde salió la plata, de los movimientos.
    expect(g.shares).toMatchObject(SHARES)
    const parts = [...api.movements.values()].map((m) => [m.amountCents, m.boxId, m.paidBy, m.generalExpenseId])
    expect(parts).toEqual(
      expect.arrayContaining([
        [3000, null, 'nacho@gmail.com', g.id],
        [5000, efectivo.id, null, g.id],
        [2000, banco.id, null, g.id],
      ]),
    )
  })

  it('el esporádico puede quedar pendiente de pago', async () => {
    const { api } = seed()
    renderApp('/billetera/gastos/nuevo?tipo=esporadico', api)
    await userEvent.type(await screen.findByLabelText(/nombre/i), 'Lijas')
    await userEvent.type(screen.getByLabelText(/^importe/i), '12')
    await userEvent.click(screen.getByLabelText(/todavía no está pagado/i))
    expect(screen.queryByRole('group', { name: /con qué se pagó/i })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /guardar gasto y pago/i }))
    await waitFor(() => expect(api.movements.size).toBe(1))
    expect([...api.movements.values()][0]).toMatchObject({ status: 'pendiente_pago', boxId: null, paidBy: null, amountCents: 1200 })
  })

  it('el botón de gasto esporádico está arriba, al lado de Nuevo movimiento', async () => {
    renderApp('/billetera', seed().api)
    expect(await screen.findByRole('link', { name: /nuevo gasto esporádico/i })).toHaveAttribute(
      'href',
      '/billetera/gastos/nuevo?tipo=esporadico',
    )
    expect(screen.getByRole('link', { name: /nuevo movimiento/i })).toBeInTheDocument()
  })

  it('el pago del gasto general puede salir del bolsillo de un socio (genera deuda)', async () => {
    const { api } = seed()
    const g = api.seedGeneralExpense({ name: 'Broca 35mm', kind: 'esporadico', category: 'Herramientas', amountCents: 4048, shares: SHARES })
    renderApp(`/billetera/nuevo?tipo=gasto_general&gasto=${g.id}`, api)

    await userEvent.click(await screen.findByLabelText(/lo pagó un socio de su bolsillo/i))
    await userEvent.selectOptions(screen.getByLabelText(/socio que pagó/i), 'nacho@gmail.com')
    await userEvent.click(screen.getByRole('button', { name: /registrar movimiento/i }))
    await waitFor(() => expect([...api.movements.values()][0]).toMatchObject({ paidBy: 'nacho@gmail.com', boxId: null }))
  })

  it('al cambiar de gasto se actualiza lo que completó la app, no lo que escribió el usuario', async () => {
    const { api } = seed()
    const alquiler = api.seedGeneralExpense({ name: 'Alquiler', kind: 'fijo', category: 'Taller', amountCents: 80000, dayOfMonth: 1, shares: SHARES })
    const luz = api.seedGeneralExpense({ name: 'Luz', kind: 'fijo', category: 'Servicios', amountCents: 6500, dayOfMonth: 1, shares: SHARES })
    renderApp(`/billetera/nuevo?tipo=gasto_general&gasto=${alquiler.id}`, api)

    const description = await screen.findByLabelText(/descripción/i)
    await userEvent.clear(description)
    await userEvent.type(description, 'Alquiler + expensas')
    await userEvent.selectOptions(screen.getByLabelText(/gasto general \*/i), luz.id)

    expect(screen.getByLabelText(/importe/i)).toHaveValue('65,00')
    expect(screen.getByLabelText(/categoría/i)).toHaveValue('Servicios')
    expect(screen.getByLabelText(/descripción/i)).toHaveValue('Alquiler + expensas')
  })

  it('se desactiva y deja de pedir pago', async () => {
    const { api } = seed()
    const g = api.seedGeneralExpense({ name: 'Internet', kind: 'fijo', category: 'Servicios', amountCents: 3000, dayOfMonth: 1, shares: SHARES })
    renderApp('/billetera?tab=gastos', api)

    const fixed = await screen.findByRole('list', { name: 'Gastos fijos' })
    await userEvent.click(within(fixed).getByRole('button', { name: /desactivar/i }))
    await waitFor(() => expect(api.generalExpenses.get(g.id)?.active).toBe(false))
    expect(within(fixed).queryByRole('link', { name: /registrar pago/i })).not.toBeInTheDocument()
  })

  it('el gasto se divide entre socios («Cómo se divide el gasto») y guarda las cajas habituales', async () => {
    const { api, efectivo, banco } = seed()
    renderApp('/billetera/gastos/nuevo?tipo=fijo', api)

    expect(await screen.findByText('Cómo se divide el gasto')).toBeInTheDocument()
    expect(screen.queryByText(/participación en la ganancia/i)).not.toBeInTheDocument()
    await userEvent.type(screen.getByLabelText(/nombre/i), 'Alquiler')
    await userEvent.type(screen.getByLabelText(/importe habitual/i), '250')
    const cajas = screen.getByRole('group', { name: /cajas de donde se paga/i })
    await userEvent.type(within(cajas).getByLabelText('Banco'), '70')
    await userEvent.type(within(cajas).getByLabelText('Efectivo'), '30')
    await userEvent.click(screen.getByRole('button', { name: /crear gasto fijo/i }))

    await waitFor(() => expect(api.generalExpenses.size).toBe(1))
    expect([...api.generalExpenses.values()][0].payBoxes).toEqual({ [banco.id]: 7000, [efectivo.id]: 3000 })
  })

  it('no guarda cajas habituales que no suman 100 %', async () => {
    const { api } = seed()
    renderApp('/billetera/gastos/nuevo?tipo=fijo', api)
    await userEvent.type(await screen.findByLabelText(/nombre/i), 'Luz')
    await userEvent.type(screen.getByLabelText(/importe habitual/i), '80')
    const cajas = screen.getByRole('group', { name: /cajas de donde se paga/i })
    await userEvent.type(within(cajas).getByLabelText('Banco'), '50')
    await userEvent.click(screen.getByRole('button', { name: /crear gasto fijo/i }))
    expect(await screen.findByText(/no se puede guardar: faltan/i)).toBeInTheDocument()
    expect(api.generalExpenses.size).toBe(0)
  })

  it('el pago arranca con las cajas habituales y reparte el importe entre ellas', async () => {
    const { api, efectivo, banco } = seed()
    const g = api.seedGeneralExpense({
      name: 'Alquiler',
      kind: 'fijo',
      category: 'Taller',
      amountCents: 25000,
      dayOfMonth: 1,
      shares: SHARES,
      payBoxes: { [banco.id]: 6000, [efectivo.id]: 4000 },
    })
    renderApp(`/billetera/nuevo?tipo=gasto_general&gasto=${g.id}`, api)

    expect(await screen.findByLabelText(/repartir entre varias cajas/i)).toBeChecked()
    // Se pide un importe por caja, precargado según los % habituales.
    const cajas = screen.getByRole('group', { name: /cuánto sale de cada caja/i })
    expect(within(cajas).getByLabelText('Banco')).toHaveValue('150,00')
    expect(within(cajas).getByLabelText('Efectivo')).toHaveValue('100,00')
    await userEvent.click(screen.getByRole('button', { name: /registrar movimiento/i }))

    await waitFor(() => expect(api.movements.size).toBe(2))
    const parts = [...api.movements.values()].map((m) => ({ boxId: m.boxId, paidBy: m.paidBy, amountCents: m.amountCents, generalExpenseId: m.generalExpenseId }))
    expect(parts).toEqual(
      expect.arrayContaining([
        { boxId: banco.id, paidBy: null, amountCents: 15000, generalExpenseId: g.id },
        { boxId: efectivo.id, paidBy: null, amountCents: 10000, generalExpenseId: g.id },
      ]),
    )
  })

  it('parte la pone un socio de su bolsillo (el taller le debe) y el resto sale de la caja', async () => {
    const { api, efectivo } = seed()
    const g = api.seedGeneralExpense({
      name: 'Luz',
      kind: 'fijo',
      category: 'Servicios',
      amountCents: 10000,
      dayOfMonth: 1,
      shares: SHARES,
      payBoxes: { [efectivo.id]: 10000 },
    })
    renderApp(`/billetera/nuevo?tipo=gasto_general&gasto=${g.id}`, api)

    await userEvent.click(await screen.findByLabelText(/parte un socio y el resto las cajas/i))
    await userEvent.selectOptions(screen.getByLabelText(/socio que pone una parte/i), 'nacho@gmail.com')
    await userEvent.type(screen.getByLabelText(/cuánto pone el socio/i), '30')
    expect(screen.getByLabelText(/caja del resto/i)).toHaveValue(efectivo.id)
    await userEvent.click(screen.getByRole('button', { name: /registrar movimiento/i }))

    await waitFor(() => expect(api.movements.size).toBe(2))
    const parts = [...api.movements.values()].map((m) => ({ boxId: m.boxId, paidBy: m.paidBy, amountCents: m.amountCents }))
    expect(parts).toEqual(
      expect.arrayContaining([
        { boxId: null, paidBy: 'nacho@gmail.com', amountCents: 3000 },
        { boxId: efectivo.id, paidBy: null, amountCents: 7000 },
      ]),
    )
  })

  it('no deja que el socio ponga todo o más con la opción repartida', async () => {
    const { api, efectivo } = seed()
    const g = api.seedGeneralExpense({ name: 'Luz', kind: 'fijo', category: 'Servicios', amountCents: 10000, dayOfMonth: 1, shares: SHARES })
    renderApp(`/billetera/nuevo?tipo=gasto_general&gasto=${g.id}`, api)

    await userEvent.click(await screen.findByLabelText(/parte un socio y el resto las cajas/i))
    await userEvent.selectOptions(screen.getByLabelText(/socio que pone una parte/i), 'nacho@gmail.com')
    await userEvent.type(screen.getByLabelText(/cuánto pone el socio/i), '100')
    await userEvent.selectOptions(screen.getByLabelText(/caja del resto/i), efectivo.id)
    await userEvent.click(screen.getByRole('button', { name: /registrar movimiento/i }))
    expect(await screen.findByText(/tiene que ser menos que el total/i)).toBeInTheDocument()
    expect(api.movements.size).toBe(0)
  })

  it('los importes por caja se pueden cambiar y tienen que sumar el total', async () => {
    const { api, efectivo, banco } = seed()
    const g = api.seedGeneralExpense({
      name: 'Alquiler',
      kind: 'fijo',
      category: 'Taller',
      amountCents: 25000,
      dayOfMonth: 1,
      shares: SHARES,
      payBoxes: { [banco.id]: 5000, [efectivo.id]: 5000 },
    })
    renderApp(`/billetera/nuevo?tipo=gasto_general&gasto=${g.id}`, api)

    const cajas = await screen.findByRole('group', { name: /cuánto sale de cada caja/i })
    const bancoInput = within(cajas).getByLabelText('Banco')
    await userEvent.clear(bancoInput)
    await userEvent.type(bancoInput, '200')
    await userEvent.click(screen.getByRole('button', { name: /registrar movimiento/i }))
    expect(await screen.findByText(/tienen que sumar/i)).toBeInTheDocument()
    expect(api.movements.size).toBe(0)

    const efectivoInput = within(cajas).getByLabelText('Efectivo')
    await userEvent.clear(efectivoInput)
    await userEvent.type(efectivoInput, '50')
    await userEvent.click(screen.getByRole('button', { name: /registrar movimiento/i }))
    await waitFor(() => expect(api.movements.size).toBe(2))
    expect([...api.movements.values()].map((m) => [m.boxId, m.amountCents])).toEqual(
      expect.arrayContaining([
        [banco.id, 20000],
        [efectivo.id, 5000],
      ]),
    )
  })
})
