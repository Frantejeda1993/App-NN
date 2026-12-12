/*
 * Modo de color de la app. La elección se guarda en este dispositivo
 * (localStorage) y se aplica como `data-theme` en <html>, que es lo que leen los
 * tokens de src/index.css. Antes del primer pintado lo aplica public/theme-init.js
 * (un archivo propio: la CSP no permite scripts en línea); si cambiás la clave o
 * los valores, cambialos también ahí.
 */
import { useCallback, useEffect, useState } from 'react'

export const THEME_CHOICES = ['system', 'light', 'dark', 'bw'] as const
export type ThemeChoice = (typeof THEME_CHOICES)[number]
export type AppliedTheme = Exclude<ThemeChoice, 'system'>

export const THEME_LABELS: Record<ThemeChoice, string> = {
  system: 'Automático (según el sistema)',
  light: 'Claro',
  dark: 'Oscuro',
  bw: 'Alto contraste (OLED)',
}

export const THEME_STORAGE_KEY = 'taller-theme'
const DARK_QUERY = '(prefers-color-scheme: dark)'

function isChoice(v: unknown): v is ThemeChoice {
  return typeof v === 'string' && (THEME_CHOICES as readonly string[]).includes(v)
}

/** Lo elegido en este dispositivo; «Automático» si no hay nada (o no se puede leer). */
export function readThemeChoice(): ThemeChoice {
  try {
    const v = localStorage.getItem(THEME_STORAGE_KEY)
    return isChoice(v) ? v : 'system'
  } catch {
    return 'system'
  }
}

function systemPrefersDark(): boolean {
  return typeof matchMedia === 'function' && matchMedia(DARK_QUERY).matches
}

/** El tema que se pinta: «Automático» se resuelve a claro u oscuro según el sistema. */
export function resolveTheme(choice: ThemeChoice, prefersDark = systemPrefersDark()): AppliedTheme {
  if (choice !== 'system') return choice
  return prefersDark ? 'dark' : 'light'
}

export function applyTheme(choice: ThemeChoice): void {
  document.documentElement.dataset.theme = resolveTheme(choice)
}

/** Guarda la elección (si el navegador lo permite) y la aplica enseguida. */
export function setThemeChoice(choice: ThemeChoice): void {
  try {
    if (choice === 'system') localStorage.removeItem(THEME_STORAGE_KEY)
    else localStorage.setItem(THEME_STORAGE_KEY, choice)
  } catch {
    // Sin almacenamiento (modo privado estricto): vale solo para esta visita.
  }
  applyTheme(choice)
}

/**
 * Mantiene «Automático» al día si el sistema cambia de claro a oscuro con la app
 * abierta. Se monta una vez en la raíz de la app.
 */
export function useSystemThemeSync(): void {
  useEffect(() => {
    if (typeof matchMedia !== 'function') return
    const mq = matchMedia(DARK_QUERY)
    const onChange = () => {
      if (readThemeChoice() === 'system') applyTheme('system')
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
}

/** Elección actual y cómo cambiarla (para el selector de Ajustes). */
export function useThemeChoice(): [ThemeChoice, (c: ThemeChoice) => void] {
  const [choice, setChoice] = useState<ThemeChoice>(readThemeChoice)
  const update = useCallback((c: ThemeChoice) => {
    setThemeChoice(c)
    setChoice(c)
  }, [])
  return [choice, update]
}
