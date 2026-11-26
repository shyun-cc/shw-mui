<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { DialogState, ToastState } from '@shwkj/shw-mui-core'
import ShwPopup from '../popup/Popup.vue'
import ShwIcon from '../icon/Icon.vue'
import ShwLoading from '../loading/Loading.vue'
import ShwInput from '../input/Input.vue'
import ShwButton from '../button/Button.vue'

const props = defineProps<{ toast: ToastState | null; dialog: DialogState | null }>()
const emit = defineEmits<{ answer: [v: boolean | number, content?: string]; input: [content: string] }>()
const modal = computed(() => (props.dialog?.kind === 'modal' ? props.dialog.options : null))
const sheet = computed(() => (props.dialog?.kind === 'sheet' ? props.dialog.options : null))
const input = ref('')
watch(() => modal.value, (value, previous) => { if (value !== previous) input.value = value?.editable ? value.content : '' })
const pending = computed(() => props.dialog?.kind === 'modal' && !!props.dialog.pending)
const error = computed(() => props.dialog?.kind === 'modal' ? props.dialog.error : '')
const iconName = (icon: string) => (icon === 'success' ? 'success' : 'fail')
</script>

<template>
  <div v-if="toast?.mask" class="shw-toast-mask" />
  <Transition name="shw-fade">
    <div v-if="toast" :class="['shw-toast', { 'shw-toast--icon': toast.icon !== 'none' }]">
      <ShwLoading v-if="toast.icon === 'loading'" color="currentColor" class="shw-toast__loading" />
      <ShwIcon v-else-if="toast.icon !== 'none'" :name="iconName(toast.icon)" class="shw-toast__icon" />
      <div v-if="toast.title" class="shw-toast__text">{{ toast.title }}</div>
    </div>
  </Transition>
  <ShwPopup :show="!!modal" round :close-on-click-overlay="false" :z-index="2000">
    <div v-if="modal" class="shw-modal">
      <div v-if="modal.title" class="shw-modal__title">{{ modal.title }}</div>
      <div v-if="modal.content && !modal.editable" class="shw-modal__content">{{ modal.content }}</div>
      <div v-if="modal.editable" class="shw-modal__content"><ShwInput v-model="input" @update:model-value="emit('input', $event.toString())" :placeholder="modal.placeholderText" :maxlength="modal.maxlength" :disabled="pending" /></div>
      <div v-if="error" class="shw-modal__content" role="alert">{{ error }}</div>
      <div class="shw-modal__footer">
        <button v-if="modal.showCancel" type="button" class="shw-modal__btn" :disabled="pending" @click="emit('answer', false, input)">{{ modal.cancelText }}</button>
        <button type="button" :class="['shw-modal__btn', 'shw-modal__btn--confirm', `shw-modal__btn--${modal.confirmType}`]" :disabled="pending" @click="emit('answer', true, input)"><ShwLoading v-if="pending" size="1em" />{{ modal.confirmText }}</button>
      </div>
    </div>
  </ShwPopup>
  <ShwPopup :show="!!sheet" position="bottom" round safe-area-inset-bottom :z-index="2000" @click-overlay="emit('answer', -1)">
    <div v-if="sheet" class="shw-action-sheet">
      <div v-if="sheet.alertText" class="shw-action-sheet__alert">{{ sheet.alertText }}</div>
      <button v-for="(item, i) in sheet.itemList" :key="i" type="button" :disabled="item.disabled" :class="['shw-action-sheet__item', { 'shw-action-sheet__item--icon': !!item.icon, 'shw-action-sheet__item--danger': item.type === 'danger', 'shw-action-sheet__item--active': i === sheet.activeIndex, 'shw-action-sheet__item--disabled': item.disabled }]" @click="emit('answer', i)"><ShwIcon v-if="item.icon" class="shw-action-sheet__leading-icon" :name="item.icon" aria-hidden="true" /><span>{{ item.name }}<span v-if="item.subname" class="shw-action-sheet__subname">{{ item.subname }}</span></span><ShwIcon v-if="i === sheet.activeIndex" name="check" /></button>
      <div class="shw-action-sheet__gap" />
      <div v-if="sheet.cancelButton" class="shw-action-sheet__cancel-button"><ShwButton type="default" block round :text="sheet.cancelText" @click="emit('answer', -1)" /></div>
      <button v-else type="button" class="shw-action-sheet__item" @click="emit('answer', -1)">{{ sheet.cancelText }}</button>
    </div>
  </ShwPopup>
</template>

<style>
.shw-toast-mask { position: fixed; top: 0; right: 0; bottom: 0; left: 0; z-index: 3000; }
.shw-toast {
  position: fixed; top: 50%; left: 50%; z-index: 3001; transform: translate(-50%, -50%); box-sizing: border-box;
  display: flex; flex-direction: column; align-items: center; max-width: 70%; padding: var(--shw-space-sm) var(--shw-space-lg);
  border-radius: var(--shw-radius); background: var(--shw-overlay-bg); color: var(--shw-text-on-primary);
  font-size: var(--shw-font-size-md); text-align: center; word-break: break-all;
}
.shw-toast--icon { min-width: calc(var(--shw-control-height-lg) * 2.4); padding: var(--shw-space-lg); }
.shw-toast__icon { font-size: var(--shw-font-size-xxl); }
.shw-toast__loading { color: inherit; }
.shw-toast--icon .shw-toast__text { margin-top: var(--shw-space-sm); }
.shw-modal { width: calc(var(--shw-control-height-md) * 7); max-width: 80vw; }
.shw-modal__title { padding: var(--shw-space-xl) var(--shw-space-lg) 0; text-align: center; color: var(--shw-text-primary); font-size: var(--shw-font-size-lg); font-weight: var(--shw-font-weight-medium); }
.shw-modal__content { padding: var(--shw-space-md) var(--shw-space-lg) var(--shw-space-xl); text-align: center; color: var(--shw-text-secondary); font-size: var(--shw-font-size-md); word-break: break-all; }
.shw-modal__title + .shw-modal__content { padding-top: var(--shw-space-sm); }
.shw-modal__footer { display: flex; border-top: 1px solid var(--shw-divider); }
.shw-modal__btn { flex: 1; height: var(--shw-control-height-lg); border: 0; background: transparent; color: var(--shw-text-primary); font-size: var(--shw-font-size-lg); cursor: pointer; }
.shw-modal__btn + .shw-modal__btn { border-left: 1px solid var(--shw-divider); }
.shw-modal__btn--confirm { color: var(--shw-primary); font-weight: var(--shw-font-weight-medium); }
.shw-modal__btn--success { color: var(--shw-success); }
.shw-modal__btn--warning { color: var(--shw-warning); }
.shw-modal__btn--danger { color: var(--shw-error); }
.shw-modal__btn:active, .shw-action-sheet__item:active { background: var(--shw-bg-tertiary); }
.shw-action-sheet { display: flex; flex-direction: column; }
.shw-action-sheet__alert { padding: var(--shw-space-md) var(--shw-space-lg); text-align: center; color: var(--shw-text-hint); font-size: var(--shw-font-size-sm); border-bottom: 1px solid var(--shw-divider); }
.shw-action-sheet__item { box-sizing: border-box; min-height: var(--shw-control-height-lg); height: auto; padding: var(--shw-space-sm); display: flex; align-items: center; justify-content: center; gap: var(--shw-space-sm); border: 0; background: var(--shw-surface); color: var(--shw-text-primary); font-size: var(--shw-font-size-lg); cursor: pointer; }
.shw-action-sheet__item--icon { justify-content: flex-start; padding-inline: var(--shw-space-lg); gap: var(--shw-space-md); text-align: left; }
.shw-action-sheet__leading-icon { flex-shrink: 0; font-size: var(--shw-font-size-xl); color: var(--shw-action-sheet-icon-color, inherit); }
.shw-action-sheet__item--icon > span { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.shw-action-sheet__item + .shw-action-sheet__item { box-sizing: border-box; border-top: 1px solid var(--shw-divider); }
.shw-action-sheet__gap { height: var(--shw-space-xs); background: var(--shw-bg); }
.shw-action-sheet__cancel-button { padding: var(--shw-space-lg); background: var(--shw-surface); }

.shw-action-sheet__item--danger { color: var(--shw-error); }
.shw-action-sheet__item--active { color: var(--shw-primary); }
.shw-action-sheet__item--disabled { color: var(--shw-text-disabled); cursor: default; }
.shw-action-sheet__subname { display: block; color: var(--shw-text-hint); font-size: var(--shw-font-size-sm); }

.shw-action-sheet__item--danger .shw-action-sheet__leading-icon, .shw-action-sheet__item--active .shw-action-sheet__leading-icon, .shw-action-sheet__item--disabled .shw-action-sheet__leading-icon { color: inherit; }
</style>
