// Test hors Home Assistant : on neutralise l'import Lit (unpkg) et on exerce
// la logique pure de la carte (découverte d'entités, bornes, formatage).
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";

const SRC = path.resolve(
  "/Users/lilianminisini/Documents/Projects/Perso/homeassistant/lovelace-walkingpad/dist/walkingpad-card.js"
);

let src = fs.readFileSync(SRC, "utf8");
src = src.replace(
  /import \{[\s\S]*?\} from "(?:https:\/\/unpkg\.com\/[^"]+|\.\/vendor\/lit\.js)";/,
  "const LitElement = class {\n  static get properties() { return {}; }\n  requestUpdate() {}\n};\n" +
    "const html = () => '';\nconst css = () => '';"
);
assert.ok(!src.includes("unpkg.com") && !src.includes("./vendor/lit.js"), "import Lit non neutralisé");
src += "\nexport { resolveEntities, WalkingPadCard, K, I18N };\n";

const tmpDir = fs.mkdtempSync("/tmp/wp-test-");
const modPath = path.join(tmpDir, "card-under-test.mjs");
fs.writeFileSync(modPath, src);

globalThis.customElements = { define: () => {}, get: () => undefined };
globalThis.window = {};
globalThis.document = { createElement: () => ({}) };

const { resolveEntities, WalkingPadCard } = await import(modPath);

/* ------------------------------------------------------------------ */
const MAC = "AA:BB:CC:DD:EE:FF";
const reg = (entity_id, key, translation_key = key) => ({
  entity_id,
  platform: "king_smith",
  device_id: "dev1",
  unique_id: `${MAC}-${key}`,
  translation_key,
});

// Registre réaliste : entity_ids « jolis » (préfixe = nom de l'appareil)
const entries = [
  reg("sensor.c2_etat", "walkingpad_state"),
  reg("sensor.c2_vitesse_actuelle", "walkingpad_current_speed"),
  reg("sensor.c2_duree", "walkingpad_duration"),
  reg("sensor.c2_distance", "walkingpad_distance"),
  reg("sensor.c2_pas", "walkingpad_steps"),
  reg("sensor.c2_calories", "walkingpad_calories"),
  reg("sensor.c2_mode", "walkingpad_mode"),
  reg("sensor.c2_protocole", "walkingpad_protocol"),
  reg("sensor.c2_vitesse_min", "walkingpad_min_speed"),
  reg("sensor.c2_vitesse_max", "walkingpad_max_speed"),
  reg("binary_sensor.c2_connecte", "walkingpad_connected"),
  // Le switch de bande : unique_id ..._belt_switch mais translation_key ..._belt
  reg("switch.c2_bande", "walkingpad_belt_switch", "walkingpad_belt"),
  reg("switch.c2_rester_connecte", "walkingpad_stay_connected"),
  reg("switch.c2_bip", "walkingpad_sound"),
  reg("number.c2_vitesse", "walkingpad_speed"),
  reg("button.c2_arret", "walkingpad_stop_session"),
  reg("button.c2_reconnecter", "walkingpad_reconnect"),
];

const entities = Object.fromEntries(entries.map((e) => [e.entity_id, e]));
const states = Object.fromEntries(
  entries.map((e) => [
    e.entity_id,
    {
      entity_id: e.entity_id,
      state: "0",
      attributes: { friendly_name: e.entity_id },
      last_updated: new Date().toISOString(),
    },
  ])
);
// valeurs plausibles
states["number.c2_vitesse"] = {
  ...states["number.c2_vitesse"],
  state: "4.5",
  attributes: { min: 0.5, max: 6, step: 0.5, unit_of_measurement: "km/h" },
};
states["sensor.c2_vitesse_actuelle"].state = "4.5";
states["sensor.c2_vitesse_actuelle"].last_updated = new Date().toISOString();
states["sensor.c2_etat"].state = "active";
states["sensor.c2_duree"].state = "754";
states["sensor.c2_distance"].state = "1234";
states["sensor.c2_pas"].state = "1832";
states["sensor.c2_calories"].state = "78";
states["sensor.c2_protocole"].state = "ftms";states["binary_sensor.c2_connecte"].state = "on";
states["switch.c2_bande"].state = "on";
states["switch.c2_rester_connecte"].state = "on";
states["switch.c2_bip"].state = "off";

const hass = {
  language: "fr",
  config: { unit_system: { length: "km" } },
  entities,
  devices: { dev1: { name_by_user: "WalkingPad C2" } },
  states,
  calls: [],
};
hass.callService = function (domain, service, data) {
  this.calls.push({ domain, service, data });
};

/* 1. Découverte à partir de n'importe quelle entité ------------------ */
for (const seed of ["sensor.c2_etat", "switch.c2_bande", "number.c2_vitesse"]) {
  const r = resolveEntities(hass, { entity: seed });
  assert.equal(r.speed, "sensor.c2_vitesse_actuelle", `${seed}: speed`);
  assert.equal(r.belt, "switch.c2_bande", `${seed}: belt`);
  assert.equal(r.speedNumber, "number.c2_vitesse", `${seed}: number`);
  assert.equal(r.stop, "button.c2_arret", `${seed}: stop`);
  assert.equal(r.stayConnected, "switch.c2_rester_connecte", `${seed}: stay`);
  assert.equal(r.sound, "switch.c2_bip", `${seed}: sound`);
  assert.equal(r.connected, "binary_sensor.c2_connecte", `${seed}: connected`);
  assert.equal(r.state, "sensor.c2_etat", `${seed}: state`);
  assert.equal(r.protocol, "sensor.c2_protocole", `${seed}: protocol`);
  assert.equal(r.distance, "sensor.c2_distance", `${seed}: distance`);
  assert.equal(r.calories, "sensor.c2_calories", `${seed}: calories`);
}

/* 2. Repli sans registre (hass.entities absent) ---------------------- */
// entity_id réalistes : <domaine>.<slug appareil>_<clé>
const noRegIds = new Map();
const noRegStates = {};
for (const entry of entries) {
  const domain = entry.entity_id.split(".")[0];
  const id = `${domain}.ks_c2_${entry.translation_key}`;
  noRegIds.set(entry.entity_id, id);
  noRegStates[id] = { ...states[entry.entity_id], entity_id: id };
}
noRegStates["number.ks_c2_walkingpad_speed"] = {
  ...states["number.c2_vitesse"],
  entity_id: "number.ks_c2_walkingpad_speed",
};
const noReg = { ...hass, entities: undefined, states: noRegStates };
const r2 = resolveEntities(noReg, { entity: "sensor.ks_c2_walkingpad_state" });
assert.equal(r2.speed, "sensor.ks_c2_walkingpad_current_speed", "repli: speed");
assert.equal(r2.belt, "switch.ks_c2_walkingpad_belt", "repli: belt");
assert.equal(r2.stop, "button.ks_c2_walkingpad_stop_session", "repli: stop");
assert.equal(r2.speedNumber, "number.ks_c2_walkingpad_speed", "repli: number");

/* 3. Carte : bornes, presets, formatage ----------------------------- */
const card = new WalkingPadCard();
card.hass = hass;
card.config = { entity: "sensor.c2_etat" };

assert.equal(card._r.belt, "switch.c2_bande");
assert.deepEqual(card._bounds(), { min: 0.5, max: 6, step: 0.5 });
const presets = card._presets();
assert.deepEqual(presets, [2, 3.5, 4.5, 6]);
assert.equal(card._fmtSpeed(4.5), "4.5");
assert.equal(card._fmtSpeed(null), "—");
assert.equal(card._fmtDuration(754), "12:34");
assert.equal(card._fmtDuration(3725), "1:02:05");

// Distance : l'intégration publie des km, pas des mètres.
states["sensor.c2_distance"].state = "2.31";
states["sensor.c2_distance"].attributes.unit_of_measurement = "km";
assert.equal(card._fmtDistance("sensor.c2_distance"), "2.31\u2009km");
assert.equal(card._distanceKm("sensor.c2_distance"), 2.31);

// L'ancienne hypothèse « mètres » reste gérée.
states["sensor.c2_distance"].state = "2310";
states["sensor.c2_distance"].attributes.unit_of_measurement = "m";
assert.equal(card._fmtDistance("sensor.c2_distance"), "2.31\u2009km");

// Capteur déjà converti en miles par Home Assistant (système impérial).
const hassMiCard = { ...hass, config: { unit_system: { length: "mi" } } };
card.hass = hassMiCard;
states["sensor.c2_distance"].state = "1.44";
states["sensor.c2_distance"].attributes.unit_of_measurement = "mi";
assert.equal(card._fmtDistance("sensor.c2_distance"), "1.44\u2009mi");

// km natifs affichés en miles.
states["sensor.c2_distance"].state = "2.31";
states["sensor.c2_distance"].attributes.unit_of_measurement = "km";
assert.equal(card._fmtDistance("sensor.c2_distance"), "1.44\u2009mi");
card.hass = hass;
assert.equal(card._stateLabel("active"), "En marche");
assert.equal(card._stateLabel("paused"), "En pause");
assert.equal(card._beltOn(), true);
assert.equal(card._isAuto(), false);
assert.equal(card._unit().label, "km/h");

// unités impériales
const hassMi = {
  ...hass,
  config: { unit_system: { length: "mi" } },
};
card.hass = hassMi;
assert.equal(card._unit().label, "mph");
assert.equal(card._fmtSpeed(4.5), "2.8"); // 4.5 km/h ≈ 2.8 mph
assert.equal(card._fmtDistance("sensor.c2_distance"), "1.44\u2009mi");

/* 3b. Calories : estimation quand le capteur manque (WiLink) -------- */
const noCalStates = { ...states };
const noCalEntities = { ...entities };
delete noCalStates["sensor.c2_calories"];
delete noCalEntities["sensor.c2_calories"];
const hassNoCal = { ...hass, states: noCalStates, entities: noCalEntities };
const cardNoCal = new WalkingPadCard();
cardNoCal.hass = hassNoCal;
cardNoCal.config = { entity: "sensor.c2_etat" };
assert.equal(cardNoCal._estimatedCalories(), null, "sans poids: pas d'estimation");
cardNoCal.setConfig({ entity: "sensor.c2_etat", weight: 70 });
const est = cardNoCal._estimatedCalories();
// 4,5 km/h pendant 754 s à 70 kg → VO2 11 ml/kg/min → ≈ 48 kcal
assert.ok(est > 47 && est < 49, `estimation calories: ${est}`);

// Poids hors bornes → ignoré (pas d'estimation fantaisiste).
const cardWeight = new WalkingPadCard();
cardWeight.setConfig({ entity: "sensor.c2_etat", weight: "5" });
assert.equal(cardWeight.config.weight, null);
cardWeight.setConfig({ entity: "sensor.c2_etat", weight: "72.5" });
assert.equal(cardWeight.config.weight, 72.5);

/* 3c. Libérer / reprendre le lien Bluetooth ------------------------- */
const cardLink = new WalkingPadCard();
cardLink.hass = { ...hass, calls: [] };
cardLink.setConfig({ entity: "sensor.c2_etat" });
assert.equal(cardLink._stayOn(), true);

// Bande à l'arrêt : coupure immédiate, sans confirmation.
cardLink._requestRelease(false);
assert.equal(cardLink._confirmRelease, false);
assert.equal(cardLink.hass.calls.pop()?.domain, "switch");
assert.equal(cardLink._pendingStay, false);

// Bande en marche : premier appui = demande de confirmation.
cardLink._pendingStay = null;
cardLink._requestRelease(true);
assert.equal(cardLink._confirmRelease, true);
assert.equal(cardLink.hass.calls.length, 0);

// Second appui = coupure.
cardLink._requestRelease(true);
assert.equal(cardLink._confirmRelease, false);
assert.equal(cardLink.hass.calls.pop()?.service, "turn_off");

// Reprise du lien : rallume « rester connecté ».
cardLink._takeLink();
assert.equal(cardLink.hass.calls.pop()?.service, "turn_on");
assert.equal(cardLink._pendingStay, true);
clearTimeout(cardLink._confirmTimer);

/* 3d. Profils : poids et paliers par personne ------------------------ */
const cardProfiles = new WalkingPadCard();
cardProfiles.hass = hassNoCal;
cardProfiles.setConfig({
  entity: "sensor.c2_etat",
  weight: 80,
  presets: [2, 3, 4],
  profiles: [
    { name: "Marco", weight: 74, presets: [2, 4, 6] },
    { name: "Polo", weight: 61, presets: [1.5, 3, 4.5] },
  ],
});
assert.equal(cardProfiles._profiles().length, 2);
assert.equal(cardProfiles._activeProfile().name, "Marco", "profil par défaut : le premier");
assert.equal(cardProfiles._weight(), 74, "poids du profil actif");
assert.deepEqual(cardProfiles._presets(), [2, 4, 6], "paliers du profil actif");

cardProfiles._selectProfile("Polo");
assert.equal(cardProfiles._activeProfile().name, "Polo");
assert.equal(cardProfiles._weight(), 61);
assert.deepEqual(cardProfiles._presets(), [1.5, 3, 4.5]);

// Un seul profil : il s'applique sans sélecteur, même si un autre nom est stocké.
const cardOne = new WalkingPadCard();
cardOne.hass = hassNoCal;
cardOne.setConfig({
  entity: "sensor.c2_etat",
  weight: 80,
  profiles: [{ name: "Alex", weight: 60 }],
});
cardOne._storedProfile = "Inconnu";
assert.equal(cardOne._activeProfile().name, "Alex");
assert.equal(cardOne._weight(), 60);
const est60 = cardOne._estimatedCalories();
assert.ok(est60 > 41 && est60 < 42, `estimation à 60 kg : ${est60}`);

// Noms en double / poids invalides écartés.
const cardBad = new WalkingPadCard();
cardBad.setConfig({
  entity: "sensor.c2_etat",
  profiles: [
    { name: "A", weight: 70 },
    { name: "a", weight: 80 },
    { name: "", weight: 60 },
    { name: "B", weight: 10 },
  ],
});
assert.deepEqual(
  cardBad._profiles().map((p) => [p.name, p.weight]),
  [
    ["A", 70],
    ["B", null],
  ]
);

/* 3e. Paliers personnalisés (unités d'affichage) -------------------- */
const cardPreset = new WalkingPadCard();
cardPreset.hass = hass;
cardPreset.setConfig({ entity: "sensor.c2_etat", presets: [2, 3.5, 4.5, 6] });
assert.deepEqual(cardPreset._presets(), [2, 3.5, 4.5, 6]);

// Hors bornes → ramenés dans la plage du modèle (0,5–6 km/h).
cardPreset.setConfig({ entity: "sensor.c2_etat", presets: [0.2, 5, 9] });
assert.deepEqual(cardPreset._presets(), [0.5, 5, 6]);

// Valeurs invalides ignorées.
cardPreset.setConfig({ entity: "sensor.c2_etat", presets: ["x", -2, 4] });
assert.deepEqual(cardPreset._presets(), [4]);

// Paliers en mph convertis vers le natif (km/h) puis alignés sur le pas.
const hassPresetMi = { ...hass, config: { unit_system: { length: "mi" } } };
cardPreset.hass = hassPresetMi;
cardPreset.setConfig({ entity: "sensor.c2_etat", presets: [3, 5] });
assert.deepEqual(cardPreset._presets(), [5, 6]);
cardPreset.hass = hass;

/* 3f. Lissage : extrapolation entre deux poussées ------------------- */
const t0 = Date.now() - 20000;
const mkSample = (base, state, ts, attributes) => ({
  ...base,
  state: String(state),
  attributes: attributes ?? base.attributes,
  last_updated: new Date(ts).toISOString(),
});
const smoothStates = {
  ...states,
  "sensor.c2_duree": mkSample(states["sensor.c2_duree"], 700, t0),
  "sensor.c2_distance": mkSample(states["sensor.c2_distance"], 0.5, t0, {
    unit_of_measurement: "km",
  }),
  "sensor.c2_pas": mkSample(states["sensor.c2_pas"], 900, t0),
};
const hassSmooth = { ...hass, states: smoothStates };
const cardSmooth = new WalkingPadCard();
cardSmooth.hass = hassSmooth;
cardSmooth.setConfig({ entity: "sensor.c2_etat" });
cardSmooth._refreshTrends();

// Premier échantillon : aucun taux, valeur brute.
assert.equal(cardSmooth._smoothTotal("sensor.c2_duree", true, t0 + 3000), 700);

// Échantillon suivant 5 s plus tard : +5 s de durée → 1 s/s.
smoothStates["sensor.c2_duree"] = mkSample(smoothStates["sensor.c2_duree"], 705, t0 + 5000);
smoothStates["sensor.c2_distance"] = mkSample(
  smoothStates["sensor.c2_distance"],
  0.51,
  t0 + 5000
);
cardSmooth._refreshTrends();

// 2 s après l'échantillon : durée 707, distance 0,514 km (0,002 km/s).
assert.equal(cardSmooth._smoothTotal("sensor.c2_duree", true, t0 + 7000), 707);
assert.ok(
  Math.abs(cardSmooth._smoothTotal("sensor.c2_distance", true, t0 + 7000) - 0.514) < 1e-9
);
// À l'arrêt ou en pause : aucune extrapolation.
assert.equal(cardSmooth._smoothTotal("sensor.c2_duree", false, t0 + 7000), 705);
// Plafond de 6 s tant que l'échantillon reste récent (5 s + 6 s max).
assert.equal(cardSmooth._smoothTotal("sensor.c2_duree", true, t0 + 15000), 711);
// Échantillon trop vieux (pause, lien coupé) : on revient à la valeur réelle.
assert.equal(cardSmooth._smoothTotal("sensor.c2_duree", true, t0 + 60000), 705);
// Compteur remis à zéro (nouvelle séance) : le taux retombe à zéro.
smoothStates["sensor.c2_duree"] = mkSample(smoothStates["sensor.c2_duree"], 3, t0 + 9000);
cardSmooth._refreshTrends();
assert.equal(cardSmooth._smoothTotal("sensor.c2_duree", true, t0 + 20000), 3);

/* 4. Mode auto : pas de number de vitesse --------------------------- */
const autoStates = { ...states };
delete autoStates["number.c2_vitesse"];
const autoEntities = { ...entities };
delete autoEntities["number.c2_vitesse"];
const hassAuto = { ...hass, states: autoStates, entities: autoEntities };
const rAuto = resolveEntities(hassAuto, { entity: "sensor.c2_etat" });
assert.equal(rAuto.speedNumber, null, "auto: pas de number");
assert.equal(rAuto.belt, "switch.c2_bande", "auto: belt présent");
const cardAuto = new WalkingPadCard();
cardAuto.hass = hassAuto;
cardAuto.config = { entity: "sensor.c2_etat" };
assert.equal(cardAuto._isAuto(), true);

/* 5. Appareil lecture seule : aucune télécommande ------------------- */
const roStates = { ...states };
const roEntities = { ...entities };
for (const id of ["switch.c2_bande", "number.c2_vitesse", "button.c2_arret"]) {
  delete roStates[id];
  delete roEntities[id];
}
const hassRo = { ...hass, states: roStates, entities: roEntities };
const rRo = resolveEntities(hassRo, { entity: "sensor.c2_etat" });
assert.equal(rRo.belt, null);
assert.equal(rRo.speedNumber, null);
assert.equal(rRo.stop, null);
assert.equal(rRo.speed, "sensor.c2_vitesse_actuelle", "lecture seule: capteurs ok");
console.log("✓ tous les tests passent");
fs.rmSync(tmpDir, { recursive: true, force: true });
