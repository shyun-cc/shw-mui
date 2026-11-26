import { addUnit } from '../common/unit'
Component({
 options: { virtualHost: true, styleIsolation: 'apply-shared' },
 properties: { percentage: Number, showText: { type: Boolean, value: true }, text: String, color: String, trackColor: String, strokeWidth: { type: null, value: 'var(--shw-space-sm)' } },
 data: { percent: 0, trackStyle: '', fillStyle: '' },
 observers: { 'percentage, color, trackColor, strokeWidth'() { this.update() } }, lifetimes: { attached() { this.update() } },
 methods: { update() { const p = this.properties, percent = Number.isFinite(Number(p.percentage)) ? Math.round(Math.max(0, Math.min(100, Number(p.percentage))) * 100) / 100 : 0; this.setData({ percent, trackStyle: `height:${addUnit(p.strokeWidth)};${p.trackColor ? 'background:' + p.trackColor : ''}`, fillStyle: `width:${percent}%;${p.color ? 'background:' + p.color : ''}` }) } },
})
