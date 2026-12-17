#!/usr/bin/env node
import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const plugins = ['awesome-gamedev-skills', 'three-agent-skills', 'unity-skills']

let failed = false
for (const name of plugins) {
  console.log(`\n=== ${name} ===`)
  const result = spawnSync(
    process.execPath,
    [path.join(root, 'plugins', name, 'scripts', 'build-manifest.mjs')],
    { stdio: 'inherit' },
  )
  if (result.status !== 0) {
    failed = true
    console.error(`FAILED: ${name} (exit ${result.status ?? result.signal})`)
  }
}

process.exit(failed ? 1 : 0)
