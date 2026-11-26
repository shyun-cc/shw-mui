// Pure mock verification of the real component scripts and RemoteSearch.
// No browser, WeChat runtime, network, generated assets, or production data.
// node tools/mock-remote-picker.mjs --expect-bug
// node tools/mock-remote-picker.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import vm from 'node:vm'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const root = new URL('../', import.meta.url)
const refIndex = process.argv.indexOf('--ref')
const sourceRef = refIndex < 0 ? null : process.argv[refIndex + 1]
if (refIndex >= 0 && !sourceRef) throw new Error('--ref requires a commit')
const read = (path) => sourceRef
  ? execFileSync('git', ['show', `${sourceRef}:${path}`], { cwd: fileURLToPath(root), encoding: 'utf8' })
  : readFileSync(new URL(path, root), 'utf8')
const expectBug = process.argv.includes('--expect-bug')
const flush = async () => { for (let i = 0; i < 12; i++) await Promise.resolve() }
const item = (id) => ({ id, name: `name-${id}` })
function deferred() {
  let resolve, reject
  const promise = new Promise((yes, no) => { resolve = yes; reject = no })
  return { promise, resolve, reject }
}
function evaluate(source, filename, imports = {}, globals = {}) {
  const module = { exports: {} }
  const js = ts.transpileModule(source, {
    fileName: filename,
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText
  const context = vm.createContext({
    module, exports: module.exports, Promise, setTimeout, clearTimeout,
    require(name) {
      if (Object.hasOwn(imports, name)) return imports[name]
      throw new Error(`Unexpected dependency: ${name}`)
    },
    ...globals,
  })
  new vm.Script(js, { filename }).runInContext(context)
  return module.exports
}
const core = evaluate(read('packages/core/src/remote.ts'), 'remote.ts')

function makeWeapp(initial = null) {
  let definition
  evaluate(read('packages/weapp/src/remote-picker/index.ts'), 'weapp-remote-picker.ts', {
    '../core/index': core,
  }, { Component(value) { definition = value } })
  const data = Object.fromEntries(Object.entries(definition.properties).map(([key, prop]) => [key, prop.value]))
  Object.assign(data, structuredClone(definition.data), { value: initial, autoload: false })
  let writes = 0
  const instance = {
    data, properties: data,
    setData(patch) {
      writes++
      Object.assign(data, patch)
      for (const [keys, observer] of Object.entries(definition.observers)) {
        const names = keys.split(',').map((key) => key.trim())
        if (names.some((key) => Object.hasOwn(patch, key))) observer.call(instance, ...names.map((key) => data[key]))
      }
    },
    triggerEvent() {},
  }
  Object.assign(instance, definition.methods)
  definition.lifetimes.created.call(instance)
  for (const [keys, observer] of Object.entries(definition.observers)) {
    observer.call(instance, ...keys.split(',').map((key) => data[key.trim()]))
  }
  definition.lifetimes.attached.call(instance)
  return {
    inject: (fn) => instance.setFetchFn(fn),
    value: async (value) => { instance.setData({ value }); await flush() },
    display: () => data.display,
    retry: () => instance.retry(),
    detach: () => definition.lifetimes.detached.call(instance),
    writes: () => writes,
    error: () => data.error,
  }
}

function makeH5Factory() {
  const requireH5 = createRequire(new URL('packages/h5/package.json', root))
  const vue = requireH5('vue')
  const { parse, compileScript } = requireH5('vue/compiler-sfc')
  const { descriptor } = parse(read('packages/h5/src/components/remote-picker/RemotePicker.vue'))
  const script = compileScript(descriptor, { id: 'mock-remote-picker' })
  const imports = { vue, '@shwkj/shw-mui-core': core }
  for (const match of script.content.matchAll(/from ['"]([^'"]+\.vue)['"]/g)) imports[match[1]] = {}
  const component = evaluate(script.content, 'h5-remote-picker.ts', imports).default
  // Renderless custom renderer: exercise real setup/watch/lifecycle logic without DOM.
  component.render = () => null
  const renderer = vue.createRenderer({
    createElement: () => ({}), createText: () => ({}), createComment: () => ({}),
    insert() {}, remove() {}, setText() {}, setElementText() {}, patchProp() {},
    parentNode: () => null, nextSibling: () => null,
  })
  return function makeH5(initial = null) {
    const props = vue.reactive({ modelValue: initial, fetchFn: undefined, autoload: false })
    const app = renderer.createApp({ render: () => vue.h(component, props) })
    app.mount({})
    const instance = app._instance.subTree.component
    const setup = instance.setupState
    return {
      inject: async (fn) => { props.fetchFn = fn; await vue.nextTick(); await flush() },
      value: async (value) => { props.modelValue = value; await vue.nextTick(); await flush() },
      display: () => setup.display,
      retry: () => setup.search.load(),
      detach: () => app.unmount(),
      // RemoteSearch replaces its state object on every update, so identity
      // detects late writes even after all component effects are stopped.
      writes: () => setup.state,
      error: () => setup.state.error,
    }
  }
}

async function verify(platform, make) {
  // Essential reproduction: injection with null, then async selected ID, popup unopened.
  let calls = []
  let c = make()
  try {
    await c.inject(async (url, params) => { calls.push({ url, ...params }); return [item(params.selectedId)] })
    await c.value('restored')
    if (expectBug) {
      assert.equal(calls.length, 0, `${platform}: old implementation must make zero requests`)
      assert.equal(c.display(), '', `${platform}: old implementation must leave display empty`)
      console.log(`${platform}: BUG REPRODUCED, calls=0, display="" after async value restore`)
      return
    }
    assert.equal(calls.length, 1, `${platform}: async value should request without opening popup`)
    assert.equal(calls[0].selectedId, 'restored')
    assert.equal(calls[0].keyword, '')
    assert.equal(c.display(), 'name-restored')
    await c.value(null)
    assert.equal(c.display(), '')
    assert.equal(calls.length, 1, `${platform}: null must not request`)
    await c.value(0)
    assert.equal(calls.at(-1).selectedId, 0, `${platform}: numeric zero is a valid ID`)
    assert.equal(c.display(), 'name-0')
    const count = calls.length
    await c.value(0)
    assert.equal(calls.length, count, `${platform}: same cached value must not re-request`)
    await c.value(null)
    await c.value(0)
    assert.equal(calls.length, count, `${platform}: known cached selection must not re-request`)
  } finally { c.detach() }

  // Value-before-injection is also supported; initial value may arrive before fetchFn.
  c = make('initial')
  try {
    calls = []
    await c.inject(async (_, params) => { calls.push(params.selectedId); return [item(params.selectedId)] })
    await flush()
    assert.equal(c.display(), 'name-initial', `${platform}: initial ID must resolve after injection`)
    assert.deepEqual(calls, ['initial'])
  } finally { c.detach() }

  // Value may arrive after mounting but before injection; no network without a fetcher.
  c = make()
  try {
    await c.value('before-fetch')
    assert.equal(c.display(), '')
    calls = []
    await c.inject(async (_, params) => { calls.push(params.selectedId); return [item(params.selectedId)] })
    await flush()
    assert.equal(c.display(), 'name-before-fetch')
    assert.deepEqual(calls, ['before-fetch'])
  } finally { c.detach() }

  // Repeated notifications while the same value request is pending must not duplicate it.
  c = make()
  const duplicate = deferred()
  try {
    let count = 0
    await c.inject(() => { count++; return duplicate.promise })
    await c.value('pending')
    await c.value('pending')
    assert.equal(count, 1)
    duplicate.resolve([item('pending')]); await flush()
    assert.equal(c.display(), 'name-pending')
  } finally { c.detach() }

  // Newer selection wins even if the earlier request settles last.
  c = make()
  const a = deferred(), b = deferred()
  try {
    await c.inject((_, params) => params.selectedId === 'A' ? a.promise : b.promise)
    await c.value('A')
    await c.value('B')
    b.resolve([item('B')]); await flush()
    assert.equal(c.display(), 'name-B')
    a.resolve([item('A')]); await flush()
    assert.equal(c.display(), 'name-B', `${platform}: late A must not replace B`)
  } finally { c.detach() }

  // Errors retain retry semantics and retry uses the current selected ID.
  c = make()
  try {
    let attempt = 0
    await c.inject(async (_, params) => {
      if (++attempt === 1) throw new Error('mock failure')
      return [item(params.selectedId)]
    })
    await c.value('retry')
    assert.equal(c.error(), true)
    await c.retry(); await flush()
    assert.equal(c.display(), 'name-retry')
    assert.equal(c.error(), false)
  } finally { c.detach() }

  // Pending completion after detach/unmount must not write state.
  c = make()
  const pending = deferred()
  await c.inject(() => pending.promise)
  await c.value('detached')
  c.detach()
  const writes = c.writes()
  pending.resolve([item('detached')]); await flush()
  assert.equal(c.writes(), writes, `${platform}: detached completion must not write state`)
  console.log(`${platform}: PASS async restore, initial value, null/0, cache, A/B race, retry, disposal`)
}

await verify('weapp', makeWeapp)
await verify('h5', makeH5Factory())
console.log(`SOURCE ${sourceRef ?? "working tree"}; autoload=false; no popup opened`)
console.log(`PASS (${expectBug ? 'expected bug reproduction' : 'fixed behavior'}); pure mocks only`)
