import { describe, expect, it } from 'vitest'
import type { DataApi } from '@/data/api'
import type { WriteResult } from '@/data/repo'
import { FakeDataApi } from './fakeApi'

const ME = 'nacho@gmail.com'
const SHARES = { 'nacho@gmail.com': 5000, 'nahuel@gmail.com': 5000 }

/** Como las reglas: la escritura no explota en el acto, el servidor la rechaza. */
async function expectDenied(write: () => WriteResult) {
  let res: WriteResult | undefined
  expect(() => (res = write())).not.toThrow()
  await expect(res!.committed).rejects.toMatchObject({ code: 'permission-denied' })
}

describe('FakeDataApi se comporta como las reglas', () => {
  it('actualizar algo que no existe falla igual en todas las colecciones', async () => {
    const api = new FakeDataApi()
    const client = api.seedClient({ name: 'Ana' })
    const box = api.seedBox('Efectivo')
    const expense = api.seedGeneralExpense({ name: 'Luz', kind: 'esporadico', category: 'Taller', amountCents: 100, shares: SHARES })
    const project = api.seedProject({ title: 'Cocina', clientId: client.id, shares: SHARES })
    const quote = api.seedQuote({ title: 'Cocina' })
    api.createMaterial({ name: 'Melamina', sheetWidthMm: 2850, sheetHeightMm: 2100, thicknessMm: 19, sheetPriceCents: 100 }, ME)
    api.createEdgeBanding({ name: 'PVC', pricePerMeterCents: 10 }, ME)
    api.createHardware({ name: 'Bisagra', kind: 'bisagra', unit: 'u', priceCents: 10 }, ME)
    api.createTemplate({ name: 'Bajo', item: { name: 'Bajo', widthMm: 600, heightMm: 720, depthMm: 560 } }, ME)
    const [material] = api.materials.values()
    const [edge] = api.edgeBanding.values()
    const [hw] = api.hardware.values()
    const [tpl] = api.templates.values()

    await expectDenied(() => api.updateClient('nope', client, ME))
    await expectDenied(() => api.updateBox('nope', box, ME))
    await expectDenied(() => api.updateGeneralExpense('nope', expense, ME))
    await expectDenied(() => api.updateProject('nope', project, ME))
    await expectDenied(() => api.updateQuote('nope', quote, ME))
    await expectDenied(() => api.updateMaterial('nope', material, ME))
    await expectDenied(() => api.updateEdgeBanding('nope', edge, ME))
    await expectDenied(() => api.updateHardware('nope', hw, ME))
    await expectDenied(() => api.updateTemplate('nope', tpl, ME))
    // Y no se creó nada de paso.
    expect(api.clients.has('nope') || api.materials.has('nope') || api.templates.has('nope')).toBe(false)
  })

  it('guardar los ajustes funciona la primera vez y las siguientes, sin decir si ya existen', async () => {
    const api = new FakeDataApi()
    // Por la interfaz, como las pantallas: sin decir si ya existen.
    const data: DataApi = api
    const seen: boolean[] = []
    api.watchServiceRates((s) => seen.push(s.exists))

    await data.saveServiceRates({ ...api.serviceRates, laborPerM2Cents: 100 }, ME).committed
    await data.saveServiceRates({ ...api.serviceRates, laborPerM2Cents: 200 }, ME).committed
    expect(api.serviceRates.laborPerM2Cents).toBe(200)
    expect(seen).toEqual([false, true, true])

    await data.saveWorkshopSettings({ ...api.settings, quoteValidityDays: 10 }, ME).committed
    await data.saveWorkshopSettings({ ...api.settings, quoteValidityDays: 20 }, ME).committed
    expect(api.settings.quoteValidityDays).toBe(20)
    expect(api.settingsExists).toBe(true)

    await data.saveOpeningBalances({ ...api.opening, notes: 'uno' }, ME).committed
    await data.saveOpeningBalances({ ...api.opening, notes: 'dos' }, ME).committed
    expect(api.opening.notes).toBe('dos')
    expect(api.openingExists).toBe(true)
  })
})
