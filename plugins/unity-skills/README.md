# Unity skills for DeepSeek Harness

[English](#english) | [Français](#français)

## English

This DSH bundle integrates the **37 skills** of
[Unity-Technologies/skills](https://github.com/Unity-Technologies/skills) — Unity workflows for
the Unity CLI and pipelines, editor setup, UI, rendering and lighting, audio, physics, XR,
builds, in-app purchases, localization, asset optimization and more.

Pinned snapshot: commit `47a7723ca7f8d4e8fccd26eeb9bb98ab29716ae3` of 3 December 2026.
The plugin makes no network calls at runtime.

### License and prerequisites

The Unity skills are licensed under the **Unity Companion License** for Unity-dependent
projects. `upstream/LICENSE.md`, `upstream/README.md` and
`upstream/CONTRIBUTING.md` are kept from upstream; the license terms are at
<https://unity.com/legal/licenses/unity-companion-license>. If you redistribute this copy,
respect that license.

The skills are instructions, not the Unity Editor. Several direct the agent to use the Unity
CLI (`unity`), fetch Unity documentation, install packages or operate an open Editor. Neither
the CLI nor Unity is bundled by this plugin. Some skill frontmatters state required Unity
versions or packages; the agent should check them for the project at hand.

### How it works

The plugin registers a skill provider in each DSH agent's own scope layer, for agents already
open and for agents created later. All 37 skills appear in the `skill` tool's catalog with
whichever preset is selected, and each loaded skill uses its own folder as its resource base so
its `references/` and `scripts/` resolve correctly.

The agent layer outranks the preset and host layers, so this pinned copy shadows same-name
skills that may already exist in `~/.agents/skills` or another scanned root. Disabling removes
its copy from live agents; manually installed skills are untouched and become visible again.

### Usage

Ask about a Unity task — for example “add in-app purchases”, “create a hexagonal tile palette”,
“make my pixel art crisp”, or “install Unity 6000.0.47f1 with Android” — or name a skill such
as `unity-cli`, `unity-pipeline`, `create-ui`, `light-scene` or `implement-in-app-purchases`.
The skill tool loads the matching instructions and their reference files on demand.

The plugin adds no tool, command or panel. It appears in **Plugins** as **Unity skills**
(**Compétences Unity** in French).

### Installation and disabling

The bundle is installed and enabled in the `desktop` profile by `plugin_manager`. To reinstall
it from the UI, open **Plugins** > **Add plugin** and choose the bundle directory that contains
this README (in this repository: `plugins/unity-skills`).

Disabling removes the provider from live agents. Copies in `~/.agents/skills` are not modified.
The catalog is refreshed for later turns; older messages are not rewritten.

### Updating

1. Copy `skills/`, `README.md`, `LICENSE.md`, `CONTRIBUTING.md` and `scripts/` from the new
   commit into `upstream/`.
2. Update `upstream-pin.json`.
3. Run `node scripts/build-manifest.mjs`.
4. Run `npm test`, reinstall the bundle and verify a new session.

### Layout

| Path | Role |
|---|---|
| `index.js` | Skill provider and per-agent lifecycle attachment |
| `manifest.json` | Generated catalog: 37 entries, source metadata and commit |
| `upstream/skills/` | Unmodified Unity skills with all references and helper scripts |
| `upstream/LICENSE.md` | Unity Companion License notice |
| `cordis.patch.yml` | DSH bundle declaration |
| `locale/en.json`, `locale/fr.json` | Title and description shown by Plugin Manager |
| `icon.svg` | Original editor-window icon |
| `docs/DETAIL.md`, `docs/DETAIL.fr.md`, `docs/preview.svg` | Localized one-image detail documents and their shared feature illustration |
| `scripts/build-manifest.mjs` | Manifest generator |
| `test/provider.test.mjs` | Manifest, provider, relative-link and lifecycle tests |

### Verification

`npm test` checks the manifest, all 37 skill bodies, frontmatter stripping, every relative
Markdown link in the vendored skills and references, and the attach/detach lifecycle. Live
registration, metadata and the icon are verified in DSH after installation; without browser
control, rendered pages remain visually unverified.

## Français

Ce bundle DSH intègre les **37 compétences** de
[Unity-Technologies/skills](https://github.com/Unity-Technologies/skills) : des flux de travail
Unity pour la CLI et les pipelines Unity, la configuration de l'éditeur, l'UI, le rendu et
l'éclairage, l'audio, la physique, le XR, les builds, les achats intégrés, la localisation,
l'optimisation d'assets et plus.

Instantané épinglé : commit `47a7723ca7f8d4e8fccd26eeb9bb98ab29716ae3` du 3 décembre 2026.
Le plugin ne fait aucun appel réseau à l'exécution.

### Licence et prérequis

Les compétences Unity sont sous **Unity Companion License**, pour les projets dépendants
d'Unity. `upstream/LICENSE.md`, `upstream/README.md` et `upstream/CONTRIBUTING.md` proviennent
de l'amont ; les termes sont à l'adresse
<https://unity.com/legal/licenses/unity-companion-license>. Toute redistribution de cette copie
doit respecter cette licence.

Les compétences sont des instructions, pas l'éditeur Unity. Plusieurs demandent à l'agent
d'utiliser la CLI Unity (`unity`), de consulter la documentation Unity, d'installer des paquets
ou de piloter un éditeur ouvert. Ni la CLI ni Unity ne sont fournis par ce plugin. Certains
frontmatters de compétences indiquent des versions ou paquets Unity requis ; l'agent doit les
vérifier pour le projet concerné.

### Fonctionnement

Le plugin enregistre un fournisseur de compétences dans la couche propre à chaque agent DSH,
pour les agents déjà ouverts et pour ceux créés ensuite. Les 37 compétences apparaissent dans
le catalogue de l'outil `skill`, quel que soit le preset, et chaque compétence chargée utilise
son propre dossier comme base de ressources afin que ses `references/` et `scripts/` se
résolvent correctement.

La couche de l'agent est prioritaire sur celles du preset et de l'hôte : cette copie épinglée
masque donc les compétences de même nom qui existeraient dans `~/.agents/skills` ou une autre
racine scannée. La désactivation retire sa copie des agents actifs ; les compétences installées
manuellement ne sont pas modifiées et redeviennent visibles.

### Utilisation

Demandez une tâche Unity — par exemple « ajoute des achats intégrés », « crée une palette de
tiles hexagonale », « rends mon pixel art net » ou « installe Unity 6000.0.47f1 avec Android » —
ou nommez une compétence comme `unity-cli`, `unity-pipeline`, `create-ui`, `light-scene` ou
`implement-in-app-purchases`. L'outil `skill` charge les instructions et les fichiers de
référence correspondants à la demande.

Le plugin n'ajoute ni outil, ni commande, ni panneau. Il est visible dans **Plugins** sous le
nom **Compétences Unity** (**Unity skills** en anglais).

### Installation et désactivation

Le bundle est installé et activé dans le profil `desktop` par `plugin_manager`. Pour le
réinstaller depuis l'interface : **Plugins** > **Ajouter un plugin**, puis le dossier du bundle
qui contient ce README (dans ce dépôt : `plugins/unity-skills`).

La désactivation retire le fournisseur des agents actifs. Les copies dans `~/.agents/skills` ne
sont pas modifiées. Le catalogue est actualisé pour les tours suivants ; les anciens messages
ne sont pas réécrits.

### Mise à jour

1. Copiez `skills/`, `README.md`, `LICENSE.md`, `CONTRIBUTING.md` et `scripts/` du nouveau
   commit dans `upstream/`.
2. Mettez à jour `upstream-pin.json`.
3. Lancez `node scripts/build-manifest.mjs`.
4. Lancez `npm test`, réinstallez le bundle et vérifiez une nouvelle session.

### Structure

| Chemin | Rôle |
|---|---|
| `index.js` | Fournisseur de compétences et rattachement au cycle de vie de chaque agent |
| `manifest.json` | Catalogue généré : 37 entrées, métadonnées et commit source |
| `upstream/skills/` | Compétences Unity non modifiées avec toutes leurs références et scripts |
| `upstream/LICENSE.md` | Mention de la Unity Companion License |
| `cordis.patch.yml` | Déclaration du bundle DSH |
| `locale/en.json`, `locale/fr.json` | Titre et description affichés par le gestionnaire de plugins |
| `icon.svg` | Icône originale de fenêtre d'éditeur |
| `docs/DETAIL.md`, `docs/DETAIL.fr.md`, `docs/preview.svg` | Documents de détail localisés à une image et leur illustration commune |
| `scripts/build-manifest.mjs` | Générateur du manifeste |
| `test/provider.test.mjs` | Tests du manifeste, du fournisseur, des liens relatifs et du cycle de vie |

### Vérification

`npm test` vérifie le manifeste, les 37 corps de compétences, le retrait du frontmatter, chaque
lien Markdown relatif des compétences et références embarquées, ainsi que le cycle
d'attachement/détachement. En ligne, l'enregistrement, les métadonnées et l'icône se vérifient
dans DSH après installation ; sans contrôle navigateur, les pages rendues restent non vérifiées
visuellement.
