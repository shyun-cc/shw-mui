<script setup lang="ts">
import { ref } from 'vue'
import { MULTI_OPTIONS, TREE_OPTIONS } from '../multi-picker-demo'
defineProps<{ query: Record<string, string> }>()
const flatValues = ref<(string | number)[]>([0, 1, 4])
const treeValues = ref<(string | number)[]>(['a11', 'a12', 'b11'])
const emptyValues = ref<(string | number)[]>([])
</script>

<template>
  <ShwLayout title="多选选择器" lock-viewport back-fallback-url="#/">
    <ShwContentLayout>
      <div class="pg-multi">
        <ShwSection title="平级多选" :card="false">
          <ShwForm>
            <ShwFormItem label="仅数量"><ShwMultiPicker v-model="flatValues" :options="MULTI_OPTIONS" title="选择项目" sub-label-key="description" /></ShwFormItem>
            <ShwFormItem label="高亮标签" hint="单行左右滑动查看全部内容，右侧数量固定。"><ShwMultiPicker v-model="flatValues" :options="MULTI_OPTIONS" display-mode="tags" title="选择项目" sub-label-key="description" /></ShwFormItem>
          </ShwForm>
        </ShwSection>
        <ShwSection title="层级多选" :card="false">
          <ShwForm>
            <ShwFormItem label="仅数量"><ShwTreePicker v-model="treeValues" :options="TREE_OPTIONS" title="选择分类" /></ShwFormItem>
            <ShwFormItem label="完整路径标签" hint="勾选选择后代，点击下级进入分类；搜索支持完整路径。"><ShwTreePicker v-model="treeValues" :options="TREE_OPTIONS" display-mode="tags" title="选择分类" /></ShwFormItem>
          </ShwForm>
        </ShwSection>
        <ShwSection title="状态与异常" :card="false">
          <ShwForm>
            <ShwFormItem label="禁用"><ShwMultiPicker v-model="flatValues" :options="MULTI_OPTIONS" display-mode="tags" disabled /></ShwFormItem>
            <ShwFormItem label="加载中"><ShwTreePicker :options="[]" loading /></ShwFormItem>
            <ShwFormItem label="无选项"><ShwMultiPicker v-model="emptyValues" :options="[]" /></ShwFormItem>
          </ShwForm>
        </ShwSection>
      </div>
    </ShwContentLayout>
  </ShwLayout>
</template>

<style scoped>
.pg-multi { padding-top: var(--shw-space-md); }
</style>
