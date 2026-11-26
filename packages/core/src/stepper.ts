export interface StepperConfig { min?: number; max?: number; step?: number; integer?: boolean }
export function stepperState(input: number, config: StepperConfig = {}) {
 let min = Number.isFinite(config.min) ? config.min! : 1, max = Number.isFinite(config.max) ? config.max! : Number.MAX_SAFE_INTEGER
 let step = Number.isFinite(config.step) && config.step! > 0 ? config.step! : 1
 if (config.integer) { min = Math.ceil(min); max = Math.floor(max); step = Math.max(1, Math.round(step)) }
 const raw = Number.isFinite(input) ? config.integer ? Math.round(input) : input : min
 const valid = min <= max
 const value = valid ? Math.max(min, Math.min(max, raw)) : raw
 return { min, max, step, value, valid, overlimit: raw < min || raw > max, minusDisabled: !valid || value <= min, plusDisabled: !valid || value >= max }
}
function decimals(value: number) { const [coefficient, exponent = '0'] = String(value).toLowerCase().split('e'); return Math.max(0, (coefficient.split('.')[1]?.length ?? 0) - Number(exponent)) }
export function stepperNext(value: number, direction: -1 | 1, config: StepperConfig = {}) {
 const state = stepperState(value, config)
 const scale = 10 ** Math.min(12, Math.max(decimals(state.value), decimals(state.step)))
 const raw = (Math.round(state.value * scale) + direction * Math.round(state.step * scale)) / scale
 return stepperState(raw, config)
}
