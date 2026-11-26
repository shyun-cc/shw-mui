<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { addUnit } from '../../utils/unit'
import { ICON_FAMILY, ICON_NAMES, ICON_PREFIX } from './iconfont'
import { iconFontRegistry, warnUnknownIcon } from './registry'
const revision = ref(0)
onBeforeUnmount(iconFontRegistry.subscribe(() => revision.value++))
// 字体样式由组件自身提供（@font-face 指向 CDN woff2），不引用 CDN 上的 CSS（#27）
import './iconfont.css'

const props = defineProps<{ name: string; size?: number | string; color?: string }>()
defineEmits<{ click: [event: MouseEvent] }>()

const font = computed(() => {
  void revision.value
  if ((ICON_NAMES as readonly string[]).includes(props.name)) return { family: ICON_FAMILY, prefix: ICON_PREFIX }
  const found = iconFontRegistry.resolve(props.name)
  if (!found) warnUnknownIcon(props.name)
  return found
})
const style = computed(() => ({ fontSize: addUnit(props.size), color: props.color || undefined, fontFamily: font.value?.family }))
</script>

<template>
  <i :class="['shw-icon', font && [font.family, `${font.prefix}-${name}`]]" :style="style" @click="$emit('click', $event)" />
</template>

<style>
.shw-icon { display: inline-block; font-style: normal; line-height: 1; vertical-align: middle; }
</style>
