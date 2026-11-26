<script setup lang="ts">
// 演示页面结构与 playgrounds/weapp 保持一致（工作台 / 列表 / 详情 / 新增编辑），便于人工对照验证。
import { computed } from 'vue'
import { route } from './router'
import SwitchPage from './pages/SwitchPage.vue'
import HomePage from './pages/HomePage.vue'
import ListPage from './pages/ListPage.vue'
import DetailPage from './pages/DetailPage.vue'
import EditPage from './pages/EditPage.vue'
import IconsPage from './pages/IconsPage.vue'
import MultiPickersPage from './pages/MultiPickersPage.vue'
import SelectionSheetsPage from './pages/SelectionSheetsPage.vue'
import CheckboxListPage from './pages/CheckboxListPage.vue'

const PAGES = { '/switch': SwitchPage, '/': HomePage, '/list': ListPage, '/detail': DetailPage, '/edit': EditPage, '/icons': IconsPage, '/multi-pickers': MultiPickersPage, '/checkbox-list': CheckboxListPage, '/selection-sheets': SelectionSheetsPage } as const
const page = computed(() => PAGES[route.value.path as keyof typeof PAGES] ?? HomePage)
</script>

<template>
  <div class="pg-app">
    <component :is="page" :key="route.full" :query="route.query" />
  </div>
</template>

<style>
html, body { margin: 0; }
body {
  background: var(--shw-bg); color: var(--shw-text-primary); font-size: var(--shw-font-size);
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Helvetica Neue', sans-serif;
}
/* 桌面浏览器上按手机宽度居中展示 */
.pg-app { max-width: 480px; margin: 0 auto; min-height: 100vh; background: var(--shw-bg); }
</style>
