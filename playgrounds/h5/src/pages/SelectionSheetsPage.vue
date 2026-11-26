<script setup lang="ts">
import { reactive, ref } from 'vue'
import { BASIC_OPTIONS, DETAIL_OPTIONS, GRID_OPTIONS, committedText, switchValue, type DemoValue } from '../selection-sheet-demo'
defineProps<{ query: Record<string, string> }>()
const examples = reactive([
  { key: 'basic', title: '单列 · 无副文本', columns: 1 as const, options: BASIC_OPTIONS, multiple: false, show: false, value: 'recommended' as DemoValue },
  { key: 'detail', title: '单列 · 有副文本', columns: 1 as const, options: DETAIL_OPTIONS, multiple: false, show: false, value: 'standard' as DemoValue },
  { key: 'grid', title: '双列', columns: 2 as const, options: GRID_OPTIONS, multiple: false, show: false, value: 'a' as DemoValue },
])
const modeOptions = [{ value: 0, label: '单选' }, { value: 1, label: '多选' }]
const emptyShow = ref(false)
const emptyValue = ref<DemoValue>([])
</script>

<template>
  <ShwLayout title="选择面板" lock-viewport back-fallback-url="#/">
    <ShwContentLayout>
      <div class="pg-selection">
        <p class="pg-selection__hint">选择后点击确认保存；取消会保留原来的结果。</p>
        <ShwSection v-for="example in examples" :key="example.key" :title="example.title" :card="false">
          <div class="pg-selection__body">
            <ShwRadioGroup :model-value="example.multiple ? 1 : 0" :options="modeOptions" type="button" shape="square" :columns="2" @change="example.multiple = $event === 1; example.value = switchValue(example.value, example.multiple)" />
            <p class="pg-selection__result">当前结果：{{ committedText(example.value, example.options) }}</p>
            <ShwButton block @click="example.show = true">打开选择面板</ShwButton>
          </div>
          <ShwSelectionSheet v-model="example.value" v-model:show="example.show" :options="example.options" :multiple="example.multiple" :columns="example.columns" :title="example.title" description="点击选项暂选，确认后保存" resettable />
        </ShwSection>
        <ShwSection title="空选项" :card="false">
          <div class="pg-selection__body"><ShwButton block @click="emptyShow = true">查看空状态</ShwButton></div>
          <ShwSelectionSheet v-model="emptyValue" v-model:show="emptyShow" :options="[]" multiple title="空选项" />
        </ShwSection>
      </div>
    </ShwContentLayout>
  </ShwLayout>
</template>

<style scoped>
.pg-selection { padding-top: var(--shw-space-md); }
.pg-selection__hint { margin: 0; padding: 0 var(--shw-space-lg) var(--shw-space-sm); color: var(--shw-text-secondary); font-size: var(--shw-font-size-sm); }
.pg-selection__body { padding: var(--shw-space-sm) var(--shw-space-lg) var(--shw-space-md); }
.pg-selection__result { margin: var(--shw-space-sm) 0 var(--shw-space-md); color: var(--shw-text-secondary); font-size: var(--shw-font-size-sm); overflow-wrap: anywhere; }
</style>
