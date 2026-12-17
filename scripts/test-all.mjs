#!/usr/bin/env node
import { spawnSync } from 'node:child_process'
import { readdirSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const pluginsDir = path.join(root, 'plugins')
const expected = ['awesome-gamedev-skills', 'three-agent-skills', 'unity-skills']
const plugins = readdirSync(pluginsDir, { withFileTypes: true })
  .filter(entry => entry.isDirectory() && statSync(path.join(pluginsDir, entry.name, 'package.json')).isFile())
  .map(entry => entry.name)
  .sort()

if (JSON.stringify(plugins) !== JSON.stringify(expected)) {
  console.error(`Expected plugins ${expected.join(', ')}, found ${plugins.join(', ')}`)
  process.exit(1)
}

let failed = false
for (const name of plugins) {
  console.log(`\n=== ${name} ===`)
  const result = spawnSync(process.execPath, ['--test'], {
    cwd: path.join(pluginsDir, name),
    stdio: 'inherit',
  })
  if (result.status !== 0) {
    failed = true
    console.error(`FAILED: ${name} (exit ${result.status ?? result.signal})`)
  }
}

process.exit(failed ? 1 : 0)
