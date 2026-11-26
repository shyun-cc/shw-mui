<script setup lang="ts">
import ShwIcon from '../icon/Icon.vue'
import ShwBadge from '../badge/Badge.vue'

export interface TabBarItem { name: string | number; text: string; icon?: string; activeIcon?: string; badge?: number | string; dot?: boolean }

const props = withDefaults(
  defineProps<{ items?: TabBarItem[]; modelValue?: string | number; fixed?: boolean; border?: boolean; zIndex?: number; safeAreaInsetBottom?: boolean }>(),
  { items: () => [], modelValue: '', fixed: true, border: true, zIndex: 100, safeAreaInsetBottom: true },
)
const emit = defineEmits<{ 'update:modelValue': [v: string | number]; change: [v: string | number] }>()
function select(item: TabBarItem) {
  if (item.name === props.modelValue) return
  emit('update:modelValue', item.name)
  emit('change', item.name)
}
function displayIcon(item: TabBarItem) {
  return item.name === props.modelValue && item.activeIcon ? item.activeIcon : item.icon ?? ''
}
function isImageSource(source: string) {
  return source.includes('/') || /^(?:data:|https?:)/i.test(source) || /\.(?:png|jpe?g|webp|gif|svg)(?:[?#].*)?$/i.test(source)
}
</script>

<template>
  <div
    v-if="items.length"
    :class="['shw-tabbar', { 'shw-tabbar--fixed': fixed, 'shw-tabbar--border': border, 'shw-tabbar--safe': safeAreaInsetBottom }]"
    :style="fixed ? { zIndex } : undefined"
  >
    <div
      v-for="item in items" :key="item.name"
      :class="['shw-tabbar__item', { 'shw-tabbar__item--active': item.name === modelValue }]" @click="select(item)"
    >
      <ShwBadge :content="item.badge ?? ''" :dot="!!item.dot" :max="99">
        <span class="shw-tabbar__icon-slot">
          <img v-if="isImageSource(displayIcon(item))" :src="displayIcon(item)" alt="" class="shw-tabbar__image" />
          <ShwIcon v-else-if="displayIcon(item)" :name="displayIcon(item)" class="shw-tabbar__icon" />
        </span>
      </ShwBadge>
      <span class="shw-tabbar__text">{{ item.text }}</span>
    </div>
  </div>
</template>

<style>
.shw-tabbar { display: flex; box-sizing: content-box; width: 100%; height: var(--shw-tabbar-height, var(--shw-control-height-lg)); background: var(--shw-tabbar-bg, var(--shw-surface)); }
.shw-tabbar--fixed { position: fixed; bottom: 0; left: 0; }
.shw-tabbar--safe { padding-bottom: env(safe-area-inset-bottom); }
.shw-tabbar--border { border-top: 1px solid var(--shw-divider); }
.shw-tabbar__item {
  display: flex; box-sizing: border-box; flex: 1; flex-direction: column; align-items: center; justify-content: flex-start; min-width: 0;
  padding-top: var(--shw-tabbar-item-padding-top, var(--shw-space-xs));
  color: var(--shw-tabbar-color, var(--shw-text-secondary)); cursor: pointer;
}
.shw-tabbar__item--active { color: var(--shw-tabbar-active-color, var(--shw-primary)); }
.shw-tabbar__icon-slot { display: flex; align-items: center; justify-content: center; width: var(--shw-tabbar-icon-size, var(--shw-tabbar-icon-default-size)); height: var(--shw-tabbar-icon-size, var(--shw-tabbar-icon-default-size)); line-height: 1; }
.shw-tabbar__icon { font-size: var(--shw-font-size-xl); }
.shw-tabbar__image { display: block; width: 100%; height: 100%; object-fit: contain; }
.shw-tabbar__text { max-width: 100%; margin-top: var(--shw-tabbar-text-gap, 0); overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-size: var(--shw-tabbar-font-size, var(--shw-font-size-xs)); }
</style>
