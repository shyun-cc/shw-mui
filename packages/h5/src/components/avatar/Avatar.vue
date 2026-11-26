<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import ShwIcon from '../icon/Icon.vue'
import { addUnit } from '../../utils/unit'
const props = withDefaults(defineProps<{ src?: string; text?: string; icon?: string; size?: string | number; shape?: 'circle' | 'square'; color?: string; bg?: string }>(), { src: '', text: '', icon: 'info', size: 'medium', shape: 'circle', color: '', bg: '' })
const emit = defineEmits<{ error: [event: Event] }>()
const failed = ref(false)
watch(() => props.src, () => { failed.value = false })
const style = computed(() => ({ '--shw-avatar-size': ({ small: 'var(--shw-control-height-sm)', medium: 'var(--shw-control-height-md)', large: 'var(--shw-control-height-lg)' } as Record<string, string>)[props.size] || addUnit(props.size), color: props.color || undefined, background: props.bg || undefined }))
function onError(event: Event) { failed.value = true; emit('error', event) }
</script>
<template>
 <span :class="['shw-avatar', { 'shw-avatar--square': shape === 'square' }]" :style="style">
  <img v-if="src && !failed" :src="src" :alt="text" class="shw-avatar__image" @error="onError" />
  <span v-else-if="text" class="shw-avatar__text">{{ text }}</span><ShwIcon v-else-if="icon" :name="icon" />
 </span>
</template>
<style>
.shw-avatar { display: inline-flex; flex: none; align-items: center; justify-content: center; box-sizing: border-box; width: var(--shw-avatar-size); height: var(--shw-avatar-size); overflow: hidden; border-radius: var(--shw-radius-round); color: var(--shw-primary); background: var(--shw-primary-light); font-size: calc(var(--shw-avatar-size) * 0.4); vertical-align: middle; }
.shw-avatar--square { border-radius: var(--shw-radius); }
.shw-avatar__image { display: block; width: 100%; height: 100%; object-fit: cover; }
.shw-avatar__text { max-width: 100%; padding: 0 var(--shw-space-xxs); overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
</style>
