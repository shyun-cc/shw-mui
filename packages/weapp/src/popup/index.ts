import { nextState } from '../common/transition'
import { getPortalTheme, subscribePortalTheme } from '../theme/portal'

interface PopupPrivate { cancelTransition?: () => void; wasShown?: boolean; unsubscribePortalTheme?: () => void; attached?: boolean }

Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared', multipleSlots: true },
  externalClasses: ['custom-class'],
  properties: {
    title: { type: String, value: '' }, showToolbar: { type: Boolean, value: false },
    cancelText: { type: String, value: '取消' }, confirmText: { type: String, value: '确认' },
    confirmLoading: { type: Boolean, value: false }, confirmDisabled: { type: Boolean, value: false },
    customHeader: { type: Boolean, value: false }, customFooter: { type: Boolean, value: false },
    show: { type: Boolean, value: false },
    position: { type: String, value: 'center' },
    round: { type: Boolean, value: false },
    zIndex: { type: null, value: 100 },
    duration: { type: null, value: 0.3 },
    overlay: { type: Boolean, value: true },
    overlayStyle: { type: String, value: '' },
    portalStyle: { type: String, value: '' },
    lockScroll: { type: Boolean, value: true },
    closeOnClickOverlay: { type: Boolean, value: true },
    closeable: { type: Boolean, value: false },
    closeIcon: { type: String, value: 'close' },
    closeIconPosition: { type: String, value: 'top-right' },
    safeAreaInsetTop: { type: Boolean, value: false },
    safeAreaInsetBottom: { type: Boolean, value: false },
    destroyOnClose: { type: Boolean, value: false },
    customStyle: { type: String, value: '' },
  },
  data: { inited: false, display: false, phase: '', portalThemeClass: '', portalThemeStyle: '' },
  lifetimes: {
    attached() {
      const self = this as unknown as PopupPrivate
      self.attached = true
      self.unsubscribePortalTheme = subscribePortalTheme(() => {
        if (!this.properties.show && !this.data.display) return
        wx.nextTick(() => { if (self.attached) this.applyPortalTheme() })
      })
      if (this.properties.show) this.applyPortalTheme()
    },
    detached() {
      const self = this as unknown as PopupPrivate
      self.attached = false
      self.unsubscribePortalTheme?.()
      self.cancelTransition?.()
    },
  },
  observers: {
    show(show: boolean) {
      const self = this as unknown as PopupPrivate
      if (show === !!self.wasShown) return
      self.wasShown = show
      self.cancelTransition?.()
      // 延到下一帧：避免在父页面 setData 过程中同步 setData / triggerEvent（recursive update 警告，#30）
      wx.nextTick(() => {
        if (self.attached === false) return
        // 同一帧内先关后开时，两次回调依次执行：必须在这里取消上一次过渡，否则关闭定时器会把新打开的弹层隐藏（#19 实测）
        self.cancelTransition?.()
        if (show) this.applyPortalTheme()
        this.triggerEvent(show ? 'open' : 'close')
        self.cancelTransition = nextState(show, Number(this.properties.duration) * 1000, (s) => this.setData(s), (entered) => {
          if (entered) this.triggerEvent('opened')
          else {
            if (this.properties.destroyOnClose) this.setData({ inited: false })
            this.triggerEvent('closed')
          }
        })
      })
    },
  },
  methods: {
    cancel() { if (!this.properties.confirmLoading) { this.triggerEvent('cancel'); this.requestClose() } },
    confirm() { if (!this.properties.confirmLoading && !this.properties.confirmDisabled) this.triggerEvent('confirm') },
    applyPortalTheme() {
      const theme = getPortalTheme()
      if (this.data.portalThemeClass === theme.className && this.data.portalThemeStyle === theme.style) return
      this.setData({ portalThemeClass: theme.className, portalThemeStyle: theme.style })
    },
    /** 关闭：置 show=false（model:show 同步回页面），observer 发出 close */
    requestClose() {
      if (this.properties.confirmLoading) return
      this.setData({ show: false })
    },
    onClickOverlay() {
      if (this.properties.confirmLoading) return
      this.triggerEvent('clickOverlay')
      if (this.properties.closeOnClickOverlay) this.requestClose()
    },
    onClickClose() {
      if (this.properties.confirmLoading) return
      this.triggerEvent('clickCloseIcon')
      this.requestClose()
    },
  },
})
