import { describe, expect, it } from 'vitest'
import type { Quote } from '@/data/api'
import { QuoteDataSchema, type QuoteData } from '@/model'
import { afterSave, discardChanges, editDraft, followServer, hasConflict, openSession, purchaseWrite, quoteData } from './quoteSession'

function stored(over: Partial<QuoteData> = {}, stamp = 't0'): Quote {
  return {
    ...QuoteDataSchema.parse({ title: 'Cocina', ...over }),
    id: 'q1',
    createdBy: 'a@x.com',
    createdAt: stamp,
    updatedBy: 'a@x.com',
    updatedAt: stamp,
  } as unknown as Quote
}

describe('sesión de edición de un presupuesto', () => {
  it('arranca con el borrador igual al servidor, sin cambios ni conflicto', () => {
    const q = stored({ rev: 3 })
    const s = openSession(q)
    expect(s.draft).toEqual(quoteData(q))
    expect(s.dirty).toBe(false)
    expect(hasConflict(s, q)).toBe(false)
  })

  it('si cambia solo la hora del servidor (misma versión), no pasa nada', () => {
    const s = openSession(stored({ rev: 3 }, 't0'))
    expect(followServer(s, stored({ rev: 3 }, 't1'))).toBe(s)
  })

  it('el eco del propio guardado no es un conflicto, aunque se siga editando', () => {
    const q = stored({ rev: 3 })
    const edited = editDraft(openSession(q), { ...quoteData(q), notes: 'mías' })
    const s = afterSave(edited, edited.draft)
    expect(s.dirty).toBe(false)
    expect(s.draft.rev).toBe(4)
    // Sigo editando antes de que llegue el eco.
    const again = editDraft(s, { ...s.draft, notes: 'mías 2' })
    const echo = stored({ rev: 4, notes: 'mías' }, 't1')
    const next = followServer(again, echo)
    expect(hasConflict(next, echo)).toBe(false)
    expect(next.draft.notes).toBe('mías 2')
  })

  it('un cambio de otro socio sin cambios locales se adopta', () => {
    const s = openSession(stored({ rev: 3 }))
    const theirs = stored({ rev: 4, notes: 'del otro' }, 't1')
    const next = followServer(s, theirs)
    expect(next.draft.notes).toBe('del otro')
    expect(next.dirty).toBe(false)
    expect(hasConflict(next, theirs)).toBe(false)
  })

  it('un cambio de otro socio con cambios locales es un conflicto y no pisa el borrador', () => {
    const q = stored({ rev: 3 })
    const s = editDraft(openSession(q), { ...quoteData(q), notes: 'mías' })
    const theirs = stored({ rev: 4, notes: 'del otro' }, 't1')
    const next = followServer(s, theirs)
    expect(next.draft.notes).toBe('mías')
    expect(hasConflict(next, theirs)).toBe(true)
    // Descartar trae lo del otro socio y saca el conflicto.
    const fresh = discardChanges(theirs)
    expect(fresh.draft.notes).toBe('del otro')
    expect(hasConflict(fresh, theirs)).toBe(false)
  })

  it('marcar una compra guarda solo lo comprado sobre el servidor y su eco no es un conflicto', () => {
    const q = stored({ rev: 3, purchased: ['sheet:a'] })
    const s = editDraft(openSession(q), { ...quoteData(q), notes: 'sin guardar' })
    const { data, next } = purchaseWrite(s, q, 'hw:b', true)
    // Lo que se escribe es lo del servidor más la compra: las notas sin guardar no se cuelan.
    expect(data).toEqual({ ...quoteData(q), purchased: ['sheet:a', 'hw:b'] })
    expect(next.draft).toMatchObject({ notes: 'sin guardar', purchased: ['sheet:a', 'hw:b'], rev: 4 })
    expect(next.dirty).toBe(true)
    const echo = stored({ rev: 4, purchased: ['sheet:a', 'hw:b'] }, 't1')
    expect(hasConflict(followServer(next, echo), echo)).toBe(false)
    // Desmarcar.
    expect(purchaseWrite(openSession(echo), echo, 'sheet:a', false).data.purchased).toEqual(['hw:b'])
  })
})
