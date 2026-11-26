<script setup lang="ts">
// 列表页：搜索 + 排序 + 筛选 + 卡片列表 + 底部统计与新增（结构与微信列表页一致）。
import { ref } from 'vue'
import type { PickerItem } from '@shwkj/shw-mui-h5'
import { BRANDS, BUILDINGS, LANDLORDS, SORTS, STATUS, type Building } from '../mock'
import { navigateTo } from '../router'

defineProps<{ query: Record<string, string> }>()

interface Filter { landlord: number | null; brand: number | null; status: number | null }
const EMPTY: Filter = { landlord: null, brand: null, status: null }

function query(keyword: string, sort: string, f: Filter) {
  const list = BUILDINGS.filter((b) =>
    b.name.includes(keyword)
    && (f.landlord === null || b.landlord === LANDLORDS.find((l) => l.id === f.landlord)?.name)
    && (f.brand === null || b.brand === BRANDS.find((x) => x.id === f.brand)?.name)
    && (f.status === null || b.status === f.status))
  if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name))
  if (sort === 'code') list.sort((a, b) => a.code.localeCompare(b.code))
  return list.map((b: Building) => ({ ...b, avatar: b.name.slice(0, 1) }))
}

const keyword = ref('')
const sort = ref<string | number>('default')
const filter = ref<Filter>({ ...EMPTY })
const draft = ref<Filter>({ ...EMPTY })
const filterActive = ref(false)
const filterOpen = ref(false)
const list = ref(query('', 'default', EMPTY))

function refresh() { list.value = query(keyword.value, String(sort.value), filter.value) }
function onSort(value: string | number) { sort.value = value; refresh() }
function openFilter() { draft.value = { ...filter.value }; filterOpen.value = true }
function closeFilter() { filterOpen.value = false }
function onDraft(key: keyof Filter, item: PickerItem | null) {
  const next = { ...draft.value, [key]: item ? Number(item.id) : null }
  if (key === 'landlord' && !item) next.brand = null
  draft.value = next
}
function resetFilter() { draft.value = { ...EMPTY } }
function confirmFilter() {
  const f = draft.value
  filter.value = f
  filterOpen.value = false
  filterActive.value = f.landlord !== null || f.brand !== null || f.status !== null
  refresh()
}
function toDetail(id: number) { navigateTo(`/detail?id=${id}`) }
function toCreate() { navigateTo('/edit') }
</script>

<template>
  <ShwLayout title="楼栋管理" lock-viewport back-fallback-url="#/">
    <ShwContentLayout>
      <template #header>
        <ShwSearchBar v-model="keyword" placeholder="搜索楼栋名称" @search="refresh" @clear="refresh" />
        <ShwFilterBar :sort-options="SORTS" :sort-value="sort" :active="filterActive" @sort-change="onSort" @filter="openFilter" />
      </template>

      <div class="pg-list">
        <div v-if="!list.length" class="pg-list__empty"><ShwEmpty icon="empty" :description="keyword ? '未找到匹配的楼栋' : '暂无楼栋'" /></div>
        <div v-for="item in list" :key="item.id" class="pg-card" @click="toDetail(item.id)">
          <div class="pg-card__left">
            <ShwAvatar :text="item.avatar" :size="44" />
            <div class="pg-card__text">
              <span class="pg-card__name">{{ item.name }}</span>
              <span class="pg-card__code">{{ item.code }}<span class="pg-card__sep">|</span>{{ item.landlord }}</span>
            </div>
          </div>
          <div class="pg-card__right">
            <ShwTag dot round :type="item.status === 1 ? 'success' : 'default'">{{ item.status === 1 ? '已启用' : '已禁用' }}</ShwTag>
            <ShwIcon name="arrow-right" class="pg-card__arrow" />
          </div>
        </div>
        <ShwListFooter v-if="list.length" divider status="finished" finished-text="已经到底了" />
      </div>

      <template #footer>
        <ShwSubmitBar text="新增楼栋" @click="toCreate">
          <template #tip><div>共 {{ list.length }} 个楼栋</div></template>
        </ShwSubmitBar>
      </template>
    </ShwContentLayout>

    <ShwFilterSheet :show="filterOpen" @update:show="filterOpen = $event" @close="closeFilter" @reset="resetFilter" @confirm="confirmFilter">
      <ShwForm>
        <ShwFormItem label="房东">
          <ShwListPicker :model-value="draft.landlord" :options="LANDLORDS" placeholder="全部房东" clearable @change="onDraft('landlord', $event)" />
        </ShwFormItem>
        <ShwFormItem label="品牌分组">
          <ShwListPicker :model-value="draft.brand" :options="BRANDS" placeholder="全部品牌" clearable :disabled="draft.landlord === null" @change="onDraft('brand', $event)" />
        </ShwFormItem>
        <ShwFormItem label="状态">
          <ShwListPicker :model-value="draft.status" :options="STATUS" placeholder="全部" clearable @change="onDraft('status', $event)" />
        </ShwFormItem>
      </ShwForm>
    </ShwFilterSheet>
  </ShwLayout>
</template>

<style scoped>
/* 列表卡片为页面内容（组件库暂无列表卡片组件），尺寸与微信演示页一致 */
.pg-list { padding: 0 var(--shw-space-lg) var(--shw-space-md); }
.pg-list__empty { padding-top: calc(var(--shw-space) * 20); }
.pg-card {
  display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: calc(var(--shw-space) * 2.5);
  padding: calc(var(--shw-space) * 3.5); border-radius: var(--shw-radius); background: var(--shw-surface); box-shadow: var(--shw-shadow); cursor: pointer;
}
.pg-card:active { background: var(--shw-bg-secondary); }
.pg-card__left { display: flex; flex: 1; align-items: center; gap: calc(var(--shw-space) * 2.25); min-width: 0; }
.pg-card__text { display: flex; flex-direction: column; gap: var(--shw-space-xs); min-width: 0; }
.pg-card__name { color: var(--shw-text-primary); font-size: calc(var(--shw-font-size-md) + 1px); font-weight: var(--shw-font-weight-bold); }
.pg-card__code { overflow: hidden; color: var(--shw-text-hint); font-family: Menlo, monospace; font-size: calc(var(--shw-font-size-sm) + 1px); white-space: nowrap; text-overflow: ellipsis; }
.pg-card__sep { margin: 0 var(--shw-space-xs); }
.pg-card__right { display: flex; flex-direction: column; align-items: flex-end; gap: var(--shw-space-md); }
.pg-card__arrow { color: var(--shw-text-hint); }
</style>
