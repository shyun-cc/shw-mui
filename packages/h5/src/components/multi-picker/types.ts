import type { MultiPickerOption } from '@shwkj/shw-mui-core'

export interface MultiPickerProps {
  modelValue?: (string | number)[]
  options?: MultiPickerOption[]
  labelKey?: string
  subLabelKey?: string
  title?: string
  label?: string
  labelInline?: boolean
  placeholder?: string
  displayMode?: 'count' | 'tags'
  searchable?: boolean
  disabled?: boolean
  loading?: boolean
  showSelectAll?: boolean
  emptyText?: string
  noMatchText?: string
  showCancel?: boolean
  cancelText?: string
  confirmText?: string
  safeAreaInsetBottom?: boolean
  zIndex?: number
}
