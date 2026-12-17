# DeepSeek Games Skills

Trois bundles de plugins pour **DeepSeek Harness (DSH)** qui intègrent des collections de
compétences de développement de jeux : **122 compétences** au total, prêtes à être chargées par
l'outil `skill`.

| Bundle DSH | Compétences | Source amont | Commit épinglé | Licence du contenu amont |
|---|---:|---|---|---|
| [`awesome-gamedev-skills`](plugins/awesome-gamedev-skills/README.md) | 83 | [gamedev-skills/awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) | `70affc740b0922045f13f673e582c9605b3e7069` | Apache-2.0 |
| [`three-agent-skills`](plugins/three-agent-skills/README.md) | 2 | [emalorenzo/three-agent-skills](https://github.com/emalorenzo/three-agent-skills) | `f950f95ae3b13581546e6d6d8b2f88a08eb3e577` | MIT |
| [`unity-skills`](plugins/unity-skills/README.md) | 37 | [Unity-Technologies/skills](https://github.com/Unity-Technologies/skills) | `47a7723ca7f8d4e8fccd26eeb9bb98ab29716ae3` | Unity Companion License |

Chaque dossier sous `plugins/` est un bundle DSH autonome : il contient son manifeste DSH, son
propre fournisseur de compétences, les fichiers amont vendoriés, ses licences, ses tests, ses
icônes et sa documentation bilingue.

## Installation dans DSH

Prérequis : DSH **0.3.0-rc.3** (version testée) avec le gestionnaire de plugins et l'outil
`skill`. Les plugins n'ont aucune dépendance npm et ne font aucun appel réseau à l'exécution.

### Interface

Dans **Plugins** > **Ajouter un plugin**, choisissez **chacun** des trois dossiers :

- `plugins/awesome-gamedev-skills`
- `plugins/three-agent-skills`
- `plugins/unity-skills`

Choisissez le dossier du plugin lui-même, pas la racine du dépôt.

### Par l'agent DSH

Demandez à DSH d'installer les trois bundles avec `plugin_manager` `install_bundle`, en donnant
le chemin absolu de chaque dossier ci-dessus dans votre clone. Exemple de demande :

> Installe les trois bundles DSH dans `plugins/` du dépôt `deepseek-games-skill` avec
> `plugin_manager install_bundle`, puis vérifie qu'ils sont actifs.

L'installation ajoute chaque bundle au profil courant ; elle exécute le petit plugin Host
`index.js` du paquet, qui ne fait qu'enregistrer un fournisseur de compétences local.

## Ce que ça installe

| Usage | Compétences à demander |
|---|---|
| Choisir la bonne approche gamedev | `router` |
| Créer un jeu complet ou itérer | `game-loop`, `game-jam`, `prototype-fast` |
| Three.js et React Three Fiber | `three-best-practices`, `r3f-best-practices` |
| Bonnes pratiques gamedev transverses | `game-feel`, `game-ui-ux`, `level-design`, `save-systems`, `game-ai`… |
| Workflows Unity | `unity-cli`, `unity-pipeline`, `create-ui`, `light-scene`, `implement-in-app-purchases`… |

Demandez simplement « fais-moi un petit jeu Three.js » ou « ajoute des achats intégrés à mon
projet Unity », ou nommez explicitement la compétence à charger. Le catalogue est actualisé dès
l'installation pour les agents ouverts et pour les suivants.

Les fournisseurs sont enregistrés dans la couche propre à chaque agent. Une compétence du même
nom venant du preset ou de `~/.agents/skills` est donc masquée tant que le plugin est actif, sans
être supprimée. Désactiver le plugin retire ses copies des agents actifs. Les fichiers embarqués
restent dans le paquet et aucune mise à jour automatique de l'amont n'est effectuée.

## Prérequis propres aux contenus

- **Unity skills** : les compétences sont des instructions pour travailler sur des projets
  dépendants d'Unity. Plusieurs utilisent la CLI Unity (`unity`), la documentation en ligne,
  l'installation de paquets ou un éditeur ouvert ; ni Unity ni la CLI ne sont fournis. La
  licence est la **Unity Companion License** (voir
  `plugins/unity-skills/upstream/LICENSE.md`).
- **Three.js agent skills** : les règles et guides compilés sont inclus. Le dépôt amont déclare
  la licence MIT mais ne fournissait pas de fichier `LICENSE` autonome ; le paquet contient le
  texte MIT et les notices de source dans `plugins/three-agent-skills/upstream/`.
- **Awesome gamedev skills** : 83 compétences dont le routeur ; licences et notices Apache-2.0
  dans `plugins/awesome-gamedev-skills/upstream/`.

Les README de chaque plugin détaillent l'utilisation, les limites, la structure et la mise à
jour du snapshot amont.

## Structure du dépôt

```text
deepseek-games-skill/
├── plugins/
│   ├── awesome-gamedev-skills/   Bundle DSH + snapshot amont + tests
│   ├── three-agent-skills/        Bundle DSH + snapshot amont + tests
│   └── unity-skills/              Bundle DSH + snapshot amont + tests
├── scripts/
│   ├── build-all-manifests.mjs    Régénère les manifestes des trois plugins
│   └── test-all.mjs               Lance les trois suites de tests
├── .github/workflows/tests.yml    CI GitHub Actions
├── LICENSE                        MIT pour le code de ce dépôt
└── README.md
```

## Développement et vérification

Node.js 22 ou plus récent suffit (aucune installation de dépendances) :

```bash
npm test                    # lance les 3 suites, 20 tests au total
npm run build:manifests     # régénère les manifestes depuis upstream/
```

Chaque plugin contient ses propres tests : cohérence du manifeste, lecture de chaque `SKILL.md`,
liens relatifs, documents de détail et cycle d'attachement/détachement des agents. Pour mettre à
jour un snapshot amont, suivez le README du plugin concerné, mettez à jour `upstream-pin.json`,
puis régénérez son manifeste.

## Licences

Le code d'intégration de ce dépôt (fournisseurs de compétences, manifestes, scripts, icônes et
documents de détail) est sous licence MIT — voir [LICENSE](LICENSE). Les contenus amont
vendoriés sous `plugins/*/upstream/` conservent leurs licences respectives (Apache-2.0, MIT,
Unity Companion License), avec leurs fichiers de licence et notices dans chaque dossier.

---

## English summary

Three self-contained **DeepSeek Harness** plugin bundles for game-development skills, pinned to
reviewed upstream commits: `awesome-gamedev-skills` (83 skills, Apache-2.0),
`three-agent-skills` (2 skills, MIT) and `unity-skills` (37 skills, Unity Companion License for
Unity-dependent projects). Install each directory under `plugins/` with **Plugins > Add plugin**
or `plugin_manager install_bundle`. Node 22+ runs the dependency-free test scripts
(`npm test`, 20 tests). Each plugin registers a per-agent skill provider, updates the live
catalog immediately, takes precedence over same-name skills from the preset or user roots, and
makes no network calls at runtime. The Unity skills instruct the agent to use the Unity CLI,
Unity docs or packages where relevant; those tools are not bundled. See each plugin's README
for usage, limits and snapshot updates.
