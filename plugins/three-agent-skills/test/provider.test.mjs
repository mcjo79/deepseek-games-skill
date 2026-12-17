import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { PROVIDER_NAME, apply, createProvider, stripFrontmatter } from '../index.js'

const packageDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const manifest = JSON.parse(readFileSync(path.join(packageDir, 'manifest.json'), 'utf8'))
const pin = JSON.parse(readFileSync(path.join(packageDir, 'upstream-pin.json'), 'utf8'))

test('the manifest describes the pinned three-agent-skills catalog', () => {
  assert.equal(manifest.schemaVersion, 1)
  assert.equal(manifest.count, manifest.skills.length)
  assert.equal(manifest.skills.length, 2)
  assert.equal(manifest.source.repository, 'emalorenzo/three-agent-skills')
  assert.equal(manifest.source.commit, pin.commit)
  assert.equal(manifest.source.license, 'MIT')
  assert.ok(existsSync(path.join(packageDir, manifest.source.licenseFile)))
  assert.ok(existsSync(path.join(packageDir, manifest.source.noticeFile)))
  assert.deepEqual(manifest.skills.map(skill => skill.name).sort(), ['r3f-best-practices', 'three-best-practices'])

  for (const skill of manifest.skills) {
    assert.match(skill.name, /^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    assert.ok(skill.description.length > 100, `${skill.name} has a description`)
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

test('both vendored skills and their rule references are complete', async () => {
  const provider = createProvider()
  assert.equal(provider.name, PROVIDER_NAME)
  const candidates = await provider.list()
  assert.equal(candidates.length, 2)

  for (const candidate of candidates) {
    assert.equal(candidate.provider, PROVIDER_NAME)
    assert.equal(candidate.source, 'bundled')
    assert.equal(candidate.rank, 600)
    assert.deepEqual(candidate.invocation, { modelInvocable: true, userInvocable: true })
    assert.ok(existsSync(path.join(candidate.resourceBase.path, 'rules')))
    assert.ok(existsSync(path.join(candidate.resourceBase.path, 'rules', '_sections.md')))

    const definition = await provider.get(candidate)
    assert.ok(definition)
    assert.equal(definition.name, candidate.name)
    assert.equal(definition.description, candidate.description)
    assert.equal(definition.provider, PROVIDER_NAME)
    assert.ok(definition.content.length > 5000)
    assert.doesNotMatch(definition.content, /^---\r?\n/)
    assert.match(definition.content, /^# /)
    assert.equal(definition.content, stripFrontmatter(readFileSync(candidate.path, 'utf8')))
  }
})

test('the upstream compiled guide referenced by the R3F skill resolves in the bundle', () => {
  const r3f = manifest.skills.find(skill => skill.name === 'r3f-best-practices')
  const skillDir = path.dirname(path.join(packageDir, r3f.skillFile))
  assert.ok(readFileSync(path.join(skillDir, 'SKILL.md'), 'utf8').includes('`../R3F_BEST_PRACTICES.md`'))
  const referenced = path.resolve(skillDir, '../R3F_BEST_PRACTICES.md')
  assert.ok(existsSync(referenced))
  assert.equal(readFileSync(referenced, 'utf8'), readFileSync(path.join(packageDir, 'upstream', 'R3F_BEST_PRACTICES.md'), 'utf8'))
  assert.ok(existsSync(path.resolve(skillDir, '../THREE_BEST_PRACTICES.md')))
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
  assert.equal((await existing.providers.get(PROVIDER_NAME).list()).length, 2)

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
