export interface ImageDefaults { loadingSrc?: string; errorSrc?: string }
let defaults: Required<ImageDefaults> = { loadingSrc: '', errorSrc: '' }
const listeners = new Set<() => void>()
export function setImageDefaults(value: ImageDefaults = {}) { defaults = { loadingSrc: value.loadingSrc ?? '', errorSrc: value.errorSrc ?? '' }; listeners.forEach(fn => fn()) }
export function getImageDefaults() { return { ...defaults } }
export function subscribeImageDefaults(fn: () => void) { listeners.add(fn); return () => { listeners.delete(fn) } }
