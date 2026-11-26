<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { groupMoreMenuItems, type MoreMenuItem } from '@shwkj/shw-mui-core'
import ShwButton from '../button/Button.vue'
import ShwIcon from '../icon/Icon.vue'
import ShwPopup from '../popup/Popup.vue'

const props = withDefaults(defineProps<{
  items?: MoreMenuItem[]; show?: boolean; showTrigger?: boolean; triggerText?: string; triggerIcon?: string
  disabled?: boolean; title?: string; cancelText?: string; zIndex?: number; portalStyle?: string; customStyle?: string
}>(), {
  items: () => [], show: false, showTrigger: true, triggerText: '更多', triggerIcon: 'list',
  disabled: false, title: '更多操作', cancelText: '取消', zIndex: 100, portalStyle: '', customStyle: '',
})
const emit = defineEmits<{
  'update:show': [value: boolean]; select: [index: number, item: MoreMenuItem]; cancel: [reason: 'button' | 'overlay']
}>()
const groups = computed(() => groupMoreMenuItems(props.items))
const unavailable = computed(() => props.disabled || groups.value.length === 0)
const visible = ref(false)
const closing = ref(false)
const panel = ref<HTMLElement>()
let previousFocus: HTMLElement | null = null
let alive = true
let closeTimer: ReturnType<typeof setTimeout> | undefined
const transitionDuration = 0.3
const popupStyle = computed(() => `background: var(--shw-more-menu-bg, var(--shw-bg)); max-height: 80vh; overflow: hidden; ${props.customStyle}`)

function focusable() { return panel.value ? Array.from(panel.value.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')) : [] }
async function focusFirst() {
  await nextTick()
  if (alive && visible.value) focusable()[0]?.focus()
}
function setVisible(value: boolean) {
  if (value && (unavailable.value || closing.value)) return
  if (value === visible.value) return
  if (value) {
    previousFocus = typeof document !== 'undefined' && document.activeElement instanceof HTMLElement ? document.activeElement : null
    visible.value = true
    focusFirst()
  } else {
    visible.value = false
    closing.value = true
    // Vue may batch an open and close before Popup renders. No leave hook runs
    // in that case; release the lock after the same transition window.
    clearTimeout(closeTimer)
    closeTimer = setTimeout(onClosed, transitionDuration * 1000 + 50)
  }
  emit('update:show', value)
}
function select(index: number) {
  if (!visible.value || unavailable.value) return
  const entry = groups.value.flatMap(group => group.entries).find(entry => entry.index === index)
  if (!entry || entry.item.disabled) return
  setVisible(false)
  emit('select', index, entry.item)
}
function cancel(reason: 'button' | 'overlay') {
  if (!visible.value) return
  if (unavailable.value) { setVisible(false); return }
  setVisible(false)
  emit('cancel', reason)
}
async function onClosed() {
  clearTimeout(closeTimer)
  closeTimer = undefined
  if (!closing.value) return
  closing.value = false
  await nextTick()
  if (!alive) return
  if (!visible.value && previousFocus?.isConnected) previousFocus.focus()
  previousFocus = null
  // An external open requested during the leave transition takes effect after it finishes.
  if (props.show && !unavailable.value && reopenRequested) setVisible(true)
  reopenRequested = false
}
let reopenRequested = false
watch(() => props.show, value => {
  reopenRequested = value && closing.value
  if (value && unavailable.value) { emit('update:show', false); return }
  setVisible(value)
}, { immediate: true })
watch(unavailable, value => {
  if (value) { reopenRequested = false; setVisible(false) }
})
function onKeydown(event: KeyboardEvent) {
  if (!visible.value) return
  if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); cancel('button'); return }
  if (event.key !== 'Tab') return
  const options = focusable()
  const first = options[0], last = options[options.length - 1]
  if (!first) return
  const active = document.activeElement
  if (event.shiftKey && (active === first || !panel.value?.contains(active))) { event.preventDefault(); last?.focus() }
  else if (!event.shiftKey && (active === last || !panel.value?.contains(active))) { event.preventDefault(); first.focus() }
}
watch(visible, value => {
  if (typeof document === 'undefined') return
  if (value) document.addEventListener('keydown', onKeydown, true)
  else document.removeEventListener('keydown', onKeydown, true)
}, { flush: 'sync', immediate: true })
onBeforeUnmount(() => {
  alive = false
  clearTimeout(closeTimer)
  if (typeof document !== 'undefined') document.removeEventListener('keydown', onKeydown, true)
  if ((visible.value || closing.value) && previousFocus?.isConnected) previousFocus.focus()
})
</script>

<template>
  <ShwButton v-if="showTrigger" class="shw-more-menu__trigger" type="primary" round :text="triggerText" :icon="triggerIcon.trim() || 'list'" :disabled="unavailable || closing" :aria-expanded="visible" aria-haspopup="dialog" @click="setVisible(true)" />
  <ShwPopup :show="visible" :duration="transitionDuration" position="bottom" round safe-area-inset-bottom :z-index="zIndex" :close-on-click-overlay="false" :custom-style="popupStyle" @click-overlay="cancel('overlay')" @closed="onClosed">
    <div ref="panel" class="shw-more-menu" role="dialog" :aria-label="title || triggerText || '更多操作'" aria-modal="true">
      <div class="shw-more-menu__handle" aria-hidden="true" />
      <div v-if="title" class="shw-more-menu__title">{{ title }}</div>
      <div class="shw-more-menu__list">
        <div v-for="(group, groupIndex) in groups" :key="groupIndex" :class="['shw-more-menu__group', { 'shw-more-menu__group--danger': group.danger }]">
          <button v-for="entry in group.entries" :key="entry.index" type="button" class="shw-more-menu__item" :disabled="disabled || entry.item.disabled || !visible" @click="select(entry.index)">
            <ShwIcon class="shw-more-menu__icon" :name="entry.item.icon" aria-hidden="true" />
            <span class="shw-more-menu__text">{{ entry.item.text }}</span>
            <ShwIcon v-if="!group.danger" class="shw-more-menu__arrow" name="chevron-right" aria-hidden="true" />
          </button>
        </div>
      </div>
      <div class="shw-more-menu__footer"><button type="button" class="shw-more-menu__cancel" :disabled="!visible" @click="cancel('button')">{{ cancelText }}</button></div>
    </div>
  </ShwPopup>
</template>

<style>
.shw-more-menu { display: flex; flex-direction: column; box-sizing: border-box; max-height: calc(80vh - env(safe-area-inset-bottom)); padding: 0 var(--shw-space-lg); color: var(--shw-text-primary); }
.shw-more-menu__handle { flex-shrink: 0; align-self: center; width: calc(var(--shw-space-xl) * 1.5); height: var(--shw-space-xs); margin: var(--shw-space-sm) 0; border-radius: var(--shw-radius-round); background: var(--shw-border); }
.shw-more-menu__title { flex-shrink: 0; padding: var(--shw-space-sm) 0 var(--shw-space-lg); font-size: var(--shw-font-size-lg); font-weight: var(--shw-font-weight-bold); text-align: left; overflow-wrap: anywhere; }
.shw-more-menu__list { min-height: 0; max-height: 50vh; overflow-y: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; }
.shw-more-menu__group { overflow: hidden; border-radius: var(--shw-radius); background: var(--shw-surface-elevated); }
.shw-more-menu__group + .shw-more-menu__group { margin-top: var(--shw-space-md); }
.shw-more-menu__group--danger { background: var(--shw-error-light); }
.shw-more-menu__item { position: relative; display: flex; align-items: center; gap: var(--shw-space-md); box-sizing: border-box; width: 100%; min-height: calc(var(--shw-control-height-lg) + var(--shw-space-xs) * 1.5); margin: 0; padding: var(--shw-space-md) var(--shw-space-lg); border: 0; background: transparent; color: var(--shw-text-primary); font: inherit; font-size: var(--shw-font-size-lg); text-align: left; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.shw-more-menu__item + .shw-more-menu__item::before { content: ''; position: absolute; top: 0; left: calc(var(--shw-space-lg) + var(--shw-font-size-xl) + var(--shw-space-md)); right: 0; height: calc(var(--shw-space-xs) / 4); background: var(--shw-divider); }
.shw-more-menu__icon { flex-shrink: 0; width: var(--shw-font-size-xl); font-size: var(--shw-font-size-xl); color: var(--shw-more-menu-icon-color, var(--shw-text-secondary)); }
.shw-more-menu__text { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.shw-more-menu__arrow { flex-shrink: 0; font-size: var(--shw-font-size-xl); color: var(--shw-text-hint); }
.shw-more-menu__group--danger .shw-more-menu__item, .shw-more-menu__group--danger .shw-more-menu__icon { color: var(--shw-error); }
.shw-more-menu__item:active:not(:disabled) { background: var(--shw-bg-tertiary); }
.shw-more-menu__group--danger .shw-more-menu__item:active:not(:disabled) { background: var(--shw-error-light); }
.shw-more-menu__item:disabled, .shw-more-menu__item:disabled .shw-more-menu__icon, .shw-more-menu__item:disabled .shw-more-menu__arrow { color: var(--shw-text-disabled); cursor: default; }
.shw-more-menu__footer { flex-shrink: 0; padding: var(--shw-space-lg) 0; }
.shw-more-menu__cancel { display: block; box-sizing: border-box; width: 100%; min-height: var(--shw-control-height-lg); padding: var(--shw-space-sm) var(--shw-space-lg); border: 0; border-radius: var(--shw-radius); background: var(--shw-bg-tertiary); color: var(--shw-text-secondary); font: inherit; font-size: var(--shw-font-size-lg); cursor: pointer; overflow-wrap: anywhere; }
.shw-more-menu__trigger:focus-visible, .shw-more-menu__item:focus-visible, .shw-more-menu__cancel:focus-visible { outline: calc(var(--shw-space-xs) / 2) solid var(--shw-primary); outline-offset: calc(var(--shw-space-xs) / -2); }
</style>
