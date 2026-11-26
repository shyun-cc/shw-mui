<script setup lang="ts">
// 新增/编辑页：集中展示全部表单组件的标准外观（结构与微信新增编辑页一致）。
import { reactive, ref } from 'vue'
import { REGION_DEMO } from '../region-demo'
import { showToast, type FormRules, type UploaderFile, type UploaderSelectedFile } from '@shwkj/shw-mui-h5'
import { BRANDS, BUILDINGS, LANDLORDS, fetchLandlords } from '../mock'

const props = defineProps<{ query: Record<string, string> }>()

const facilities = ['电梯', '停车场', '直饮水', '快递柜', '门禁', '洗衣房', '公共厨房'].map((name, i) => ({ id: `f${i}`, name }))
const signingChannel = ref<string | number | null>('electronic')
const signingChannels = [{ value: 'electronic', label: '腾讯电子签' }, { value: 'paper', label: '线下纸质' }]
const enabledOptions = [{ value: 1, label: '启用' }, { value: 0, label: '禁用' }]
const rules: FormRules = { name: [{ required: true, message: '请输入楼栋名称' }], phone: [{ required: true, message: '请输入联系电话' }, { pattern: '^1\\d{10}$', message: '手机号格式不正确' }] }
const form = reactive({
  name: '', code: '', phone: '', code2: '', address: '', region: '', landlord: null as number | string | null, brand: null as number | string | null,
  built: '', delivery: '', deliverySecond: '', period: { start: '', end: '' }, month: '', readAt: '', price: '', idcard: '',
  facilities: ['f1'] as (string | number)[], enabled: 0 as string | number | null,
})
const photos = ref<UploaderFile[]>([{ url: '/images/preview-1.png' }, { url: '/images/preview-2.png' }])
const keyboard = ref<'' | 'price' | 'idcard'>('')
const formRef = ref<{ validate(): Promise<unknown[]> }>()
const codeButton = ref<{ start(): void }>()

const b = BUILDINGS.find((x) => String(x.id) === props.query.id)
const editing = !!b
if (b) {
  const landlord = LANDLORDS.find((l) => l.name === b.landlord)
  Object.assign(form, {
    name: b.name, code: b.code, address: b.address, enabled: b.status === 1 ? 1 : 0,
    landlord: landlord?.id ?? null, phone: landlord?.phone ?? '', brand: BRANDS.find((x) => x.name === b.brand)?.id ?? null,
  })
}

function onSendCode() {
  codeButton.value?.start()
  showToast({ title: '验证码已发送', icon: 'none' })
}
function onSelect(files: UploaderSelectedFile[]) {
  const added = files.map((f) => ({ url: f.file ? URL.createObjectURL(f.file) : f.tempFilePath ?? '' }))
  photos.value = [...photos.value, ...added].slice(0, 3)
}
async function submit() {
  const errors = await formRef.value?.validate()
  if (errors && !errors.length) showToast({ title: '已保存（演示）', icon: 'success' })
}
</script>

<template>
  <ShwLayout :title="editing ? '编辑楼栋' : '新增楼栋'" lock-viewport back-fallback-url="#/list">
    <ShwContentLayout>
      <div class="pg-edit">
        <ShwSection title="签约渠道" :card="false">
          <ShwRadioGroup v-model="signingChannel" :options="signingChannels" type="button" shape="square" :columns="2" />
        </ShwSection>
        <ShwSection title="基本信息" :card="false">
          <ShwForm ref="formRef" :model="form" :rules="rules">
            <ShwFormItem label="楼栋名称" prop="name">
              <ShwInput v-model="form.name" :maxlength="30" placeholder="请输入楼栋名称" />
            </ShwFormItem>
            <ShwFormItem label="楼栋编码" hint="编码由系统生成，不可修改">
              <ShwInput :model-value="form.code" disabled placeholder="保存后自动生成" />
            </ShwFormItem>
            <ShwFormItem label="联系电话" prop="phone">
              <ShwPhoneInput v-model="form.phone" placeholder="请输入 11 位手机号" />
            </ShwFormItem>
            <ShwFormItem label="短信验证码">
              <div class="pg-edit__code">
                <ShwInput v-model="form.code2" class="pg-edit__code-input" placeholder="请输入验证码" />
                <ShwCodeButton ref="codeButton" @send="onSendCode" />
              </div>
            </ShwFormItem>
            <ShwFormItem label="所在地区" hint="演示数据：普通省市区、直辖市街道、直筒市与二级地址">
              <ShwRegionPicker v-model="form.region" :regions="REGION_DEMO" clearable />
            </ShwFormItem>
            <ShwFormItem label="详细地址">
              <ShwInput v-model="form.address" type="textarea" :maxlength="100" placeholder="请输入详细地址" />
            </ShwFormItem>
          </ShwForm>
        </ShwSection>

        <ShwSection title="归属与时间" :card="false">
          <ShwForm :model="form">
            <ShwFormItem label="所属房东" required>
              <ShwRemotePicker v-model="form.landlord" :fetch-fn="fetchLandlords" title="选择房东" placeholder="请选择房东" label-key="name" sub-label-key="phone" />
            </ShwFormItem>
            <ShwFormItem label="品牌分组">
              <ShwListPicker v-model="form.brand" :options="BRANDS" title="选择品牌分组" placeholder="请选择品牌分组" clearable />
            </ShwFormItem>
            <ShwFormItem label="建成日期">
              <ShwCalendar v-model="form.built" placeholder="请选择建成日期" clearable />
            </ShwFormItem>
            <ShwFormItem label="交付时间">
              <ShwCalendar v-model="form.delivery" time="minute" title="选择交付时间" placeholder="请选择交付时间" clearable />
            </ShwFormItem>
            <ShwFormItem label="交付时间（秒）">
              <ShwCalendar v-model="form.deliverySecond" time="second" title="选择交付时间" placeholder="请选择交付时间（精确到秒）" clearable />
            </ShwFormItem>
            <ShwFormItem label="招租期">
              <ShwRangeCalendar v-model="form.period" clearable />
            </ShwFormItem>
            <ShwFormItem label="首个账期">
              <ShwMonthPicker v-model="form.month" placeholder="请选择账期" />
            </ShwFormItem>
            <ShwFormItem label="每日抄表时间">
              <ShwTimePicker v-model="form.readAt" placeholder="请选择时间" />
            </ShwFormItem>
          </ShwForm>
        </ShwSection>

        <ShwSection title="费用与设置" :card="false">
          <ShwForm :model="form">
            <div class="pg-edit__notice"><ShwNoticeBar wrapable text="单价通过数字键盘录入，最多保留 4 位小数。" /></div>
            <ShwFormItem label="电费单价（元/度）">
              <div :class="['pg-edit__tap', { 'pg-edit__tap--active': keyboard === 'price' }]" @click="keyboard = 'price'"><ShwInput :model-value="form.price" readonly placeholder="请输入电费单价" /></div>
            </ShwFormItem>
            <ShwFormItem label="房东身份证号">
              <div :class="['pg-edit__tap', { 'pg-edit__tap--active': keyboard === 'idcard' }]" @click="keyboard = 'idcard'"><ShwInput :model-value="form.idcard" readonly placeholder="请输入身份证号" /></div>
            </ShwFormItem>
            <ShwFormItem label="配套设施">
              <ShwMultiPicker v-model="form.facilities" :options="facilities" title="选择配套设施" placeholder="请选择配套设施" />
            </ShwFormItem>
            <ShwFormItem label="启用楼栋" control-card>
              <ShwRadioGroup v-model="form.enabled" :options="enabledOptions" type="button" shape="square" :columns="2" />
            </ShwFormItem>
            <ShwFormItem label="楼栋照片">
              <ShwUploader v-model:file-list="photos" :max-count="3" @select="onSelect" />
            </ShwFormItem>
          </ShwForm>
        </ShwSection>
      </div>

      <template #footer>
        <ShwSubmitBar :text="editing ? '保存修改' : '确认创建'" @click="submit" />
      </template>
    </ShwContentLayout>

    <ShwNumberKeyboard :show="keyboard === 'price'" title="电费单价" description="整数最多 6 位，最多 4 位小数" :value="form.price"
      :max-integer-length="6" :decimal-length="4" @input="form.price = $event" @confirm="keyboard = ''" @cancel="keyboard = ''" @close="keyboard = ''" />
    <ShwNumberKeyboard type="idcard" :show="keyboard === 'idcard'" title="房东身份证号" description="最多 18 位，X 只能在最后一位" :value="form.idcard"
      @input="form.idcard = $event" @confirm="keyboard = ''" @cancel="keyboard = ''" @close="keyboard = ''" />
  </ShwLayout>
</template>

<style scoped>
.pg-edit { padding-top: var(--shw-space-md); }
.pg-edit__notice { margin-bottom: var(--shw-space-md); }
.pg-edit__code { display: flex; align-items: center; gap: var(--shw-space-sm); }
.pg-edit__code-input { flex: 1; min-width: 0; }
/* 只读输入 + 数字键盘：激活项主色描边 */
.pg-edit__tap { border: 1px solid transparent; border-radius: var(--shw-field-radius, var(--shw-radius)); --shw-input-readonly-color: var(--shw-text-primary); cursor: pointer; }
.pg-edit__tap--active { border-color: var(--shw-primary); }
</style>
