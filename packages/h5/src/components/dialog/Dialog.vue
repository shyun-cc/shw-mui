<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import type { DialogAction, DialogBeforeClose, ModalConfirmType } from '@shwkj/shw-mui-core'
import ShwPopup from '../popup/Popup.vue'
import ShwButton from '../button/Button.vue'
const props = withDefaults(defineProps<{
  show?: boolean; title?: string; message?: string; confirmText?: string; cancelText?: string
  confirmType?: ModalConfirmType; showCancel?: boolean; confirmLoading?: boolean; confirmDisabled?: boolean
  closeOnClickOverlay?: boolean; scrollable?: boolean; beforeClose?: DialogBeforeClose
}>(), { show: false, title: '', message: '', confirmText: '确定', cancelText: '取消', confirmType: 'primary', showCancel: true, confirmLoading: false, confirmDisabled: false, closeOnClickOverlay: false, scrollable: true })
const emit = defineEmits<{ 'update:show': [boolean]; confirm: []; cancel: []; close: []; closeError: [unknown] }>()
const pending = ref(false)
let generation = 0
watch(() => props.show, () => { generation++; pending.value = false })
onBeforeUnmount(() => { generation++ })
async function request(action: DialogAction) {
  if (!props.show || pending.value || props.confirmLoading || (action === 'confirm' && props.confirmDisabled)) return
  const current = generation
  pending.value = true
  try {
    if (props.beforeClose && await props.beforeClose(action, '') === false) return
    if (current !== generation || !props.show) return
    if (action === 'confirm') emit('confirm')
    else emit('cancel')
    emit('update:show', false)
    emit('close')
  } catch (error) { if (current === generation) emit('closeError', error) }
  finally { if (current === generation) pending.value = false }
}
</script>
<template>
  <ShwPopup :show="show" round :close-on-click-overlay="false" @click-overlay="closeOnClickOverlay && request('overlay')">
    <div class="shw-dialog">
      <div v-if="title" class="shw-dialog__title">{{ title }}</div>
      <div :class="['shw-dialog__content', { 'shw-dialog__content--scroll': scrollable }]">
        <div v-if="message" class="shw-dialog__message">{{ message }}</div><slot />
      </div>
      <div class="shw-dialog__footer"><slot name="footer">
        <ShwButton v-if="showCancel" :text="cancelText" :disabled="pending || confirmLoading" @click="request('cancel')" />
        <ShwButton :text="confirmText" :type="confirmType" :loading="pending || confirmLoading" :disabled="confirmDisabled" @click="request('confirm')" />
      </slot></div>
    </div>
  </ShwPopup>
</template>
<style>
.shw-dialog { width: calc(var(--shw-control-height-md) * 7); max-width: 80vw; max-height: 90vh; display: flex; flex-direction: column; }
.shw-dialog__title { padding: var(--shw-space-lg); color: var(--shw-text-primary); font-size: var(--shw-font-size-lg); font-weight: var(--shw-font-weight-medium); text-align: center; }
.shw-dialog__content { padding: var(--shw-space-lg); min-height: 0; }
.shw-dialog__content--scroll { overflow-y: auto; }
.shw-dialog__message { color: var(--shw-text-secondary); font-size: var(--shw-font-size-md); white-space: pre-wrap; overflow-wrap: anywhere; }
.shw-dialog__footer { flex-shrink: 0; display: flex; gap: var(--shw-space-sm); padding: var(--shw-space-lg); --shw-button-flex: 1; --shw-button-min-width: 0; }
</style>
