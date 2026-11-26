<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { reorderItems, sortableIds, sortablePlacement, type SortableKey } from '@shwkj/shw-mui-core'
import ShwButton from '../button/Button.vue'
import ShwIcon from '../icon/Icon.vue'
export interface SortableListItem { label: string; icon?: string; [key: string]: unknown }
const props = withDefaults(defineProps<{ items?: SortableListItem[]; keyField?: string; handle?: boolean; removeText?: string }>(), { items: () => [], keyField: 'id', handle: true, removeText: '移除' })
const emit = defineEmits<{ sort: [ids: SortableKey[]]; remove: [index: number] }>()
interface Drag { index: number; startY: number; step: number; offset: number; target: number; pointerId?: number }
const root = ref<HTMLElement>(), list = ref<SortableListItem[]>([]), drag = ref<Drag | null>(null)
const ids = computed(() => sortableIds(list.value, props.keyField))
let capture: HTMLElement | null = null, timer: ReturnType<typeof setTimeout> | undefined, touchY = 0
function cancel() { clearTimeout(timer); const id = drag.value?.pointerId; if (id !== undefined && capture?.hasPointerCapture(id)) capture.releasePointerCapture(id); capture = null; drag.value = null }
watch(() => [props.items, props.keyField, props.handle], () => { cancel(); list.value = [...props.items] }, { immediate: true, deep: true })
onBeforeUnmount(cancel)
function begin(index: number, y: number, pointerId?: number) {
 if (!ids.value || list.value.length < 2 || drag.value) return
 const rows = root.value?.querySelectorAll<HTMLElement>('.shw-sortable-row')
 if (!rows?.[index]) return
 const step = rows.length > 1 ? rows[1].getBoundingClientRect().top - rows[0].getBoundingClientRect().top : rows[0].offsetHeight
 drag.value = { index, startY: y, step, offset: 0, target: index, pointerId }
}
function pointerStart(event: PointerEvent, index: number, fromHandle: boolean) {
 if (drag.value) return
 if ((!fromHandle && (props.handle || event.pointerType === 'touch')) || event.button !== 0) return
 begin(index, event.clientY, event.pointerId)
 if (!drag.value) return
 capture = event.currentTarget as HTMLElement; capture.setPointerCapture(event.pointerId); event.preventDefault()
}
function move(y: number) { if (!drag.value) return; const state = drag.value, next = sortablePlacement(list.value.length, state.index, y - state.startY, state.step); state.offset = next.offset; state.target = next.target }
function pointerMove(event: PointerEvent) { if (drag.value?.pointerId === event.pointerId) move(event.clientY) }
function finish() { const state = drag.value; cancel(); if (state && state.index !== state.target) { list.value = reorderItems(list.value, state.index, state.target); const keys = sortableIds(list.value, props.keyField); if (keys) emit('sort', keys) } }
function pointerEnd(event: PointerEvent) { if (drag.value?.pointerId === event.pointerId) finish() }
function touchStart(event: TouchEvent, index: number) { if (props.handle) return; clearTimeout(timer); if (event.touches.length !== 1) { cancel(); return }; touchY = event.touches[0].clientY; timer = setTimeout(() => begin(index, touchY), 350) }
function touchMove(event: TouchEvent) { if (props.handle) return; if (event.touches.length !== 1) { cancel(); return }; const y = event.touches[0].clientY; if (!drag.value) { if (Math.abs(y - touchY) > 8) clearTimeout(timer); return }; if (event.cancelable) event.preventDefault(); move(y) }
function touchEnd() { if (!props.handle) finish() }
function rowStyle(index: number) { const state = drag.value; return state ? { transform: `translateY(${sortablePlacement(list.value.length, state.index, state.offset, state.step).shifts[index]}px)` } : undefined }
function keyMove(index: number, delta: number) { if (!ids.value) return; cancel(); const target = Math.max(0, Math.min(list.value.length - 1, index + delta)); if (target === index) return; list.value = reorderItems(list.value, index, target); emit('sort', sortableIds(list.value, props.keyField)!) }
function remove(index: number) { cancel(); emit('remove', index) }
</script>
<template>
 <div ref="root" class="shw-sortable-list" @pointermove="pointerMove" @pointerup="pointerEnd" @pointercancel="cancel" @touchmove="touchMove" @touchend="touchEnd" @touchcancel="cancel">
  <div v-for="(item, index) in list" :key="ids ? `${typeof ids[index]}:${ids[index]}` : index" :class="['shw-sortable-row', { 'shw-sortable-row--dragging': drag?.index === index, 'shw-sortable-row--shifting': drag && drag.index !== index }]" :style="rowStyle(index)" :tabindex="!handle ? 0 : undefined" @pointerdown="pointerStart($event, index, false)" @touchstart="touchStart($event, index)" @contextmenu.prevent @keydown.up.self.prevent="keyMove(index, -1)" @keydown.down.self.prevent="keyMove(index, 1)">
   <ShwIcon v-if="item.icon" :name="item.icon" class="shw-sortable-row__icon" /><span class="shw-sortable-row__label">{{ item.label }}</span>
   <ShwButton v-if="removeText" size="mini" type="danger" plain :text="removeText" @pointerdown.stop @touchstart.stop @click="remove(index)" />
   <div v-if="handle" class="shw-sortable-handle" role="button" tabindex="0" aria-label="拖动或按上下方向键排序" @pointerdown.stop="pointerStart($event, index, true)" @keydown.up.prevent="keyMove(index, -1)" @keydown.down.prevent="keyMove(index, 1)"><ShwIcon name="arrow-up" /><ShwIcon name="arrow-down" /></div>
  </div>
 </div>
</template>
<style>
.shw-sortable-list { display: flex; flex-direction: column; gap: var(--shw-space-sm); }
.shw-sortable-row { position: relative; display: flex; align-items: center; gap: var(--shw-space-md); box-sizing: border-box; min-height: var(--shw-control-height-lg); padding: var(--shw-space-md) 0 var(--shw-space-md) var(--shw-space-md); border-radius: var(--shw-radius); background: var(--shw-bg-secondary); user-select: none; }
.shw-sortable-row--shifting { transition: transform 0.2s ease; }
.shw-sortable-row--dragging { z-index: 1; background: var(--shw-surface); box-shadow: var(--shw-shadow-elevated); outline: 1px solid var(--shw-primary); }
.shw-sortable-row__icon { flex: none; color: var(--shw-primary); font-size: var(--shw-font-size-lg); }
.shw-sortable-row__label { flex: 1; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; color: var(--shw-text-primary); font-size: var(--shw-font-size-md); }
.shw-sortable-handle { display: flex; flex: none; flex-direction: column; align-items: center; justify-content: center; width: var(--shw-control-height-lg); align-self: stretch; margin: calc(var(--shw-space-md) * -1) 0; color: var(--shw-text-hint); font-size: var(--shw-font-size-xs); touch-action: none; cursor: grab; }
.shw-sortable-row--dragging .shw-sortable-handle { color: var(--shw-primary); cursor: grabbing; }
</style>
