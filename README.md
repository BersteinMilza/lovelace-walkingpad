# WalkingPad Card

Carte Lovelace de pilotage pour l'intégration **Kingsmith WalkingPad**
([`mcdax/hass-walkingpad`](https://github.com/mcdax/hass-walkingpad), domaine `king_smith`).

Un HUD animé : cadran de vitesse, état du tapis, gros boutons marche/pause et stop,
consigne de vitesse avec paliers rapides, et les statistiques de la séance
(durée, distance, pas, calories).

> La carte ne remplace pas la télécommande du tapis : **la télécommande doit être
> activée dans l'intégration** (`Paramètres → Appareils et services → WalkingPad →
> Configurer → Télécommande`) pour que les boutons agissent.

---

## Aperçu

| État | Contenu |
|---|---|
| En marche | cadran coloré (dégradé), halo animé, tapis défilant, consigne affichée |
| En pause | cadran figé, badge ambre « En pause » |
| À l'arrêt | cadran éteint, bouton stop désactivé |
| Mode auto | le bouton principal devient AUTO/STANDBY, pas de réglage de vitesse |
| Télécommande désactivée | carte en lecture seule avec un message explicatif |

![Aperçu de la carte](docs/preview.png)

---

## Installation

### HACS (dépôt personnalisé)

1. HACS → Tableau de bord → ⋮ → **Dépôts personnalisés**
2. Ajouter `https://github.com/<vous>/lovelace-walkingpad`, catégorie **Lovelace**
3. Installer la carte, puis recharger le navigateur

### Manuelle

Copier le contenu de `dist/` dans `<config>/www/walkingpad-card/`, puis ajouter la
ressource :

```
URL : /local/walkingpad-card/walkingpad-card.js
Type : JavaScript Module
```

> Le dossier `dist/vendor/` doit être copié avec le reste : la carte embarque Lit
> pour fonctionner hors ligne et éviter les problèmes de CDN.

---

## Configuration

Une seule entité suffit : la carte retrouve les autres entités du même appareil
via le registre d'entités de Home Assistant, puis les mappe sur leurs clés
(`walkingpad_speed`, `walkingpad_belt_switch`, …). Le préfixe du nom d'appareil
n'a pas d'importance.

```yaml
type: custom:walkingpad-card
entity: sensor.c2_walkingpad_state   # n'importe quelle entité du tapis
```

### Options

| Option | Défaut | Description |
|---|---|---|
| `entity` | *requis* | N'importe quelle entité de l'appareil (capteur, switch, number, bouton…) |
| `show_stats` | `true` | Bloc durée / distance / pas / calories |
| `weight` | *vide* | Poids en kg : sert à **estimer** les calories quand le tapis ne les remonte pas |
| `presets` | *calculés* | Paliers de vitesse, dans l'unité affichée (km/h ou mph) |
| `profiles` | `[]` | Profils `{ name, weight, presets }` ; sélecteur affiché dès 2 profils |
| `show_connection` | `true` | Badge « Connecté / Déconnecté » |
| `show_stay_connected` | `true` | Bouton « Libérer le tapis » / « Reprendre le lien » |
| `show_protocol` | `true` | Protocole détecté (FTMS, WiLink, Sperax) |
| `show_sound` | `true` | Bouton bip (modèles qui l'exposent) |
| `show_incline` | `true` | Inclinaison / vibration (Sperax) |
| `accent` | `#10e08a` | Couleur d'accent du cadran et des boutons |

```yaml
type: custom:walkingpad-card
entity: sensor.c2_walkingpad_state
accent: "#38bdf8"
show_stats: true
show_sound: false
```

### Paliers de vitesse personnalisés

Par défaut, la carte déduit 4 paliers des bornes du modèle. On peut fixer les siens :

```yaml
type: custom:walkingpad-card
entity: sensor.c2_walkingpad_state
presets: [2, 3.5, 4.5, 6]   # unité affichée : km/h, ou mph en impérial
```

Les valeurs sont alignées sur le pas du `number` et ramenées dans les bornes du
modèle (0,5–6 km/h sur un C2, jusqu'à 12 sur un P3 Max). Les paliers se règlent
aussi dans l'éditeur graphique, champ « Paliers de vitesse ».

### Profils (poids et paliers par personne)

```yaml
type: custom:walkingpad-card
entity: sensor.c2_walkingpad_state
weight: 70                    # poids par défaut (sans profil)
presets: [2, 3.5, 4.5, 6]     # paliers par défaut
profiles:
  - name: Marco
    weight: 74
    presets: [2, 3.5, 4.5, 6]
  - name: Polo
    weight: 61
    presets: [1.5, 2.5, 3.5, 4.5]
```

- Dès **2 profils**, un sélecteur apparaît (chips prénom) au-dessus des boutons :
  le profil actif fournit le poids (estimation des calories) et les paliers.
- Un seul profil s'applique automatiquement, sans sélecteur.
- La sélection est mémorisée **dans le navigateur** (`localStorage`, clé
  `walkingpad-card:profile:<appareil>`) : chaque téléphone ou navigateur peut
  avoir la sienne.
- Les profils vivent dans la carte, pas dans l'intégration : ils ne changent que
  l'affichage (poids → calories estimées) et les raccourcis de vitesse, jamais le
  comportement du tapis.

### Éditeur graphique

La carte est configurable depuis l'UI : entité (recherche) + interrupteurs pour
chaque bloc. `getStubConfig()` choisit automatiquement la première entité du
domaine `king_smith`.

---

## Comportement

- **Bouton principal** : `switch.turn_on` / `switch.turn_off` sur le switch de
  bande. En mode manuel, off = **pause** (les compteurs sont conservés).
- **Stop** : `button.press` sur le bouton d'arrêt de session — remet les compteurs
  à zéro. Désactivé quand le tapis est déjà à l'arrêt.
- **Distance** : l'entité de l'intégration est déjà en km (`unit_of_measurement`
  = km, ou mi si Home Assistant est configuré en impérial) ; la carte lit cette
  unité au lieu de supposer des mètres.
- **Calories** : sur les tapis **WiLink** (legacy, ex. C2 / A1), le protocole ne
  transporte pas les calories et l'intégration ne crée pas de capteur. La carte
  affiche alors une **estimation** (`≈`) calculée depuis le poids (`weight`),
  la vitesse et la durée. Laisser `weight` vide pour afficher « — ». Les tapis
  FTMS/Sperax gardent la valeur réelle du tapis.
- **Vitesse** : `number.set_value`, bornes et pas lus sur l'entité `number`
  (donc dépendants du modèle : 0,5–6 km/h sur un C2/Z1D, jusqu'à 12 sur un P3 Max).
  Conversion automatique km/h ↔ mph selon l'unité de Home Assistant.
- **Libérer le tapis** : bouton du pied de carte → `switch.turn_off` sur
  « Rester connecté ». Home Assistant relâche immédiatement le Bluetooth, ce qui
  permet à l'appli KS Fit (ou au téléphone de quelqu'un d'autre) de s'y
  connecter. Si la bande tourne encore, un premier appui demande confirmation
  (le tapis continue, seuls les capteurs cessent d'être en direct). Le bouton
  devient ensuite **« Reprendre le lien »** (`switch.turn_on`) pour récupérer la
  connexion.
- **Statistiques lissées** : l'intégration ne pousse les compteurs que toutes
  les ~5 s. La carte garde le dernier échantillon et extrapole durée, distance,
  pas et calories entre deux poussées (plafond de 6 s, coupé à l'arrêt), avec un
  rafraîchissement chaque seconde.
- **Optimisme** : après un appui, la consigne est affichée immédiatement puis
  remplacée par la valeur réelle (délai de 6 à 10 s).
- **Animations** désactivées si `prefers-reduced-motion`.

---

## Dépannage

| Symptôme | Cause probable |
|---|---|
| « Entité introuvable » | `entity` vide ou supprimée |
| Boutons absents / message lecture seule | Télécommande désactivée dans l'intégration |
| Valeurs figées | « Rester connecté » sur OFF (le tapis est déconnecté) : appuyer sur « Reprendre le lien » |
| Calories « — » | Protocole WiLink (pas de calories dans le protocole) : renseigner `weight` pour l'estimation |
| Distance à 0.00 | Corrigé en 0.2.0 (la carte divisait des km par 1000) |
| Bouton stop grisé | Le tapis est à l'arrêt et aucune séance n'est en cours |

Console du navigateur : la carte journalise `WALKINGPAD-CARD <version>` au montage.

---

## Développement

Aucun build. `dist/walkingpad-card.js` **est** la source.

```
dist/walkingpad-card.js   carte + éditeur (un seul module)
dist/vendor/lit.js        Lit 3.3.3 bundlé (esbuild, ESM minifié)
tests/logic.test.mjs      tests logiques (node, sans Home Assistant)
tests/preview/index.html  aperçu hors HA (Chrome headless)
```

```bash
node tests/logic.test.mjs          # découverte d'entités, bornes, formatage
python3 -m http.server -d . 8765   # puis http://localhost:8765/tests/preview/
```

Re-vendorer Lit (uniquement pour monter de version) :

```bash
npm i lit@3.3.3 esbuild@0.24.2
echo 'export { LitElement, html, css, nothing } from "lit";' > entry.js
npx esbuild entry.js --bundle --format=esm --minify --target=es2020 --outfile=dist/vendor/lit.js
```

---

## Licence

MIT.
