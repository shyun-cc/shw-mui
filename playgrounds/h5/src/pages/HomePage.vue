<script setup lang="ts">
// 工作台：外观切换（三套色调 × 浅色/暗黑）+ 入口宫格（结构与微信工作台一致）。
import { MODES, TONES, setTheme, theme } from '../theme'
import { navigateTo } from '../router'

defineProps<{ query: Record<string, string> }>()

const tones = Object.entries(TONES).map(([value, t]) => ({ value, label: t.label }))
const modes = Object.entries(MODES).map(([value, label]) => ({ value, label }))
const groups: { title: string; items: { text: string; mark: string; url: string; icon?: string }[] }[] = [
  { title: '组件演示', items: [{ text: 'Switch 开关', mark: '', icon: 'filter', url: '/switch' }, { text: '公共图标', mark: '图', url: '/icons' }, { text: '多选选择器', mark: '选', url: '/multi-pickers' }, { text: 'Checkbox 列表', mark: '', icon: 'list-checks', url: '/checkbox-list' }, { text: '选择面板', mark: '选', url: '/selection-sheets' }] },
  {
    title: '房源管理',
    items: [
      { text: '楼栋管理', mark: '楼', url: '/list' },
      { text: '新增楼栋', mark: '增', url: '/edit' },
      { text: '楼栋详情', mark: '详', url: '/detail?id=3' },
      { text: '编辑楼栋', mark: '编', url: '/edit?id=3' },
    ],
  },
]

function onTone(v: string | number | boolean | null) { if (v !== null) setTheme(String(v), theme.mode) }
function onMode(v: string | number | boolean | null) { if (v !== null) setTheme(theme.tone, String(v)) }
function open(url: string) {
  if (url) navigateTo(url)
}
</script>

<template>
  <ShwLayout title="工作台" :show-back="false" lock-viewport>
    <div class="pg-home">
      <div class="pg-home__inner">
        <ShwSection title="外观">
          <div class="pg-home__theme">
            <div class="pg-home__label">色调</div>
            <ShwRadioGroup type="button" :columns="tones.length" :options="tones" :model-value="theme.tone" @change="onTone" />
            <div class="pg-home__label">模式</div>
            <ShwRadioGroup type="button" :columns="modes.length" :options="modes" :model-value="theme.mode" @change="onMode" />
          </div>
        </ShwSection>

        <ShwSection v-for="group in groups" :key="group.title" :title="group.title">
          <ShwGrid :column="4" :border="false" clickable>
            <ShwGridItem v-for="item in group.items" :key="item.text" :text="item.text" @click="open(item.url)">
              <template #icon><div class="pg-home__icon"><ShwIcon v-if="item.icon" :name="item.icon" /><template v-else>{{ item.mark }}</template></div></template>
            </ShwGridItem>
          </ShwGrid>
        </ShwSection>
      </div>
    </div>
  </ShwLayout>
</template>

<style scoped>
.pg-home { height: 100%; }
.pg-home__inner { padding-top: var(--shw-space-md); }
.pg-home__theme { padding: var(--shw-space-md) var(--shw-space-lg); }
.pg-home__label { margin: var(--shw-space-xs) 0 var(--shw-space-sm); color: var(--shw-text-secondary); font-size: var(--shw-font-size-sm); }
/* 入口图标为演示占位（业务图标不归组件库）：主题浅色圆底 + 首字 */
.pg-home__icon {
  display: flex; align-items: center; justify-content: center; width: calc(var(--shw-space) * 10); height: calc(var(--shw-space) * 10);
  border-radius: var(--shw-radius-round); background: var(--shw-primary-light); color: var(--shw-primary); font-size: var(--shw-font-size-lg); font-weight: var(--shw-font-weight-bold);
}
</style>
