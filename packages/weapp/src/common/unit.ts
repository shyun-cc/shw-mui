/** 数字补 px，字符串原样；空值返回 ''（项目文档 shw-ui-conventions 尺寸约定）。 */
export function addUnit(v: number | string | undefined | null): string {
  if (v === undefined || v === null || v === '') return ''
  return typeof v === 'number' || /^\d+(\.\d+)?$/.test(String(v)) ? `${v}px` : String(v)
}
