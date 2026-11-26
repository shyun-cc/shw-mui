import { MULTI_OPTIONS, TREE_OPTIONS } from '../../common/multi-picker-demo'
import { themedPage } from '../../common/theme-page'
type Inst = WechatMiniprogram.Page.Instance<WechatMiniprogram.IAnyObject, WechatMiniprogram.IAnyObject>
themedPage({
  flatOptions: MULTI_OPTIONS, treeOptions: TREE_OPTIONS,
  flatValues: [0, 1, 4], treeValues: ['a11', 'a12', 'b11'], emptyValues: [],
}, {
  onChange(this: Inst, e: WechatMiniprogram.CustomEvent<{ values: (string | number)[] }>) {
    this.setData({ [e.currentTarget.dataset.key]: e.detail.values })
  },
})
