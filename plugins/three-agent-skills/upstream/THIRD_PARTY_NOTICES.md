# Third-party notices

The skills under `upstream/skills/` come from
[emalorenzo/three-agent-skills](https://github.com/emalorenzo/three-agent-skills)
at commit `f950f95ae3b13581546e6d6d8b2f88a08eb3e577`.

The upstream repository declares the MIT license in its `README.md`, in
`package.json` (`"license": "MIT"`) and in both `SKILL.md` frontmatters. At the
pinned commit it contained no standalone LICENSE file. The `LICENSE` file here
reproduces the MIT terms for that declared license; copyright remains with
emalorenzo and contributors.

Two files were added beside the vendored skills to keep an upstream reference
working: `THREE_BEST_PRACTICES.md` and `R3F_BEST_PRACTICES.md` are unmodified
copies of the files at the upstream repository root. The R3F skill refers to
`../R3F_BEST_PRACTICES.md`, which resolves inside the installed skill only with
this placement. The plugin's manifest, provider code, locale files and icon are
original additions and are not part of the upstream repository.
