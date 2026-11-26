<script setup lang="ts">
import { computed, ref } from 'vue'
import ShwStatusBar from '../status-bar/StatusBar.vue'
import ShwNavBar from '../nav-bar/NavBar.vue'
import ShwLoadingView from '../loading-view/LoadingView.vue'
import ShwEmpty from '../empty/Empty.vue'
import ShwErrorView from '../error-view/ErrorView.vue'
import ShwForbiddenView from '../forbidden-view/ForbiddenView.vue'
import { getNavigator } from '../../utils/navigator'

export type LayoutState = 'ok' | 'loading' | 'empty' | 'error' | 'forbidden'

const props = withDefaults(
  defineProps<{
    state?: LayoutState
    statusBar?: boolean
    statusBarHeight?: number
    navbar?: boolean
    title?: string
    showBack?: boolean
    backFallbackUrl?: string
    autoBack?: boolean
    loadingText?: string
    emptyText?: string
    errorText?: string
    forbiddenText?: string
    retryText?: string
    fullHeight?: boolean
    lockViewport?: boolean
    navbarStyle?: string
    titleStyle?: string
    leftArrowShape?: 'default' | 'round'
    backIcon?: string
    navbarBorder?: boolean
  }>(),
  {
    state: 'ok', statusBar: true, navbar: true, title: '', showBack: true, backFallbackUrl: '/pages/index/index',
    autoBack: true, loadingText: '', emptyText: '暂无数据', errorText: '加载失败', forbiddenText: '无访问权限',
    retryText: '重新加载', fullHeight: true, lockViewport: false, navbarStyle: '', titleStyle: '', leftArrowShape: 'round',
    backIcon: 'arrow-left', navbarBorder: false,
  },
)
const emit = defineEmits<{ back: []; retry: [] }>()

const hasHistory = ref(getNavigator().canGoBack())
const arrowIcon = computed(() => (hasHistory.value ? props.backIcon : 'home'))
function onBack() {
  emit('back')
  if (!props.autoBack) return
  const nav = getNavigator()
  if (nav.canGoBack()) nav.back()
  else nav.reLaunch(props.backFallbackUrl)
}
</script>

<template>
  <div :class="['shw-layout', { 'shw-layout--full': fullHeight, 'shw-layout--lock': lockViewport, 'shw-layout--ok': state === 'ok' }]">
    <div class="shw-layout__head">
      <ShwStatusBar v-if="statusBar" :height="statusBarHeight" :style="navbarStyle" />
      <ShwNavBar
        v-if="navbar" :title="title" :left-arrow="showBack" :left-arrow-icon="arrowIcon" :border="navbarBorder" :left-arrow-shape="leftArrowShape"
        :custom-style="navbarStyle" :title-style="titleStyle" @click-left="showBack && onBack()"
      >
        <template #right><slot name="nav-right" /></template>
      </ShwNavBar>
    </div>
    <div class="shw-layout__content">
      <slot v-if="state === 'ok'" />
      <slot v-else-if="state === 'loading'" name="loading"><ShwLoadingView :message="loadingText" /></slot>
      <slot v-else-if="state === 'empty'" name="empty"><ShwEmpty :description="emptyText" /></slot>
      <slot v-else-if="state === 'error'" name="error"><ShwErrorView :message="errorText" :retry-text="retryText" @retry="emit('retry')" /></slot>
      <slot v-else name="forbidden"><ShwForbiddenView :message="forbiddenText" /></slot>
    </div>
    <div v-if="$slots.footer" class="shw-layout__footer"><slot name="footer" /></div>
  </div>
</template>

<style>
.shw-layout { display: flex; flex-direction: column; box-sizing: border-box; background: var(--shw-bg); }
.shw-layout--full { min-height: 100vh; }
.shw-layout--lock { height: 100vh; overflow: hidden; }
.shw-layout__head { flex: none; }
/* 仅锁定视口时头部固定；普通页面导航随页面滚动（规格 lockViewport） */
.shw-layout--lock .shw-layout__head { position: sticky; top: 0; z-index: 10; }
.shw-layout__content { display: flex; flex: 1; flex-direction: column; min-height: 0; }
/* 非锁定的正常态内容区为普通块级容器：子元素外边距按常规折叠；状态视图仍用弹性布局撑满居中 */
.shw-layout--ok:not(.shw-layout--lock) .shw-layout__content { display: block; }
.shw-layout--lock .shw-layout__content { overflow-y: auto; }
.shw-layout__footer { flex: none; position: sticky; bottom: 0; z-index: 10; }
</style>
