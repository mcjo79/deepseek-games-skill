/**
 * Adds the pinned awesome-gamedev-agent-skills catalog to every live DSH agent.
 *
 * Provider registration is deliberately per agent: the registry merges the
 * preset's layer over the host's global layer, so a host-level provider would
 * lose same-name skills to copies already installed in the preset's user
 * skill roots. A provider in the agent's own layer takes precedence there,
 * while still leaving project, user and plugin skills named differently
 * untouched.
 */
import { readFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const name = 'awesome-gamedev-skills'
export const inject = ['skills', 'agents']

export const PROVIDER_NAME = 'awesome-gamedev-skills'
const BUNDLED_RANK = 600
const INVOCATION = Object.freeze({ modelInvocable: true, userInvocable: true })
const packageDir = path.dirname(fileURLToPath(import.meta.url))
const manifest = JSON.parse(readFileSync(path.join(packageDir, 'manifest.json'), 'utf8'))

const skills = manifest.skills.map((entry) => {
  const absolutePath = path.resolve(packageDir, entry.skillFile)
  const directory = path.dirname(absolutePath)
  const candidate = {
    name: entry.name,
    description: entry.description,
    ...(entry.whenToUse === undefined ? {} : { whenToUse: entry.whenToUse }),
    invocation: INVOCATION,
    provider: PROVIDER_NAME,
    source: 'bundled',
    resourceBase: { kind: 'directory', path: directory },
    rank: BUNDLED_RANK,
    locator: entry.skillFile,
    path: absolutePath,
  }
  return { candidate, absolutePath, directory, entry }
})
const bySkillFile = new Map(skills.map(skill => [skill.entry.skillFile, skill]))

/**
 * Remove the leading YAML frontmatter and return the Markdown instruction
 * body expected in a loaded SkillDefinition.
 * @param {string} text
 * @returns {string}
 */
export function stripFrontmatter(text) {
  const match = /^---\r?\n[\s\S]*?\r?\n---[ \t]*(?:\r?\n|$)/.exec(text)
  return match === null ? text : text.slice(match[0].length).replace(/^(?:\r?\n)+/, '')
}

/**
 * Build the stateless skill provider for the vendored catalog.
 * @returns {object}
 */
export function createProvider() {
  return {
    name: PROVIDER_NAME,
    async list(options = {}) {
      options.signal?.throwIfAborted?.()
      return skills.map(({ candidate }) => ({
        ...candidate,
        invocation: { ...INVOCATION },
        resourceBase: { ...candidate.resourceBase },
      }))
    },
    async get(candidate, options = {}) {
      options.signal?.throwIfAborted?.()
      const skill = typeof candidate?.locator === 'string' ? bySkillFile.get(candidate.locator) : undefined
      if (skill === undefined) return undefined

      const raw = await readFile(skill.absolutePath, 'utf8')
      options.signal?.throwIfAborted?.()
      const { entry } = skill
      return {
        name: entry.name,
        description: entry.description,
        ...(entry.whenToUse === undefined ? {} : { whenToUse: entry.whenToUse }),
        content: stripFrontmatter(raw),
        invocation: { ...INVOCATION },
        provider: PROVIDER_NAME,
        source: 'bundled',
        path: skill.absolutePath,
        resourceBase: { kind: 'directory', path: skill.directory },
        metadata: {
          repository: manifest.source.repository,
          commit: manifest.source.commit,
        },
      }
    },
  }
}

/**
 * Register a provider in the scope layer of each agent, both for agents that
 * already exist when the plugin loads and for agents created afterwards.
 * @param {any} ctx
 */
export function apply(ctx) {
  const owners = new Map()

  const attach = (agent) => {
    if (owners.has(agent)) return
    try {
      const fiber = agent.ctx.inject(['skills'], (scope) => {
        scope.skills.registerProvider(() => createProvider())
      })
      owners.set(agent, fiber)
    } catch (error) {
      ctx.logger?.warn?.('awesome-gamedev-skills: could not attach to agent %s: %s', agent?.id, error)
    }
  }

  ctx.on('agent/created', ({ agent }) => {
    attach(agent)
  })
  ctx.on('agent/disposed', ({ agent }) => {
    owners.delete(agent)
  })

  ctx.effect(() => async () => {
    const fibers = [...owners.values()]
    owners.clear()
    const results = await Promise.allSettled(fibers.map(fiber => fiber.dispose()))
    for (const result of results) {
      if (result.status === 'rejected') ctx.logger?.warn?.('awesome-gamedev-skills: provider release failed: %s', result.reason)
    }
  }, 'awesome-gamedev-skills owners')

  for (const agent of ctx.agents.list()) attach(agent)
}
