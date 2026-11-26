<script setup lang="ts">
import { computed, ref } from 'vue'
defineProps<{ query: Record<string, string> }>()
const items = [
  { id: 'notes', title: '随手笔记', description: '记录灵感与想法', disabled: false },
  { id: 'reading', title: '阅读清单', description: '收藏想读的内容', disabled: false },
  { id: 'photos', title: '照片整理', description: '整理喜欢的照片', disabled: false },
  { id: 'archive', title: '归档资料', description: '此项目暂不可选择', disabled: true },
]
const selectedIds = ref<string[]>(['notes'])
const enabledIds = items.filter(item => !item.disabled).map(item => item.id)
const selectedCount = computed(() => enabledIds.filter(id => selectedIds.value.includes(id)).length)
const allSelected = computed(() => selectedCount.value === enabledIds.length)
const mixed = computed(() => selectedCount.value > 0 && !allSelected.value)
function selectItem(id: string, selected: boolean) {
  if (!enabledIds.includes(id)) return
  selectedIds.value = selected ? [...new Set([...selectedIds.value, id])] : selectedIds.value.filter(value => value !== id)
}
function selectAll(selected: boolean) { selectedIds.value = selected ? [...enabledIds] : [] }
</script>

<template>
  <ShwLayout title="Checkbox 列表" lock-viewport back-fallback-url="#/">
    <ShwContentLayout>
      <div class="pg-checkbox-list">
        <ShwSection title="列表多选">
          <div class="pg-checkbox-list__toolbar">
            <ShwCheckbox :model-value="allSelected" :indeterminate="mixed" aria-label="全选可选项目" @change="selectAll">全选</ShwCheckbox>
            <span class="pg-checkbox-list__count" aria-live="polite">已选 {{ selectedCount }} / {{ enabledIds.length }} 项</span>
          </div>
          <div v-for="item in items" :key="item.id" class="pg-checkbox-list__row">
            <ShwCheckbox :model-value="selectedIds.includes(item.id)" :disabled="item.disabled" :aria-label="item.title" @change="selectItem(item.id, $event)">
              <span class="pg-checkbox-list__text">
                <span class="pg-checkbox-list__title">{{ item.title }}</span>
                <span class="pg-checkbox-list__description">{{ item.description }}</span>
              </span>
            </ShwCheckbox>
          </div>
        </ShwSection>
        <p class="pg-checkbox-list__hint">点击行首标记或文字切换选择；全选仅包含可选项目。</p>
      </div>
    </ShwContentLayout>
  </ShwLayout>
</template>

<style scoped>
.pg-checkbox-list { padding-top: var(--shw-space-md); }
.pg-checkbox-list__toolbar { display: flex; align-items: center; justify-content: space-between; gap: var(--shw-space-md); padding: var(--shw-space-md) var(--shw-space-lg); }
.pg-checkbox-list__row { padding: var(--shw-space-md) var(--shw-space-lg); border-top: 1px solid var(--shw-border); }
.pg-checkbox-list__text { display: flex; flex-direction: column; gap: var(--shw-space-xs); }
.pg-checkbox-list__title { font-size: var(--shw-font-size-md); color: var(--shw-text-primary); }
.pg-checkbox-list__description, .pg-checkbox-list__count, .pg-checkbox-list__hint { font-size: var(--shw-font-size-sm); color: var(--shw-text-secondary); }
.pg-checkbox-list__hint { margin: var(--shw-space-md) var(--shw-space-lg); line-height: calc(var(--shw-font-size-sm) * 1.5); }
</style>
