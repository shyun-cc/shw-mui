import { onBeforeUnmount, watch, type Ref } from 'vue'

let count = 0
let saved = ''

/** 显示期间锁定 body 滚动；多个浮层同时显示时计数，最后一个关闭才恢复。 */
export function useLockScroll(active: Ref<boolean>) {
  let locked = false
  const lock = () => {
    if (locked || typeof document === 'undefined') return
    if (count++ === 0) {
      saved = document.body.style.overflow
      document.body.style.overflow = 'hidden'
    }
    locked = true
  }
  const unlock = () => {
    if (!locked) return
    if (--count === 0) document.body.style.overflow = saved
    locked = false
  }
  watch(active, (v) => (v ? lock() : unlock()), { immediate: true })
  onBeforeUnmount(unlock)
}
