/**
 * Aviso al salir con cambios sin guardar, materiales favoritos, cajones (tirador /
 * gola), regulación de puertas y ganancia estimada del presupuesto.
 */
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FakeDataApi } from '@/test/fakeApi'
import { renderApp } from '@/test/renderApp'

const ME = 'nacho@gmail.com'

afterEach(() => vi.restoreAllMocks())

const sidebarLink = (name: RegExp) => within(screen.getByRole('navigation', { name: /^principal$/i })).getByRole('link', { name })

describe('aviso al salir con cambios sin guardar', () => {
  function seedProject() {
    const api = new FakeDataApi()
    const c = api.seedClient({ name: 'Ana' })
    const p = api.seedProject({ title: 'Cocina', clientId: c.id, shares: { [ME]: 10000 } })
    return { api, p }
  }

  it('editando un proyecto, salir pide confirmación; "no" se queda y "sí" sale', async () => {
    const { api, p } = seedProject()
    const confirm = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true)
    const { router } = renderApp(`/proyectos/${p.id}`, api)

    await userEvent.click(await screen.findByRole('button', { name: /editar/i }))
    const title = screen.getByLabelText(/título/i)
    await userEvent.clear(title)
    await userEvent.type(title, 'Cocina nueva')

    await userEvent.click(sidebarLink(/clientes/i))
    expect(confirm).toHaveBeenCalledTimes(1)
    expect(router.state.location.pathname).toBe(`/proyectos/${p.id}`)
    expect(screen.getByLabelText(/título/i)).toHaveValue('Cocina nueva')

    await userEvent.click(sidebarLink(/clientes/i))
    expect(confirm).toHaveBeenCalledTimes(2)
    await waitFor(() => expect(router.state.location.pathname).toBe('/clientes'))
  })

  it('sin cambios no pregunta nada', async () => {
    const { api, p } = seedProject()
    const confirm = vi.spyOn(window, 'confirm')
    const { router } = renderApp(`/proyectos/${p.id}`, api)
    await userEvent.click(await screen.findByRole('button', { name: /editar/i }))
    await userEvent.click(sidebarLink(/clientes/i))
    expect(confirm).not.toHaveBeenCalled()
    await waitFor(() => expect(router.state.location.pathname).toBe('/clientes'))
  })

  it('guardar un proyecto nuevo navega sin preguntar', async () => {
    const api = new FakeDataApi()
    api.seedClient({ name: 'Ana' })
    const confirm = vi.spyOn(window, 'confirm')
    const { router } = renderApp('/proyectos/nuevo', api)
    await userEvent.type(await screen.findByLabelText(/título/i), 'Placard')
    await userEvent.selectOptions(screen.getByLabelText(/cliente/i), 'Ana')
    await userEvent.click(screen.getByRole('button', { name: /crear proyecto/i }))
    await waitFor(() => expect(router.state.location.pathname).toMatch(/^\/proyectos\/p\d+$/))
    expect(confirm).not.toHaveBeenCalled()
  })

  it('en el presupuesto, salir con cambios sin guardar pregunta', async () => {
    const api = new FakeDataApi()
    const q = api.seedQuote({ title: 'Mesa' })
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
    const { router } = renderApp(`/presupuestos/${q.id}`, api)
    await userEvent.type(await screen.findByLabelText(/^título/i), ' grande')
    await userEvent.click(sidebarLink(/billetera/i))
    expect(confirm).toHaveBeenCalled()
    expect(router.state.location.pathname).toBe(`/presupuestos/${q.id}`)
  })
})

function quoteSetup() {
  const api = new FakeDataApi()
  api.createMaterial({ name: 'Melamina blanca', sheetWidthMm: 2000, sheetHeightMm: 1000, thicknessMm: 18, sheetPriceCents: 4000, wasteFactor: 1 }, ME)
  api.createMaterial({ name: 'Roble natural', sheetWidthMm: 2000, sheetHeightMm: 1000, thicknessMm: 19, sheetPriceCents: 9000, wasteFactor: 1, favorite: true }, ME)
  api.createHardware({ name: 'Pomo negro', kind: 'tirador', unit: 'u', priceCents: 350 }, ME)
  const q = api.seedQuote({ title: 'Cajonera' })
  return { api, q }
}

describe('materiales favoritos', () => {
  it('desde el catálogo se marca con la estrella', async () => {
    const { api } = quoteSetup()
    renderApp('/catalogo', api)
    const star = await screen.findByRole('button', { name: 'Favorito: Melamina blanca' })
    expect(star).toHaveAttribute('aria-pressed', 'false')
    await userEvent.click(star)
    await waitFor(() => expect([...api.materials.values()].find((m) => m.name === 'Melamina blanca')?.favorite).toBe(true))
  })

  it('aparecen primero, en su grupo, al elegir material del mueble', async () => {
    const { api, q } = quoteSetup()
    renderApp(`/presupuestos/${q.id}`, api)
    await userEvent.click(await screen.findByRole('button', { name: /mueble en blanco/i }))
    const select = screen.getByLabelText(/^estructura$/i)
    const groups = within(select).getAllByRole('group')
    expect(groups.map((g) => g.getAttribute('label'))).toEqual(['Favoritos', 'Otros materiales'])
    expect(within(groups[0]).getByRole('option')).toHaveTextContent('Roble natural')
  })
})

describe('cajones, puertas y ganancia', () => {
  async function openBlank() {
    const ctx = quoteSetup()
    renderApp(`/presupuestos/${ctx.q.id}`, ctx.api)
    await userEvent.click(await screen.findByRole('button', { name: /mueble en blanco/i }))
    await userEvent.type(screen.getByLabelText(/nombre del mueble/i), 'Cajonera')
    return ctx
  }
  const setNumber = async (label: RegExp, v: string) => {
    await userEvent.clear(screen.getByLabelText(label))
    await userEvent.type(screen.getByLabelText(label), v)
  }

  it('el cajón pide el tirador: del catálogo se cobra uno por cajón', async () => {
    const { api, q } = await openBlank()
    expect(screen.queryByLabelText(/tirador de los cajones/i)).not.toBeInTheDocument()
    await setNumber(/^cajones$/i, '3')
    expect(screen.getByLabelText(/tirador de los cajones/i)).toHaveValue('tirador')
    const handleSelect = screen.getByLabelText(/qué tirador/i)
    await userEvent.selectOptions(handleSelect, within(handleSelect).getByRole('option', { name: /pomo negro/i }))
    await userEvent.click(screen.getByRole('button', { name: /agregar mueble/i }))
    await userEvent.click(screen.getByRole('button', { name: /guardar presupuesto/i }))
    await waitFor(() => expect(api.quotes.get(q.id)!.items[0]?.drawers).toMatchObject({ count: 3, handle: 'tirador' }))
    expect(api.quotes.get(q.id)!.items[0].drawers.handleHardwareId).toBeTruthy()
  })

  it('con gola no pide tirador y avisa que suma madera y mano de obra', async () => {
    await openBlank()
    await setNumber(/^cajones$/i, '2')
    await userEvent.selectOptions(screen.getByLabelText(/tirador de los cajones/i), 'gola')
    expect(screen.queryByLabelText(/qué tirador/i)).not.toBeInTheDocument()
    expect(screen.getByText(/suma madera de frente y mano de obra/i)).toBeInTheDocument()
  })

  it('las puertas tienen su sección con regulación a mano, que suma al precio', async () => {
    const { api, q } = await openBlank()
    expect(screen.queryByLabelText(/regulación de puertas/i)).not.toBeInTheDocument()
    await setNumber(/^puertas$/i, '2')
    await userEvent.type(screen.getByLabelText(/regulación de puertas/i), '15')
    expect(screen.getByLabelText(/vista previa del precio/i)).toHaveTextContent(/Regulación de puertas\s*15,00 €/)
    await userEvent.click(screen.getByRole('button', { name: /agregar mueble/i }))
    await userEvent.click(screen.getByRole('button', { name: /guardar presupuesto/i }))
    await waitFor(() => expect(api.quotes.get(q.id)!.items[0]?.doors.regulationCents).toBe(1500))
  })

  it('el resumen muestra la ganancia estimada (sin IVA, menos lo que se compra)', async () => {
    const { api, q } = quoteSetup()
    api.updateQuote(
      q.id,
      {
        ...api.quotes.get(q.id)!,
        items: [
          {
            ...api.quotes.get(q.id)!.items[0],
            ...{ id: 'i1', kind: 'tabla', name: 'Tapa', quantity: 1, widthMm: 1000, heightMm: 1000, depthMm: 18 },
            structure: { materialId: [...api.materials.keys()][0], thicknessMm: 18 },
            finalPriceCents: 20000,
          },
        ],
      } as never,
      ME,
    )
    renderApp(`/presupuestos/${q.id}`, api)
    const profit = await screen.findByRole('region', { name: /ganancia estimada/i })
    // Placa 40 € + corte 1 m² × 16 € (tarifa por defecto) = 56 € de costo; 200 − 56 = 144 € (72 %).
    expect(profit).toHaveTextContent(/Costo de compra\s*56,00 €/)
    expect(profit).toHaveTextContent(/Ganancia\s*144,00 €\s*\(72 %\)/)
  })
})
