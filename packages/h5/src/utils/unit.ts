/** 数字补 px，字符串原样；空值返回 undefined（项目文档 shw-ui-conventions 尺寸约定）。 */
export function addUnit(v: number | string | undefined | null): string | undefined {
  if (v === undefined || v === null || v === '') return undefined
  return typeof v === 'number' || /^\d+(\.\d+)?$/.test(v) ? `${v}px` : v
}
