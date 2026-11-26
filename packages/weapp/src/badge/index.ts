Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared' },
  externalClasses: ['custom-class'],
  properties: {
    content: { type: null, value: '' },
    dot: { type: Boolean, value: false },
    max: { type: Number, value: -1 },
    showZero: { type: Boolean, value: true },
    color: { type: String, value: '' },
    standalone: { type: Boolean, value: false },
  },
  data: { text: '', visible: false },
  observers: {
    'content, dot, max, showZero'() { this.compute() },
  },
  lifetimes: { attached() { this.compute() } },
  methods: {
    compute() {
      const { content, dot, max, showZero } = this.data as unknown as { content: number | string; dot: boolean; max: number; showZero: boolean }
      const empty = content === '' || content === null || content === undefined
      const zero = !empty && Number(content) === 0
      const visible = dot || (!empty && !(zero && !showZero))
      const text = typeof content === 'number' && max >= 0 && content > max ? `${max}+` : empty ? '' : String(content)
      this.setData({ visible, text })
    },
  },
})
