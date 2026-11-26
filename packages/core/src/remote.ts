/** RemotePicker 远程加载状态（两端共享）。 */
export interface RemoteState<T> {
  options: T[]
  loading: boolean
  error: boolean
  keyword: string
  /** 当前 options 对应的关键词；null 表示尚未成功加载 */
  loadedKeyword: string | null
}

export interface RemoteSearchOptions<T> {
  /** 按关键词请求；由端组件组装业务参数后调用 fetchFn */
  request: (keyword: string) => Promise<T[]>
  debounceMs: number
  onChange: (state: RemoteState<T>) => void
}

/**
 * 远程搜索状态机：关键词防抖、过期响应丢弃（按请求序号）、失败状态与重试。
 * 行为规则见项目文档 shw-ui-comp-remote-picker。
 */
export class RemoteSearch<T> {
  private state: RemoteState<T> = { options: [], loading: false, error: false, keyword: '', loadedKeyword: null }
  private seq = 0
  private timer: ReturnType<typeof setTimeout> | null = null

  constructor(private readonly opts: RemoteSearchOptions<T>) {}

  get current(): RemoteState<T> {
    return this.state
  }

  private set(patch: Partial<RemoteState<T>>) {
    this.state = { ...this.state, ...patch }
    this.opts.onChange(this.state)
  }

  private cancelTimer() {
    if (this.timer) {
      clearTimeout(this.timer)
      this.timer = null
    }
  }

  /** 输入关键词：防抖后请求 */
  setKeyword(keyword: string) {
    if (keyword === this.state.keyword) return
    this.set({ keyword })
    this.cancelTimer()
    this.timer = setTimeout(() => {
      this.timer = null
      void this.load()
    }, this.opts.debounceMs)
  }

  /** 立即按当前关键词请求；更早发出的请求结果被丢弃 */
  async load(): Promise<void> {
    this.cancelTimer()
    const id = ++this.seq
    const keyword = this.state.keyword
    this.set({ loading: true, error: false })
    try {
      const data = await this.opts.request(keyword)
      if (id !== this.seq) return
      this.set({ options: Array.isArray(data) ? data : [], loading: false, loadedKeyword: keyword })
    } catch {
      if (id !== this.seq) return
      this.set({ options: [], loading: false, error: true })
    }
  }

  /** 关闭弹层时清空关键词（不发请求） */
  resetKeyword() {
    this.cancelTimer()
    if (this.state.keyword) this.set({ keyword: '' })
  }

  /** 打开弹层时是否需要加载首屏（规格交互规则 2） */
  needsInitialLoad(): boolean {
    return !this.state.loading && (this.state.loadedKeyword === null || this.state.loadedKeyword !== '' || this.state.error || this.state.options.length === 0)
  }

  dispose() {
    this.cancelTimer()
    this.seq++
  }
}
