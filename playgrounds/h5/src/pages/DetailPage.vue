<script setup lang="ts">
// 详情页：分组信息 + 药丸页签 + 折叠面板 + 底部操作按钮与确认弹窗（结构与微信详情页一致）。
import { ref } from 'vue'
import type { MoreMenuItem } from '@shwkj/shw-mui-core'
import { ShwMoreMenu, showToast } from '@shwkj/shw-mui-h5'
import { BUILDINGS } from '../mock'
import { navigateTo } from '../router'

const props = defineProps<{ query: Record<string, string> }>()

const detail = ref({ ...(BUILDINGS.find((b) => String(b.id) === props.query.id) ?? BUILDINGS[0]) })
const floors = Array.from({ length: detail.value.floors }, (_, i) => {
  const n = detail.value.floors - i
  return { name: `${n}F`, rooms: 3, list: [1, 2, 3].map((r) => `${n}0${r} 室`) }
})
const tabs = [{ value: 'floors', label: '楼层房间' }, { value: 'records', label: '操作记录' }]
const tab = ref<string | number | boolean | null>('floors')
const opened = ref<string | number | (string | number)[] | null>(floors[0]?.name ?? '')
const dialog = ref(false)
const moreMenuItems: MoreMenuItem[] = [
  { name: 0, text: '编辑', icon: 'edit' },
  { name: 'copy', text: '复制', icon: 'copy' },
  { name: 'delete', text: '删除', icon: 'trash', type: 'danger' },
]

function onMoreMenuSelect(index: number, item: MoreMenuItem) {
  showToast({ title: `选中：${item.text}（index=${index}，name=${item.name}）`, icon: 'none' })
}
function onMoreMenuCancel(reason: 'button' | 'overlay') {
  showToast({ title: reason === 'button' ? '已点击取消' : '已点击遮罩取消', icon: 'none' })
}

function toEdit() { navigateTo(`/edit?id=${detail.value.id}`) }
</script>

<template>
  <ShwLayout title="楼栋详情" lock-viewport back-fallback-url="#/list">
    <ShwContentLayout>
      <div class="pg-detail">
        <ShwSection title="基本信息">
          <ShwCell title="楼栋名称" :value="detail.name" />
          <ShwCell title="楼栋编码" :value="detail.code" copyable />
          <ShwCell title="所属房东" :value="detail.landlord" />
          <ShwCell title="品牌分组" :value="detail.brand" />
          <ShwCell title="地址" :value="detail.address" />
          <ShwCell title="状态" :border="false">
            <template #value><ShwTag dot round :type="detail.status === 1 ? 'success' : 'default'">{{ detail.status === 1 ? '已启用' : '已禁用' }}</ShwTag></template>
          </ShwCell>
        </ShwSection>

        <div class="pg-detail__tabs"><ShwRadioGroup v-model="tab" type="button" :columns="tabs.length" :options="tabs" /></div>

        <ShwSection v-if="tab === 'floors'">
          <div class="pg-detail__notice"><ShwNoticeBar wrapable text="楼层按楼层号从高到低排列，点击展开查看房间。" /></div>
          <ShwCollapse v-model="opened" accordion>
            <ShwCollapseItem v-for="item in floors" :key="item.name" :name="item.name" :title="item.name" :value="`${item.rooms} 间`">
              <ShwCell v-for="room in item.list" :key="room" :title="room" value="空置" :border="false" />
            </ShwCollapseItem>
          </ShwCollapse>
        </ShwSection>
        <ShwSection v-else>
          <ShwEmpty description="暂无操作记录" />
        </ShwSection>
      </div>

      <template #footer>
        <ShwSubmitBar>
          <ShwButton type="primary" round icon="edit" text="编辑" @click="toEdit" />
          <ShwButton type="primary" round icon="key-round" text="重置密码" @click="dialog = true" />
          <ShwMoreMenu :items="moreMenuItems" @select="onMoreMenuSelect" @cancel="onMoreMenuCancel" />
        </ShwSubmitBar>
      </template>
    </ShwContentLayout>

    <ShwDialog :show="dialog" title="重置密码" @close="dialog = false">
      <div class="pg-detail__dialog">确认重置该账号的登录密码？重置后原密码立即失效。</div>
      <template #footer>
        <ShwButton text="取消" @click="dialog = false" />
        <ShwButton type="primary" text="确认重置" @click="dialog = false" />
      </template>
    </ShwDialog>
  </ShwLayout>
</template>

<style scoped>
.pg-detail { padding-top: var(--shw-space-md); }
.pg-detail__tabs { margin: var(--shw-space-md) var(--shw-space-lg); }
.pg-detail__dialog { padding: var(--shw-space-lg); text-align: center; color: var(--shw-text-secondary); }
/* 卡片内的提示条与卡片边框保留补白 */
.pg-detail__notice { padding: var(--shw-space-md) var(--shw-space-md) var(--shw-space-xs); }
</style>
