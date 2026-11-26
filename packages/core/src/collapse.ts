export type CollapseName = string | number
export type CollapseValue = CollapseName | CollapseName[] | null
export function collapseValues(value: CollapseValue, accordion = false): CollapseName[] {
 const values = [...new Set((Array.isArray(value) ? value : value === null ? [] : [value]).filter(x => typeof x === 'string' || typeof x === 'number'))]
 return accordion ? values.slice(0, 1) : values
}
export function toggleCollapse(value: CollapseValue, name: CollapseName, accordion = false): CollapseValue {
 const values = collapseValues(value, accordion)
 return accordion ? values[0] === name ? null : name : values.includes(name) ? values.filter(x => x !== name) : [...values, name]
}
