<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref } from 'vue'
import ShwButton, { type ButtonType } from '../button/Button.vue'
defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<{ seconds?: number; text?: string; countingText?: string; disabled?: boolean; loading?: boolean; loadingText?: string; type?: ButtonType; size?: 'large' | 'normal' | 'small' | 'mini'; plain?: boolean; round?: boolean; block?: boolean }>(), { seconds: 60, text: '获取验证码', countingText: '{s}s 后重新获取', disabled: false, loading: false, loadingText: '发送中…', type: 'primary', size: 'normal', plain: false, round: false, block: false })
const emit = defineEmits<{ send: []; finish: [] }>()
const remaining = ref(0)
const label = computed(() => remaining.value > 0 ? props.countingText.split('{s}').join(String(remaining.value)) : props.text)
let timer: ReturnType<typeof setInterval> | undefined, deadline = 0, alive = true
function stop() { if (timer !== undefined) clearInterval(timer); timer = undefined; deadline = 0 }
function tick() {
 if (!alive || !deadline) return
 remaining.value = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
 if (!remaining.value) { stop(); emit('finish') }
}
function start() {
 if (!alive || remaining.value > 0 || !Number.isFinite(props.seconds) || Math.floor(props.seconds) <= 0) return false
 deadline = Date.now() + Math.floor(props.seconds) * 1000
 timer = setInterval(tick, 1000); tick(); return true
}
function reset() { stop(); remaining.value = 0 }
function send() { if (!props.disabled && !props.loading && !remaining.value) emit('send') }
onMounted(() => document.addEventListener('visibilitychange', tick))
onBeforeUnmount(() => { alive = false; stop(); document.removeEventListener('visibilitychange', tick) })
defineExpose({ start, reset, remaining: computed(() => remaining.value) })
</script>
<template><ShwButton v-bind="$attrs" :text="label" :type="type" :size="size" :plain="plain" :round="round" :block="block" :disabled="disabled || remaining > 0" :loading="loading" :loading-text="loadingText" @click="send" /></template>
