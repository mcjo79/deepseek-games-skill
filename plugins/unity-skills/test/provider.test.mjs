import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { PROVIDER_NAME, apply, createProvider, stripFrontmatter } from '../index.js'

const packageDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const manifest = JSON.parse(readFileSync(path.join(packageDir, 'manifest.json'), 'utf8'))
const pin = JSON.parse(readFileSync(path.join(packageDir, 'upstream-pin.json'), 'utf8'))

function findFiles(directory, suffix) {
  const found = []
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name)
    if (entry.isDirectory()) found.push(...findFiles(absolute, suffix))
    else if (entry.isFile() && entry.name.endsWith(suffix)) found.push(absolute)
  }
  return found
}

test('the manifest describes the pinned Unity skills catalog', () => {
  assert.equal(manifest.schemaVersion, 1)
  assert.equal(manifest.count, manifest.skills.length)
  assert.equal(manifest.skills.length, 37)
  assert.equal(manifest.source.repository, 'Unity-Technologies/skills')
  assert.equal(manifest.source.commit, pin.commit)
  assert.equal(manifest.source.license, 'Unity Companion License')
  assert.ok(existsSync(path.join(packageDir, manifest.source.licenseFile)))
  assert.equal(new Set(manifest.skills.map(skill => skill.name)).size, 37)
  for (const expected of ['unity-cli', 'unity-pipeline', 'create-ui', 'light-scene', 'build-gtk']) {
    assert.ok(manifest.skills.some(skill => skill.name === expected))
  }

  const upstreamDirs = readdirSync(path.join(packageDir, 'upstream', 'skills'), { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry => entry.name)
    .sort()
  assert.deepEqual(manifest.skills.map(skill => skill.name).sort(), upstreamDirs)

  for (const skill of manifest.skills) {
    assert.match(skill.name, /^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    assert.ok(skill.description.length > 50, `${skill.name} has a description`)
    assert.equal(skill.skillFile, `upstream/skills/${skill.name}/SKILL.md`)
    assert.ok(existsSync(path.join(packageDir, skill.skillFile)), `${skill.skillFile} exists`)
  }
})

test('localized metadata points to valid one-image detail documents', () => {
  for (const locale of ['en', 'fr']) {
    const meta = JSON.parse(readFileSync(path.join(packageDir, 'locale', `${locale}.json`), 'utf8')).meta
    assert.equal(meta.detail, locale === 'en' ? 'docs/DETAIL.md' : 'docs/DETAIL.fr.md')
    const lines = readFileSync(path.join(packageDir, meta.detail), 'utf8').trimEnd().split(/\r?\n/)
    assert.equal(lines.length, 1)
    assert.match(lines[0], /^!\[[^\]]+\]\(preview\.svg\)$/)
    assert.ok(existsSync(path.join(packageDir, 'docs', 'preview.svg')))
  }
  const preview = readFileSync(path.join(packageDir, 'docs', 'preview.svg'), 'utf8')
  assert.match(preview, /width="640" height="300"/)
  assert.doesNotMatch(preview, /<(?:text|style|script|image|foreignObject)\b/)
})

test('the provider lists all 37 skills and loads each complete body', async () => {
  const provider = createProvider()
  assert.equal(provider.name, PROVIDER_NAME)
  const candidates = await provider.list()
  assert.equal(candidates.length, 37)
  assert.equal(new Set(candidates.map(candidate => candidate.name)).size, 37)

  for (const candidate of candidates) {
    assert.equal(candidate.provider, PROVIDER_NAME)
    assert.equal(candidate.source, 'bundled')
    assert.equal(candidate.rank, 600)
    assert.deepEqual(candidate.invocation, { modelInvocable: true, userInvocable: true })
    assert.equal(candidate.resourceBase.kind, 'directory')
    assert.ok(existsSync(candidate.resourceBase.path))
    assert.ok(existsSync(candidate.path))

    const definition = await provider.get(candidate)
    assert.ok(definition, `${candidate.name} loads`)
    assert.equal(definition.name, candidate.name)
    assert.equal(definition.description, candidate.description)
    assert.equal(definition.provider, PROVIDER_NAME)
    assert.equal(definition.resourceBase.path, candidate.resourceBase.path)
    assert.deepEqual(definition.metadata, {
      repository: manifest.source.repository,
      commit: manifest.source.commit,
    })
    assert.ok(definition.content.length > 1000, `${candidate.name} has a body`)
    assert.doesNotMatch(definition.content, /^---\r?\n/)
    assert.doesNotMatch(definition.content, /\nname: [a-z-]+\n/)
    assert.equal(definition.content, stripFrontmatter(readFileSync(candidate.path, 'utf8')))
  }
})

test('relative Markdown links in every Unity skill and reference resolve inside its bundle', () => {
  const checked = new Set()
  for (const skill of manifest.skills) {
    const directory = path.dirname(path.join(packageDir, skill.skillFile))
    for (const file of findFiles(directory, '.md')) {
      const text = readFileSync(file, 'utf8')
      for (const match of text.matchAll(/\]\(([^)]+)\)/g)) {
        let target = match[1].trim()
        if (/^(?:https?:|mailto:|#)/.test(target) || target.startsWith('<')) continue
        target = target.split('#')[0]
        if (target === '') continue
        const resolved = path.resolve(path.dirname(file), target)
        assert.ok(existsSync(resolved), `${path.relative(packageDir, file)} -> ${match[1]} does not exist`)
        checked.add(resolved)
      }
    }
  }
  assert.ok(checked.size > 50, `the bundle's relative references were exercised (${checked.size})`)
})

test('frontmatter removal and unknown or aborted lookups are safe', async () => {
  assert.equal(stripFrontmatter('---\nname: x\n---\n\n# X\n'), '# X\n')
  assert.equal(stripFrontmatter('# X\n'), '# X\n')
  const provider = createProvider()
  assert.equal(await provider.get({ locator: 'missing/SKILL.md' }), undefined)
  assert.equal(await provider.get({}), undefined)

  const controller = new AbortController()
  controller.abort(new Error('cancelled'))
  await assert.rejects(() => provider.list({ signal: controller.signal }), /cancelled/)
  await assert.rejects(() => provider.get({ locator: 'x' }, { signal: controller.signal }), /cancelled/)
})

function createEffectHost() {
  const cleanups = new Set()
  return {
    effect(create) {
      const cleanup = create()
      let disposed = false
      const dispose = async () => {
        if (disposed) return
        disposed = true
        cleanups.delete(dispose)
        if (typeof cleanup === 'function') await cleanup()
      }
      cleanups.add(dispose)
      return dispose
    },
    async disposeAll() {
      for (const dispose of [...cleanups]) await dispose()
    },
  }
}

function createAgent(id) {
  const providers = new Map()
  const fibers = []
  return {
    id,
    providers,
    fibers,
    ctx: {
      inject(dependencies, callback) {
        assert.deepEqual(dependencies, ['skills'])
        const cleanups = []
        const scope = {
          skills: {
            registerProvider(create) {
              const provider = create({ signal: new AbortController().signal, invalidate() {} })
              assert.ok(!providers.has(provider.name), 'provider names are unique in one layer')
              providers.set(provider.name, provider)
              const cleanup = () => {
                if (providers.get(provider.name) === provider) providers.delete(provider.name)
              }
              cleanups.push(cleanup)
              return cleanup
            },
          },
        }
        callback(scope)
        let disposed = false
        const fiber = {
          async dispose() {
            if (disposed) return
            disposed = true
            for (const cleanup of cleanups) cleanup()
          },
        }
        fibers.push(fiber)
        return fiber
      },
    },
    async dispose() {
      for (const fiber of [...fibers]) await fiber.dispose()
    },
  }
}

function createPluginContext(agents) {
  const rootEffects = createEffectHost()
  const listeners = new Map()
  const warnings = []
  return {
    rootEffects,
    warnings,
    listeners,
    ctx: {
      logger: { info() {}, warn(...args) { warnings.push(args) } },
      agents: { list: () => [...agents] },
      effect: rootEffects.effect,
      on(event, listener) {
        listeners.set(event, listener)
        return () => listeners.delete(event)
      },
    },
  }
}

test('the provider attaches to existing and new agents and releases on unload', async () => {
  const existing = createAgent('existing')
  const agents = [existing]
  const plugin = createPluginContext(agents)

  apply(plugin.ctx)
  assert.equal(existing.providers.get(PROVIDER_NAME)?.name, PROVIDER_NAME)
  assert.equal((await existing.providers.get(PROVIDER_NAME).list()).length, 37)

  const created = createAgent('created')
  agents.push(created)
  plugin.listeners.get('agent/created')({ agent: created })
  plugin.listeners.get('agent/created')({ agent: created })
  assert.equal(created.providers.size, 1)
  assert.equal(created.fibers.length, 1)

  await plugin.rootEffects.disposeAll()
  assert.equal(existing.providers.size, 0)
  assert.equal(created.providers.size, 0)
  assert.equal(plugin.warnings.length, 0)
})

test('agent disposal releases its provider and later reattachment works', async () => {
  const agent = createAgent('one')
  const plugin = createPluginContext([agent])
  apply(plugin.ctx)
  assert.equal(agent.providers.size, 1)
  await agent.dispose()
  plugin.listeners.get('agent/disposed')({ agent })
  assert.equal(agent.providers.size, 0)
  plugin.listeners.get('agent/created')({ agent })
  assert.equal(agent.providers.size, 1)
  await plugin.rootEffects.disposeAll()
  assert.equal(agent.providers.size, 0)
})
