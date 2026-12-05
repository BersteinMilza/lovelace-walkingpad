/**
 * WalkingPad Card
 * Carte Lovelace pour l'intégration « Kingsmith WalkingPad » (custom_components/king_smith,
 * https://github.com/mcdax/hass-walkingpad).
 *
 * Pas de build : ce fichier EST la source, Lit est importé depuis unpkg.
 * Une seule entité suffit : les autres sont retrouvées via le registre d'entités
 * (même appareil, platform king_smith) puis via leur unique_id.
 */

import { LitElement, html, css, nothing } from "./vendor/lit.js";

const CARD_VERSION = "0.3.0";
const PLATFORM = "king_smith";

/* ------------------------------------------------------------------ *
 *  Clés d'entités de l'intégration (unique_id = "{MAC}-{clé}")
 * ------------------------------------------------------------------ */
const K = {
  speed: "walkingpad_current_speed",
  distance: "walkingpad_distance",
  duration: "walkingpad_duration",
  steps: "walkingpad_steps",
  calories: "walkingpad_calories",
  state: "walkingpad_state",
  mode: "walkingpad_mode",
  protocol: "walkingpad_protocol",
  connected: "walkingpad_connected",
  minSpeed: "walkingpad_min_speed",
  maxSpeed: "walkingpad_max_speed",
  increment: "walkingpad_speed_increment",
  belt: "walkingpad_belt_switch",
  beltTk: "walkingpad_belt",
  speedNumber: "walkingpad_speed",
  stop: "walkingpad_stop_session",
  reconnect: "walkingpad_reconnect",
  stayConnected: "walkingpad_stay_connected",
  sound: "walkingpad_sound",
  incline: "walkingpad_current_incline",
  inclineNumber: "walkingpad_incline",
  vibration: "walkingpad_current_vibration",
  vibrationNumber: "walkingpad_vibration",
};

/* ------------------------------------------------------------------ *
 *  i18n — suit la langue de Home Assistant
 * ------------------------------------------------------------------ */
const I18N = {
  fr: {
    device: "Tapis de marche",
    connected: "Connecté",
    disconnected: "Déconnecté",
    unknown: "Inconnu",
    state_stopped: "À l'arrêt",
    state_active: "En marche",
    state_paused: "En pause",
    state_starting: "Démarrage",
    state_standby: "Veille",
    start: "Démarrer",
    pause: "Mettre en pause",
    resume: "Reprendre",
    stop: "Arrêter la séance",
    stopLong: "Arrêter la séance (remet les compteurs à zéro)",
    autoMode: "Mode automatique",
    autoOn: "Auto activé",
    autoOff: "Auto désactivé",
    speed: "Vitesse",
    slower: "Moins vite",
    faster: "Plus vite",
    preset: "Vitesse rapide",
    time: "Durée",
    distance: "Distance",
    steps: "Pas",
    calories: "Calories",
    incline: "Inclinaison",
    vibration: "Vibration",
    stayConnected: "Rester connecté",
    sound: "Bip",
    protocol: "Protocole",
    noControl: "Ce tapis ne permet que la lecture (télécommande non activée).",
    noEntity: "Entité introuvable : vérifiez la configuration de la carte.",
    offBelt: "Tapis à l'arrêt",
    updated: "il y a",
    second: "s",
    minute: "min",
    hour: "h",
    justNow: "à l'instant",
    target: "consigne",
    enableRemote: "Activez la télécommande dans l'intégration pour piloter le tapis.",
    reconnect: "Reconnecter",
    release: "Libérer le tapis",
    releaseConfirm: "Confirmer la coupure",
    releaseHint:
      "Coupe le Bluetooth : l'appli KS Fit (ou un autre téléphone) pourra s'y connecter.",
    resumeLink: "Reprendre le lien",
    resumeHint: "Reprend le Bluetooth pour retrouver les données en direct.",
    caloriesEst: "Estimation d'après votre poids ({w} kg) : ce tapis ne remonte pas les calories.",
    noWeight:
      "Ce tapis ne remonte pas les calories. Renseignez votre poids dans les options de la carte pour les estimer.",
    profile: "Profil",
    ed_presets: "Paliers de vitesse",
    ed_advanced: "Profils : option YAML « profiles » (voir le README).",
    ed_hint:
      "Choisissez n'importe quelle entité du tapis : les autres sont retrouvées automatiquement (même appareil, plateforme king_smith).",
    ed_stats: "Statistiques (durée, distance, pas, calories)",
    ed_connection: "Badge de connexion",
    ed_stay: "Bouton « libérer / reprendre le lien »",
    ed_weight: "Poids (kg)",
    ed_weight_hint:
      "Sert à estimer les calories quand le tapis ne les remonte pas (WiLink). Laisser vide pour masquer l'estimation.",
    ed_protocol: "Protocole et état",
    ed_sound: "Bouton bip",
    ed_incline: "Inclinaison / vibration (Sperax)",
  },
  en: {
    device: "WalkingPad",
    connected: "Connected",
    disconnected: "Disconnected",
    unknown: "Unknown",
    state_stopped: "Stopped",
    state_active: "Walking",
    state_paused: "Paused",
    state_starting: "Starting",
    state_standby: "Standby",
    start: "Start",
    pause: "Pause",
    resume: "Resume",
    stop: "Stop session",
    stopLong: "Stop session (resets counters)",
    autoMode: "Auto mode",
    autoOn: "Auto on",
    autoOff: "Auto off",
    speed: "Speed",
    slower: "Slower",
    faster: "Faster",
    preset: "Quick speed",
    time: "Duration",
    distance: "Distance",
    steps: "Steps",
    calories: "Calories",
    incline: "Incline",
    vibration: "Vibration",
    stayConnected: "Stay connected",
    sound: "Beep",
    protocol: "Protocol",
    noControl: "This treadmill is read-only (remote control disabled).",
    noEntity: "Entity not found: check the card configuration.",
    offBelt: "Belt stopped",
    updated: "ago",
    second: "s",
    minute: "min",
    hour: "h",
    justNow: "just now",
    target: "target",
    enableRemote: "Enable remote control in the integration to drive the belt.",
    reconnect: "Reconnect",
    release: "Release treadmill",
    releaseConfirm: "Confirm release",
    releaseHint:
      "Releases Bluetooth so the KS Fit app (or another phone) can connect.",
    resumeLink: "Take the link back",
    resumeHint: "Takes the Bluetooth link back for live data.",
    caloriesEst: "Estimate from your weight ({w} kg): this treadmill doesn't report calories.",
    noWeight:
      "This treadmill doesn't report calories. Set your weight in the card options to estimate them.",
    profile: "Profile",
    ed_presets: "Speed presets",
    ed_advanced: "Profiles: YAML option « profiles » (see README).",
    ed_hint:
      "Pick any entity of the treadmill: the others are discovered automatically (same device, king_smith platform).",
    ed_stats: "Statistics (duration, distance, steps, calories)",
    ed_connection: "Connection badge",
    ed_stay: "Release / take-back link button",
    ed_weight: "Weight (kg)",
    ed_weight_hint:
      "Used to estimate calories when the treadmill doesn't report them (WiLink). Leave empty to hide the estimate.",
    ed_protocol: "Protocol and state",
    ed_sound: "Beep button",
    ed_incline: "Incline / vibration (Sperax)",
  },
};

/* ------------------------------------------------------------------ *
 *  Helpers
 * ------------------------------------------------------------------ */
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/** Paliers de vitesse configurés (unités d'affichage), ou null. */
function sanitizePresets(list) {
  if (!Array.isArray(list)) return null;
  const out = [];
  for (const raw of list) {
    const value = Number(raw);
    if (!Number.isFinite(value) || value <= 0 || value > 99) continue;
    out.push(value);
    if (out.length >= 8) break;
  }
  return out.length ? out : null;
}

/** Profils : nom unique, poids optionnel, paliers optionnels. */
function sanitizeProfiles(list) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const out = [];
  for (const raw of list) {
    if (!raw || typeof raw !== "object") continue;
    const name = String(raw.name ?? "").trim().slice(0, 40);
    if (!name || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    const weight = Number(raw.weight);
    out.push({
      name,
      weight: Number.isFinite(weight) && weight >= 20 && weight <= 300 ? weight : null,
      presets: sanitizePresets(raw.presets),
    });
    if (out.length >= 8) break;
  }
  return out;
}

function langOf(hass) {
  const l = (hass?.language || "en").slice(0, 2).toLowerCase();
  return I18N[l] ? l : "en";
}

/** Retrouve toutes les entités de l'appareil à partir d'une seule. */
function resolveEntities(hass, config) {
  const out = {};
  if (!hass) return out;

  const registry = hass.entities || {};
  const seedId = config.entity;
  const seed = registry[seedId];
  const deviceId = seed?.device_id;

  let candidates = [];
  if (deviceId) {
    candidates = Object.values(registry).filter(
      (e) => e.device_id === deviceId && (e.platform === PLATFORM || !e.platform)
    );
  }
  // Repli : pas de registre (ou entité hors registre) → on balaie les états.
  if (!candidates.length) {
    candidates = Object.keys(hass.states)
      .filter((id) => /walkingpad_/.test(id))
      .map((id) => ({ entity_id: id }));
  }

  // Une entité peut être retrouvée par sa translation_key, par le suffixe de
  // son unique_id ("{MAC}-{clé}") ou, à défaut, par le suffixe de son entity_id
  // (le préfixe contient le nom de l'appareil, choisi par l'utilisateur).
  const knownKeys = [...new Set(Object.values(K))].sort((a, b) => b.length - a.length);
  const byKey = new Map();
  for (const entry of candidates) {
    if (!entry?.entity_id) continue;
    const keys = new Set();
    if (entry.translation_key) keys.add(entry.translation_key);
    const uid = entry.unique_id || "";
    const dash = uid.indexOf("-");
    if (dash > 0) keys.add(uid.slice(dash + 1));
    for (const key of knownKeys) {
      if (entry.entity_id.endsWith(key)) {
        keys.add(key);
        break;
      }
    }
    for (const key of keys) {
      if (key && !byKey.has(key)) byKey.set(key, entry.entity_id);
    }
  }

  const pick = (...keys) => {
    for (const key of keys) {
      const id = byKey.get(key);
      if (id && hass.states[id]) return id;
    }
    // dernier recours : l'entité de départ si elle corresponds à une clé attendue
    for (const key of keys) {
      if (seedId && seedId.endsWith(key)) return seedId;
    }
    return null;
  };

  out.speed = pick(K.speed);
  out.distance = pick(K.distance);
  out.duration = pick(K.duration);
  out.steps = pick(K.steps);
  out.calories = pick(K.calories);
  out.state = pick(K.state);
  out.mode = pick(K.mode);
  out.protocol = pick(K.protocol);
  out.connected = pick(K.connected);
  out.minSpeed = pick(K.minSpeed);
  out.maxSpeed = pick(K.maxSpeed);
  out.increment = pick(K.increment);
  out.belt = pick(K.belt, K.beltTk);
  out.speedNumber = pick(K.speedNumber);
  out.stop = pick(K.stop);
  out.reconnect = pick(K.reconnect);
  out.stayConnected = pick(K.stayConnected);
  out.sound = pick(K.sound);
  out.incline = pick(K.incline);
  out.inclineNumber = pick(K.inclineNumber);
  out.vibration = pick(K.vibration);
  out.vibrationNumber = pick(K.vibrationNumber);
  out._deviceId = deviceId;
  return out;
}

/* ------------------------------------------------------------------ *
 *  Carte
 * ------------------------------------------------------------------ */
class WalkingPadCard extends LitElement {
  static get properties() {
    return {
      hass: {},
      config: {},
      _now: { type: Number },
    };
  }

  constructor() {
    super();
    this._pendingSpeed = null;
    this._pendingSpeedUntil = 0;
    this._pendingBelt = null;
    this._pendingBeltUntil = 0;
    this._stopping = false;
    this._pendingStay = null;
    this._pendingStayUntil = 0;
    this._confirmRelease = false;
    this._confirmTimer = null;
    this._storedProfile = undefined;
    this._trend = {};
    this._now = Date.now();
  }

  connectedCallback() {
    super.connectedCallback();
    // 1 s : les compteurs sont extrapolés entre deux poussées de l'intégration
    // (~5 s), sinon les tuiles sautent d'un cran à chaque mise à jour.
    this._tick = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      this._now = Date.now();
    }, 1000);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._tick) clearInterval(this._tick);
    this._tick = null;
    if (this._confirmTimer) clearTimeout(this._confirmTimer);
    this._confirmTimer = null;
  }

  setConfig(config) {
    if (!config || !config.entity) {
      throw new Error("WalkingPad Card : il faut définir 'entity' (n'importe quelle entité du tapis).");
    }
    this.config = {
      show_stats: true,
      show_connection: true,
      show_stay_connected: true,
      show_protocol: true,
      show_sound: true,
      show_incline: true,
      accent: "",
      weight: null,
      presets: null,
      profiles: [],
      ...config,
    };
    // Poids en kg, borné : sert uniquement à estimer les calories.
    const weight = Number(this.config.weight);
    this.config.weight = Number.isFinite(weight) && weight >= 20 && weight <= 300 ? weight : null;
    this.config.presets = sanitizePresets(this.config.presets);
    this.config.profiles = sanitizeProfiles(this.config.profiles);
    this._storedProfile = undefined;
    this._memo = null;
  }

  getCardSize() {
    return 5;
  }

  static async getConfigElement() {
    return document.createElement("walkingpad-card-editor");
  }

  static getStubConfig(hass) {
    const registry = hass?.entities || {};
    const ids = Object.values(registry).filter((e) => e.platform === PLATFORM);
    const preferred =
      ids.find((e) => e.translation_key === K.state) ||
      ids.find((e) => e.translation_key === K.speed) ||
      ids[0];
    const fallback = Object.keys(hass?.states || {}).find((id) => /^sensor\..*walkingpad_state/.test(id));
    return { entity: preferred?.entity_id || fallback || "" };
  }

  /* -------------------------- data -------------------------- */

  get _r() {
    const registry = this.hass?.entities;
    if (!this._memo || this._memo.registry !== registry || this._memo.seed !== this.config?.entity) {
      this._memo = {
        registry,
        seed: this.config?.entity,
        res: resolveEntities(this.hass, this.config || {}),
      };
    }
    return this._memo.res;
  }

  _st(id) {
    return id ? this.hass?.states?.[id] : undefined;
  }

  _num(id) {
    const s = this._st(id);
    if (!s || s.state === "unknown" || s.state === "unavailable") return null;
    const v = parseFloat(s.state);
    return Number.isFinite(v) ? v : null;
  }

  _attrNum(id, attr) {
    const s = this._st(id);
    const v = s ? parseFloat(s.attributes?.[attr]) : NaN;
    return Number.isFinite(v) ? v : null;
  }

  willUpdate(changed) {
    if (changed.has("hass") || changed.has("config")) this._refreshTrends();
  }

  /**
   * Taux de progression des compteurs (durée, distance, pas, calories).
   *
   * L'intégration ne pousse l'état que toutes les ~5 s. On garde le dernier
   * échantillon et on extrapole entre deux poussées : les tuiles avancent en
   * continu au lieu de sauter d'un cran, sans dériver si le lien se coupe
   * (l'extrapolation est plafonnée à 6 s).
   */
  _refreshTrends() {
    const r = this._r || {};
    const ids = [r.duration, r.distance, r.steps, r.calories].filter(Boolean);
    if (!ids.length) return;
    for (const id of ids) {
      const s = this._st(id);
      const value = this._num(id);
      if (!s || value === null) {
        this._trend[id] = null;
        continue;
      }
      const ts = new Date(s.last_updated || s.last_changed || 0).getTime();
      if (!Number.isFinite(ts)) continue;
      const prev = this._trend[id];
      if (prev && prev.ts === ts && prev.value === value) continue;
      let rate = 0;
      if (prev && ts > prev.ts && value >= prev.value) {
        const instant = (value - prev.value) / ((ts - prev.ts) / 1000);
        // Moyenne glissante : un échantillon isolé ne fait pas sursauter la valeur.
        rate = prev.rate ? prev.rate * 0.4 + instant * 0.6 : instant;
      }
      this._trend[id] = { value, ts, rate: Math.max(0, rate) };
    }
  }

  /** Valeur d'un compteur interpolée depuis le dernier échantillon. */
  _smoothTotal(id, running, now = Date.now()) {
    const value = this._num(id);
    if (value === null) return null;
    const trend = this._trend?.[id];
    if (!running || !trend || trend.value !== value || trend.rate <= 0) return value;
    const age = (now - trend.ts) / 1000;
    // Échantillon trop vieux (séance en pause, lien coupé) : on ne prolonge
    // pas un rythme qui date de plusieurs intervalles.
    if (age < 0 || age > 12) return value;
    return value + trend.rate * Math.min(age, 6);
  }

  _t() {
    return I18N[langOf(this.hass)];
  }

  /** Facteur natif → affichage (l'intégration parle en km/h). */
  _unit() {
    const r = this._r;
    const nativeUnit =
      this._st(r.speedNumber)?.attributes?.unit_of_measurement ||
      this._st(r.speed)?.attributes?.unit_of_measurement ||
      "km/h";
    const nativeMph = /mph|mi\/h/i.test(nativeUnit);
    const displayMph = (this.hass?.config?.unit_system?.length || "km") === "mi";
    const factor = nativeMph === displayMph ? 1 : nativeMph ? 1 / 0.621371 : 0.621371;
    return { factor, label: displayMph ? "mph" : "km/h" };
  }

  _bounds() {
    const r = this._r;
    const min = this._attrNum(r.speedNumber, "min") ?? this._num(r.minSpeed) ?? 0.5;
    const max =
      this._attrNum(r.speedNumber, "max") ?? this._num(r.maxSpeed) ?? Math.max(min + 5, 6);
    const step = this._attrNum(r.speedNumber, "step") ?? this._num(r.increment) ?? 0.5;
    return { min, max, step: step > 0 ? step : 0.5 };
  }

  _beltOn() {
    if (this._pendingBelt !== null && Date.now() < this._pendingBeltUntil) {
      return this._pendingBelt;
    }
    const r = this._r;
    const s = this._st(r.belt);
    return s?.state === "on";
  }

  _beltState() {
    const r = this._r;
    const s = this._st(r.state);
    if (!s || s.state === "unknown" || s.state === "unavailable") {
      return this._beltOn() ? "active" : "stopped";
    }
    return s.state;
  }

  _targetSpeed() {
    if (this._pendingSpeed !== null && Date.now() < this._pendingSpeedUntil) {
      return this._pendingSpeed;
    }
    const r = this._r;
    const n = this._num(r.speedNumber);
    if (n !== null) return n;
    return this._num(r.speed);
  }

  _connected() {
    const r = this._r;
    const s = this._st(r.connected);
    if (!s) return null;
    return s.state === "on";
  }

  _isAuto() {
    // En mode auto, l'intégration ne crée pas le number de vitesse.
    return !this._r.speedNumber && !!this._r.belt;
  }

  /* -------------------------- profils -------------------------- */

  _profiles() {
    return this.config?.profiles || [];
  }

  _profileStorageKey() {
    const id = this._r?._deviceId || this.config?.entity || "walkingpad";
    return `walkingpad-card:profile:${id}`;
  }

  _storedProfileName() {
    if (this._storedProfile !== undefined) return this._storedProfile;
    let name = null;
    try {
      name = typeof localStorage !== "undefined" ? localStorage.getItem(this._profileStorageKey()) : null;
    } catch {
      // Navigation privée : la sélection reste en mémoire.
      name = null;
    }
    this._storedProfile = name;
    return name;
  }

  _activeProfile() {
    const profiles = this._profiles();
    if (!profiles.length) return null;
    if (profiles.length === 1) return profiles[0];
    const stored = this._storedProfileName();
    return profiles.find((p) => p.name === stored) || profiles[0];
  }

  _selectProfile(name) {
    this._storedProfile = name;
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(this._profileStorageKey(), name);
      }
    } catch {
      // Stockage indisponible : la sélection reste en mémoire.
    }
    this.requestUpdate();
  }

  /** Poids du profil actif, sinon poids global de la carte. */
  _weight() {
    return this._activeProfile()?.weight ?? this.config?.weight ?? null;
  }

  /* -------------------------- actions -------------------------- */

  _call(domain, service, data) {
    this.hass.callService(domain, service, data);
  }

  _toggleBelt() {
    const r = this._r;
    if (!r.belt) return;
    const on = this._beltOn();
    this._pendingBelt = !on;
    this._pendingBeltUntil = Date.now() + 6000;
    this._call("switch", on ? "turn_off" : "turn_on", { entity_id: r.belt });
    this.requestUpdate();
  }

  _stop() {
    const r = this._r;
    if (!r.stop) return;
    this._stopping = true;
    this._pendingBelt = false;
    this._pendingBeltUntil = Date.now() + 6000;
    this._call("button", "press", { entity_id: r.stop });
    setTimeout(() => {
      this._stopping = false;
      this.requestUpdate();
    }, 2500);
    this.requestUpdate();
  }

  _setSpeed(nativeValue) {
    const r = this._r;
    if (!r.speedNumber) return;
    const { min, max, step } = this._bounds();
    const snapped = clamp(Math.round(nativeValue / step) * step, min, max);
    const value = Math.round(snapped * 100) / 100;
    this._pendingSpeed = value;
    this._pendingSpeedUntil = Date.now() + 10000;
    this._call("number", "set_value", { entity_id: r.speedNumber, value });
    this.requestUpdate();
  }

  _nudge(dir) {
    const { step } = this._bounds();
    const current = this._targetSpeed() ?? this._bounds().min;
    this._setSpeed(current + dir * step);
  }

  _toggleSwitch(id) {
    const s = this._st(id);
    if (!s) return;
    this._call("switch", s.state === "on" ? "turn_off" : "turn_on", { entity_id: id });
  }

  _press(id) {
    if (id) this._call("button", "press", { entity_id: id });
  }

  /** Switch « rester connecté » avec optimisme local (le BLE met ~1 s). */
  _stayOn() {
    if (this._pendingStay !== null && Date.now() < this._pendingStayUntil) {
      return this._pendingStay;
    }
    return this._st(this._r.stayConnected)?.state === "on";
  }

  _releaseLink() {
    const r = this._r;
    if (!r.stayConnected) return;
    this._pendingStay = false;
    this._pendingStayUntil = Date.now() + 8000;
    this._confirmRelease = false;
    if (this._confirmTimer) clearTimeout(this._confirmTimer);
    this._confirmTimer = null;
    this._call("switch", "turn_off", { entity_id: r.stayConnected });
    this.requestUpdate();
  }

  /** Coupe le lien ; demande confirmation si la bande tourne encore. */
  _requestRelease(running) {
    if (running && !this._confirmRelease) {
      this._confirmRelease = true;
      if (this._confirmTimer) clearTimeout(this._confirmTimer);
      this._confirmTimer = setTimeout(() => {
        this._confirmRelease = false;
        this._confirmTimer = null;
        this.requestUpdate();
      }, 6000);
      this.requestUpdate();
      return;
    }
    this._releaseLink();
  }

  _takeLink() {
    const r = this._r;
    if (!r.stayConnected) return;
    this._pendingStay = true;
    this._pendingStayUntil = Date.now() + 8000;
    this._call("switch", "turn_on", { entity_id: r.stayConnected });
    this.requestUpdate();
  }

  /* -------------------------- format -------------------------- */

  _fmtDuration(seconds) {
    if (seconds === null) return "—";
    const s = Math.max(0, Math.round(seconds));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    const pad = (n) => String(n).padStart(2, "0");
    return h > 0 ? `${h}:${pad(m)}:${pad(sec)}` : `${m}:${pad(sec)}`;
  }

  /**
   * Distance de l'entité convertie en kilomètres.
   *
   * L'intégration publie la distance en km (`native_unit_of_measurement =
   * km`, elle divise déjà les mètres du protocole par 1000) et Home Assistant
   * la convertit en miles si le système d'unités est impérial : on lit donc
   * `unit_of_measurement` au lieu de supposer des mètres.
   */
  _distanceKm(id, rawValue) {
    const value = rawValue ?? this._num(id);
    if (value === null || value === undefined) return null;
    const unit = String(this._st(id)?.attributes?.unit_of_measurement || "km").toLowerCase();
    if (unit === "m") return value / 1000;
    if (unit === "mi") return value * 1.609344;
    if (unit === "ft") return value * 0.0003048;
    if (unit === "yd") return value * 0.0009144;
    // km, ou unité inconnue : l'intégration parle en km.
    return value;
  }

  _fmtDistance(id, rawValue) {
    const km = this._distanceKm(id, rawValue);
    if (km === null) return "—";
    const mi = (this.hass?.config?.unit_system?.length || "km") === "mi";
    const value = mi ? km / 1.609344 : km;
    const unit = mi ? "mi" : "km";
    if (value < 10) return `${value.toFixed(2)}\u2009${unit}`;
    return `${value.toFixed(1)}\u2009${unit}`;
  }

  /**
   * Calories estimées quand le tapis ne les remonte pas (protocole WiLink).
   *
   * Marche à plat, équation ACSM : VO2 = 0,1 × vitesse(m/min) + 3,5 ml/kg/min,
   * puis kcal/min = VO2 × poids(kg) / 200. Repli sur la distance (≈ 0,7 kcal
   * par kg et par km) quand la vitesse instantanée est nulle (pause).
   */
  _estimatedCalories(duration) {
    const weight = this._weight();
    if (!weight) return null;
    const r = this._r;
    if (duration === undefined) duration = this._num(r.duration); // secondes
    const speed = this._num(r.speed) ?? this._targetSpeed(); // km/h natifs
    if (duration && duration > 0 && speed && speed > 0.3) {
      const vo2 = 0.1 * ((speed * 1000) / 60) + 3.5;
      return ((vo2 * weight) / 200) * (duration / 60);
    }
    const km = this._distanceKm(r.distance);
    if (km && km > 0) return 0.7 * weight * km;
    return null;
  }

  _fmtSpeed(nativeValue, digits) {
    if (nativeValue === null) return "—";
    const { factor } = this._unit();
    const v = nativeValue * factor;
    return v.toFixed(digits ?? (Math.abs(v) < 10 ? 1 : 0));
  }

  /** Format compact : « 2 » au lieu de « 2.0 » quand la valeur est entière. */
  _fmtShort(nativeValue) {
    if (nativeValue === null) return "—";
    const { factor } = this._unit();
    const v = nativeValue * factor;
    return Math.abs(v - Math.round(v)) < 0.05 ? String(Math.round(v)) : v.toFixed(1);
  }

  _stateLabel(state) {
    const t = this._t();
    const map = {
      active: t.state_active,
      paused: t.state_paused,
      stopped: t.state_stopped,
      standby: t.state_standby,
      starting: t.state_starting,
    };
    return map[state] || t.unknown;
  }

  _ago(dateIso) {
    const t = this._t();
    if (!dateIso) return "";
    const seconds = Math.max(0, Math.round((this._now - new Date(dateIso).getTime()) / 1000));
    if (seconds < 3) return t.justNow;
    if (seconds < 60) return `${t.updated} ${seconds} ${t.second}`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${t.updated} ${minutes} ${t.minute}`;
    return `${t.updated} ${Math.floor(minutes / 60)} ${t.hour}`;
  }

  /* -------------------------- render -------------------------- */

  render() {
    // `nothing` et non `html``` : un template vide comme premier rendu casse
    // le suivi des parts de Lit au rendu suivant (les attributs atterrissent
    // sur les commentaires-marqueurs).
    if (!this.hass || !this.config || !this.config.entity) return nothing;
    const r = this._r;
    const t = this._t();

    if (!r.speed && !r.state && !r.belt) {
      return html`
        <ha-card>
          <div class="panel empty">
            <ha-icon icon="mdi:alert-circle-outline"></ha-icon>
            <div>${t.noEntity}</div>
            <code>${this.config.entity}</code>
          </div>
        </ha-card>
      `;
    }

    const beltState = this._beltState();
    const running = beltState === "active" || beltState === "starting";
    const currentSpeed = this._num(r.speed);
    const bounds = this._bounds();

    const ctx = {
      r,
      t,
      beltState,
      running,
      connected: this._connected(),
      auto: this._isAuto(),
      hasControl: !!r.belt,
      currentSpeed,
      target: this._targetSpeed(),
      bounds,
      unit: this._unit(),
      protocol: this._st(r.protocol)?.state,
      accent: this.config.accent || "#10e08a",
      stateClass: running ? "active" : beltState,
      deviceName:
        this.hass.devices?.[r._deviceId]?.name_by_user ||
        this.hass.devices?.[r._deviceId]?.name ||
        this._st(r.speed)?.attributes?.friendly_name ||
        t.device,
    };
    ctx.ratio =
      bounds.max > bounds.min
        ? clamp(((currentSpeed ?? 0) - bounds.min) / (bounds.max - bounds.min), 0, 1)
        : 0;

    return html`
      <ha-card>
        <div class="panel ${ctx.stateClass}" style="--wp-accent:${ctx.accent}">
          ${this._renderTop(ctx)} ${this._renderHero(ctx)} ${this._renderBeltStrip(ctx)}
          ${this.config.show_stats ? this._renderStats(ctx) : ""} ${this._renderFooter(ctx)}
        </div>
      </ha-card>
    `;
  }

  /* ---------------------------------------------------------------- *
   *  Bloc haut : appareil + badges
   * ---------------------------------------------------------------- */
  _renderTop(ctx) {
    const { t, r, deviceName, beltState, connected, protocol } = ctx;
    return html`
      <div class="top">
        <div class="device">
          <div class="device-icon ${beltState === "active" ? "on" : ""}">
            <ha-icon icon="mdi:run-fast"></ha-icon>
          </div>
          <div class="device-text">
            <div class="device-name">${deviceName}</div>
            <div class="device-sub">
              ${this.config.show_protocol && protocol && protocol !== "unknown"
                ? html`<span class="proto">${protocol.toUpperCase()}</span>`
                : ""}
              ${r.speed
                ? html`<span class="ago">${this._ago(this._st(r.speed)?.last_updated)}</span>`
                : ""}
            </div>
          </div>
        </div>
        <div class="chips">
          ${this.config.show_connection
            ? html`<span class="chip conn ${connected === false ? "off" : connected ? "on" : ""}">
                <span class="dot"></span>${connected === false
                  ? t.disconnected
                  : connected
                    ? t.connected
                    : t.unknown}
              </span>`
            : ""}
          <span class="chip state ${beltState}">${this._stateLabel(beltState)}</span>
        </div>
      </div>
    `;
  }

  /* ---------------------------------------------------------------- *
   *  Bloc central : cadran de vitesse + commandes
   * ---------------------------------------------------------------- */
  _renderHero(ctx) {
    const { t, r, running, auto, hasControl, currentSpeed, target, bounds, unit, ratio } = ctx;
    const accent = ctx.accent;

    // Cadran de 270° : le trait démarre en bas à gauche (rotation 135°)
    const RADIUS = 78;
    const CIRC = 2 * Math.PI * RADIUS;
    const ARC = CIRC * 0.75;
    const dash = ARC * ratio;

    return html`
      <div class="hero">
        <div class="gauge-wrap">
          <div class="halo ${running ? "on" : ""}"></div>
          <svg class="gauge" viewBox="0 0 200 200" role="img" aria-label="${t.speed}">
            <defs>
              <linearGradient id="wp-grad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="${accent}"></stop>
                <stop offset="100%" stop-color="#38bdf8"></stop>
              </linearGradient>
              <filter id="wp-glow" x="-25%" y="-25%" width="150%" height="150%">
                <feGaussianBlur stdDeviation="2.6" result="blur"></feGaussianBlur>
                <feMerge>
                  <feMergeNode in="blur"></feMergeNode>
                  <feMergeNode in="SourceGraphic"></feMergeNode>
                </feMerge>
              </filter>
            </defs>
            <circle class="track" cx="100" cy="100" r="${RADIUS}" transform="rotate(135 100 100)"></circle>
            <circle
              class="bar"
              cx="100"
              cy="100"
              r="${RADIUS}"
              transform="rotate(135 100 100)"
              style="stroke-dasharray:${ARC} ${CIRC};stroke-dashoffset:${ARC - dash}"
            ></circle>
            <circle class="cap-track" cx="100" cy="100" r="${RADIUS - 14}" transform="rotate(135 100 100)"></circle>
          </svg>
          <div class="gauge-center">
            <div class="speed-value ${running ? "live" : ""}">
              <span class="num">${this._fmtSpeed(currentSpeed)}</span>
              <span class="unit">${unit.label}</span>
            </div>
            <div class="speed-sub">
              ${target !== null ? html`<span>${t.target} ${this._fmtSpeed(target)}</span>` : ""}
            </div>
          </div>
          <div class="gauge-scale">
            <span>${this._fmtShort(bounds.min)}</span>
            <span>${this._fmtSpeed(bounds.max, 0)}</span>
          </div>
        </div>

        <div class="controls">${this._renderControls(ctx)}</div>
      </div>
    `;
  }

  _renderControls(ctx) {
    const { t, r, running, auto, hasControl, target, bounds, unit, beltState } = ctx;

    if (!hasControl) {
      return html`${this._renderProfiles()}<div class="hint">
        <ha-icon icon="mdi:information-outline"></ha-icon>
        <span>${t.noControl}<br /><small>${t.enableRemote}</small></span>
      </div>`;
    }

    return html`${this._renderProfiles()}
      <div class="main-row">
        <div class="pulse-wrap">
          ${running ? html`<span class="pulse"></span>` : ""}
          <button
            class="btn main ${running ? "running" : "idle"}"
            title=${running ? (auto ? t.autoOff : t.pause) : auto ? t.autoOn : t.start}
            aria-label=${running ? t.pause : t.start}
            @click=${this._toggleBelt}
          >
            <ha-icon
              icon=${auto
                ? running
                  ? "mdi:autorenew"
                  : "mdi:autorenew-off"
                : running
                  ? "mdi:pause"
                  : "mdi:play"}
            ></ha-icon>
          </button>
        </div>

        <button
          class="btn stop ${this._stopping ? "busy" : ""}"
          title=${t.stopLong}
          aria-label=${t.stop}
          ?disabled=${!r.stop || this._stopping || (!running && beltState !== "paused")}
          @click=${this._stop}
        >
          <ha-icon icon=${this._stopping ? "mdi:loading" : "mdi:stop"}></ha-icon>
        </button>
      </div>

      ${auto
        ? html`<div class="auto-note">
            <ha-icon icon="mdi:run-fast"></ha-icon>
            <span>${running ? t.autoOn : t.autoOff}</span>
          </div>`
        : html`
            <div class="stepper ${running ? "" : "dim"}">
              <button class="btn step-btn" aria-label=${t.slower} @click=${() => this._nudge(-1)}>
                <ha-icon icon="mdi:minus"></ha-icon>
              </button>
              <div class="step-value">
                <span class="v">${this._fmtSpeed(target ?? bounds.min)}</span>
                <span class="u">${unit.label}</span>
              </div>
              <button class="btn step-btn" aria-label=${t.faster} @click=${() => this._nudge(1)}>
                <ha-icon icon="mdi:plus"></ha-icon>
              </button>
            </div>

            <div class="presets">
              ${this._presets().map(
                (value) => html`
                  <button
                    class="preset"
                    title="${t.preset} ${this._fmtShort(value)} ${unit.label}"
                    @click=${() => this._setSpeed(value)}
                  >
                    ${this._fmtShort(value)}
                  </button>
                `
              )}
            </div>
          `}
    `;
  }

  /* ---------------------------------------------------------------- *
   *  Profils (sélecteur affiché dès deux profils configurés)
   * ---------------------------------------------------------------- */
  _renderProfiles() {
    const profiles = this._profiles();
    if (profiles.length < 2) return "";
    const active = this._activeProfile();
    return html`<div class="profiles" role="group" aria-label=${this._t().profile}>
      ${profiles.map(
        (profile) => html`<button
          class="profile ${active === profile ? "on" : ""}"
          title=${profile.weight ? `${profile.name} — ${profile.weight} kg` : profile.name}
          @click=${() => this._selectProfile(profile.name)}
        >
          <ha-icon icon="mdi:account"></ha-icon>
          <span>${profile.name}</span>
        </button>`
      )}
    </div>`;
  }

  /* ---------------------------------------------------------------- *
   *  Tapis animé
   * ---------------------------------------------------------------- */
  _renderBeltStrip(ctx) {
    const { running, currentSpeed, unit } = ctx;
    return html`
      <div class="belt-strip ${running ? "running" : ""}">
        <div
          class="belt-lines"
          style="--wp-belt-dur:${this._beltDuration(currentSpeed, unit.factor)}s"
        ></div>
        <ha-icon class="runner ${running ? "on" : ""}" icon="mdi:walk"></ha-icon>
      </div>
    `;
  }

  _renderStats(ctx) {
    const { t, r, running } = ctx;
    const duration = this._smoothTotal(r.duration, running);
    const distance = this._smoothTotal(r.distance, running);
    const steps = this._smoothTotal(r.steps, running);
    // Protocole WiLink : aucune entité calories → estimation locale.
    const calories = this._smoothTotal(r.calories, running);
    const estimated = calories === null ? this._estimatedCalories(duration) : null;
    const caloriesValue =
      calories !== null
        ? `${Math.round(calories)}\u2009kcal`
        : estimated !== null
          ? `≈\u2009${Math.round(estimated)}\u2009kcal`
          : "—";
    const caloriesTitle =
      calories !== null
        ? ""
        : estimated !== null
          ? t.caloriesEst.replace("{w}", this._weight())
          : t.noWeight;
    const tiles = [
      { icon: "mdi:timer-outline", label: t.time, value: this._fmtDuration(duration) },
      { icon: "mdi:map-marker-distance", label: t.distance, value: this._fmtDistance(r.distance, distance) },
      { icon: "mdi:shoe-print", label: t.steps, value: steps === null ? "—" : Math.round(steps).toLocaleString(this.hass?.language || "en") },
      { icon: "mdi:fire", label: t.calories, value: caloriesValue, title: caloriesTitle },
    ];
    return html`
      <div class="stats">
        ${tiles.map(
          (tile) => html`
            <div class="stat" title=${tile.title || ""}>
              <ha-icon icon=${tile.icon}></ha-icon>
              <div class="stat-text">
                <div class="stat-value">${tile.value}</div>
                <div class="stat-label">${tile.label}</div>
              </div>
            </div>
          `
        )}
      </div>
    `;
  }

  _renderFooter(ctx) {
    const { t, r, connected, protocol, running } = ctx;
    const disconnected = connected === false;
    const incline = this._num(r.incline);
    const vibration = this._num(r.vibration);
    const showIncline = this.config.show_incline && incline !== null && r.inclineNumber;
    const showVibration = this.config.show_incline && vibration !== null && r.vibrationNumber;
    const sound = this._st(r.sound);
    const showLink = this.config.show_stay_connected && !!r.stayConnected;
    const stayOn = showLink ? this._stayOn() : null;

    if (
      !showLink &&
      !this.config.show_sound &&
      !showIncline &&
      !showVibration &&
      !r.reconnect
    ) {
      return "";
    }

    return html`
      <div class="footer">
        <div class="footer-left">
          ${showIncline
            ? html`<div class="mini">
                <ha-icon icon="mdi:image-filter-hdr"></ha-icon>
                <span>${t.incline} ${Math.round(incline)}/10</span>
              </div>`
            : ""}
          ${showVibration
            ? html`<div class="mini">
                <ha-icon icon="mdi:vibrate"></ha-icon>
                <span>${t.vibration} ${Math.round(vibration)}/4</span>
              </div>`
            : ""}
          ${this.config.show_sound && sound
            ? html`<button
                class="mini toggle ${sound.state === "on" ? "on" : ""}"
                title=${t.sound}
                @click=${() => this._toggleSwitch(r.sound)}
              >
                <ha-icon icon=${sound.state === "on" ? "mdi:volume-high" : "mdi:volume-off"}></ha-icon>
              </button>`
            : ""}
        </div>
        <div class="footer-right">
          ${showLink && stayOn
            ? html`<button
                class="mini action release ${this._confirmRelease ? "confirm" : ""}"
                title=${t.releaseHint}
                @click=${() => this._requestRelease(running)}
              >
                <ha-icon icon=${this._confirmRelease ? "mdi:link-off" : "mdi:bluetooth-off"}></ha-icon>
                <span>${this._confirmRelease ? t.releaseConfirm : t.release}</span>
              </button>`
            : ""}
          ${showLink && !stayOn
            ? html`<button class="mini action" title=${t.resumeHint} @click=${this._takeLink}>
                <ha-icon icon="mdi:bluetooth-connect"></ha-icon>
                <span>${t.resumeLink}</span>
              </button>`
            : ""}
          ${disconnected && r.reconnect && !(showLink && !stayOn)
            ? html`<button class="mini action" @click=${() => this._press(r.reconnect)}>
                <ha-icon icon="mdi:bluetooth-connect"></ha-icon>
                <span>${t.reconnect}</span>
              </button>`
            : ""}
          ${this.config.show_protocol && protocol
            ? html`<span class="proto-chip">${protocol}</span>`
            : ""}
        </div>
      </div>
    `;
  }

  _presets() {
    const { min, max, step } = this._bounds();
    const profile = this._activeProfile();
    const configured = profile?.presets ?? this.config?.presets;
    if (configured && configured.length) {
      // Les paliers YAML sont dans l'unité affichée (km/h ou mph) : on les
      // ramène en unité native avant de les clamper aux bornes du modèle.
      const { factor } = this._unit();
      const out = [];
      for (const display of configured) {
        const native = display / (factor || 1);
        const snapped = clamp(Math.round(native / step) * step, min, max);
        const value = Math.round(snapped * 100) / 100;
        if (!out.includes(value)) out.push(value);
      }
      if (out.length) return out;
    }

    // Paliers calculés depuis les bornes du modèle si rien n'est configuré.
    // On évite les vitesses trop basses (0,5 km/h) : peu utiles en séance.
    const floor = Math.max(min, Math.min(2, max - step * 2));
    const candidates = [];
    for (let v = floor; v <= max + step / 2; v += step) {
      candidates.push(Math.round(clamp(v, min, max) * 100) / 100);
    }
    if (!candidates.length) return [Math.round(max * 100) / 100];
    if (candidates.length <= 4) return candidates;
    const out = [];
    for (let i = 0; i < 4; i++) {
      const index = Math.round((i * (candidates.length - 1)) / 3);
      if (!out.includes(candidates[index])) out.push(candidates[index]);
    }
    return out;
  }

  _beltDuration(speed, factor) {
    const display = (speed ?? 0) * factor;
    if (!display || display <= 0.1) return 0;
    return clamp(9 / display, 0.35, 2.4).toFixed(2);
  }
}

/* ------------------------------------------------------------------ *
 *  Styles
 * ------------------------------------------------------------------ */
WalkingPadCard.styles = css`
  :host {
    display: block;
  }
  ha-card {
    overflow: hidden;
  }
  .panel {
    position: relative;
    container-type: inline-size;
    padding: 14px 16px 12px;
    color: #e8f0f6;
    background:
      radial-gradient(120% 120% at 12% -10%, color-mix(in srgb, var(--wp-accent) 26%, transparent) 0%, transparent 55%),
      radial-gradient(90% 90% at 108% 108%, rgba(56, 189, 248, 0.12) 0%, transparent 60%),
      linear-gradient(160deg, #0b1220 0%, #0a0f18 55%, #070b12 100%);
  }
  .panel.empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    padding: 28px 16px;
    color: #cbd5e1;
    text-align: center;
  }
  .panel.empty ha-icon {
    --mdc-icon-size: 28px;
    color: var(--wp-accent, #f59e0b);
  }
  .panel.empty code {
    font-size: 12px;
    opacity: 0.7;
  }

  /* ---------- top ---------- */
  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
  }
  .device {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }
  .device-icon {
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    border-radius: 11px;
    background: rgba(255, 255, 255, 0.06);
    color: var(--wp-accent);
    transition: box-shadow 0.3s ease, background 0.3s ease;
  }
  .device-icon ha-icon {
    --mdc-icon-size: 21px;
  }
  .device-icon.on {
    background: color-mix(in srgb, var(--wp-accent) 22%, transparent);
    box-shadow: 0 0 18px color-mix(in srgb, var(--wp-accent) 45%, transparent);
  }
  .device-text {
    min-width: 0;
  }
  .device-name {
    font-size: 15px;
    font-weight: 700;
    letter-spacing: 0.2px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .device-sub {
    display: flex;
    gap: 8px;
    font-size: 11px;
    color: #94a3b8;
    letter-spacing: 0.4px;
  }
  .proto {
    font-weight: 700;
    color: color-mix(in srgb, var(--wp-accent) 80%, white);
  }
  .chips {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
  }
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 9px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.3px;
    background: rgba(255, 255, 255, 0.07);
    color: #cbd5e1;
    white-space: nowrap;
  }
  .chip .dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #64748b;
  }
  .chip.conn.on .dot {
    background: #22c55e;
    box-shadow: 0 0 8px #22c55e;
  }
  .chip.conn.off .dot {
    background: #ef4444;
  }
  .chip.state.active {
    background: color-mix(in srgb, #22c55e 22%, transparent);
    color: #bbf7d0;
  }
  .chip.state.starting {
    background: color-mix(in srgb, #3b82f6 22%, transparent);
    color: #bfdbfe;
  }
  .chip.state.paused {
    background: color-mix(in srgb, #f59e0b 22%, transparent);
    color: #fde68a;
  }
  .chip.state.stopped,
  .chip.state.standby {
    background: rgba(148, 163, 184, 0.14);
    color: #cbd5e1;
  }

  /* ---------- hero ---------- */
  .hero {
    display: grid;
    grid-template-columns: minmax(168px, 232px) 1fr;
    align-items: center;
    gap: 10px 18px;
    padding: 6px 0 2px;
  }
  .gauge-wrap {
    position: relative;
    aspect-ratio: 1;
    width: 100%;
    max-width: 232px;
    margin: 0 auto;
  }
  .halo {
    position: absolute;
    inset: 12%;
    border-radius: 50%;
    background: radial-gradient(circle, color-mix(in srgb, var(--wp-accent) 26%, transparent) 0%, transparent 70%);
    opacity: 0;
    transition: opacity 0.6s ease;
    pointer-events: none;
  }
  .halo.on {
    opacity: 1;
    animation: halo-breathe 3.2s ease-in-out infinite;
  }
  .gauge {
    position: relative;
    width: 100%;
    height: 100%;
    display: block;
    overflow: visible;
  }
  .track {
    fill: none;
    stroke: rgba(255, 255, 255, 0.08);
    stroke-width: 11;
    stroke-linecap: round;
    stroke-dasharray: 367.6 490.1;
  }
  .bar {
    fill: none;
    stroke: url(#wp-grad);
    stroke-width: 11;
    stroke-linecap: round;
    filter: url(#wp-glow);
    transition: stroke-dashoffset 0.65s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .cap-track {
    fill: none;
    stroke: rgba(255, 255, 255, 0.05);
    stroke-width: 1;
    stroke-dasharray: 1 7;
    stroke-linecap: round;
  }
  .gauge-center {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    pointer-events: none;
  }
  .speed-value {
    display: flex;
    align-items: baseline;
    gap: 5px;
    transition: filter 0.3s ease, transform 0.3s ease;
  }
  .speed-value .num {
    font-size: 46px;
    font-weight: 800;
    line-height: 1;
    letter-spacing: -1.5px;
    font-variant-numeric: tabular-nums;
    color: #f8fafc;
  }
  .speed-value .unit {
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 1.4px;
    text-transform: uppercase;
    color: #94a3b8;
  }
  .speed-value.live .num {
    color: #ffffff;
    text-shadow: 0 0 22px color-mix(in srgb, var(--wp-accent) 55%, transparent);
  }
  .speed-sub {
    font-size: 11px;
    letter-spacing: 0.6px;
    color: #94a3b8;
    min-height: 14px;
  }
  .gauge-scale {
    position: absolute;
    inset: auto 0 -2px 0;
    display: flex;
    justify-content: space-between;
    padding: 0 26px;
    font-size: 10px;
    color: #64748b;
    letter-spacing: 0.5px;
  }

  /* ---------- controls ---------- */
  .controls {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
  }
  .main-row {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .pulse-wrap {
    position: relative;
    display: grid;
    place-items: center;
  }
  .pulse {
    position: absolute;
    width: 66px;
    height: 66px;
    border-radius: 50%;
    border: 2px solid color-mix(in srgb, var(--wp-accent) 65%, transparent);
    animation: pulse-ring 2.1s ease-out infinite;
  }
  .btn {
    border: 0;
    cursor: pointer;
    display: grid;
    place-items: center;
    color: inherit;
    font: inherit;
    background: transparent;
    padding: 0;
    -webkit-tap-highlight-color: transparent;
    transition: transform 0.12s ease, background 0.2s ease, box-shadow 0.25s ease, opacity 0.2s ease;
  }
  .btn:active {
    transform: scale(0.94);
  }
  .btn:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }
  .btn.main {
    width: 66px;
    height: 66px;
    border-radius: 50%;
    color: #05140d;
    background: linear-gradient(150deg, var(--wp-accent) 0%, color-mix(in srgb, var(--wp-accent) 55%, #0ea5e9) 100%);
    box-shadow: 0 8px 26px color-mix(in srgb, var(--wp-accent) 38%, transparent),
      inset 0 1px 0 rgba(255, 255, 255, 0.35);
  }
  .btn.main ha-icon {
    --mdc-icon-size: 34px;
  }
  .btn.main.idle {
    color: #e8f0f6;
    background: rgba(255, 255, 255, 0.08);
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.12);
  }
  .btn.main.running ha-icon {
    --mdc-icon-size: 30px;
  }
  .btn.stop {
    width: 46px;
    height: 46px;
    border-radius: 50%;
    color: #fecaca;
    background: rgba(239, 68, 68, 0.16);
    box-shadow: inset 0 0 0 1px rgba(239, 68, 68, 0.35);
  }
  .btn.stop ha-icon {
    --mdc-icon-size: 24px;
  }
  .btn.stop.busy ha-icon {
    animation: spin 1s linear infinite;
  }
  .hint {
    display: flex;
    gap: 8px;
    align-items: flex-start;
    font-size: 12px;
    color: #cbd5e1;
    background: rgba(255, 255, 255, 0.05);
    border-radius: 12px;
    padding: 10px 12px;
    line-height: 1.45;
  }
  .hint small {
    color: #94a3b8;
  }
  .hint ha-icon {
    --mdc-icon-size: 18px;
    color: #fbbf24;
    flex: 0 0 auto;
  }
  .auto-note {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.3px;
    color: color-mix(in srgb, var(--wp-accent) 75%, white);
    background: color-mix(in srgb, var(--wp-accent) 14%, transparent);
    padding: 5px 11px;
    border-radius: 999px;
  }
  .auto-note ha-icon {
    --mdc-icon-size: 16px;
  }

  /* ---------- stepper ---------- */
  .stepper {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 4px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.06);
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.06);
    transition: opacity 0.25s ease;
  }
  .stepper.dim {
    opacity: 0.75;
  }
  .btn.step-btn {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.08);
    color: #e2e8f0;
  }
  .btn.step-btn:hover {
    background: rgba(255, 255, 255, 0.14);
  }
  .btn.step-btn ha-icon {
    --mdc-icon-size: 20px;
  }
  .step-value {
    display: flex;
    align-items: baseline;
    gap: 4px;
    min-width: 78px;
    justify-content: center;
    font-variant-numeric: tabular-nums;
  }
  .step-value .v {
    font-size: 20px;
    font-weight: 800;
  }
  .step-value .u {
    font-size: 10px;
    letter-spacing: 1px;
    text-transform: uppercase;
    color: #94a3b8;
  }
  /* ---------- presets ---------- */
  .profiles {
    display: flex;
    gap: 5px;
    flex-wrap: wrap;
    justify-content: center;
  }
  .profile {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    border: 0;
    cursor: pointer;
    padding: 4px 10px 4px 8px;
    border-radius: 999px;
    font: inherit;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.2px;
    color: #94a3b8;
    background: rgba(255, 255, 255, 0.055);
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.07);
    -webkit-tap-highlight-color: transparent;
    transition: background 0.18s ease, color 0.18s ease, box-shadow 0.18s ease;
  }
  .profile ha-icon {
    --mdc-icon-size: 14px;
  }
  .profile:hover {
    color: #e2e8f0;
    background: rgba(255, 255, 255, 0.1);
  }
  .profile.on {
    color: #05140d;
    background: var(--wp-accent);
    box-shadow: 0 4px 14px color-mix(in srgb, var(--wp-accent) 32%, transparent);
  }
  .presets {
    display: flex;
    gap: 5px;
    flex-wrap: wrap;
    justify-content: center;
  }
  .preset {
    border: 0;
    cursor: pointer;
    padding: 4px 9px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: #cbd5e1;
    background: rgba(255, 255, 255, 0.055);
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.07);
    transition: background 0.18s ease, color 0.18s ease, transform 0.12s ease;
  }
  .preset:hover {
    background: color-mix(in srgb, var(--wp-accent) 20%, transparent);
    color: #f8fafc;
  }
  .preset:active {
    transform: scale(0.95);
  }

  /* ---------- belt strip ---------- */
  .belt-strip {
    position: relative;
    margin: 10px 0 2px;
    height: 12px;
    border-radius: 999px;
    overflow: hidden;
    background: rgba(255, 255, 255, 0.045);
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.05);
  }
  .belt-lines {
    position: absolute;
    inset: 0;
    background-image: repeating-linear-gradient(
      90deg,
      color-mix(in srgb, var(--wp-accent) 55%, transparent) 0 14px,
      transparent 14px 34px
    );
    opacity: 0.35;
    transition: opacity 0.4s ease;
  }
  .belt-strip.running .belt-lines {
    opacity: 0.9;
    animation: belt-run var(--wp-belt-dur, 1.2s) linear infinite;
  }
  .runner {
    position: absolute;
    right: 8px;
    top: 50%;
    translate: 0 -50%;
    --mdc-icon-size: 16px;
    color: #0b1220;
    background: var(--wp-accent);
    border-radius: 50%;
    padding: 2px;
    opacity: 0;
    transition: opacity 0.3s ease;
  }
  .belt-strip.running .runner {
    opacity: 1;
    animation: bob 0.55s ease-in-out infinite alternate;
  }

  /* ---------- stats ---------- */
  .stats {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 8px;
    margin-top: 10px;
  }
  .stat {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 7px 8px;
    border-radius: 13px;
    background: rgba(255, 255, 255, 0.045);
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.05);
    min-width: 0;
  }
  .stat ha-icon {
    --mdc-icon-size: 16px;
    color: color-mix(in srgb, var(--wp-accent) 70%, #94a3b8);
    flex: 0 0 auto;
  }
  .stat-text {
    min-width: 0;
  }
  .stat-value {
    font-size: 13.5px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .stat-label {
    font-size: 9px;
    letter-spacing: 0.3px;
    text-transform: uppercase;
    color: #8fa3b8;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  /* ---------- footer ---------- */
  .footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-top: 10px;
    flex-wrap: wrap;
  }
  .footer-left,
  .footer-right {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
  }
  .mini {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 4px 9px;
    border: 0;
    border-radius: 999px;
    font-size: 11px;
    font-family: inherit;
    color: #94a3b8;
    background: rgba(255, 255, 255, 0.045);
  }
  .mini ha-icon {
    --mdc-icon-size: 15px;
  }
  .mini.toggle,
  .mini.action {
    cursor: pointer;
    transition: background 0.18s ease, color 0.18s ease;
  }
  .mini.toggle.on {
    color: #bbf7d0;
    background: rgba(34, 197, 94, 0.16);
  }
  .mini.toggle:hover,
  .mini.action:hover {
    background: rgba(255, 255, 255, 0.1);
    color: #e2e8f0;
  }
  .mini.action.release:hover {
    color: #fecaca;
    background: rgba(239, 68, 68, 0.14);
  }
  .mini.action.confirm {
    color: #fecaca;
    background: rgba(239, 68, 68, 0.22);
    box-shadow: inset 0 0 0 1px rgba(239, 68, 68, 0.45);
    animation: confirm-blink 1.1s ease-in-out infinite;
  }
  .proto-chip {
    font-size: 10px;
    letter-spacing: 0.8px;
    text-transform: uppercase;
    color: #64748b;
    padding: 3px 8px;
    border-radius: 999px;
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.07);
  }

  /* ---------- animations ---------- */
  @keyframes belt-run {
    from {
      background-position-x: 0;
    }
    to {
      background-position-x: -34px;
    }
  }
  @keyframes pulse-ring {
    0% {
      transform: scale(0.9);
      opacity: 0.55;
    }
    70% {
      transform: scale(1.32);
      opacity: 0;
    }
    100% {
      transform: scale(1.32);
      opacity: 0;
    }
  }
  @keyframes halo-breathe {
    0%,
    100% {
      opacity: 0.55;
      transform: scale(0.97);
    }
    50% {
      opacity: 1;
      transform: scale(1.03);
    }
  }
  @keyframes bob {
    from {
      transform: translateY(-1.5px);
    }
    to {
      transform: translateY(1.5px);
    }
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
  @keyframes confirm-blink {
    0%,
    100% {
      box-shadow: inset 0 0 0 1px rgba(239, 68, 68, 0.45);
    }
    50% {
      box-shadow: inset 0 0 0 1px rgba(239, 68, 68, 0.9);
    }
  }

  /* Carte étroite (colonne mobile ou demi-écran) : on réorganise */
  @container (max-width: 430px) {
    .gauge-wrap {
      max-width: 196px;
    }
    .stats {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @container (max-width: 330px) {
    .hero {
      grid-template-columns: 1fr;
    }
    .stats {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 420px) {
    .panel {
      padding: 12px 12px 10px;
    }
    .hero {
      grid-template-columns: 1fr;
      gap: 4px;
    }
    .gauge-wrap {
      max-width: 190px;
    }
    .speed-value .num {
      font-size: 40px;
    }
    .stats {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .device-sub .ago {
      display: none;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .halo.on,
    .pulse,
    .belt-strip.running .belt-lines,
    .belt-strip.running .runner,
    .btn.stop.busy ha-icon,
    .mini.action.confirm {
      animation: none !important;
    }
    .bar {
      transition: none;
    }
  }
`;

/* ------------------------------------------------------------------ *
 *  Éditeur
 * ------------------------------------------------------------------ */
class WalkingPadCardEditor extends LitElement {
  static get properties() {
    return { hass: {}, _config: {} };
  }

  setConfig(config) {
    this._config = { ...config };
  }

  _changed(mutate) {
    const next = { ...this._config };
    mutate(next);
    this._config = next;
    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config: next },
        bubbles: true,
        composed: true,
      })
    );
    this.requestUpdate();
  }

  _entityChanged(ev) {
    const value = ev.detail?.value ?? ev.target?.value ?? "";
    if (!value) return;
    this._changed((c) => {
      c.entity = value;
    });
  }

  _toggleRow(label, key) {
    return html`
      <label class="row">
        <span>${label}</span>
        <input
          type="checkbox"
          .checked=${this._config[key] !== false}
          @change=${(ev) =>
            this._changed((c) => {
              c[key] = ev.target.checked;
            })}
        />
      </label>
    `;
  }

  _presetsRow(t) {
    const presets = this._config.presets;
    const unit = (this.hass?.config?.unit_system?.length || "km") === "mi" ? "mph" : "km/h";
    return html`
      <label class="row">
        <span>${t.ed_presets} (${unit})</span>
        <input
          class="text"
          type="text"
          inputmode="decimal"
          placeholder="2, 3.5, 4.5, 6"
          .value=${Array.isArray(presets) ? presets.join(", ") : ""}
          @change=${(ev) => {
            const values = ev.target.value
              .split(/[,;\s]+/)
              .map((v) => parseFloat(v))
              .filter((v) => Number.isFinite(v) && v > 0);
            this._changed((c) => {
              if (values.length) c.presets = values;
              else delete c.presets;
            });
          }}
        />
      </label>
    `;
  }

  _weightRow(t) {
    return html`
      <label class="row">
        <span>${t.ed_weight}</span>
        <input
          class="num"
          type="number"
          min="20"
          max="300"
          step="0.5"
          inputmode="decimal"
          placeholder="70"
          .value=${this._config.weight ?? ""}
          @change=${(ev) => {
            const value = parseFloat(ev.target.value);
            this._changed((c) => {
              c.weight = Number.isFinite(value) && value > 0 ? value : null;
            });
          }}
        />
      </label>
      <p class="hint">${t.ed_weight_hint}</p>
    `;
  }

  render() {
    if (!this.hass) return html``;
    const t = I18N[langOf(this.hass)];
    return html`
      <div class="editor">
        <ha-entity-picker
          .hass=${this.hass}
          .value=${this._config.entity || ""}
          .includeDomains=${["sensor", "switch", "number", "button", "binary_sensor"]}
          allow-custom-entity
          label="${t.device}"
          @value-changed=${this._entityChanged}
        ></ha-entity-picker>
        <p class="hint">${t.ed_hint}</p>
        ${this._toggleRow(t.ed_stats, "show_stats")}
        ${this._toggleRow(t.ed_connection, "show_connection")}
        ${this._toggleRow(t.ed_stay, "show_stay_connected")}
        ${this._toggleRow(t.ed_protocol, "show_protocol")}
        ${this._toggleRow(t.ed_sound, "show_sound")}
        ${this._toggleRow(t.ed_incline, "show_incline")}
        ${this._presetsRow(t)}
        ${this._weightRow(t)}
        <p class="hint">${t.ed_advanced}</p>
      </div>
    `;
  }
}

WalkingPadCardEditor.styles = css`
  .editor {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 4px 0;
  }
  .hint {
    margin: -4px 0 4px;
    font-size: 12px;
    color: var(--secondary-text-color);
  }
  .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 8px 12px;
    border-radius: 10px;
    background: var(--secondary-background-color);
    font-size: 14px;
    cursor: pointer;
  }
  .row input[type="checkbox"] {
    appearance: none;
    width: 38px;
    height: 22px;
    border-radius: 999px;
    background: var(--disabled-color, #888);
    position: relative;
    cursor: pointer;
    transition: background 0.2s ease;
    flex: 0 0 auto;
  }
  .row input[type="checkbox"]::after {
    content: "";
    position: absolute;
    top: 3px;
    left: 3px;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: #fff;
    transition: transform 0.2s ease;
  }
  .row input[type="checkbox"]:checked {
    background: var(--primary-color);
  }
  .row input[type="checkbox"]:checked::after {
    transform: translateX(16px);
  }
  .row input.text {
    width: 150px;
    padding: 6px 10px;
    border: 0;
    border-radius: 8px;
    font: inherit;
    font-size: 13px;
    text-align: right;
    color: var(--primary-text-color);
    background: var(--card-background-color);
    box-shadow: inset 0 0 0 1px var(--divider-color, rgba(255, 255, 255, 0.12));
  }
  .row input.num {
    width: 84px;
    padding: 6px 10px;
    border: 0;
    border-radius: 8px;
    font: inherit;
    text-align: right;
    color: var(--primary-text-color);
    background: var(--card-background-color);
    box-shadow: inset 0 0 0 1px var(--divider-color, rgba(255, 255, 255, 0.12));
  }
`;

/* ------------------------------------------------------------------ *
 *  Enregistrement
 * ------------------------------------------------------------------ */
customElements.define("walkingpad-card", WalkingPadCard);
customElements.define("walkingpad-card-editor", WalkingPadCardEditor);

window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === "walkingpad-card")) {
  window.customCards.push({
    type: "walkingpad-card",
    name: "WalkingPad",
    preview: true,
    description:
      "Pilotage et suivi du tapis de marche Kingsmith WalkingPad (vitesse, séance, statistiques).",
    documentationURL: "https://github.com/BersteinMilza/lovelace-walkingpad",
  });
}

console.info(
  `%c WALKINGPAD-CARD %c ${CARD_VERSION} `,
  "color:#05140d;background:#10e08a;font-weight:700;border-radius:4px 0 0 4px",
  "color:#e8f0f6;background:#0b1220;font-weight:700;border-radius:0 4px 4px 0"
);
