import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { addDays, formatDateEs, todayIso } from '@/domain/dates'
import { FakeDataApi } from '@/test/fakeApi'
import { renderApp } from '@/test/renderApp'

const ME = 'nacho@gmail.com'
const today = todayIso()

function setup() {
  const api = new FakeDataApi()
  const client = api.seedClient({ name: 'Ana Pérez' })
  const project = api.seedProject({ title: 'Cocina Ana', clientId: client.id, shares: { [ME]: 10000 } })
  // Ya ocupado: otro proyecto desde pasado mañana, 3 días.
  api.seedProject({ title: 'Placard Luis', clientId: client.id, shares: { [ME]: 10000 }, scheduleStart: addDays(today, 2), scheduleDays: 3 })
  api.seedTask({ title: 'Pedir herrajes', startDate: addDays(today, 6), days: 1 })
  const quote = api.seedQuote({ title: 'Cocina', projectId: project.id, status: 'enviado' })
  return { api, project, quote }
}

async function acceptAndOpenCalendar(api: FakeDataApi, quoteId: string) {
  renderApp(`/presupuestos/${quoteId}`, api)
  await userEvent.click(await screen.findByRole('button', { name: /aceptado \(todo\)/i }))
  return screen.findByRole('dialog', { name: /cuándo se hace «cocina ana»/i })
}

describe('calendario al aceptar un presupuesto', () => {
  it('avisa la superposición (qué es y cuántos días) y propone cuándo empezar', async () => {
    const { api, project, quote } = setup()
    const dialog = await acceptAndOpenCalendar(api, quote.id)
    // Todavía no se guardó nada.
    expect(api.quotes.get(quote.id)!.status).toBe('enviado')

    await userEvent.type(within(dialog).getByLabelText(/cuántos días dura/i), '5')
    const status = within(dialog).getByRole('status')
    expect(status).toHaveTextContent(/se superpone con/i)
    expect(status).toHaveTextContent(`el proyecto «Placard Luis»: 3 días (del ${formatDateEs(addDays(today, 2))} al ${formatDateEs(addDays(today, 4))})`)
    // Hoy +5 → 5 días (hasta +9) chocaría con la tarea del día +6 → propone +7.
    const proposal = addDays(today, 7)
    expect(status).toHaveTextContent(`podés empezar el ${formatDateEs(proposal)}`)

    await userEvent.click(within(dialog).getByRole('button', { name: `Empezar el ${formatDateEs(proposal)}` }))
    expect(within(dialog).getByRole('status')).toHaveTextContent(/libre/i)
    await userEvent.click(within(dialog).getByRole('button', { name: /guardar fechas/i }))

    await waitFor(() => expect(api.quotes.get(quote.id)!.status).toBe('aceptado'))
    // Presupuesto y proyecto en el mismo guardado.
    expect(api.projects.get(project.id)).toMatchObject({ acceptedQuoteId: quote.id, scheduleStart: proposal, scheduleDays: 5 })
  })

  it('deja seguir igual con la superposición', async () => {
    const { api, project, quote } = setup()
    const dialog = await acceptAndOpenCalendar(api, quote.id)
    await userEvent.type(within(dialog).getByLabelText(/cuántos días dura/i), '3')
    await userEvent.click(within(dialog).getByRole('button', { name: /guardar igual \(superpuesto\)/i }))
    await waitFor(() => expect(api.projects.get(project.id)).toMatchObject({ scheduleStart: today, scheduleDays: 3 }))
  })

  it('pide los días antes de guardar y cancelar no acepta', async () => {
    const { api, quote } = setup()
    const dialog = await acceptAndOpenCalendar(api, quote.id)
    await userEvent.click(within(dialog).getByRole('button', { name: /guardar fechas/i }))
    expect(within(dialog).getByText(/indicá cuántos días/i)).toBeInTheDocument()
    await userEvent.click(within(dialog).getByRole('button', { name: /^cancelar$/i }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(api.quotes.get(quote.id)!.status).toBe('enviado')
  })

  it('se puede elegir el día tocándolo en el calendario', async () => {
    const { api, quote } = setup()
    const dialog = await acceptAndOpenCalendar(api, quote.id)
    await userEvent.type(within(dialog).getByLabelText(/cuántos días dura/i), '1')
    // Elegimos un día del mes que se ve (el 1 de este mes, siempre visible).
    const first = `${today.slice(0, 7)}-01`
    await userEvent.click(within(dialog).getByRole('button', { name: `Elegir el ${formatDateEs(first)}` }))
    expect(within(dialog).getByLabelText(/día de inicio/i)).toHaveValue(first)
  })
})

describe('página del calendario', () => {
  it('muestra proyectos agendados y tareas con fecha, y lo que viene', async () => {
    const { api } = setup()
    renderApp('/calendario', api)
    const list = await screen.findByRole('list', { name: /lo que viene/i })
    const items = within(list).getAllByRole('listitem')
    expect(items[0]).toHaveTextContent(/placard luis/i)
    expect(items[0]).toHaveTextContent(`${formatDateEs(addDays(today, 2))} → ${formatDateEs(addDays(today, 4))}`)
    expect(within(items[0]).getByRole('link', { name: /placard luis/i })).toHaveAttribute('href', expect.stringMatching(/^\/proyectos\//))
    expect(items[1]).toHaveTextContent(/pedir herrajes/i)
    expect(screen.getByRole('table', { name: /calendario de/i })).toBeInTheDocument()
  })
})
