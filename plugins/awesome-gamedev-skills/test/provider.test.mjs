import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import {
  PROVIDER_NAME,
  apply,
  createProvider,
  stripFrontmatter,
} from '../index.js'

const packageDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const manifest = JSON.parse(readFileSync(path.join(packageDir, 'manifest.json'), 'utf8'))
const pin = JSON.parse(readFileSync(path.join(packageDir, 'upstream-pin.json'), 'utf8'))

test('the manifest describes the pinned, complete upstream catalog', () => {
  assert.equal(manifest.schemaVersion, 1)
  assert.equal(manifest.count, manifest.skills.length)
  assert.equal(manifest.skills.length, 83)
  assert.equal(manifest.source.repository, 'gamedev-skills/awesome-gamedev-agent-skills')
  assert.equal(manifest.source.commit, pin.commit)
  assert.match(manifest.source.commit, /^[0-9a-f]{40}$/)
  assert.equal(manifest.source.license, 'Apache-2.0')
  assert.ok(existsSync(path.join(packageDir, manifest.source.licenseFile)))
  assert.ok(existsSync(path.join(packageDir, manifest.source.noticeFile)))

  const names = manifest.skills.map(skill => skill.name)
  assert.equal(new Set(names).size, 83)
  assert.ok(names.includes('router'))
  assert.ok(names.includes('game-loop'))
  assert.ok(names.includes('game-visuals'))
  assert.ok(names.includes('web-game-playtest'))
  for (const skill of manifest.skills) {
    assert.match(skill.name, /^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    assert.ok(skill.description.length > 80, `${skill.name} has a description`)
    assert.match(skill.skillFile, /^upstream\/(?:router|skills\/[^/]+\/[^/]+)\/SKILL\.md$/)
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

test('the provider lists every skill with packaged paths and reads each body', async () => {
  const provider = createProvider()
  assert.equal(provider.name, PROVIDER_NAME)

  const candidates = await provider.list()
  assert.equal(candidates.length, 83)
  assert.equal(new Set(candidates.map(candidate => candidate.name)).size, 83)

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
    assert.match(definition.content, /^# /)
    assert.equal(definition.content, stripFrontmatter(readFileSync(candidate.path, 'utf8')))
  }
})

test('frontmatter removal preserves the Markdown body', () => {
  const source = '---\nname: sample\ndescription: >\n  A sample skill\n---\n\n# Sample\n\nUse it.\n'
  assert.equal(stripFrontmatter(source), '# Sample\n\nUse it.\n')
  assert.equal(stripFrontmatter('# No frontmatter\n'), '# No frontmatter\n')
})

test('unknown candidates and aborted lookups are handled safely', async () => {
  const provider = createProvider()
  assert.equal(await provider.get({ locator: 'missing/SKILL.md' }), undefined)
  assert.equal(await provider.get({}), undefined)

  const controller = new AbortController()
  controller.abort(new Error('cancelled'))
  await assert.rejects(() => provider.list({ signal: controller.signal }), /cancelled/)
  await assert.rejects(() => provider.get({ locator: 'missing/SKILL.md' }, { signal: controller.signal }), /cancelled/)
})

function createEffectHost() {
  const cleanups = new Set()
  return {
    effect(create, _label) {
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

test('apply attaches existing and new agents, is idempotent, and releases on unload', async () => {
  const rootEffects = createEffectHost()
  const existing = createAgent('existing')
  const agents = [existing]
  const listeners = new Map()
  const warnings = []

  const ctx = {
    logger: {
      info() {},
      warn(...args) { warnings.push(args) },
    },
    agents: { list: () => [...agents] },
    effect: rootEffects.effect,
    on(event, listener) {
      listeners.set(event, listener)
      return () => listeners.delete(event)
    },
  }

  apply(ctx)
  assert.equal(existing.providers.get(PROVIDER_NAME)?.name, PROVIDER_NAME)
  assert.equal((await existing.providers.get(PROVIDER_NAME).list()).length, 83)

  const created = createAgent('created')
  agents.push(created)
  listeners.get('agent/created')({ agent: created })
  listeners.get('agent/created')({ agent: created })
  assert.equal(created.providers.get(PROVIDER_NAME)?.name, PROVIDER_NAME)
  assert.equal(created.providers.size, 1)
  assert.equal(created.fibers.length, 1)

  await rootEffects.disposeAll()
  assert.equal(existing.providers.size, 0, 'plugin unload removes the existing agent provider')
  assert.equal(created.providers.size, 0, 'plugin unload removes the new agent provider')
  assert.equal(warnings.length, 0)
})

test('an agent disposal releases only that agent and allows later reattachment', async () => {
  const rootEffects = createEffectHost()
  const agent = createAgent('one')
  const listeners = new Map()
  const ctx = {
    logger: { info() {}, warn() {} },
    agents: { list: () => [agent] },
    effect: rootEffects.effect,
    on(event, listener) {
      listeners.set(event, listener)
      return () => listeners.delete(event)
    },
  }

  apply(ctx)
  assert.equal(agent.providers.size, 1)
  await agent.dispose()
  listeners.get('agent/disposed')({ agent })
  assert.equal(agent.providers.size, 0)

  listeners.get('agent/created')({ agent })
  assert.equal(agent.providers.size, 1)
  await rootEffects.disposeAll()
  assert.equal(agent.providers.size, 0)
})
