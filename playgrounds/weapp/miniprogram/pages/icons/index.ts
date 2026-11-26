import { themedPage } from '../../common/theme-page'
import { ICON_NAMES } from '../../common/icon-names'

type Inst = WechatMiniprogram.Page.Instance<WechatMiniprogram.IAnyObject, WechatMiniprogram.IAnyObject>
themedPage(
  { keyword: '', names: [...ICON_NAMES], total: ICON_NAMES.length },
  {
    onSearch(this: Inst, e: WechatMiniprogram.CustomEvent) {
      const keyword = String(e.detail)
      this.setData({ keyword, names: ICON_NAMES.filter((name) => name.includes(keyword.trim().toLowerCase())) })
    },
  },
)
