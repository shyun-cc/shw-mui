import type { PlaygroundApp } from '../app'

/** 演示页公共逻辑：进入/返回时同步主题（主题在工作台切换，存于 globalData）。 */
export function themedPage(data: WechatMiniprogram.IAnyObject, methods: WechatMiniprogram.IAnyObject = {}) {
  const userShow = methods.onShow as ((this: WechatMiniprogram.Page.Instance<WechatMiniprogram.IAnyObject, WechatMiniprogram.IAnyObject>) => void) | undefined
  Page({
    data: { themeStyle: '', ...data },
    ...methods,
    onShow() {
      this.setData({ themeStyle: getApp<PlaygroundApp>().themeStyle() })
      userShow?.call(this)
    },
  })
}
