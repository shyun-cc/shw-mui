/** H5 导航适配器：默认基于 history/location，业务可替换为 vue-router（setNavigator）。 */
export interface ShwNavigator {
  canGoBack(): boolean
  back(): void
  reLaunch(url: string): void
}

let current: ShwNavigator = {
  canGoBack: () => typeof history !== 'undefined' && history.length > 1,
  back: () => history.back(),
  reLaunch: (url) => location.replace(url),
}

export function setNavigator(nav: Partial<ShwNavigator>) {
  current = { ...current, ...nav }
}
export function getNavigator(): ShwNavigator {
  return current
}
