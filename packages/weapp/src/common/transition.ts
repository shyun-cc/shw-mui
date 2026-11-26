/**
 * 显隐过渡状态机（Overlay / Popup 共用）：
 * show=true → 渲染(inited) → 下一帧加 enter 类；show=false → 加 leave 类 → duration 后移除。
 */
export interface TransitionState { inited: boolean; display: boolean; phase: '' | 'enter' | 'leave' }

export function nextState(
  show: boolean,
  durationMs: number,
  setData: (s: Partial<TransitionState>) => void,
  done: (entered: boolean) => void,
): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined
  if (show) {
    setData({ inited: true, display: true, phase: '' })
    timer = setTimeout(() => {
      setData({ phase: 'enter' })
      timer = setTimeout(() => done(true), durationMs)
    }, 20)
  } else {
    setData({ phase: 'leave' })
    timer = setTimeout(() => {
      setData({ display: false, phase: '' })
      done(false)
    }, durationMs)
  }
  return () => timer && clearTimeout(timer)
}
