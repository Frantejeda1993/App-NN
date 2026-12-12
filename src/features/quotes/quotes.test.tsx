import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { FakeDataApi } from '@/test/fakeApi'
import { renderApp } from '@/test/renderApp'

const ME = 'nacho@gmail.com'

function setup() {
  const api = new FakeDataApi()
  const client = api.seedClient({ name: 'Ana Pérez' })
  const project = api.seedProject({
    title: 'Cocina Ana',
    clientId: client.id,
    shares: { [ME]: 5000, taller: 5000 },
  })
  // Placa de 2 m² a 40 €.
  api.createMaterial(
    {
      name: 'Melamina blanca',
      sheetWidthMm: 2000,
      sheetHeightMm: 1000,
      thicknessMm: 19,
      sheetPriceCents: 4000,
      wasteFactor: 1,
    },
    ME,
  )
  const materialId = [...api.materials.keys()][0]
  return { api, client, project, materialId }
}

const item = (over: Record<string, unknown> = {}) => ({
  id: 'i1',
  name: 'Bajo 100',
  widthMm: 1000,
  heightMm: 1000,
  depthMm: 250,
  back: null,
  finalPriceCents: 10000,
  ...over,
})

describe('presupuestos', () => {
  it('se crea desde el proyecto, vinculado a él y a su cliente', async () => {
    const { api, project, client } = setup()
    renderApp(`/proyectos/${project.id}`, api)
    await userEvent.click(await screen.findByRole('button', { name: /crear presupuesto/i }))

    expect(await screen.findByRole('heading', { name: /cocina ana/i })).toBeInTheDocument()
    const q = [...api.quotes.values()][0]
    expect(q).toMatchObject({
      projectId: project.id,
      clientId: client.id,
      status: 'borrador',
      version: 1,
    })
    expect(q.validUntil).not.toBeNull()
  })

  it('agrega un mueble, calcula placas enteras y guarda los totales', async () => {
    const { api, materialId } = setup()
    const q = api.seedQuote({ title: 'Placard' })
    renderApp(`/presupuestos/${q.id}`, api)

    await userEvent.click(await screen.findByRole('button', { name: /mueble en blanco/i }))
    await userEvent.type(screen.getByLabelText(/nombre del mueble/i), 'Caja')
    for (const [label, v] of [
      [/^ancho/i, '1000'],
      [/^alto/i, '1000'],
      [/^profundidad/i, '250'],
    ] as const) {
      await userEvent.clear(screen.getByLabelText(label))
      await userEvent.type(screen.getByLabelText(label), v)
    }
    await userEvent.selectOptions(screen.getByLabelText(/^estructura/i), materialId)
    await userEvent.selectOptions(screen.getByLabelText(/^trasera/i), '__none')
    await userEvent.click(screen.getByRole('button', { name: /agregar mueble/i }))

    const list = screen.getByRole('list', { name: /muebles del presupuesto/i })
    expect(within(list).getByText('Caja')).toBeInTheDocument()
    // estructura = 1 m² → 1 placa
    expect(within(screen.getByRole('list', { name: /placas por material/i })).getByText(/1 placa/)).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /guardar presupuesto/i }))
    await waitFor(() => expect(api.quotes.get(q.id)!.items).toHaveLength(1))
    const saved = api.quotes.get(q.id)!
    expect(saved.totals.totalCents).toBeGreaterThanOrEqual(4000)
    expect(saved.totals.totalCents).toBe(saved.totals.acceptedTotalCents)
  })

  it('valida el mueble antes de agregarlo', async () => {
    const { api } = setup()
    const q = api.seedQuote({ title: 'Placard' })
    renderApp(`/presupuestos/${q.id}`, api)
    await userEvent.click(await screen.findByRole('button', { name: /mueble en blanco/i }))
    await userEvent.click(screen.getByRole('button', { name: /agregar mueble/i }))
    expect(await screen.findByText(/revisá los datos del mueble/i)).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: /muebles del presupuesto/i })).toBeEmptyDOMElement()
  })

  it('enviar y aceptar en parte actualiza el proyecto y el total aceptado', async () => {
    const { api, project } = setup()
    const q = api.seedQuote({
      title: 'Cocina',
      projectId: project.id,
      items: [item(), item({ id: 'i2', name: 'Alto 100', finalPriceCents: 5000 })],
    })
    renderApp(`/presupuestos/${q.id}`, api)

    await userEvent.click(await screen.findByRole('button', { name: /marcar enviado/i }))
    await waitFor(() => expect(api.quotes.get(q.id)!.status).toBe('enviado'))
    await waitFor(() => expect(api.projects.get(project.id)!.quotedAt).not.toBeNull())
    // Enviado: ya no se edita el contenido.
    expect(screen.getByLabelText(/^título/i)).toBeDisabled()

    await userEvent.click(await screen.findByRole('checkbox', { name: /aceptado: alto 100/i }))
    await userEvent.click(screen.getByRole('button', { name: /aceptado parcial/i }))
    // Pregunta si recalcular los precios de lo aceptado.
    expect(await screen.findByRole('dialog', { name: /recalcular los precios/i })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /mantener precios/i }))
    // Después pregunta cuándo se hace (calendario): se puede dejar sin fecha.
    expect(await screen.findByRole('dialog', { name: /cuándo se hace/i })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /sin fecha por ahora/i }))

    await waitFor(() => expect(api.quotes.get(q.id)!.status).toBe('aceptado_parcial'))
    expect(api.projects.get(project.id)!.scheduleStart).toBeNull()
    const saved = api.quotes.get(q.id)!
    expect(saved.recalcAccepted).toBe(false)
    expect(saved.totals).toMatchObject({
      totalCents: 15000,
      acceptedTotalCents: 10000,
    })
    expect(saved.items[1].accepted).toBe(false)
    await waitFor(() => expect(api.projects.get(project.id)!.acceptedQuoteId).toBe(q.id))
  })

  it('crea una nueva versión en borrador', async () => {
    const { api } = setup()
    const q = api.seedQuote({
      title: 'Cocina',
      status: 'enviado',
      sentAt: '2026-11-01',
      items: [item()],
    })
    renderApp(`/presupuestos/${q.id}`, api)
    await userEvent.click(await screen.findByRole('button', { name: /nueva versión/i }))

    await waitFor(() => expect(api.quotes.size).toBe(2))
    const v2 = [...api.quotes.values()].find((x) => x.id !== q.id)!
    expect(v2).toMatchObject({
      version: 2,
      parentQuoteId: q.id,
      status: 'borrador',
      sentAt: null,
    })
    expect(await screen.findByText('v2')).toBeInTheDocument()
  })

  it('la lista filtra por estado y busca por cliente', async () => {
    const { api, project, client } = setup()
    api.seedQuote({
      title: 'Borrador cocina',
      projectId: project.id,
      clientId: client.id,
    })
    api.seedQuote({ title: 'Baño viejo', status: 'rechazado' })
    renderApp('/presupuestos', api)

    const list = await screen.findByRole('list', { name: /^presupuestos$/i })
    expect(within(list).getByText(/borrador cocina/i)).toBeInTheDocument()
    expect(within(list).queryByText(/baño viejo/i)).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('tab', { name: /todos/i }))
    await userEvent.type(screen.getByLabelText(/buscar presupuestos/i), 'ana')
    expect(within(screen.getByRole('list', { name: /^presupuestos$/i })).getAllByRole('listitem')).toHaveLength(1)
  })

  it('lista de compras: por proveedor, marca comprado y precarga el gasto', async () => {
    const { api, project } = setup()
    api.seedBox('Banco')
    api.createHardware({ name: 'Bisagra 110°', kind: 'bisagra', unit: 'u', priceCents: 460, supplier: 'Esteba' }, ME)
    const hingeId = [...api.hardware.keys()][0]
    const q = api.seedQuote({
      title: 'Cocina',
      projectId: project.id,
      status: 'aceptado',
      items: [item({ quantity: 2, doors: { count: 2, hinges: [{ hardwareId: hingeId, qty: 4 }] } }), item({ id: 'i2', accepted: false, doors: { count: 1, hinges: [{ hardwareId: hingeId, qty: 50 }] } })],
    })
    renderApp(`/presupuestos/${q.id}`, api)

    const esteba = await screen.findByRole('region', { name: /proveedor esteba/i })
    // Solo lo aceptado: 4 bisagras × 2 muebles.
    expect(esteba).toHaveTextContent('8 u')
    expect(esteba).toHaveTextContent('36,80 €')

    await userEvent.click(within(esteba).getByRole('checkbox', { name: /bisagra 110°/i }))
    await waitFor(() => expect(api.quotes.get(q.id)!.purchased).toEqual([`hw:${hingeId}`]))
    expect(within(esteba).getByText(/1\/1 comprado/)).toBeInTheDocument()

    await userEvent.click(within(esteba).getByRole('link', { name: /registrar gasto/i }))
    expect(await screen.findByRole('heading', { name: /nuevo movimiento/i })).toBeInTheDocument()
    expect(screen.getByDisplayValue('36,80')).toBeInTheDocument()
    expect(screen.getByDisplayValue(/compra de materiales – esteba/i)).toBeInTheDocument()
  })

  it('la lista de compras no aparece en un borrador', async () => {
    const { api } = setup()
    const q = api.seedQuote({ title: 'Cocina', items: [item()] })
    renderApp(`/presupuestos/${q.id}`, api)
    expect(await screen.findByRole('heading', { name: /cocina/i })).toBeInTheDocument()
    expect(screen.queryByText(/lista de compras/i)).not.toBeInTheDocument()
  })

  it('el mueble se carga en una ventana que se cierra al agregar, cancelar o con Escape', async () => {
    const { api } = setup()
    const q = api.seedQuote({ title: 'Placard' })
    renderApp(`/presupuestos/${q.id}`, api)

    // Cancelar: se cierra sin agregar y el foco vuelve al botón.
    const blank = await screen.findByRole('button', { name: /mueble en blanco/i })
    await userEvent.click(blank)
    const dialog = screen.getByRole('dialog', { name: /nuevo mueble/i })
    expect(within(dialog).getByLabelText(/nombre del mueble/i)).toHaveFocus()
    await userEvent.click(within(dialog).getByRole('button', { name: /cancelar/i }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(blank).toHaveFocus()

    // Escape también cancela.
    await userEvent.click(blank)
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.queryByText('Cambios sin guardar')).not.toBeInTheDocument()

    // Con un error de validación la ventana sigue abierta; al agregar, se cierra.
    await userEvent.click(blank)
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /agregar mueble/i }))
    expect(screen.getByRole('dialog')).toHaveTextContent(/revisá los datos del mueble/i)
    await userEvent.type(screen.getByLabelText(/nombre del mueble/i), 'Caja')
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /agregar mueble/i }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(within(screen.getByRole('list', { name: /muebles del presupuesto/i })).getByText('Caja')).toBeInTheDocument()

    // Editar abre la misma ventana con los datos del mueble.
    await userEvent.click(screen.getByRole('button', { name: /editar caja/i }))
    expect(screen.getByRole('dialog', { name: /editar mueble: caja/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/nombre del mueble/i)).toHaveValue('Caja')
  })

  it('vista 3D: de un mueble, de todos y como pestaña al editar', async () => {
    const { api } = setup()
    const q = api.seedQuote({ title: 'Cocina', items: [item(), item({ id: 'i2', name: 'Alto 100' })] })
    renderApp(`/presupuestos/${q.id}`, api)

    await userEvent.click(await screen.findByRole('button', { name: /ver bajo 100 en 3d/i }))
    const one = screen.getByRole('dialog', { name: /vista 3d: bajo 100/i })
    // jsdom no tiene WebGL: se avisa en lugar de romper.
    expect(within(one).getByRole('img', { name: /vista 3d/i })).toHaveTextContent(/no puede mostrar la vista 3d/i)
    await userEvent.keyboard('{Escape}')

    await userEvent.click(screen.getByRole('button', { name: /ver todos en 3d/i }))
    expect(screen.getByRole('dialog', { name: /vista 3d: todos los muebles/i })).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')

    await userEvent.click(screen.getByRole('button', { name: /editar bajo 100/i }))
    await userEvent.click(screen.getByRole('tab', { name: /vista 3d/i }))
    expect(within(screen.getByRole('dialog')).getByRole('img', { name: /vista 3d/i })).toBeInTheDocument()
    // El formulario sigue vivo: se puede guardar desde la pestaña 3D.
    await userEvent.click(screen.getByRole('button', { name: /guardar mueble/i }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('los proyectos dependen del cliente elegido', async () => {
    const { api, client, project } = setup()
    const luis = api.seedClient({ name: 'Luis Gómez' })
    const placard = api.seedProject({ title: 'Placard Luis', clientId: luis.id, shares: { [ME]: 10000 } })
    const q = api.seedQuote({ title: 'Mesa' })
    renderApp(`/presupuestos/${q.id}`, api)

    const projectSelect = await screen.findByLabelText('Proyecto')
    const clientSelect = screen.getByLabelText('Cliente')
    const options = () => within(projectSelect).getAllByRole('option').map((o) => o.textContent)
    // Sin cliente: todos, con el nombre del cliente.
    expect(options()).toEqual(['Sin proyecto', 'Cocina Ana — Ana Pérez', 'Placard Luis — Luis Gómez'])

    // Con cliente: solo los suyos.
    await userEvent.selectOptions(clientSelect, luis.id)
    expect(options()).toEqual(['Sin proyecto', 'Placard Luis'])
    await userEvent.selectOptions(projectSelect, placard.id)
    expect(projectSelect).toHaveValue(placard.id)

    // Cambiar a otro cliente quita el proyecto que ya no es suyo.
    await userEvent.selectOptions(clientSelect, client.id)
    expect(projectSelect).toHaveValue('')
    expect(options()).toEqual(['Sin proyecto', 'Cocina Ana'])

    // Elegir un proyecto sin cliente pone su cliente.
    await userEvent.selectOptions(clientSelect, '')
    await userEvent.selectOptions(projectSelect, project.id)
    expect(clientSelect).toHaveValue(client.id)
  })

  it('cambiar el total reparte la diferencia entre los muebles', async () => {
    const { api } = setup()
    const q = api.seedQuote({
      title: 'Cocina',
      items: [item({ finalPriceCents: 30000 }), item({ id: 'i2', name: 'Alto 100', finalPriceCents: 10000 })],
    })
    renderApp(`/presupuestos/${q.id}`, api)

    await userEvent.click(await screen.findByRole('button', { name: /cambiar total/i }))
    const form = screen.getByRole('form', { name: /cambiar el total/i })
    const input = within(form).getByLabelText(/total nuevo/i)
    await userEvent.clear(input)
    await userEvent.type(input, '500')
    expect(form).toHaveTextContent(/100,00 € más que el calculado/i)
    await userEvent.click(within(form).getByRole('button', { name: /aplicar/i }))
    expect(screen.queryByRole('form', { name: /cambiar el total/i })).not.toBeInTheDocument()

    // Queda a la vista: calculado, cambio y quién lo cambió.
    const summary = screen.getByRole('region', { name: /total cambiado/i })
    expect(summary).toHaveTextContent(/total cambiado a mano a 500,00/i)
    expect(screen.getByText('Total calculado').nextSibling).toHaveTextContent('400,00')
    expect(screen.getByText('Cambio de total').nextSibling).toHaveTextContent('+100,00')

    await userEvent.click(screen.getByRole('button', { name: /guardar presupuesto/i }))
    // Los precios de los muebles no se tocan: el cambio se guarda aparte.
    await waitFor(() => expect(api.quotes.get(q.id)!.totals.totalCents).toBe(50000))
    const saved = api.quotes.get(q.id)!
    expect(saved.items.map((i) => i.finalPriceCents)).toEqual([30000, 10000])
    expect(saved.totalChange).toMatchObject({ totalCents: 50000, excludedIds: [] })
    expect(saved.totalChange!.at).not.toBeNull()
  })

  it('el total cambiado se puede modificar y deshacer', async () => {
    const { api } = setup()
    const q = api.seedQuote({
      title: 'Cocina',
      items: [item({ finalPriceCents: 30000 }), item({ id: 'i2', name: 'Alto 100', finalPriceCents: 10000 })],
      totalChange: { totalCents: 50000, excludedIds: ['i2'], by: 'nacho@gmail.com', at: '2026-12-01T10:00:00.000Z' },
    })
    renderApp(`/presupuestos/${q.id}`, api)

    const summary = await screen.findByRole('region', { name: /total cambiado/i })
    expect(summary).toHaveTextContent(/salvo alto 100/i)
    await userEvent.click(within(summary).getByRole('button', { name: /modificar/i }))
    const form = screen.getByRole('form', { name: /cambiar el total/i })
    // Abre con lo guardado.
    expect(within(form).getByLabelText(/total nuevo/i)).toHaveValue('500,00')
    expect(within(form).getByRole('checkbox', { name: /alto 100/i })).not.toBeChecked()
    await userEvent.clear(within(form).getByLabelText(/total nuevo/i))
    await userEvent.type(within(form).getByLabelText(/total nuevo/i), '600')
    await userEvent.click(within(form).getByRole('button', { name: /aplicar/i }))
    expect(screen.getByText('Total calculado').nextSibling).toHaveTextContent('400,00')
    expect(screen.getByText('Cambio de total').nextSibling).toHaveTextContent('+200,00')

    await userEvent.click(screen.getByRole('button', { name: /deshacer/i }))
    expect(screen.queryByText('Total calculado')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /cambiar total/i })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /guardar presupuesto/i }))
    await waitFor(() => expect(api.quotes.get(q.id)!.totalChange).toBeNull())
    expect(api.quotes.get(q.id)!.totals.totalCents).toBe(40000)
  })

  it('no deja un total que pondría los muebles en negativo', async () => {
    const { api } = setup()
    const q = api.seedQuote({
      title: 'Cocina',
      items: [item({ finalPriceCents: 10000 })],
      adjustments: [{ id: 'a1', reason: 'Flete', amountCents: 5000 }],
    })
    renderApp(`/presupuestos/${q.id}`, api)
    await userEvent.click(await screen.findByRole('button', { name: /cambiar total/i }))
    const input = screen.getByLabelText(/total nuevo/i)
    await userEvent.clear(input)
    await userEvent.type(input, '20')
    await userEvent.click(screen.getByRole('button', { name: /aplicar/i }))
    expect(screen.getByRole('alert')).toHaveTextContent(/negativo/i)
  })

  it('cambiar el total puede dejar afuera algún mueble', async () => {
    const { api } = setup()
    const q = api.seedQuote({
      title: 'Cocina',
      items: [
        item({ finalPriceCents: 30000 }),
        item({ id: 'i2', name: 'Alto 100', finalPriceCents: 10000 }),
        item({ id: 'i3', name: 'Isla', finalPriceCents: 20000 }),
      ],
    })
    renderApp(`/presupuestos/${q.id}`, api)

    await userEvent.click(await screen.findByRole('button', { name: /cambiar total/i }))
    const form = screen.getByRole('form', { name: /cambiar el total/i })
    const group = within(form).getByRole('group', { name: /repartir entre/i })
    await userEvent.click(within(group).getByRole('checkbox', { name: /isla/i }))
    expect(group).toHaveTextContent(/queda igual/i)
    const input = within(form).getByLabelText(/total nuevo/i)
    await userEvent.clear(input)
    await userEvent.type(input, '700')
    await userEvent.click(within(form).getByRole('button', { name: /aplicar/i }))

    await userEvent.click(screen.getByRole('button', { name: /guardar presupuesto/i }))
    await waitFor(() => expect(api.quotes.get(q.id)!.totals.totalCents).toBe(70000))
    expect(api.quotes.get(q.id)!.totalChange).toMatchObject({ totalCents: 70000, excludedIds: ['i3'] })
    // En la lista, cada mueble con lo que le tocó.
    const list = screen.getByRole('list', { name: /muebles del presupuesto/i })
    expect(list).toHaveTextContent('375,00')
    expect(list).toHaveTextContent('200,00')
  })
})
