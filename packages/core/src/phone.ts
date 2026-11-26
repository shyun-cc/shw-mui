/** 手机号输入规整：只去空白，再截前 11 位；不承担号码有效性校验。 */
export function normalizePhone(value: string | number | null | undefined): string {
  return String(value ?? '').replace(/\s/g, '').slice(0, 11)
}
