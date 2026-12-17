# Three.js agent skills for DeepSeek Harness

[English](#english) | [Français](#français)

## English

This DSH bundle integrates the **2 skills** of
[emalorenzo/three-agent-skills](https://github.com/emalorenzo/three-agent-skills):

- `three-best-practices` — Three.js performance, rendering, memory, shaders, TSL, WebXR and related guidance.
- `r3f-best-practices` — React Three Fiber, Drei, Zustand, post-processing and Rapier guidance.

Both skills keep their `rules/` files and marked-up references. Pinned snapshot:
commit `f950f95ae3b13581546e6d6d8b2f88a08eb3e577` of 28 January 2026.
The plugin makes no network calls at runtime.

### Source and license

The upstream README, `package.json` and both `SKILL.md` files declare the MIT license.
The upstream commit has no standalone LICENSE file, so `upstream/LICENSE` reproduces the
standard MIT terms for that declared license; `upstream/THIRD_PARTY_NOTICES.md` records the
source and this note. The upstream README, package manifest and both compiled guides are
included unchanged under `upstream/`.

The two compiled guides are also copied to `upstream/skills/` because the R3F skill points
to `../R3F_BEST_PRACTICES.md`. That relative reference resolves against the skill's installed
base directory only with those copies in place.

### How it works

The plugin registers a skill provider in each DSH agent's own scope layer, for agents already
open and for agents created later. The two skills appear in the `skill` tool's catalog with
whichever preset is selected, and each loaded skill uses its own folder as its resource base.

The agent layer outranks the preset and host layers, so this pinned copy shadows same-name
skills that may already exist in `~/.agents/skills` or another scanned root. Disabling removes
its copy from live agents; manually installed skills are untouched and become visible again.

### Usage

Ask for a Three.js or R3F review, an optimisation, a shader, a WebXR setup, a Drei helper, a
physics integration or a model-loading question, or name `three-best-practices` or
`r3f-best-practices` explicitly. The skill tool then loads the matching instructions and
reference files on demand.

The plugin adds no tool, command or panel. It appears in **Plugins** as **Three.js agent
skills** (**Compétences Three.js** in French).

### Installation and disabling

The bundle is installed and enabled in the `desktop` profile by `plugin_manager`. To reinstall
it from the UI, open **Plugins** > **Add plugin** and choose the bundle directory that contains
this README (in this repository: `plugins/three-agent-skills`).

Disabling removes the provider from live agents. Copies in `~/.agents/skills` are not modified.
The catalog is refreshed for later turns; older messages are not rewritten.

### Updating

1. Copy `skills/three-best-practices`, `skills/r3f-best-practices`, both compiled guides, the
   upstream README and `package.json` from the new commit into `upstream/`, and refresh the
   guide copies under `upstream/skills/`.
2. Update `upstream-pin.json`.
3. Run `node scripts/build-manifest.mjs`.
4. Run `npm test`, reinstall the bundle and verify a new session.

### Layout

| Path | Role |
|---|---|
| `index.js` | Skill provider and per-agent lifecycle attachment |
| `manifest.json` | Generated catalog: 2 entries, source metadata and commit |
| `upstream/skills/` | The two skills, their rules and the compiled-guide compatibility copies |
| `upstream/LICENSE`, `upstream/THIRD_PARTY_NOTICES.md` | MIT terms and source notice |
| `cordis.patch.yml` | DSH bundle declaration |
| `locale/en.json`, `locale/fr.json` | Title and description shown by Plugin Manager |
| `icon.svg` | Original isometric-cube icon |
| `docs/DETAIL.md`, `docs/DETAIL.fr.md`, `docs/preview.svg` | Localized one-image detail documents and their shared feature illustration |
| `scripts/build-manifest.mjs` | Manifest generator |
| `test/provider.test.mjs` | Manifest, provider, reference and lifecycle tests |

### Verification

`npm test` checks the manifest, every rule reference, reading both skill bodies, frontmatter
stripping, the compiled-guide path and the attach/detach lifecycle. Live registration,
metadata and the icon are verified in DSH after installation; without browser control,
rendered pages remain visually unverified.

## Français

Ce bundle DSH intègre les **2 compétences** de
[emalorenzo/three-agent-skills](https://github.com/emalorenzo/three-agent-skills) :

- `three-best-practices` — performances, rendu, mémoire, shaders, TSL, WebXR et bonnes pratiques Three.js.
- `r3f-best-practices` — React Three Fiber, Drei, Zustand, post-traitement et Rapier.

Chaque compétence conserve ses fichiers `rules/` et ses références. Instantané épinglé :
commit `f950f95ae3b13581546e6d6d8b2f88a08eb3e577` du 28 janvier 2026. Le plugin ne fait aucun
appel réseau à l'exécution.

### Source et licence

Le README, le `package.json` et les deux `SKILL.md` amont déclarent la licence MIT. Le commit
amont ne contient aucun fichier LICENSE autonome : `upstream/LICENSE` reproduit donc les termes
MIT standard pour cette licence déclarée et `upstream/THIRD_PARTY_NOTICES.md` consigne la source
et cette remarque. Le README, le manifeste de paquet et les deux guides compilés amont sont
inclus sans modification dans `upstream/`.

Les deux guides compilés sont aussi copiés dans `upstream/skills/`, car la compétence R3F
renvoie à `../R3F_BEST_PRACTICES.md`. Cette référence relative ne se résout dans le dossier
installé de la compétence qu'avec ces copies.

### Fonctionnement

Le plugin enregistre un fournisseur de compétences dans la couche propre à chaque agent DSH,
pour les agents déjà ouverts et pour ceux créés ensuite. Les deux compétences apparaissent dans
le catalogue de l'outil `skill`, quel que soit le preset, et chaque compétence chargée utilise
son propre dossier comme base de ressources.

La couche de l'agent est prioritaire sur celles du preset et de l'hôte : cette copie épinglée
masque donc les compétences de même nom qui existeraient dans `~/.agents/skills` ou une autre
racine scannée. La désactivation retire sa copie des agents actifs ; les compétences installées
manuellement ne sont pas modifiées et redeviennent visibles.

### Utilisation

Demandez une revue ou une optimisation Three.js/R3F, un shader, une configuration WebXR, une
intégration Drei, de la physique ou du chargement de modèles, ou nommez explicitement
`three-best-practices` ou `r3f-best-practices`. L'outil `skill` charge alors les instructions
et fichiers de référence utiles.

Le plugin n'ajoute ni outil, ni commande, ni panneau. Il est visible dans **Plugins** sous le
nom **Compétences Three.js** (**Three.js agent skills** en anglais).

### Installation et désactivation

Le bundle est installé et activé dans le profil `desktop` par `plugin_manager`. Pour le
réinstaller depuis l'interface : **Plugins** > **Ajouter un plugin**, puis le dossier du bundle
qui contient ce README (dans ce dépôt : `plugins/three-agent-skills`).

La désactivation retire le fournisseur des agents actifs. Les copies dans `~/.agents/skills` ne
sont pas modifiées. Le catalogue est actualisé pour les tours suivants ; les anciens messages
ne sont pas réécrits.

### Mise à jour

1. Copiez `skills/three-best-practices`, `skills/r3f-best-practices`, les deux guides compilés,
   le README et le `package.json` amont dans `upstream/`, et rafraîchissez les copies des guides
   dans `upstream/skills/`.
2. Mettez à jour `upstream-pin.json`.
3. Lancez `node scripts/build-manifest.mjs`.
4. Lancez `npm test`, réinstallez le bundle et vérifiez une nouvelle session.

### Structure

| Chemin | Rôle |
|---|---|
| `index.js` | Fournisseur de compétences et rattachement au cycle de vie de chaque agent |
| `manifest.json` | Catalogue généré : 2 entrées, métadonnées et commit source |
| `upstream/skills/` | Les deux compétences, leurs règles et les copies de compatibilité des guides |
| `upstream/LICENSE`, `upstream/THIRD_PARTY_NOTICES.md` | Termes MIT et mention de source |
| `cordis.patch.yml` | Déclaration du bundle DSH |
| `locale/en.json`, `locale/fr.json` | Titre et description affichés par le gestionnaire de plugins |
| `icon.svg` | Icône originale en cube isométrique |
| `docs/DETAIL.md`, `docs/DETAIL.fr.md`, `docs/preview.svg` | Documents de détail localisés à une image et leur illustration commune |
| `scripts/build-manifest.mjs` | Générateur du manifeste |
| `test/provider.test.mjs` | Tests du manifeste, du fournisseur, des références et du cycle de vie |

### Vérification

`npm test` vérifie le manifeste, les références de règles, la lecture des deux compétences, le
retrait du frontmatter, le chemin du guide compilé et le cycle d'attachement/détachement. En
ligne, l'enregistrement, les métadonnées et l'icône se vérifient dans DSH après installation ;
sans contrôle navigateur, les pages rendues restent non vérifiées visuellement.
