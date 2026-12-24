import type { Group } from '../types'

const STORAGE_KEY = 'las3ratas-group'

export const loadGroup = (): Group | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as Group
  } catch {
    return null
  }
}

export const saveGroup = (group: Group): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(group))
  } catch {
    // localStorage puede no estar disponible o estar lleno; se ignora en silencio
  }
}

export const clearGroup = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}
