import { useCallback, useEffect, useRef } from 'react'
import { useBlocker } from 'react-router-dom'

export const UNSAVED_MESSAGE = 'Tenés cambios sin guardar. Si salís ahora se pierden. ¿Salir igual?'

/**
 * Avisa antes de salir de una pantalla con cambios sin guardar:
 * - dentro de la app (otro menú, «Volver», atrás del navegador): pide confirmación;
 * - al cerrar o recargar la pestaña: el aviso del navegador.
 *
 * Guardar o «Cancelar» no deben avisar: llamar `allowLeave()` justo antes de
 * navegar (y `blockAgain()` si el guardado falló y se sigue editando).
 * Cambiar solo los parámetros de la misma pantalla (pestañas) no avisa.
 */
export function useUnsavedChanges(dirty: boolean, message = UNSAVED_MESSAGE) {
  const allowed = useRef(false)
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) => dirty && !allowed.current && currentLocation.pathname !== nextLocation.pathname,
  )

  useEffect(() => {
    if (blocker.state !== 'blocked') return
    if (window.confirm(message)) blocker.proceed()
    else blocker.reset()
  }, [blocker, message])

  useEffect(() => {
    if (!dirty) return
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      // Algunos navegadores todavía necesitan returnValue para mostrar el aviso.
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [dirty])

  const allowLeave = useCallback(() => {
    allowed.current = true
  }, [])
  const blockAgain = useCallback(() => {
    allowed.current = false
  }, [])
  return { allowLeave, blockAgain }
}
