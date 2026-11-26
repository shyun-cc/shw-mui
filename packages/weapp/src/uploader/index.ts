import { addUnit } from '../common/unit'
import { showToast } from '../feedback/api'
import { showImagePreview } from '../image-preview/api'
interface UploaderFile { url: string; status?: 'uploading' | 'done' | 'failed'; message?: string; isImage?: boolean; isVideo?: boolean; badge?: string }
interface UploaderPrivate { alive?: boolean }
Component({
 options: { virtualHost: true, styleIsolation: 'apply-shared', multipleSlots: true }, externalClasses: ['custom-class'],
 properties: { fileList: { type: Array, value: [] }, maxCount: { type: Number, value: 9 }, accept: { type: String, value: 'image' }, maxSize: { type: Number, value: 0 }, multiple: Boolean, disabled: Boolean, deletable: { type: Boolean, value: true }, previewSize: { type: null, value: '' as number | string | [number | string, number | string] }, badgeIndex: { type: Number, value: 0 }, useUploadSlot: Boolean, useBadgeSlot: Boolean, customStyle: String },
 data: { display: [] as Array<UploaderFile & { image: boolean }>, remaining: 9, style: '', choosing: false },
 observers: { 'fileList, maxCount, previewSize, customStyle'() { this.update() } },
 lifetimes: { attached() { (this as unknown as UploaderPrivate).alive = true; this.update() }, detached() { (this as unknown as UploaderPrivate).alive = false } },
 methods: {
  update() { this.setData({ display: (this.properties.fileList as UploaderFile[]).map(file => ({ ...file, image: file.isImage !== false && !file.isVideo })), remaining: Math.max(0, Math.floor(this.properties.maxCount) - this.properties.fileList.length), style: (Array.isArray(this.properties.previewSize) ? '--shw-uploader-preview-width:' + addUnit(this.properties.previewSize[0]) + ';--shw-uploader-preview-height:' + addUnit(this.properties.previewSize[1]) + ';' : this.properties.previewSize === '' ? '' : '--shw-uploader-preview-size:' + addUnit(this.properties.previewSize) + ';') + this.properties.customStyle }) },
  choose() {
   if (this.properties.disabled || this.data.choosing || !this.data.remaining) return
   this.setData({ choosing: true })
   const self = this as unknown as UploaderPrivate
   try { wx.chooseMedia({
    count: this.properties.multiple ? Math.min(9, this.data.remaining) : 1,
    mediaType: this.properties.accept === 'media' ? ['image', 'video'] : this.properties.accept === 'video' ? ['video'] : ['image'],
    success: result => {
     if (!self.alive || this.properties.disabled) return
     const files = result.tempFiles.map(file => ({ tempFilePath: file.tempFilePath, size: file.size, type: file.fileType ?? (result.type === 'video' || file.duration > 0 ? 'video' : 'image') }))
     const oversized = files.filter(file => this.properties.maxSize > 0 && file.size > this.properties.maxSize)
     if (oversized.length) this.triggerEvent('oversize', { files: oversized, reason: 'size' })
     const valid = files.filter(file => !oversized.includes(file)), remaining = Math.max(0, Math.floor(this.properties.maxCount) - this.properties.fileList.length)
     if (valid.length > remaining) this.triggerEvent('oversize', { files: valid.slice(remaining), reason: 'count' })
     if (valid.slice(0, remaining).length) this.triggerEvent('select', valid.slice(0, remaining))
    },
    fail: error => { if (self.alive && !error.errMsg.includes('cancel')) { showToast({ title: '选择失败' }); this.triggerEvent('select-error', error) } },
    complete: () => { if (self.alive) this.setData({ choosing: false }) },
   }) } catch (error) { this.setData({ choosing: false }); showToast({ title: '选择失败' }); this.triggerEvent('select-error', { message: String(error) }) }
  },
  remove(e: WechatMiniprogram.TouchEvent) { if (this.properties.disabled) return; const index = Number(e.currentTarget.dataset.index), file = this.properties.fileList[index]; if (!file) return; this.setData({ fileList: this.properties.fileList.filter((_, i) => i !== index) }); this.triggerEvent('delete', { file, index }) },
  preview(e: WechatMiniprogram.TouchEvent) {
   if (this.properties.disabled) return
   const index = Number(e.currentTarget.dataset.index), file = this.data.display[index]
   if (!file) return
   this.triggerEvent('click-preview', { file: this.properties.fileList[index], index })
   if (!file.image || !file.url) return
   void showImagePreview({ urls: this.data.display.filter(x => x.image && x.url).map(x => x.url), current: file.url }).catch(error => { showToast({ title: '预览失败' }); this.triggerEvent('preview-error', { message: String(error) }) })
  },
 },
})
