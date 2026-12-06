import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type { Project } from '@/data/api'
import type { ProjectData } from '@/model'
import { FakeDataApi } from '@/test/fakeApi'
import { renderApp } from '@/test/renderApp'

const SHARES = { 'nacho@gmail.com': 5000, 'nahuel@gmail.com': 5000, taller: 0 }

function dataOf(p: Project): ProjectData {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id, createdBy, createdAt, updatedBy, updatedAt, ...data } = p
  return data
}

function seed() {
  const api = new FakeDataApi()
  const raquel = api.seedClient({ name: 'Raquel' })
  const p = api.seedProject({ title: 'Cocina', clientId: raquel.id, shares: SHARES })
  return { api, p }
}

describe('ficha del proyecto: estado y presupuestos', () => {
  it('mientras se edita no se puede cambiar el estado (evita el falso conflicto al guardar)', async () => {
    const { api, p } = seed()
    renderApp(`/proyectos/${p.id}`, api)

    const status = await screen.findByLabelText(/cambiar estado/i)
    expect(status).toBeEnabled()
    await userEvent.click(screen.getByRole('button', { name: /editar/i }))
    expect(status).toBeDisabled()

    await userEvent.click(screen.getByRole('button', { name: /cancelar/i }))
    expect(screen.getByLabelText(/cambiar estado/i)).toBeEnabled()
  })

  it('si solo cambia la hora del servidor (confirmación de la escritura), no hay falso conflicto', async () => {
    const { api, p } = seed()
    renderApp(`/proyectos/${p.id}`, api)
    await userEvent.click(await screen.findByRole('button', { name: /editar/i }))

    // Firestore confirma la hora estimada: otra updatedAt, mismo rev (nadie más guardó).
    await new Promise((r) => setTimeout(r, 5))
    act(() => {
      api.seedProject(dataOf(api.projects.get(p.id)!), p.id)
    })

    await userEvent.click(screen.getByRole('button', { name: /guardar cambios/i }))
    await waitFor(() => expect(api.projects.get(p.id)!.rev).toBe(1))
    expect(screen.queryByRole('button', { name: /guardar cambios/i })).not.toBeInTheDocument()
  })

  it('si otro socio guardó el proyecto mientras se editaba, avisa y no lo pisa', async () => {
    const { api, p } = seed()
    renderApp(`/proyectos/${p.id}`, api)
    await userEvent.click(await screen.findByRole('button', { name: /editar/i }))

    act(() => {
      api.updateProject(p.id, { ...dataOf(api.projects.get(p.id)!), notes: 'cambio de otro socio' }, 'nahuel@gmail.com')
    })

    await userEvent.click(screen.getByRole('button', { name: /guardar cambios/i }))
    // No se guarda: el formulario sigue abierto y queda el cambio del otro socio.
    expect(screen.getByRole('button', { name: /guardar cambios/i })).toBeInTheDocument()
    expect(api.projects.get(p.id)!).toMatchObject({ rev: 1, notes: 'cambio de otro socio' })
  })

  it('doble click en "Crear presupuesto" crea un solo borrador', async () => {
    const { api, p } = seed()
    renderApp(`/proyectos/${p.id}`, api)

    const create = await screen.findByRole('button', { name: /crear presupuesto/i })
    await waitFor(() => expect(create).toBeEnabled())
    await userEvent.dblClick(create)
    await waitFor(() => expect(api.quotes.size).toBe(1))
    expect([...api.quotes.values()][0]).toMatchObject({ projectId: p.id, status: 'borrador' })
  })
})

describe('participación y ganancia estimada', () => {
  it('en curso la participación se edita; al cerrar el proyecto queda fija', async () => {
    const api = new FakeDataApi()
    const raquel = api.seedClient({ name: 'Raquel' })
    const p = api.seedProject({ title: 'Cocina', clientId: raquel.id, shares: SHARES, status: 'en_proceso' })
    renderApp(`/proyectos/${p.id}`, api)

    expect(await screen.findByText(/lo cobrado es ganancia estimada/i)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /editar/i }))
    expect(screen.queryByText(/la participación quedó fija/i)).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /cancelar/i }))

    await userEvent.selectOptions(screen.getByLabelText(/cambiar estado/i), 'finalizado')
    await waitFor(() => expect(api.projects.get(p.id)!.status).toBe('finalizado'))
    expect(await screen.findByText(/ya se repartió con esta participación/i)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /editar/i }))
    expect(screen.getByText(/la participación quedó fija/i)).toBeInTheDocument()
  })
})

describe('ficha del proyecto: calendario', () => {
  it('se agenda, se cambian las fechas y se quitan', async () => {
    const { api, p } = seed()
    renderApp(`/proyectos/${p.id}`, api)
    expect(await screen.findByText(/sin fechas en el calendario/i)).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /^agendar$/i }))
    await userEvent.clear(screen.getByLabelText(/día de inicio/i))
    await userEvent.type(screen.getByLabelText(/día de inicio/i), '2027-01-11')
    await userEvent.type(screen.getByLabelText(/cuántos días dura/i), '4')
    await userEvent.click(screen.getByRole('button', { name: /guardar fechas/i }))
    await waitFor(() => expect(api.projects.get(p.id)).toMatchObject({ scheduleStart: '2027-01-11', scheduleDays: 4 }))
    expect(await screen.findByText(/calendario: del/i)).toHaveTextContent('Calendario: del 11/01/2027 al 14/01/2027 (4 días)')

    await userEvent.click(screen.getByRole('button', { name: /cambiar fechas/i }))
    await userEvent.click(screen.getByRole('button', { name: /sin fecha por ahora/i }))
    await waitFor(() => expect(api.projects.get(p.id)).toMatchObject({ scheduleStart: null, scheduleDays: null }))
  })
})
