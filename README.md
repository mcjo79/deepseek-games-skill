# DeepSeek Games Skills

Three **DeepSeek Harness (DSH)** plugin bundles that integrate game-development skill
collections: **122 skills** in total, ready to be loaded through the `skill` tool.

| DSH bundle | Skills | Upstream source | Pinned commit | Upstream content license |
|---|---:|---|---|---|
| [`awesome-gamedev-skills`](plugins/awesome-gamedev-skills/README.md) | 83 | [gamedev-skills/awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) | `70affc740b0922045f13f673e582c9605b3e7069` | Apache-2.0 |
| [`three-agent-skills`](plugins/three-agent-skills/README.md) | 2 | [emalorenzo/three-agent-skills](https://github.com/emalorenzo/three-agent-skills) | `f950f95ae3b13581546e6d6d8b2f88a08eb3e577` | MIT |
| [`unity-skills`](plugins/unity-skills/README.md) | 37 | [Unity-Technologies/skills](https://github.com/Unity-Technologies/skills) | `47a7723ca7f8d4e8fccd26eeb9bb98ab29716ae3` | Unity Companion License |

Each folder under `plugins/` is a self-contained DSH bundle: it contains its DSH manifest,
its own skill provider, vendored upstream files, licenses, tests, icons and bilingual
(English/French) plugin documentation.

## Install in DSH

Requirements: DSH **0.3.0-rc.3** (tested version) with the plugin manager and the `skill`
tool. The plugins have no npm dependencies and make no network calls at runtime.

### From the UI

In **Plugins** > **Add plugin**, choose **each** of the three directories:

- `plugins/awesome-gamedev-skills`
- `plugins/three-agent-skills`
- `plugins/unity-skills`

Choose the plugin directory itself, not the repository root.

### Through the DSH agent

Ask DSH to install the three bundles with `plugin_manager` `install_bundle`, giving the
absolute path of each directory above in your clone. Example prompt:

> Install the three DSH bundles under `plugins/` in the `deepseek-games-skill` repository
> with `plugin_manager install_bundle`, then verify they are active.

Installation adds each bundle to the current profile. It runs the package's small Host
plugin, `index.js`, which only registers a local skill provider.

## What it installs

| Use case | Skills to request |
|---|---|
| Choose the right gamedev approach | `router` |
| Build a complete game or iterate | `game-loop`, `game-jam`, `prototype-fast` |
| Three.js and React Three Fiber | `three-best-practices`, `r3f-best-practices` |
| Cross-engine gamedev practices | `game-feel`, `game-ui-ux`, `level-design`, `save-systems`, `game-ai`, … |
| Unity workflows | `unity-cli`, `unity-pipeline`, `create-ui`, `light-scene`, `implement-in-app-purchases`, … |

Just ask “make me a small Three.js game” or “add in-app purchases to my Unity project”, or
name the skill you want loaded explicitly. The catalog updates on installation for open
agents and for the ones created afterwards.

Providers are registered in each agent's own layer. A same-name skill from the preset or
from `~/.agents/skills` is therefore shadowed while the plugin is enabled, without being
deleted. Disabling the plugin removes its copies from live agents. The embedded files stay
in the package, and no automatic upstream updates are performed.

## Content-specific prerequisites

- **Unity skills**: these skills are instructions for working on Unity-dependent projects.
  Many use the Unity CLI (`unity`), online documentation, package installation or an open
  Editor; neither Unity nor the CLI is bundled. The license is the **Unity Companion
  License** (see `plugins/unity-skills/upstream/LICENSE.md`).
- **Three.js agent skills**: the rules and compiled guides are included. The upstream
  repository declares the MIT license but did not provide a standalone `LICENSE` file at the
  pinned commit; the package contains the MIT terms and source notices under
  `plugins/three-agent-skills/upstream/`.
- **Awesome gamedev skills**: 83 skills including the router; Apache-2.0 license and notices
  are under `plugins/awesome-gamedev-skills/upstream/`.

Each plugin's README covers usage, limitations, structure and how to update the upstream
snapshot.

## Repository layout

```text
deepseek-games-skill/
├── plugins/
│   ├── awesome-gamedev-skills/   DSH bundle + upstream snapshot + tests
│   ├── three-agent-skills/        DSH bundle + upstream snapshot + tests
│   └── unity-skills/              DSH bundle + upstream snapshot + tests
├── scripts/
│   ├── build-all-manifests.mjs    Rebuild all three manifests
│   └── test-all.mjs               Run all three test suites
├── .github/workflows/tests.yml    GitHub Actions CI
├── LICENSE                        MIT for this repository's code
└── README.md
```

## Development and verification

Node.js 22 or newer is all you need (no dependency installation):

```bash
npm test                    # run the 3 suites, 21 tests total
npm run build:manifests     # regenerate manifests from upstream/
```

Each plugin has its own tests: manifest consistency, loading every `SKILL.md`, relative
links, detail documents and the agent attach/detach lifecycle. To update an upstream
snapshot, follow the relevant plugin's README, update `upstream-pin.json`, then regenerate
its manifest.

## Licenses

This repository's integration code (skill providers, manifests, scripts, icons and detail
documents) is MIT-licensed — see [LICENSE](LICENSE). Vendored upstream content under
`plugins/*/upstream/` keeps its respective license (Apache-2.0, MIT, Unity Companion
License), with license and notice files in each folder.
