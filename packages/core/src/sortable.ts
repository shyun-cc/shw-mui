export type SortableKey = string | number
export function sortableIds(items: Record<string, unknown>[], keyField = 'id'): SortableKey[] | null {
 const values = items.map(item => item[keyField])
 if (values.some(value => typeof value !== 'string' && (typeof value !== 'number' || !Number.isFinite(value))) || new Set(values).size !== values.length) return null
 return values as SortableKey[]
}
export function reorderItems<T>(items: readonly T[], from: number, to: number): T[] {
 const result = [...items]
 if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || from >= result.length || to < 0 || to >= result.length || from === to) return result
 result.splice(to, 0, ...result.splice(from, 1)); return result
}
export function sortablePlacement(count: number, index: number, distance: number, step: number) {
 if (!Number.isFinite(step) || step <= 0 || index < 0 || index >= count) return { offset: 0, target: index, shifts: Array<number>(count).fill(0) }
 const offset = Math.max(-index * step, Math.min((count - 1 - index) * step, distance))
 const target = Math.max(0, Math.min(count - 1, index + Math.round(offset / step)))
 const shifts = Array.from({ length: count }, (_, i) => i === index ? offset : target > index && i > index && i <= target ? -step : target < index && i < index && i >= target ? step : 0)
 return { offset, target, shifts }
}
