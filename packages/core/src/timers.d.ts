// core 不依赖 DOM / Node 类型；H5 与微信运行时均提供全局定时器。
declare function setTimeout(handler: () => void, timeout?: number): unknown
declare function clearTimeout(id: unknown): void
