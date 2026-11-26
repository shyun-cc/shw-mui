import { themedPage } from '../../common/theme-page'
type Inst = WechatMiniprogram.Page.Instance<WechatMiniprogram.IAnyObject, WechatMiniprogram.IAnyObject>
// 微信通过 change + loading 管理保存，失败后回写原值。
themedPage({ form: { enabled: true }, customValue: 0, blocked: false, saving: false }, {
  onBlockedChange(this: Inst) {
    this.setData({ saving: true })
    setTimeout(() => this.setData({ blocked: false, saving: false }), 500)
  },
})
