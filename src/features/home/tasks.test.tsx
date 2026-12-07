import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { addDays, formatDateEs, todayIso } from '@/domain/dates'
import { FakeDataApi } from '@/test/fakeApi'
import { renderApp } from '@/test/renderApp'

const ME = 'nacho@gmail.com'
const today = todayIso()

describe('Inicio: tareas por hacer', () => {
  it('agrega una tarea con fecha y valida el título', async () => {
    const api = new FakeDataApi()
    renderApp('/', api)
    // El alta está detrás del botón + (la tarjeta muestra solo la lista).
    expect(screen.queryByRole('form', { name: /nueva tarea/i })).not.toBeInTheDocument()
    await userEvent.click(await screen.findByRole('button', { name: 'Nueva tarea' }))
    const form = await screen.findByRole('form', { name: /nueva tarea/i })
    await userEvent.click(within(form).getByRole('button', { name: /agregar/i }))
    expect(await within(form).findByText(/obligatorio/i)).toBeInTheDocument()
    expect(api.tasks.size).toBe(0)

    await userEvent.type(within(form).getByLabelText(/qué hay que hacer/i), 'Pedir placas')
    await userEvent.type(within(form).getByLabelText(/fecha/i), addDays(today, 1))
    await userEvent.type(within(form).getByLabelText(/días/i), '2')
    await userEvent.click(within(form).getByRole('button', { name: /agregar/i }))

    await waitFor(() => expect(api.tasks.size).toBe(1))
    expect([...api.tasks.values()][0]).toMatchObject({ title: 'Pedir placas', startDate: addDays(today, 1), days: 2, done: false, rev: 0 })
    const list = await screen.findByRole('list', { name: /tareas pendientes/i })
    expect(within(list).getByText(`${formatDateEs(addDays(today, 1))} → ${formatDateEs(addDays(today, 2))}`)).toBeInTheDocument()
    // Al agregar se cierra el diálogo.
    expect(screen.queryByRole('dialog', { name: /nueva tarea/i })).not.toBeInTheDocument()
  })

  it('la lista muestra marcar, comentar, editar y eliminar', async () => {
    const api = new FakeDataApi()
    api.seedTask({ title: 'Pedir placas', startDate: today })
    renderApp('/', api)
    const list = await screen.findByRole('list', { name: /tareas pendientes/i })
    expect(within(list).getAllByRole('button').map((b) => b.getAttribute('aria-label') ?? b.textContent?.trim())).toEqual([
      'Comentar',
      'Editar Pedir placas',
      'Eliminar Pedir placas',
    ])
    expect(within(list).getByRole('checkbox', { name: 'Pedir placas' })).toBeInTheDocument()
  })

  it('las pendientes con fecha van primero y se marcan hechas (y se desmarcan)', async () => {
    const api = new FakeDataApi()
    const sinFecha = api.seedTask({ title: 'Ordenar el taller' })
    api.seedTask({ title: 'Llamar al vidriero', startDate: addDays(today, 3) })
    renderApp('/', api)
    const list = await screen.findByRole('list', { name: /tareas pendientes/i })
    expect(within(list).getAllByRole('checkbox').map((c) => c.closest('li')!.textContent)).toEqual([
      expect.stringContaining('Llamar al vidriero'),
      expect.stringContaining('Ordenar el taller'),
    ])

    await userEvent.click(within(list).getByRole('checkbox', { name: 'Ordenar el taller' }))
    await waitFor(() => expect(api.tasks.get(sinFecha.id)).toMatchObject({ done: true, doneAt: today, doneBy: ME, rev: 1 }))

    await userEvent.click(screen.getByRole('button', { name: /ver las hechas \(1\)/i }))
    const done = screen.getByRole('list', { name: /tareas hechas/i })
    expect(done).toHaveTextContent(`Hecha por Nacho el ${formatDateEs(today)}`)
    await userEvent.click(within(done).getByRole('checkbox', { name: 'Ordenar el taller' }))
    await waitFor(() => expect(api.tasks.get(sinFecha.id)).toMatchObject({ done: false, doneAt: null, doneBy: null }))
  })

  it('se comenta una tarea', async () => {
    const api = new FakeDataApi()
    const t = api.seedTask({ title: 'Pedir placas' })
    renderApp('/', api)
    await userEvent.click(await screen.findByRole('button', { name: /^comentar$/i }))
    const form = screen.getByRole('form', { name: /comentar pedir placas/i })
    await userEvent.click(within(form).getByRole('button', { name: /comentar/i }))
    expect(within(form).getByRole('alert')).toHaveTextContent(/escribí el comentario/i)

    await userEvent.type(within(form).getByLabelText(/comentario/i), 'Pedí 4 de melamina')
    await userEvent.click(within(form).getByRole('button', { name: /comentar/i }))
    await waitFor(() => expect(api.tasks.get(t.id)!.comments).toHaveLength(1))
    expect(api.tasks.get(t.id)!.comments[0]).toMatchObject({ by: ME, text: 'Pedí 4 de melamina' })
    const comments = await screen.findByRole('list', { name: /comentarios de pedir placas/i })
    expect(comments).toHaveTextContent(/nacho/i)
    expect(comments).toHaveTextContent('Pedí 4 de melamina')
    expect(screen.getByRole('button', { name: /comentarios \(1\)/i })).toBeInTheDocument()
  })

  it('se borra con confirmación', async () => {
    const api = new FakeDataApi()
    const t = api.seedTask({ title: 'Pedir placas' })
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
    renderApp('/', api)
    await userEvent.click(await screen.findByRole('button', { name: 'Eliminar Pedir placas' }))
    expect(confirm).toHaveBeenCalled()
    await waitFor(() => expect(api.tasks.has(t.id)).toBe(false))
    confirm.mockRestore()
  })

  it('se agenda desde el inicio con el calendario', async () => {
    const api = new FakeDataApi()
    const t = api.seedTask({ title: 'Barnizar' })
    renderApp('/', api)
    await userEvent.click(await screen.findByRole('button', { name: /^comentar$/i }))
    await userEvent.click(screen.getByRole('button', { name: /^agendar$/i }))
    const dialog = await screen.findByRole('dialog', { name: /fechas de «barnizar»/i })
    await userEvent.type(within(dialog).getByLabelText(/cuántos días dura/i), '2')
    await userEvent.click(within(dialog).getByRole('button', { name: /guardar fechas/i }))
    await waitFor(() => expect(api.tasks.get(t.id)).toMatchObject({ startDate: today, days: 2 }))
  })

  it('se agrega con hora y la hora se ve en la lista', async () => {
    const api = new FakeDataApi()
    renderApp('/', api)
    await userEvent.click(await screen.findByRole('button', { name: 'Nueva tarea' }))
    const form = await screen.findByRole('form', { name: /nueva tarea/i })
    await userEvent.type(within(form).getByLabelText(/qué hay que hacer/i), 'Medir en obra')
    await userEvent.type(within(form).getByLabelText(/^hora/i), '09:30')
    await userEvent.click(within(form).getByRole('button', { name: /agregar/i }))
    // Hora sin fecha: no se guarda.
    expect(await within(form).findByText(/poné una fecha/i)).toBeInTheDocument()
    expect(api.tasks.size).toBe(0)

    await userEvent.type(within(form).getByLabelText(/fecha/i), addDays(today, 1))
    await userEvent.click(within(form).getByRole('button', { name: /agregar/i }))
    await waitFor(() => expect(api.tasks.size).toBe(1))
    expect([...api.tasks.values()][0]).toMatchObject({ startDate: addDays(today, 1), startTime: '09:30' })
    const list = await screen.findByRole('list', { name: /tareas pendientes/i })
    expect(within(list).getByText(`${formatDateEs(addDays(today, 1))} · 09:30 h`)).toBeInTheDocument()
  })

  it('se edita título, notas, fecha y hora', async () => {
    const api = new FakeDataApi()
    const t = api.seedTask({ title: 'Pedir placas', startDate: today, startTime: '08:00' })
    renderApp('/', api)
    await userEvent.click(await screen.findByRole('button', { name: 'Editar Pedir placas' }))
    const form = await screen.findByRole('form', { name: /editar pedir placas/i })
    expect(within(form).getByLabelText(/qué hay que hacer/i)).toHaveValue('Pedir placas')
    expect(within(form).getByLabelText(/^hora/i)).toHaveValue('08:00')

    const title = within(form).getByLabelText(/qué hay que hacer/i)
    await userEvent.clear(title)
    await userEvent.type(title, 'Pedir placas de roble')
    await userEvent.type(within(form).getByLabelText(/notas/i), 'Llamar antes de las 12')
    const time = within(form).getByLabelText(/^hora/i)
    await userEvent.clear(time)
    await userEvent.type(time, '11:15')
    await userEvent.click(within(form).getByRole('button', { name: /guardar/i }))

    await waitFor(() =>
      expect(api.tasks.get(t.id)).toMatchObject({
        title: 'Pedir placas de roble',
        notes: 'Llamar antes de las 12',
        startDate: today,
        startTime: '11:15',
        rev: 1,
      }),
    )
    expect(screen.queryByRole('dialog', { name: /editar tarea/i })).not.toBeInTheDocument()
  })

  it('al quitar la fecha se quita también la hora', async () => {
    const api = new FakeDataApi()
    const t = api.seedTask({ title: 'Barnizar', startDate: today, startTime: '10:00', days: 2 })
    renderApp('/', api)
    await userEvent.click(await screen.findByRole('button', { name: 'Editar Barnizar' }))
    const form = await screen.findByRole('form', { name: /editar barnizar/i })
    await userEvent.clear(within(form).getByLabelText(/fecha/i))
    await userEvent.clear(within(form).getByLabelText(/^hora/i))
    await userEvent.click(within(form).getByRole('button', { name: /guardar/i }))
    await waitFor(() => expect(api.tasks.get(t.id)).toMatchObject({ startDate: null, startTime: null, days: null }))
  })
})
