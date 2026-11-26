<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import ShwButton, { type ButtonType } from '../button/Button.vue'
import { showActionSheet } from '../feedback'
export interface ActionGroupAction { text: string; icon?: string; type?: ButtonType; disabled?: boolean }
const props = withDefaults(defineProps<{ actions?: ActionGroupAction[]; max?: number }>(), { actions: () => [], max: 4 })
const emit = defineEmits<{ click: [index: number, action: ActionGroupAction]; error: [unknown] }>()
const limit = computed(() => Number.isFinite(props.max) ? Math.max(1, Math.floor(props.max)) : 4)
const overflow = computed(() => props.actions.length > limit.value)
const cutoff = computed(() => overflow.value ? limit.value - 1 : props.actions.length)
const visible = computed(() => props.actions.slice(0, cutoff.value)), pending = ref(false)
let alive = true
onBeforeUnmount(() => { alive = false })
function choose(index: number) { const action = props.actions[index]; if (action && !action.disabled) emit('click', index, action) }
async function more() {
 if (pending.value) return
 pending.value = true
 const source = JSON.stringify(props.actions), offset = cutoff.value
 try {
  const result = await showActionSheet({ itemList: props.actions.slice(offset).map(action => ({ name: action.text, icon: action.icon, disabled: action.disabled, type: action.type === 'danger' ? 'danger' : undefined })) })
  if (alive && source === JSON.stringify(props.actions)) choose(offset + result.tapIndex)
 } catch (error) { if (alive && (error as Error).message !== 'showActionSheet:fail cancel') { console.error(error); emit('error', error) } }
 finally { if (alive) pending.value = false }
}
</script>
<template><div class="shw-action-group"><div v-for="(action, i) in visible" :key="i" class="shw-action-group__item"><ShwButton variant="text" :text="action.text" :icon="action.icon" :type="action.type" :disabled="action.disabled" @click="choose(i)" /></div><div v-if="overflow" class="shw-action-group__item"><ShwButton variant="text" text="更多" icon="list" :disabled="pending" @click="more" /></div></div></template>
<style>
.shw-action-group { display: flex; align-items: center; width: 100%; }
.shw-action-group__item { position: relative; flex: 1; min-width: 0; display: flex; justify-content: center; --shw-button-flex: 1; --shw-button-min-width: 0; }
.shw-action-group__item + .shw-action-group__item { border-left: 1px solid transparent; }
.shw-action-group__item + .shw-action-group__item::before { content: ''; position: absolute; left: -1px; top: var(--shw-action-group-divider-inset, 0); bottom: var(--shw-action-group-divider-inset, 0); width: 1px; background: var(--shw-divider); pointer-events: none; }
</style>
