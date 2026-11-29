import { describe, expect, it, vi } from 'vitest'
import { createProgress } from '../src/progress'

function storage(initial: string | null = null) {
  let raw = initial
  return { getItem: () => raw, setItem: vi.fn((_key: string, value: string) => { raw = value }) }
}

describe('lesson progress', () => {
  it('merges completions from open sessions and restores them after reload', () => {
    const db = storage()
    const first = createProgress(() => db)
    const second = createProgress(() => db)
    first.complete('orbit')
    second.complete('galileo')
    expect(createProgress(() => db).completed).toEqual(new Set(['orbit', 'galileo']))
  })

  it.each(['{', 'null', '{"version":2,"completedLessonIds":[]}', '{"version":1,"completedLessonIds":[3]}'])(
    'preserves an unreadable or future record byte for byte: %s', raw => {
      const db = storage(raw)
      const session = createProgress(() => db)
      session.complete('orbit')
      session.complete('galileo')
      expect(session.persistent).toBe(false)
      expect(session.completed.has('galileo')).toBe(true)
      expect(db.getItem()).toBe(raw)
      expect(db.setItem).not.toHaveBeenCalled()
    })

  it('locks writes when the record changes to an unknown format during the lesson', () => {
    const db = storage()
    const session = createProgress(() => db)
    db.setItem('', '{"version":9}')
    session.complete('orbit')
    expect(db.getItem()).toBe('{"version":9}')
    db.setItem('', '{}')
    session.complete('galileo')
    expect(db.getItem()).toBe('{}')
  })

  it('keeps answers in memory when access or writing fails', () => {
    const db = storage()
    db.setItem.mockImplementation(() => { throw Error('quota') })
    for (const open of [() => db, () => { throw Error('denied') }]) {
      const session = createProgress(open)
      session.complete('orbit')
      expect(session.persistent).toBe(false)
      expect(session.completed.has('orbit')).toBe(true)
    }
  })
})
