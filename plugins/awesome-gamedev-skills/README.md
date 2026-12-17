# Awesome gamedev skills for DeepSeek Harness

[English](#english) | [Français](#français)

## English

This DSH bundle integrates the **83 skills** of
[gamedev-skills/awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills):
the `router` plus 82 guides for engines, disciplines, genres and workflows.

Pinned snapshot: commit `70affc740b0922045f13f673e582c9605b3e7069` of 16 December 2026.
The original files are embedded under `upstream/` with their `LICENSE` and `NOTICE`
(Apache License 2.0). The plugin makes no network calls at runtime.

### How it works

The plugin registers a skill provider in each DSH agent's own scope layer, for agents that are
already open and for agents created later. All 83 skills therefore appear in the `skill` tool's
catalog with whichever preset is selected, and each loaded skill uses its own resource directory
as its base.

An agent's layer outranks the preset and host layers, so this pinned copy shadows same-name
skills that may already exist in `~/.agents/skills` or another root scanned by the preset. Skills
with other names stay visible. Disabling the plugin removes its copy from live agents; your
manually installed skills are not modified and simply become visible again.

### Usage

Ask for example “make me a small Godot game” or “add game feel to my platformer”, or name the
`router` skill explicitly: the router picks the right skill, which is then loaded with `skill`.
You can also ask for `game-loop`, `godot-gdscript`, `game-feel`, `steam-publish`, or any of the
other entries listed in `manifest.json`.

The plugin adds no tool, command or panel: it only feeds the existing skill catalog. It appears
in **Plugins** as **Awesome gamedev skills** (**Compétences awesome gamedev** in French).

### Installation and disabling

The bundle is installed and enabled in the `desktop` profile by `plugin_manager`. To reinstall it
from the UI, open **Plugins** > **Add plugin** and choose the bundle directory that contains this
README (in this repository: `plugins/awesome-gamedev-skills`).

Disabling removes the provider from live agents. Copies you installed manually under
`~/.agents/skills` are neither modified nor deleted. The catalog is refreshed for later turns;
older messages are not rewritten.

### Updating

The snapshot is deliberately pinned for reproducibility. To follow upstream:

1. Copy `skills/`, `router/`, `LICENSE` and `NOTICE` from the new commit into `upstream/`.
2. Update `upstream-pin.json` (repository, URL, commit, date, license).
3. Regenerate `manifest.json` with `node scripts/build-manifest.mjs`.
4. Run `npm test`, reinstall the bundle and verify a new session.

The manifest records each `SKILL.md`'s name, description, category and path. The build script
rejects an invalid name, a directory/name mismatch, a duplicate or an empty description.

### Layout

| Path | Role |
|---|---|
| `index.js` | Skill provider and per-agent lifecycle attachment |
| `manifest.json` | Generated catalog: 83 entries, source metadata and commit |
| `upstream/skills/`, `upstream/router/` | Unmodified upstream skills and resources |
| `cordis.patch.yml` | DSH bundle declaration |
| `locale/en.json`, `locale/fr.json` | Title and description shown by Plugin Manager |
| `icon.svg` | Original plugin icon |
| `docs/DETAIL.md`, `docs/DETAIL.fr.md`, `docs/preview.svg` | Localized one-image detail documents and their shared feature illustration |
| `scripts/build-manifest.mjs` | Manifest generator |
| `test/provider.test.mjs` | Manifest, provider and per-agent attachment tests |

### Verification

`npm test` checks the 83 entries, frontmatter parsing, reading every `SKILL.md`, frontmatter
stripping and the attach/detach lifecycle. The live registration, rendered metadata and icon are
verified in DSH after installation; without browser control, rendered pages remain visually
unverified.

## Français

Ce bundle DSH intègre les **83 compétences** de
[gamedev-skills/awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) :
le routeur `router` et 82 guides pour moteurs, disciplines, genres et flux de travail.

Instantané épinglé : commit `70affc740b0922045f13f673e582c9605b3e7069` du 16 décembre 2026.
Les fichiers d'origine sont embarqués dans `upstream/` avec leurs licences `LICENSE` et `NOTICE`
(Apache License 2.0). Le plugin ne fait aucun appel réseau à l'exécution.

### Fonctionnement

Le plugin enregistre un fournisseur de compétences dans la couche propre à chaque agent DSH, pour
les agents déjà ouverts et pour ceux créés ensuite. Les 83 compétences apparaissent donc dans le
catalogue de l'outil `skill`, quel que soit le preset choisi, et sont chargées à la demande avec
leur dossier de ressources comme base.

La couche de l'agent est prioritaire sur les couches du preset et de l'hôte : cette copie épinglée
masque donc les compétences de même nom qui existeraient déjà dans `~/.agents/skills` ou dans une
autre racine scannée par le preset. Les compétences portant un autre nom restent visibles. La
désactivation retire la copie du plugin des agents actifs ; les compétences installées manuellement
ne sont ni modifiées ni supprimées et redeviennent simplement visibles.

### Utilisation

Demandez par exemple « fais-moi un petit jeu Godot » ou « ajoute du game feel à mon platformer »,
ou nommez explicitement la compétence `router` : le routeur choisit la bonne compétence, qui est
ensuite chargée avec `skill`. Vous pouvez aussi demander directement `game-loop`, `godot-gdscript`,
`game-feel`, `steam-publish` ou n'importe laquelle des autres entrées listées dans `manifest.json`.

Le plugin n'ajoute ni outil, ni commande, ni panneau : il ne fait qu'alimenter le catalogue de
compétences existant. Il est visible dans **Plugins** sous le nom **Compétences awesome gamedev**
(**Awesome gamedev skills** en anglais).

### Installation et désactivation

Le bundle est installé et activé dans le profil `desktop` par `plugin_manager`. Pour le réinstaller
depuis l'interface : **Plugins** > **Ajouter un plugin**, puis le dossier du bundle qui contient ce
README (dans ce dépôt : `plugins/awesome-gamedev-skills`).

La désactivation retire le fournisseur des agents actifs. Les copies que vous auriez installées
manuellement dans `~/.agents/skills` ne sont ni modifiées ni supprimées. Le catalogue est actualisé
pour les tours suivants ; les anciens messages ne sont pas réécrits.

### Mise à jour

Le snapshot est volontairement figé pour être reproductible. Pour suivre l'amont :

1. Copiez `skills/`, `router/`, `LICENSE` et `NOTICE` du nouveau commit dans `upstream/`.
2. Mettez à jour `upstream-pin.json` (dépôt, URL, commit, date, licence).
3. Régénérez `manifest.json` avec `node scripts/build-manifest.mjs`.
4. Lancez `npm test`, réinstallez le bundle et vérifiez une nouvelle session.

Le manifeste contient le nom, la description, la catégorie et le chemin de chaque `SKILL.md`.
Le script refuse un nom invalide, un nom de dossier différent, un doublon ou une description vide.

### Structure

| Chemin | Rôle |
|---|---|
| `index.js` | Fournisseur de compétences et rattachement au cycle de vie de chaque agent |
| `manifest.json` | Catalogue généré : 83 entrées, métadonnées et commit source |
| `upstream/skills/`, `upstream/router/` | Compétences et ressources d'origine, non modifiées |
| `cordis.patch.yml` | Déclaration du bundle DSH |
| `locale/en.json`, `locale/fr.json` | Titre et description affichés par le gestionnaire de plugins |
| `icon.svg` | Icône originale du plugin |
| `docs/DETAIL.md`, `docs/DETAIL.fr.md`, `docs/preview.svg` | Documents de détail localisés à une image et leur illustration commune |
| `scripts/build-manifest.mjs` | Générateur du manifeste |
| `test/provider.test.mjs` | Tests du manifeste, du fournisseur et du rattachement par agent |

### Vérification

`npm test` vérifie les 83 entrées, le parsing du frontmatter, la lecture de chaque `SKILL.md`,
le retrait du frontmatter et le cycle d'attachement/détachement. L'enregistrement en direct, les
métadonnées et l'icône rendues dans l'interface se vérifient dans DSH après installation ; sans
contrôle navigateur, les pages rendues restent non vérifiées visuellement.
