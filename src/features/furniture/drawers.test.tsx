/**
 * Editor de cajones: distribución y grupos con características distintas.
 */
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { FakeDataApi } from '@/test/fakeApi'
import { renderApp } from '@/test/renderApp'

const ME = 'nacho@gmail.com'

async function openBlank() {
  const api = new FakeDataApi()
  api.createHardware({ name: 'Pomo negro', kind: 'tirador', unit: 'u', priceCents: 350 }, ME)
  api.createHardware({ name: 'Guía 45 cm', kind: 'guia', unit: 'par', priceCents: 1000 }, ME)
  const q = api.seedQuote({ title: 'Cómoda' })
  renderApp(`/presupuestos/${q.id}`, api)
  await userEvent.click(await screen.findByRole('button', { name: /mueble en blanco/i }))
  await userEvent.type(screen.getByLabelText(/nombre del mueble/i), 'Cómoda')
  return { api, q }
}

async function setNumber(label: RegExp, v: string) {
  await userEvent.clear(screen.getByLabelText(label))
  await userEvent.type(screen.getByLabelText(label), v)
}

async function save() {
  await userEvent.click(screen.getByRole('button', { name: /agregar mueble/i }))
  await userEvent.click(screen.getByRole('button', { name: /guardar presupuesto/i }))
}

describe('distribución de cajones', () => {
  it('con 2 o más se elige "uno al lado de otro" y se guarda', async () => {
    const { api, q } = await openBlank()
    await setNumber(/^cajones$/i, '1')
    expect(screen.queryByRole('radio', { name: /uno al lado de otro/i })).not.toBeInTheDocument()
    await setNumber(/^cajones$/i, '2')
    expect(screen.getByRole('radio', { name: /uno sobre otro/i })).toBeChecked()
    await userEvent.click(screen.getByRole('radio', { name: /uno al lado de otro/i }))
    await save()
    expect(screen.getByRole('list', { name: /muebles del presupuesto/i })).toHaveTextContent('2 cajones (uno al lado de otro)')
    await waitFor(() => expect(api.quotes.get(q.id)!.items[0]?.drawers.layout).toBe('horizontal'))
  })
})

describe('cajones que no son todos iguales', () => {
  it('se cargan grupos con su cantidad, guía y tirador; el total es la suma', async () => {
    const { api, q } = await openBlank()
    await setNumber(/^cajones$/i, '2')
    await userEvent.selectOptions(screen.getByLabelText(/^tirador de los cajones$/i), 'gola')
    await userEvent.click(screen.getByRole('checkbox', { name: /no son todos iguales/i }))

    // El primer grupo arranca con lo que había cargado.
    const groups = screen.getByRole('list', { name: /grupos de cajones/i })
    expect(within(groups).getByLabelText('Cantidad (grupo 1)')).toHaveValue(2)
    expect(within(groups).getByLabelText('Tirador (grupo 1)')).toHaveValue('gola')

    await userEvent.click(within(groups).getByRole('button', { name: /agregar grupo/i }))
    const hw = within(groups).getByLabelText('¿Qué tirador? (grupo 2)')
    await userEvent.selectOptions(hw, within(hw).getByRole('option', { name: /pomo negro/i }))
    const slide = within(groups).getByLabelText('Guía (grupo 2)')
    await userEvent.selectOptions(slide, within(slide).getByRole('option', { name: /guía 45/i }))
    expect(screen.getByText(/3 en total/i)).toBeInTheDocument()

    await save()
    expect(screen.getByRole('list', { name: /muebles del presupuesto/i })).toHaveTextContent('3 cajones: 2 con gola, 1 con tirador')
    await waitFor(() => expect(api.quotes.get(q.id)!.items[0]?.drawers.groups).toHaveLength(2))
    const d = api.quotes.get(q.id)!.items[0].drawers
    expect(d.count).toBe(3)
    expect(d.groups[0]).toMatchObject({ count: 2, handle: 'gola' })
    expect(d.groups[1]).toMatchObject({ count: 1, handle: 'tirador' })
    expect(d.groups[1].handleHardwareId).toBeTruthy()
    expect(d.groups[1].slideHardwareId).toBeTruthy()
  })

  it('volver a "todos iguales" conserva el total y las características del primer grupo', async () => {
    await openBlank()
    await setNumber(/^cajones$/i, '2')
    await userEvent.selectOptions(screen.getByLabelText(/^tirador de los cajones$/i), 'push')
    await userEvent.click(screen.getByRole('checkbox', { name: /no son todos iguales/i }))
    await userEvent.click(screen.getByRole('button', { name: /agregar grupo/i }))
    await userEvent.click(screen.getByRole('checkbox', { name: /no son todos iguales/i }))
    expect(screen.getByLabelText(/^cajones$/i)).toHaveValue(3)
    expect(screen.getByLabelText(/^tirador de los cajones$/i)).toHaveValue('push')
  })
})
