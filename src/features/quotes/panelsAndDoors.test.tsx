/**
 * Tabla suelta en el presupuesto y distribución de puertas del mueble.
 */
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { FakeDataApi } from '@/test/fakeApi'
import { renderApp } from '@/test/renderApp'

const ME = 'nacho@gmail.com'

function setup() {
  const api = new FakeDataApi()
  // Placa de 2 m² a 40 €, 18 mm.
  api.createMaterial({ name: 'Melamina blanca', sheetWidthMm: 2000, sheetHeightMm: 1000, thicknessMm: 18, sheetPriceCents: 4000, wasteFactor: 1 }, ME)
  const materialId = [...api.materials.keys()][0]
  const q = api.seedQuote({ title: 'Mesa' })
  return { api, q, materialId }
}

async function typeNumber(label: RegExp, value: string) {
  const input = screen.getByLabelText(label)
  await userEvent.clear(input)
  await userEvent.type(input, value)
}

describe('tabla suelta', () => {
  it('se agrega desde el presupuesto con largo, ancho, material y espesor, y cuenta placas', async () => {
    const { api, q, materialId } = setup()
    renderApp(`/presupuestos/${q.id}`, api)

    await userEvent.click(await screen.findByRole('button', { name: /^tabla$/i }))
    const dialog = screen.getByRole('dialog', { name: /nueva tabla/i })
    // Solo lo que tiene sentido en una tabla.
    expect(within(dialog).queryByLabelText(/^puertas$/i)).not.toBeInTheDocument()
    expect(within(dialog).queryByLabelText(/profundidad/i)).not.toBeInTheDocument()

    await userEvent.type(within(dialog).getByLabelText(/nombre de la tabla/i), 'Tapa de mesa')
    await typeNumber(/^largo/i, '1000')
    await typeNumber(/^ancho/i, '1000')
    await typeNumber(/^cantidad/i, '2')
    await userEvent.selectOptions(within(dialog).getByLabelText(/^material$/i), materialId)
    // El espesor toma el del material elegido.
    expect(within(dialog).getByLabelText(/^espesor/i)).toHaveValue(18)

    await userEvent.click(within(dialog).getByRole('button', { name: /agregar tabla/i }))
    const list = screen.getByRole('list', { name: /muebles del presupuesto/i })
    expect(list).toHaveTextContent('Tapa de mesa')
    expect(list).toHaveTextContent('Tabla · 1000 × 1000 · 18 mm')

    await userEvent.click(screen.getByRole('button', { name: /guardar presupuesto/i }))
    await waitFor(() => expect(api.quotes.get(q.id)!.items).toHaveLength(1))
    const saved = api.quotes.get(q.id)!.items[0]
    expect(saved).toMatchObject({ kind: 'tabla', widthMm: 1000, heightMm: 1000, quantity: 2, structure: { materialId, thicknessMm: 18 } })
    // 2 tablas de 1 m² = 2 m² → 1 placa de 40 €.
    expect(saved.doors.count).toBe(0)
    expect(api.quotes.get(q.id)!.totals.totalCents).toBeGreaterThanOrEqual(4000)
  })

  it('un mueble se puede pasar a tabla y quedan fuera puertas, cajones y trasera', async () => {
    const { api, q } = setup()
    renderApp(`/presupuestos/${q.id}`, api)
    await userEvent.click(await screen.findByRole('button', { name: /mueble en blanco/i }))
    await typeNumber(/^puertas$/i, '2')
    await userEvent.click(screen.getByRole('radio', { name: /tabla suelta/i }))
    expect(screen.queryByLabelText(/^puertas$/i)).not.toBeInTheDocument()
    expect(screen.getByLabelText(/nombre de la tabla/i)).toBeInTheDocument()

    // Y de vuelta a mueble: la profundidad deja de ser el espesor de la tabla.
    await userEvent.click(screen.getByRole('radio', { name: /^mueble$/i }))
    expect(screen.getByLabelText(/^profundidad/i)).toHaveValue(560)
    expect(screen.getByLabelText(/^puertas$/i)).toHaveValue(0)
  })
})

describe('distribución de puertas', () => {
  it('con 2 o más puertas se elige "una sobre otra" y se guarda', async () => {
    const { api, q } = setup()
    renderApp(`/presupuestos/${q.id}`, api)
    await userEvent.click(await screen.findByRole('button', { name: /mueble en blanco/i }))
    await userEvent.type(screen.getByLabelText(/nombre del mueble/i), 'Alacena')

    // Con una puerta no hay nada que elegir.
    await typeNumber(/^puertas$/i, '1')
    expect(screen.queryByRole('radio', { name: /una sobre otra/i })).not.toBeInTheDocument()

    await typeNumber(/^puertas$/i, '2')
    expect(screen.getByRole('radio', { name: /una al lado de otra/i })).toBeChecked()
    await userEvent.click(screen.getByRole('radio', { name: /una sobre otra/i }))
    await userEvent.click(screen.getByRole('button', { name: /agregar mueble/i }))

    expect(screen.getByRole('list', { name: /muebles del presupuesto/i })).toHaveTextContent('2 puertas (una sobre otra)')
    await userEvent.click(screen.getByRole('button', { name: /guardar presupuesto/i }))
    await waitFor(() => expect(api.quotes.get(q.id)!.items[0]?.doors).toMatchObject({ count: 2, layout: 'vertical' }))
  })
})
