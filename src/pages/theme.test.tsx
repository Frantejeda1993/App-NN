import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { readThemeChoice, resolveTheme, THEME_STORAGE_KEY } from '@/lib/theme'
import { renderApp } from '@/test/renderApp'

/** matchMedia de jsdom no existe: simula la preferencia del sistema. */
function mockSystemDark(dark: boolean) {
  const listeners = new Set<() => void>()
  const mq = {
    matches: dark,
    addEventListener: (_: string, cb: () => void) => listeners.add(cb),
    removeEventListener: (_: string, cb: () => void) => listeners.delete(cb),
  }
  vi.stubGlobal('matchMedia', () => mq)
  return {
    change(next: boolean) {
      mq.matches = next
      listeners.forEach((cb) => cb())
    },
  }
}

const theme = () => document.documentElement.dataset.theme

beforeEach(() => {
  localStorage.clear()
  delete document.documentElement.dataset.theme
})
afterEach(() => vi.unstubAllGlobals())

describe('modo de color', () => {
  it('«Automático» resuelve según el sistema; lo elegido manda', () => {
    expect(resolveTheme('system', false)).toBe('light')
    expect(resolveTheme('system', true)).toBe('dark')
    expect(resolveTheme('bw', true)).toBe('bw')
    expect(resolveTheme('light', true)).toBe('light')
  })

  it('un valor guardado desconocido vale como automático', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'rosa')
    expect(readThemeChoice()).toBe('system')
  })

  it('en Ajustes se elige el modo, se aplica al momento y se recuerda al volver', async () => {
    mockSystemDark(false)
    const user = userEvent.setup()
    const { unmount } = renderApp('/ajustes')

    const auto = await screen.findByRole('radio', { name: 'Automático (según el sistema)' })
    expect(auto).toBeChecked()

    await user.click(screen.getByRole('radio', { name: 'Alto contraste (OLED)' }))
    expect(theme()).toBe('bw')
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('bw')

    await user.click(screen.getByRole('radio', { name: 'Oscuro' }))
    expect(theme()).toBe('dark')
    unmount()

    // Como al recargar: la elección sigue ahí.
    renderApp('/ajustes')
    expect(await screen.findByRole('radio', { name: 'Oscuro' })).toBeChecked()
  })

  it('volver a «Automático» borra la elección y sigue los cambios del sistema', async () => {
    const system = mockSystemDark(false)
    localStorage.setItem(THEME_STORAGE_KEY, 'bw')
    const user = userEvent.setup()
    renderApp('/ajustes')

    expect(await screen.findByRole('radio', { name: 'Alto contraste (OLED)' })).toBeChecked()
    await user.click(screen.getByRole('radio', { name: 'Automático (según el sistema)' }))
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull()
    expect(theme()).toBe('light')

    system.change(true)
    expect(theme()).toBe('dark')
  })

  it('con un modo elegido, un cambio del sistema no lo pisa', async () => {
    const system = mockSystemDark(false)
    localStorage.setItem(THEME_STORAGE_KEY, 'light')
    renderApp('/ajustes')
    await screen.findByRole('radio', { name: 'Claro' })
    document.documentElement.dataset.theme = 'light'

    system.change(true)
    expect(theme()).toBe('light')
  })
})
