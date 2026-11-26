<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import ShwButton from '../button/Button.vue'
import ShwOverlay from '../overlay/Overlay.vue'
import ShwIcon from '../icon/Icon.vue'
import { useLockScroll } from '../../composables/lock-scroll'

export type PopupPosition = 'center' | 'top' | 'bottom' | 'left' | 'right'

const props = withDefaults(
  defineProps<{
    title?: string; showToolbar?: boolean; cancelText?: string; confirmText?: string; confirmLoading?: boolean; confirmDisabled?: boolean
    show?: boolean
    position?: PopupPosition
    round?: boolean
    zIndex?: number | string
    duration?: number | string
    overlay?: boolean
    overlayStyle?: string
    lockScroll?: boolean
    closeOnClickOverlay?: boolean
    closeable?: boolean
    closeIcon?: string
    closeIconPosition?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
    safeAreaInsetTop?: boolean
    safeAreaInsetBottom?: boolean
    destroyOnClose?: boolean
    beforeClose?: () => boolean | Promise<boolean>
    customStyle?: string
  }>(),
  {
    title: '', showToolbar: false, cancelText: '取消', confirmText: '确认', confirmLoading: false, confirmDisabled: false,
    show: false, position: 'center', round: false, zIndex: 100, duration: 0.3, overlay: true, overlayStyle: '',
    lockScroll: true, closeOnClickOverlay: true, closeable: false, closeIcon: 'close', closeIconPosition: 'top-right',
    safeAreaInsetTop: false, safeAreaInsetBottom: false, destroyOnClose: false, customStyle: '',
  },
)
const emit = defineEmits<{
  'update:show': [value: boolean]
  cancel: []
  confirm: []
  open: []
  close: []
  opened: []
  closed: []
  clickOverlay: []
  clickCloseIcon: []
}>()

// 懒渲染：首次打开后保留内容；destroyOnClose 时关闭动画结束后卸载
const rendered = ref(props.show)
watch(
  () => props.show,
  (v) => {
    if (v) {
      rendered.value = true
      emit('open')
    } else emit('close')
  },
)
useLockScroll(computed(() => props.show && props.lockScroll && !props.overlay))

async function requestClose() {
  if (props.confirmLoading) return
  if (props.beforeClose && (await props.beforeClose()) === false) return
  emit('update:show', false)
}
function onClickOverlay() {
  if (props.confirmLoading) return
  emit('clickOverlay')
  if (props.closeOnClickOverlay) requestClose()
}
function onClickClose() {
  if (props.confirmLoading) return
  emit('clickCloseIcon')
  requestClose()
}
function onAfterLeave() {
  if (props.destroyOnClose) rendered.value = false
  emit('closed')
}

const transition = computed(() => (props.position === 'center' ? 'shw-popup-zoom' : `shw-popup-slide-${props.position}`))
const style = computed(() => `z-index: ${Number(props.zIndex) + 1}; animation-duration: ${props.duration}s; ${props.customStyle}`)
const durationMs = computed(() => Number(props.duration) * 1000)
</script>

<template>
  <ShwOverlay
    v-if="overlay" :show="show" :z-index="zIndex" :duration="duration" :lock-scroll="lockScroll"
    :custom-style="overlayStyle" @click="onClickOverlay"
  />
  <Transition :name="transition" :duration="durationMs" @after-enter="emit('opened')" @after-leave="onAfterLeave">
    <div
      v-if="rendered" v-show="show"
      :class="[
        'shw-popup', `shw-popup--${position}`,
        { 'shw-popup--round': round, 'shw-popup--safe-top': safeAreaInsetTop, 'shw-popup--safe-bottom': safeAreaInsetBottom },
      ]"
      :style="style" role="dialog"
    >
      <slot name="header">
        <div v-if="showToolbar || title" class="shw-popup__toolbar">
          <ShwButton v-if="showToolbar" :text="cancelText" :disabled="confirmLoading" @click="emit('cancel'); requestClose()" />
          <div class="shw-popup__title">{{ title }}</div>
          <ShwButton v-if="showToolbar" :text="confirmText" type="primary" :loading="confirmLoading" :disabled="confirmDisabled" @click="emit('confirm')" />
        </div>
      </slot>
      <div :class="['shw-popup__content', { 'shw-popup__content--scroll': showToolbar || title || $slots.header || $slots.footer }]"><slot /></div>
      <div v-if="$slots.footer" class="shw-popup__footer"><slot name="footer" /></div>
      <ShwIcon v-if="closeable" :name="closeIcon" :class="['shw-popup__close', `shw-popup__close--${closeIconPosition}`]" @click="onClickClose" />
    </div>
  </Transition>
</template>

<style>
.shw-popup {
  position: fixed; box-sizing: border-box; max-height: 100%; overflow-y: auto; background: var(--shw-surface); -webkit-overflow-scrolling: touch;
  /* 弹层文字环境不继承页面（字体栈 PingFang SC、行高 normal、字体平滑 auto），可经组件层变量调整 */
  font-family: var(--shw-popup-font-family, "PingFang SC", sans-serif); line-height: var(--shw-popup-line-height, normal); -webkit-font-smoothing: var(--shw-popup-font-smoothing, auto);
}
.shw-popup__content {
  --shw-field-bg: var(--shw-popup-field-bg, var(--shw-bg-tertiary));
  --shw-field-shadow: var(--shw-popup-field-shadow, var(--shw-shadow-elevated));
  --shw-input-disabled-bg: var(--shw-popup-field-disabled-bg, var(--shw-bg-disabled));
  --shw-input-readonly-color: var(--shw-text-secondary);
  --shw-picker-disabled-opacity: 1;
  --shw-picker-disabled-bg: var(--shw-popup-field-disabled-bg, var(--shw-bg-disabled));
  --shw-picker-disabled-color: var(--shw-text-disabled);
}
.shw-popup--center { top: 50%; left: 50%; transform: translate(-50%, -50%); }
.shw-popup--top { top: 0; left: 0; width: 100%; }
.shw-popup--bottom { bottom: 0; left: 0; width: 100%; }
.shw-popup--left { top: 0; left: 0; height: 100%; }
.shw-popup--right { top: 0; right: 0; height: 100%; }
.shw-popup--round.shw-popup--center { border-radius: var(--shw-popup-radius, calc(var(--shw-space) * 2.5)); }
.shw-popup--round.shw-popup--top { border-radius: 0 0 var(--shw-popup-radius, calc(var(--shw-space) * 2.5)) var(--shw-popup-radius, calc(var(--shw-space) * 2.5)); }
.shw-popup--round.shw-popup--bottom { border-radius: var(--shw-popup-radius, calc(var(--shw-space) * 2.5)) var(--shw-popup-radius, calc(var(--shw-space) * 2.5)) 0 0; }
.shw-popup--round.shw-popup--left { border-radius: 0 var(--shw-popup-radius, calc(var(--shw-space) * 2.5)) var(--shw-popup-radius, calc(var(--shw-space) * 2.5)) 0; }
.shw-popup--round.shw-popup--right { border-radius: var(--shw-popup-radius, calc(var(--shw-space) * 2.5)) 0 0 var(--shw-popup-radius, calc(var(--shw-space) * 2.5)); }
.shw-popup--safe-top { padding-top: env(safe-area-inset-top); }
.shw-popup--safe-bottom { padding-bottom: env(safe-area-inset-bottom); }
.shw-popup__close { position: absolute; z-index: 1; font-size: var(--shw-font-size-xl); color: var(--shw-text-hint); cursor: pointer; }
.shw-popup__close--top-left { top: var(--shw-space-lg); left: var(--shw-space-lg); }
.shw-popup__close--top-right { top: var(--shw-space-lg); right: var(--shw-space-lg); }
.shw-popup__close--bottom-left { bottom: var(--shw-space-lg); left: var(--shw-space-lg); }
.shw-popup__close--bottom-right { bottom: var(--shw-space-lg); right: var(--shw-space-lg); }

.shw-popup-zoom-enter-active { animation: shw-popup-zoom-in both; animation-duration: inherit; }
.shw-popup-zoom-leave-active { animation: shw-popup-zoom-out both; animation-duration: inherit; }
@keyframes shw-popup-zoom-in { from { opacity: 0; transform: translate(-50%, -50%) scale(0.7); } to { opacity: 1; transform: translate(-50%, -50%) scale(1); } }
@keyframes shw-popup-zoom-out { from { opacity: 1; transform: translate(-50%, -50%) scale(1); } to { opacity: 0; transform: translate(-50%, -50%) scale(0.9); } }
.shw-popup-slide-top-enter-active, .shw-popup-slide-bottom-enter-active, .shw-popup-slide-left-enter-active, .shw-popup-slide-right-enter-active { animation: shw-slide-in both ease-out; animation-duration: inherit; }
.shw-popup-slide-top-leave-active, .shw-popup-slide-bottom-leave-active, .shw-popup-slide-left-leave-active, .shw-popup-slide-right-leave-active { animation: shw-slide-out both ease-in; animation-duration: inherit; }
.shw-popup--top { --shw-slide-from: translate3d(0, -100%, 0); }
.shw-popup--bottom { --shw-slide-from: translate3d(0, 100%, 0); }
.shw-popup--left { --shw-slide-from: translate3d(-100%, 0, 0); }
.shw-popup--right { --shw-slide-from: translate3d(100%, 0, 0); }
@keyframes shw-slide-in { from { transform: var(--shw-slide-from); } to { transform: none; } }
@keyframes shw-slide-out { from { transform: none; } to { transform: var(--shw-slide-from); } }

.shw-popup__toolbar { display: flex; align-items: center; gap: var(--shw-space-sm); padding: var(--shw-space-md) var(--shw-space-lg); }
.shw-popup__title { flex: 1; min-width: 0; text-align: center; color: var(--shw-text-primary); font-size: var(--shw-font-size-lg); font-weight: var(--shw-font-weight-medium); }
.shw-popup__content--scroll { max-height: var(--shw-popup-content-max-height, 70vh); overflow-y: auto; }
.shw-popup__footer { flex-shrink: 0; }
</style>
