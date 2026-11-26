<script setup lang="ts">
withDefaults(defineProps<{ message?: string }>(), { message: '无访问权限' })
</script>

<template>
  <div class="shw-forbidden-view">
    <div class="shw-forbidden-view__lock">
      <div class="shw-forbidden-view__shackle" />
      <div class="shw-forbidden-view__body"><div class="shw-forbidden-view__keyhole" /></div>
    </div>
    <div class="shw-forbidden-view__title">{{ message }}</div>
    <div v-if="$slots.default" class="shw-forbidden-view__extra"><slot></slot></div>
  </div>
</template>

<style>
/* 锁形无权限视图：CSS 绘制锁（锁梁 32×28、描边 5px；锁体 48×36、圆角 6px；锁孔 8px），内容区至少 300px 高并居中（尺寸按 space 基准 4px 换算） */
.shw-forbidden-view { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--shw-space-md); box-sizing: border-box; min-height: calc(var(--shw-space) * 75); padding: var(--shw-space-xl) var(--shw-space-lg); }
.shw-forbidden-view__lock { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; width: calc(var(--shw-space) * 15); height: calc(var(--shw-space) * 15); }
.shw-forbidden-view__shackle { box-sizing: border-box; width: calc(var(--shw-space) * 8); height: calc(var(--shw-space) * 7); border: calc(var(--shw-space) * 1.25) solid var(--shw-text-disabled); border-bottom: 0; border-radius: calc(var(--shw-space) * 4) calc(var(--shw-space) * 4) 0 0; }
.shw-forbidden-view__body { display: flex; align-items: center; justify-content: center; box-sizing: border-box; width: calc(var(--shw-space) * 12); height: calc(var(--shw-space) * 9); margin-top: -1px; border-radius: calc(var(--shw-space) * 1.5); background: var(--shw-text-disabled); }
.shw-forbidden-view__keyhole { width: var(--shw-space-sm); height: var(--shw-space-sm); border-radius: var(--shw-radius-round); background: var(--shw-surface); }
.shw-forbidden-view__title { color: var(--shw-text-hint); font-size: var(--shw-font-size-md); line-height: 1.4; text-align: center; }
.shw-forbidden-view__extra:empty { display: none; }
</style>
