// 演示数据：与 playgrounds/weapp/miniprogram/common/mock.ts 一致，仅用于展示组件标准外观，无业务接口。

export interface Building { id: number; name: string; code: string; landlord: string; brand: string; status: 1 | 0; floors: number; address: string }

export const BUILDINGS: Building[] = [
  { id: 3, name: '满员楼栋', code: 'BD00000003', landlord: '测试房东甲', brand: '阳光公寓', status: 1, floors: 6, address: '杭州市西湖区文三路 100 号' },
  { id: 2, name: '部分入驻楼栋', code: 'BD00000002', landlord: '测试房东乙', brand: '阳光公寓', status: 1, floors: 4, address: '杭州市滨江区江南大道 8 号' },
  { id: 1, name: '空置楼栋', code: 'BD00000001', landlord: '测试房东丙', brand: '城市驿站', status: 0, floors: 3, address: '杭州市拱墅区湖墅南路 66 号' },
]

export const LANDLORDS = [
  { id: 1, name: '测试房东甲', phone: '10000000001' },
  { id: 2, name: '测试房东乙', phone: '10000000002' },
  { id: 3, name: '测试房东丙', phone: '10000000003' },
]
export const BRANDS = [{ id: 1, name: '阳光公寓' }, { id: 2, name: '城市驿站' }]
export const STATUS = [{ id: 1, name: '已启用' }, { id: 0, name: '已禁用' }]
export const SORTS = [{ value: 'default', name: '默认排序' }, { value: 'name', name: '按名称' }, { value: 'code', name: '按编码' }]

/** 模拟远程检索：300ms 延迟，按关键词过滤房东 */
export function fetchLandlords(_url: string, params: Record<string, unknown>) {
  const kw = String(params.keyword ?? '')
  return new Promise<typeof LANDLORDS>((resolve) => setTimeout(() => resolve(LANDLORDS.filter((l) => l.name.includes(kw))), 300))
}
