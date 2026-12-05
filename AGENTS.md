# WalkingPad Card — notes pour agents

Carte Lovelace (LitElement) pour l'intégration **Kingsmith WalkingPad**
(`custom_components/king_smith`, [`mcdax/hass-walkingpad`](https://github.com/mcdax/hass-walkingpad)).
Code, CSS, README, messages de commit : **en français**.

## Pas de build — `dist/` EST la source

```
dist/walkingpad-card.js   carte + éditeur (module ESM unique)
dist/vendor/lit.js        Lit 3.3.3 bundlé (esbuild, minifié) — ne pas éditer
```

`dist/vendor/lit.js` a été produit une fois avec esbuild (voir README). Lit est
**embarqué** volontairement : aucune dépendance CDN au runtime → fonctionne hors
ligne, pas de problème de résolution de modules ni de CSP.

## Contrat avec l'intégration

La carte lit les entités **par clé**, pas par `entity_id` :

1. elle part de `config.entity`, récupère son `device_id` dans `hass.entities` ;
2. elle collecte les entités `platform === "king_smith"` du même appareil ;
3. elle les mappe par `translation_key`, puis par suffixe d'`unique_id`
   (`{MAC}-{clé}`), puis par suffixe d'`entity_id`.

⚠️ Le préfixe de l'`entity_id` dépend du nom choisi par l'utilisateur : ne jamais
coder en dur `sensor.<device>_walkingpad_state`.

Clés utilisées (`const K`) : `walkingpad_current_speed`, `_distance`, `_duration`,
`_steps`, `_calories`, `_state`, `_mode`, `_protocol`, `_connected`,
`_min_speed`, `_max_speed`, `_speed_increment`, `_belt_switch` (translation_key
`_belt`), `_speed` (number), `_stop_session`, `_reconnect`, `_stay_connected`,
`_sound`, `_current_incline`, `_incline`, `_current_vibration`, `_vibration`.

Unités et données :

- `sensor.walkingpad_distance` est en **km** (`native_unit_of_measurement = km`,
  l'intégration divise déjà par 1000) et HA le convertit en mi : toujours lire
  `unit_of_measurement`, jamais supposer des mètres.
- Les calories n'existent **que pour FTMS** (WiLink renvoie 0). La carte estime
  avec `weight` (option) via l'équation ACSM, marqué `≈`.
- « Libérer le tapis » = `switch.turn_off` sur `walkingpad_stay_connected`
  (déconnexion BLE immédiate) ; « Reprendre le lien » = `turn_on`.
- `presets` et `profiles` vivent **dans la carte** (pas dans l'intégration) :
  les paliers sont saisis dans l'unité affichée puis ramenés en natif
  (`÷ _unit().factor`), alignés sur le pas et clampés aux bornes.
- Profil actif : `localStorage["walkingpad-card:profile:<device_id>"]` (par
  navigateur) ; un seul profil s'applique sans sélecteur.
- Lissage : `_refreshTrends()` (appelé par `willUpdate`) échantillonne
  durée/distance/pas/calories et `_smoothTotal()` extrapole entre deux poussées
  (tick 1 s, plafond 6 s, jamais à l'arrêt).

Cas à ne pas casser :

- **mode manuel** : `number.walkingpad_speed` existe → play/pause + vitesse ;
- **mode auto** : le number n'existe pas → le switch de bande devient AUTO/STANDBY ;
- **télécommande désactivée** : ni switch, ni number, ni bouton stop → lecture seule ;
- **P3 Max** : inclinaison (0–10) et vibration (0–4) en plus.

## Pièges connus

- `render()` doit renvoyer `nothing` (et non `html\`\``) tant que `hass`/`config`
  ne sont pas prêts.
- Ne pas muter le light DOM depuis un `attributeChangedCallback` d'un élément
  custom pendant un commit Lit (cf. stub `ha-icon` de `tests/preview/`) : cela
  corrompt la résolution des parts.
- Les tailles des tuiles de stats dépendent de la largeur : `container-type:
  inline-size` sur `.panel` + `@container`, pas de media query de viewport.

## Boucle de dev

```bash
node tests/logic.test.mjs                    # tests logiques (node, sans HA)
python3 -m http.server -d . 8765             # puis /tests/preview/?state=run&w=460
```

Captures headless (macOS) :

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new \
  --disable-gpu --hide-scrollbars --force-device-scale-factor=2 \
  --virtual-time-budget=9000 --window-size=560,700 \
  --screenshot=/tmp/card.png "http://localhost:8765/tests/preview/?state=run&w=520"
```

Déploiement : copier `dist/` dans `<config>/www/...` ou passer par HACS
(`hacs.json` : `content_in_root: false`, `filename: walkingpad-card.js`).
