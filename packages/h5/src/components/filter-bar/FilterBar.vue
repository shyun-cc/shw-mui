<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import ShwButton from '../button/Button.vue'
import ShwBadge from '../badge/Badge.vue'
import ShwIcon from '../icon/Icon.vue'
import { showActionSheet } from '../feedback'
export interface FilterSortOption { value: string | number; name: string; subname?: string; disabled?: boolean }
const props = withDefaults(defineProps<{
  sortText?: string; filterText?: string; active?: boolean; showSort?: boolean
  sortIcon?: string; filterIcon?: string; showArrow?: boolean; block?: boolean; sortDisabled?: boolean; filterCount?: number
  filterBadge?: 'button' | 'text-dot'; sortOptions?: FilterSortOption[]; sortValue?: string | number | null
}>(), { sortText: '默认排序', filterText: '筛选', active: false, showSort: true, sortIcon: 'sort', filterIcon: 'filter', showArrow: true, block: true, sortDisabled: false, filterCount: 0, filterBadge: 'text-dot', sortOptions: () => [], sortValue: null })
const emit = defineEmits<{ sort: []; filter: []; sortChange: [value: string | number]; 'update:sortValue': [value: string | number]; error: [error: unknown] }>()
const pending = ref(false)
let generation = 0
onBeforeUnmount(() => generation++)
async function sort() {
  if (props.sortDisabled || pending.value) return
  emit('sort')
  const options = props.sortOptions.map(item => ({ ...item }))
  if (!options.length) return
  pending.value = true
  const current = generation
  try {
    const result = await showActionSheet({ itemList: options, activeIndex: options.findIndex(item => item.value === props.sortValue) })
    if (current !== generation) return
    const value = options[result.tapIndex].value
    emit('update:sortValue', value); emit('sortChange', value)
  } catch (error) {
    if (current === generation && (error as Error).message !== 'showActionSheet:fail cancel') { console.error(error); emit('error', error) }
  } finally { if (current === generation) pending.value = false }
}
</script>
<template>
  <div :class="['shw-filter-bar', { 'shw-filter-bar--block': block }]">
    <div v-if="showSort" class="shw-filter-bar__control"><slot name="sort">
      <ShwButton size="small" round :block="block" :icon="sortIcon" :disabled="sortDisabled || pending" @click="sort">{{ sortText }}<ShwIcon v-if="showArrow" name="arrow-down" /></ShwButton>
    </slot></div>
    <div class="shw-filter-bar__control"><slot name="filter">
      <ShwButton v-if="filterBadge === 'text-dot'" size="small" round :block="block" :icon="filterIcon" :plain="active" :type="active ? 'primary' : 'default'" style="--shw-button-text-overflow:visible" @click="emit('filter')"><span class="shw-filter-bar__filter-content"><span class="shw-filter-bar__label"><span class="shw-filter-bar__label-text">{{ filterText }}</span><span v-if="active || filterCount > 0" class="shw-filter-bar__dot" aria-hidden="true" /></span><ShwIcon v-if="showArrow" name="arrow-down" /></span></ShwButton>
      <ShwBadge v-else :content="filterCount > 0 ? filterCount : ''" :dot="active && filterCount <= 0" :show-zero="false" class="shw-filter-bar__badge">
        <ShwButton size="small" round :block="block" :icon="filterIcon" :plain="active" :type="active ? 'primary' : 'default'" @click="emit('filter')">{{ filterText }}<ShwIcon v-if="showArrow" name="arrow-down" /></ShwButton>
      </ShwBadge>
    </slot></div>
    <div class="shw-filter-bar__extra"><slot name="extra" /></div>
  </div>
</template>
<style>
.shw-filter-bar { display: flex; align-items: center; flex-wrap: wrap; gap: var(--shw-filter-bar-gap, var(--shw-space-sm));
  padding: var(--shw-filter-bar-padding, var(--shw-space-sm) var(--shw-space-lg) calc(var(--shw-space) * 2.5)); }
/* 排序/筛选入口默认主色描边 + 主色文字（只作用于两个入口，不影响 extra 插槽） */
.shw-filter-bar__control { --shw-border: var(--shw-filter-bar-border-color, var(--shw-primary)); --shw-text-primary: var(--shw-filter-bar-color, var(--shw-primary)); }
.shw-filter-bar__extra { margin-left: auto; min-width: 0; }
.shw-filter-bar__extra:empty { display: none; }
.shw-filter-bar--block .shw-filter-bar__control { flex: 1; min-width: 0; }
.shw-filter-bar--block .shw-filter-bar__badge { display: block; width: 100%; }

.shw-filter-bar__filter-content { display: inline-flex; align-items: center; max-width: 100%; vertical-align: middle; }
.shw-filter-bar__label { position: relative; display: inline-block; min-width: 0; }
.shw-filter-bar__label-text { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.shw-filter-bar__dot { position: absolute; top: 0; right: 0; transform: translateY(-100%); width: calc(var(--shw-space-sm) * 0.75); height: calc(var(--shw-space-sm) * 0.75); border-radius: var(--shw-radius-round); background: var(--shw-error); pointer-events: none; }
</style>
