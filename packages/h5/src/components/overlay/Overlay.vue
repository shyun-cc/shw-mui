<script setup lang="ts">
import { computed, toRef } from 'vue'
import { useLockScroll } from '../../composables/lock-scroll'

const props = withDefaults(
  defineProps<{ show?: boolean; zIndex?: number | string; duration?: number | string; lockScroll?: boolean; customStyle?: string }>(),
  { show: false, zIndex: 100, duration: 0.3, lockScroll: true, customStyle: '' },
)
defineEmits<{ click: [event: MouseEvent] }>()

useLockScroll(computed(() => props.show && props.lockScroll))
const style = computed(() => `z-index: ${props.zIndex}; animation-duration: ${props.duration}s; ${props.customStyle}`)
const durationMs = toRef(() => Number(props.duration) * 1000)
</script>

<template>
  <Transition name="shw-fade" :duration="durationMs">
    <div v-if="show" class="shw-overlay" :style="style" @click="$emit('click', $event)" @touchmove="(e: TouchEvent) => lockScroll && e.preventDefault()">
      <slot />
    </div>
  </Transition>
</template>

<style>
.shw-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: var(--shw-overlay-bg); }
.shw-fade-enter-active { animation: shw-fade-in both; animation-duration: inherit; }
.shw-fade-leave-active { animation: shw-fade-out both; animation-duration: inherit; }
@keyframes shw-fade-in { from { opacity: 0; } to { opacity: 1; } }
@keyframes shw-fade-out { from { opacity: 1; } to { opacity: 0; } }
</style>
