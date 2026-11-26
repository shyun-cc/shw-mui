<script setup lang="ts">
import { reactive, ref } from 'vue'
import type { SwitchValue } from '@shwkj/shw-mui-h5'
defineProps<{ query: Record<string, string> }>()
const form = reactive({ enabled: true })
const customValue = ref<SwitchValue>(0)
const blocked = ref(false)
const beforeChange = async () => { await new Promise(resolve => setTimeout(resolve, 500)); return false }
</script>

<template>
  <ShwLayout title="Switch 开关" lock-viewport back-fallback-url="#/">
    <ShwContentLayout>
      <div class="pg-switch">
        <ShwSection title="表单开关">
          <ShwForm :model="form"><ShwFormItem label="接收通知" prop="enabled"><ShwSwitch v-model="form.enabled" /></ShwFormItem></ShwForm>
          <p>当前值：{{ form.enabled }}</p>
        </ShwSection>
        <ShwSection title="自定义值与尺寸">
          <div class="pg-switch__row"><ShwSwitch v-model="customValue" :active-value="1" :inactive-value="0" :size="32" /><span>当前值：{{ customValue }}（0 / 1）</span></div>
        </ShwSection>
        <ShwSection title="禁用与加载">
          <div class="pg-switch__row"><ShwSwitch disabled /><ShwSwitch :model-value="true" disabled /><ShwSwitch :model-value="true" loading /></div>
        </ShwSection>
        <ShwSection title="异步拦截">
          <div class="pg-switch__row"><ShwSwitch v-model="blocked" :before-change="beforeChange" /><span>等待后阻止切换，保留原值。</span></div>
        </ShwSection>
      </div>
    </ShwContentLayout>
  </ShwLayout>
</template>

<style scoped>
.pg-switch { padding-top: var(--shw-space-md); }
.pg-switch__row { display: flex; align-items: center; gap: var(--shw-space-md); padding: var(--shw-space-md) var(--shw-space-lg); }
.pg-switch p { margin: var(--shw-space-md) var(--shw-space-lg); }
.pg-switch span, .pg-switch p { color: var(--shw-text-secondary); font-size: var(--shw-font-size-sm); }
</style>
