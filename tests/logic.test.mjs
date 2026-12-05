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
  "const LitElement = class { static get properties() { return {}; } };\n" +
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
states["sensor.c2_protocole"].state = "ftms";
states["binary_sensor.c2_connecte"].state = "on";
states["switch.c2_bande"].state = "on";
states["switch.c2_rester_connecte"].state = "on";
states["switch.c2_bip"].state = "off";

const hass = {
  language: "fr",
  config: { unit_system: { length: "km" } },
  entities,
  devices: { dev1: { name_by_user: "WalkingPad C2" } },
  states,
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
assert.equal(card._fmtDistance(1234), "1.23\u2009km"); // espace fine insécable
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
assert.equal(card._fmtDistance(1609.344), "1.00\u2009mi");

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
