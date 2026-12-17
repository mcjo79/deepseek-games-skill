#!/usr/bin/env node
import { readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const packageDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const upstreamDir = path.join(packageDir, 'upstream')
const skillsDir = path.join(upstreamDir, 'skills')

/**
 * Read the YAML frontmatter fields this catalog needs. Block scalars (the
 * Unity descriptions use `>-`) and ordinary scalars are supported; nested
 * maps and lists (metadata, required_packages, allowed-tools) are skipped.
 */
function parseFrontmatter(text, file) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(text)
  if (!match) throw new Error(`Missing YAML frontmatter in ${file}`)

  const lines = match[1].split(/\r?\n/)
  const fields = {}
  let index = 0

  while (index < lines.length) {
    const line = lines[index]
    if (line.trim() === '' || /^\s*#/.test(line) || /^[ \t]/.test(line)) {
      index += 1
      continue
    }

    const property = /^([A-Za-z0-9_-]+):[ \t]*(.*)$/.exec(line)
    if (!property) throw new Error(`Unsupported frontmatter line in ${file}: ${line}`)

    const [, key, rawValue] = property
    index += 1

    if (/^[>|][+-]?[ \t]*$/.test(rawValue)) {
      const folded = rawValue[0] === '>'
      const block = []
      while (index < lines.length) {
        const next = lines[index]
        if (next.trim() !== '' && !/^[ \t]/.test(next)) break
        block.push(next)
        index += 1
      }
      while (block.length > 0 && block.at(-1).trim() === '') block.pop()

      const indents = block.filter(line => line.trim() !== '').map(line => /^[ ]*/.exec(line)[0].length)
      const indent = indents.length > 0 ? Math.min(...indents) : 0
      const stripped = block.map(line => line.trim() === '' ? '' : line.slice(indent).replace(/[ \t]+$/, ''))

      if (!folded) {
        fields[key] = stripped.join('\n').trim()
        continue
      }

      const paragraphs = []
      let paragraph = []
      for (const contentLine of stripped) {
        if (contentLine === '') {
          if (paragraph.length > 0) paragraphs.push(paragraph.join(' '))
          paragraph = []
        } else {
          paragraph.push(contentLine)
        }
      }
      if (paragraph.length > 0) paragraphs.push(paragraph.join(' '))
      fields[key] = paragraphs.join('\n').trim()
      continue
    }

    if (rawValue.trim() === '') {
      // Skip the nested mapping or list that belongs to this top-level key.
      while (index < lines.length && (lines[index].trim() === '' || /^[ \t]/.test(lines[index]))) index += 1
      fields[key] = ''
      continue
    }

    let value = rawValue.trim()
    if (value.length >= 2 && value.startsWith('"') && value.endsWith('"')) {
      try {
        value = JSON.parse(value)
      } catch {
        // Keep the raw text; the caller validates whether it is usable.
      }
    } else if (value.length >= 2 && value.startsWith("'") && value.endsWith("'")) {
      value = value.slice(1, -1).replaceAll("''", "'")
    }
    fields[key] = value
  }

  return fields
}

const pin = JSON.parse(await readFile(path.join(packageDir, 'upstream-pin.json'), 'utf8'))
const directories = (await readdir(skillsDir, { withFileTypes: true }))
  .filter(entry => entry.isDirectory())
  .sort((left, right) => left.name.localeCompare(right.name))

const skills = []
const seen = new Set()
for (const directory of directories) {
  const relative = `upstream/skills/${directory.name}/SKILL.md`
  const fields = parseFrontmatter(await readFile(path.join(packageDir, relative), 'utf8'), relative)
  const name = typeof fields.name === 'string' ? fields.name.trim() : ''
  const description = typeof fields.description === 'string' ? fields.description.trim() : ''

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) throw new Error(`Invalid skill name "${name}" in ${relative}`)
  if (name !== directory.name) throw new Error(`Skill name "${name}" does not match its directory "${directory.name}" in ${relative}`)
  if (description === '') throw new Error(`Empty description in ${relative}`)
  if (seen.has(name)) throw new Error(`Duplicate skill name "${name}" in ${relative}`)
  seen.add(name)
  skills.push({ name, description, category: 'threejs', skillFile: relative })
}

skills.sort((left, right) => left.name.localeCompare(right.name, 'en'))

const manifest = {
  schemaVersion: 1,
  source: {
    repository: pin.repository,
    url: pin.url,
    commit: pin.commit,
    capturedAt: pin.capturedAt,
    license: pin.license,
    licenseFile: 'upstream/LICENSE',
    noticeFile: 'upstream/THIRD_PARTY_NOTICES.md',
  },
  count: skills.length,
  skills,
}

await writeFile(path.join(packageDir, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8')
console.log(`Wrote manifest.json: ${skills.length} skills from ${pin.repository}@${pin.commit.slice(0, 12)}`)
