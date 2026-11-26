/** 表单校验规则（Form rules 的值）。 */
export interface FormRule {
  /** 必填：值为 undefined / null / '' / 空数组 / 纯空白字符串时失败 */
  required?: boolean
  /** 失败提示 */
  message?: string
  /** 正则（字符串按 RegExp 源码解析）；空值跳过 */
  pattern?: RegExp | string
  /** 自定义校验：返回 true 通过；返回字符串或 false 失败（字符串作为提示）；可返回 Promise */
  validator?: (value: unknown, model: Record<string, unknown>) => boolean | string | Promise<boolean | string>
}

export type FormRules = Record<string, FormRule[] | FormRule>

export interface FormError {
  name: string
  message: string
}

export function isEmptyValue(v: unknown): boolean {
  if (v === undefined || v === null) return true
  if (typeof v === 'string') return v.trim() === ''
  if (Array.isArray(v)) return v.length === 0
  return false
}

function toList(r: FormRule[] | FormRule | undefined): FormRule[] {
  if (!r) return []
  return Array.isArray(r) ? r : [r]
}

/** 规则中是否含必填（FormItem 据此自动显示必填星号）。 */
export function hasRequiredRule(rules: FormRules | undefined, name: string): boolean {
  return toList(rules?.[name]).some((r) => r.required)
}

/** 校验单个字段，返回首个失败提示；通过返回 ''。 */
export async function validateField(name: string, model: Record<string, unknown>, rules: FormRules | undefined): Promise<string> {
  const value = model[name]
  for (const rule of toList(rules?.[name])) {
    const message = rule.message ?? '校验未通过'
    if (rule.required && isEmptyValue(value)) return rule.message ?? '必填项'
    if (isEmptyValue(value) && !rule.required && !rule.validator) continue
    if (rule.pattern !== undefined) {
      const re = typeof rule.pattern === 'string' ? new RegExp(rule.pattern) : rule.pattern
      if (!re.test(String(value))) return message
    }
    if (rule.validator) {
      const res = await rule.validator(value, model)
      if (res === false) return message
      if (typeof res === 'string' && res) return res
    }
  }
  return ''
}

/**
 * 按 names 顺序校验（缺省为 rules 中全部字段）。
 * validateFirst 为 true 时遇到首个失败即停止。
 */
export async function validateForm(
  model: Record<string, unknown>,
  rules: FormRules | undefined,
  names?: string[],
  validateFirst = false,
): Promise<FormError[]> {
  const errors: FormError[] = []
  for (const name of names ?? Object.keys(rules ?? {})) {
    const message = await validateField(name, model, rules)
    if (message) {
      errors.push({ name, message })
      if (validateFirst) break
    }
  }
  return errors
}

/** 深拷贝普通数据（用于 reset 时回传初始值）。 */
export function cloneModel<T>(v: T): T {
  return v === undefined ? v : (JSON.parse(JSON.stringify(v)) as T)
}
