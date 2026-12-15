import test from 'node:test'
import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { fileURLToPath } from 'node:url'

const directory = path.dirname(fileURLToPath(import.meta.url))
const clientFile = path.join(directory, '..', 'client.js')

test('the Client factory registers one global panel and its sidebar entry', async () => {
  const source = await fs.readFile(clientFile, 'utf8')
  let loaded
  const sandbox = {
    window: {
      __ModuleLoader__: {
        load(configuration) {
          loaded = configuration
        },
      },
    },
    console,
  }
  vm.runInNewContext(source, sandbox, { filename: clientFile })
  assert.equal(loaded.id, 'dsh-project-files')

  const React = {
    createElement: (...args) => ({ type: args[0], props: args[1], children: args.slice(2) }),
    Fragment: Symbol('Fragment'),
    useState: value => [typeof value === 'function' ? value() : value, () => {}],
    useEffect: () => {},
    useRef: value => ({ current: value }),
    useCallback: callback => callback,
    useMemo: callback => callback(),
  }
  const plugin = loaded.factory(() => React)
  assert.deepEqual(Array.from(plugin.inject), ['slots', 'locale', 'connection'])

  const registrations = []
  const localeRegistrations = []
  let rpcCall = null
  let reconnects = 0
  const ctx = {
    effect: (callback) => {
      callback()
      return () => {}
    },
    locale: {
      register: (namespace, dictionaries) => {
        localeRegistrations.push({ namespace, dictionaries })
        return () => {}
      },
      bind: () => key => key,
    },
    connection: {
      reconnect: () => { reconnects += 1 },
      rpc: {
        call: async (...args) => {
          rpcCall = args
          return { ok: true, value: {} }
        },
      },
    },
    slots: {
      inject: (_name, callback) => {
        callback()
        return () => {}
      },
      register: (options, component) => {
        registrations.push({ options, component })
        return () => {}
      },
    },
  }

  plugin.apply(ctx)

  assert.equal(localeRegistrations.length, 1)
  assert.equal(localeRegistrations[0].namespace, 'projectFiles')
  assert.equal(typeof localeRegistrations[0].dictionaries.zh.nav, 'string')
  assert.equal(typeof localeRegistrations[0].dictionaries.en.nav, 'string')

  const main = registrations.find(entry => entry.options.name === 'main')
  const sidebar = registrations.find(entry => entry.options.name === 'sidebar.panellist')
  assert.equal(main.options.key, 'project-files')
  assert.equal(main.options.locale, 'projectFiles')
  assert.equal(typeof main.component, 'function')
  assert.equal(sidebar.options.id, 'project-files')
  assert.equal(sidebar.options.order, 30)
  assert.equal(sidebar.options.label(), 'nav')
  assert.equal(typeof sidebar.component, 'function')

  const face = main.options.inject()
  await face.call('list', {}, undefined)
  assert.equal(rpcCall[0], '/dsh-project-files')
  assert.equal(rpcCall[1], 'list')
  face.reconnect()
  assert.equal(reconnects, 1)
  assert.equal(typeof localeRegistrations[0].dictionaries.zh.tabSessions, 'string')
  assert.equal(typeof localeRegistrations[0].dictionaries.en.tabSessions, 'string')
})
