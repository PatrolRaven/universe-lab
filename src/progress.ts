export const progressKey = 'universe-lab.education.progress'

interface ProgressStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

export function createProgress(openStorage: () => ProgressStorage = () => window.localStorage) {
  const completed = new Set<string>()
  let persistent = true

  function mergeStored() {
    const storage = openStorage()
    const raw = storage.getItem(progressKey)
    if (raw !== null) {
      const record = JSON.parse(raw)
      if (record?.version !== 1 || !Array.isArray(record.completedLessonIds)
        || !record.completedLessonIds.every((id: unknown) => typeof id === 'string' && id.length > 0))
        throw new Error('Invalid lesson progress')
      for (const id of record.completedLessonIds) completed.add(id)
    }
    return storage
  }

  try { mergeStored() } catch { persistent = false }
  return {
    completed,
    get persistent() { return persistent },
    complete(id: string) {
      completed.add(id)
      if (!persistent) return
      try {
        const storage = mergeStored()
        storage.setItem(progressKey, JSON.stringify({ version: 1, completedLessonIds: [...completed] }))
      } catch { persistent = false }
    },
  }
}
