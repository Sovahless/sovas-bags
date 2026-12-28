/**
 * Sova's Bags — Discreet Caster Spell Picker (Foundry v14 / dnd5e 6.1+)
 *
 * Adds a compact, discreet button in the Spells tab of caster character sheets.
 * Opens a fast compendium spell browser filtered by the character's caster class(es),
 * their maximum allowed spell level at their current class level, and all available
 * spell compendiums, with 1-click add/remove onto the character sheet.
 */

const MODULE_ID = "sovas-bags";

const THIRD_CASTER_SUBCLASS_LISTS = {
  "eldritch-knight": "wizard",
  "arcane-trickster": "wizard"
};

/**
 * Supplemental class spell lists for modules that do not register `flags.dnd5e.spellLists`
 * (Arcana Unleashed: 33 spells verified from Arcana Unleashed.pdf pp. 39–49,
 *  The Book of Many Things: Antagonize, Spirit of Death, Spray of Cards).
 */
const SUPPLEMENTAL_CLASS_SPELLS = {
  artificer: [
    "catnap", "distorted-distance", "dueling-ground", "spirit-lantern", "uncertain-footing"
  ],
  bard: [
    "antagonize", "catnap", "disruptive-tune", "distorted-distance", "dueling-ground",
    "entrancing-mirrors", "fractured-awareness", "inflict-doubt", "power-word-pain",
    "reweave-fate", "spray-of-cards", "transfix", "uncertain-footing",
    "vision-of-elapsing-eons", "zone-of-amicability"
  ],
  cleric: [
    "dueling-ground", "grave-ground", "reweave-fate", "spirit-lantern"
  ],
  druid: [
    "battle-familiar", "dueling-ground", "festering-blast", "lightning-ring",
    "summon-dinosaur", "summon-plant", "wither-and-bloom"
  ],
  paladin: [
    "dueling-ground"
  ],
  ranger: [
    "dueling-ground", "summon-plant"
  ],
  sorcerer: [
    "antagonize", "aura-of-evasion", "catnap", "detonate", "disruptive-tune",
    "dueling-ground", "enervation", "entrancing-mirrors", "festering-blast",
    "fractured-awareness", "inflict-doubt", "iron-body", "lightning-ring",
    "power-word-pain", "spirit-of-death", "spray-of-cards",
    "vision-of-elapsing-eons", "wail-of-the-banshee", "waves-of-exhaustion", "wither-and-bloom"
  ],
  warlock: [
    "antagonize", "aura-of-evasion", "battle-familiar", "detonate", "distorted-distance",
    "dueling-ground", "enervation", "entrancing-mirrors", "festering-blast",
    "fractured-awareness", "grave-ground", "inflict-doubt", "iron-body", "lightning-ring",
    "negative-energy-flood", "power-word-pain", "reweave-fate", "spirit-lantern",
    "spirit-of-death", "spray-of-cards", "transfix", "uncertain-footing",
    "vision-of-elapsing-eons", "wail-of-the-banshee", "waves-of-exhaustion", "zone-of-amicability"
  ],
  wizard: [
    "antagonize", "aura-of-evasion", "battle-familiar", "catnap", "detonate",
    "disruptive-tune", "distorted-distance", "dueling-ground", "enervation",
    "entrancing-mirrors", "festering-blast", "fractured-awareness", "grave-ground",
    "hindsight", "illusory-dragon", "inflict-doubt", "invulnerability", "iron-body",
    "lightning-ring", "moment-of-prescience", "mordenkainens-lucubration", "mordenkainen-s-lucubration",
    "negative-energy-flood", "power-word-pain", "reweave-fate", "spirit-lantern",
    "spirit-of-death", "spray-of-cards", "transfix", "uncertain-footing",
    "vision-of-elapsing-eons", "wail-of-the-banshee", "waves-of-exhaustion", "wither-and-bloom"
  ],
  // Verified from SpellbladeV1.3.pdf (p. 18)
  spellblade: [
    // Cantrips (0)
    "acid-splash", "chill-touch", "dancing-lights", "decaying-touch", "electric-arc",
    "fire-bolt", "force-bolt", "freeze", "illusionary-dart", "light", "mage-hand",
    "message", "minor-illusion", "poison-spray", "preservation", "prestidigitation",
    "produce-flame", "ray-of-frost", "resistance", "shocking-grasp", "true-strike",
    "water-bullet",
    // Level 1
    "acid-bubble", "alarm", "aldricors-elemental-rebuke", "aldricor-s-elemental-rebuke",
    "arcane-ablation", "arcane-weapon", "arctic-breath", "bad-blood", "bane",
    "burning-hands", "blade-mirage", "crashing-wave", "crippling-agony", "electrify",
    "elemental-orb", "entomb", "eyes-of-immolation", "faerie-fire", "feather-fall",
    "fog-cloud", "gale-bolt", "grease", "grip-of-the-dead", "inflict-wounds",
    "ice-arrow", "lightning-tendril", "longstrider", "mage-armor", "magic-missile",
    "melting-glob", "prismatic-flash", "shield", "shadow-bind", "hideous-laughter",
    "tashas-hideous-laughter", "tasha-s-hideous-laughter", "thunder-punch", "thunderwave",
    "tranquil-moment", "unseen-servant", "violent-updraft", "water-blast",
    // Level 2
    "alacrity", "become-fire", "become-stone", "become-water", "become-wind",
    "blindness-deafness", "blur", "boil-blood", "burning-strike", "clay-touch",
    "cold-snap", "crackle", "crescent-wind-slash", "disorient", "darkness", "darkvision",
    "dragon-surge", "earth-ripple", "elemental-exhalation", "enhance-ability",
    "enlarge-reduce", "ethereal-immolation", "fling", "gravity-surge", "hold-person",
    "hurricane-slash", "infernal-shackles", "instant-counter", "invisibility",
    "iron-wind-strike", "mirror-image", "misty-step", "poison-dart", "pseudopod-slam",
    "ray-of-enfeeblement", "see-invisibility", "shatter", "shattering-shield",
    "spider-climb", "star-dust", "time-skip", "time-trap", "vacuum-pull", "web",
    "wind-cutter",
    // Level 3
    "acidic-pit", "aether-lance", "arctic-aura", "blink", "counterspell",
    "crushing-singularity", "dispel-magic", "electrocute", "erode", "fireball",
    "fire-cyclone", "flash-freeze", "fly", "ghost-step", "haste", "hungering-void",
    "lightning-bolt", "meteor-jump", "seismic-wave", "sleet-storm", "spider-bite",
    "static-field", "stinking-cloud", "tongues", "vampiric-touch", "vortex-blast",
    "water-breathing", "water-cannon", "water-walk", "wither",
    // Level 4
    "aero-barrage", "arcane-eye", "banishment", "bile-beam", "black-tentacles",
    "evards-black-tentacles", "evard-s-black-tentacles", "blight", "confusion",
    "devour-shadow", "dimension-cutter", "dimension-door", "echoing-lance", "fire-shield",
    "force-blade", "freedom-of-movement", "geyser", "greater-invisibility", "ice-spike",
    "ice-storm", "iron-garden", "jumping-jolt", "orbital-stones", "phantasmal-killer",
    "pillar-of-fire", "poison-puff", "quicksilver-steps", "stoneskin", "suffocate",
    "wall-of-fire",
    // Level 5
    "acid-rain", "aether-storm", "anvil-drop", "blastwave", "burial-barrage", "cloudkill",
    "cone-of-cold", "deglove-creature", "devouring-darkness", "fissure",
    "flickering-strikes", "hold-monster", "mislead", "passwall", "pressure-cutter",
    "pyroclastic-lance", "scrying", "sky-burst", "sonic-shriek", "telekinesis", "tornado"
  ]
};

let cachedSpellIndex = null;
let cachedPackList = null;

function t(key, data = null) {
  if (!game?.i18n) return key;
  return data ? game.i18n.format(key, data) : game.i18n.localize(key);
}

function slugify(str) {
  return String(str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Compute maximum allowed spell level for a class progression at a given class level.
 * @param {string} progression - "full", "half", "artificer", "third", "pact", "none"
 * @param {number} classLevel
 * @param {boolean} is2024Rules
 * @returns {number}
 */
export function computeMaxSpellLevel(progression, classLevel, is2024Rules = true) {
  const lvl = Math.max(0, Math.floor(Number(classLevel) || 0));
  if (lvl <= 0) return 0;

  switch (progression) {
    case "full":
      return Math.min(9, Math.ceil(lvl / 2));
    case "pact":
      // Warlock: pact slots up to 5th + Mystic Arcanum (6th at 11, 7th at 13, 8th at 15, 9th at 17)
      return Math.min(9, Math.ceil(lvl / 2));
    case "artificer":
      return Math.min(5, Math.ceil(lvl / 4));
    case "half":
      if (!is2024Rules && lvl < 2) return 0;
      return Math.min(5, Math.ceil(lvl / 4));
    case "third":
      if (lvl < 3) return 0;
      if (lvl < 7) return 1;
      if (lvl < 13) return 2;
      if (lvl < 19) return 3;
      return 4;
    default:
      return 0;
  }
}

/**
 * Detect all spellcasting classes on an Actor along with their max allowed spell level
 * and matching spell list identifier.
 * @param {Actor} actor
 * @returns {Array<{
 *   identifier: string,
 *   name: string,
 *   level: number,
 *   progression: string,
 *   maxSpellLevel: number,
 *   spellListId: string,
 *   subclassId: string|null,
 *   subclassName: string|null
 * }>}
 */
export function getCasterClasses(actor) {
  if (!actor || actor.type !== "character") return [];

  const classItems = actor.classes
    ? Object.values(actor.classes)
    : Array.from(actor.items ?? []).filter((i) => i.type === "class");
  const subclasses = Array.from(actor.items ?? []).filter((i) => i.type === "subclass");

  const result = [];
  for (const cls of classItems) {
    const classId = cls.identifier || cls.system?.identifier || slugify(cls.name);
    const classLevel = Number(cls.system?.levels ?? 0);
    const sub = cls.subclass ?? subclasses.find((s) => (s.system?.classIdentifier || "") === classId) ?? null;
    const subId = sub?.identifier || sub?.system?.identifier || (sub ? slugify(sub.name) : null);

    const clsProg = cls.spellcasting?.progression || cls.system?.spellcasting?.progression || "none";
    const subProg = sub?.spellcasting?.progression || sub?.system?.spellcasting?.progression || "none";
    const progression = clsProg !== "none" ? clsProg : subProg;

    if (!progression || progression === "none") continue;

    const rules = cls.system?.source?.rules || sub?.system?.source?.rules || "2024";
    const is2024 = rules !== "2014";
    const maxSpellLevel = computeMaxSpellLevel(progression, classLevel, is2024);

    // Third-casters like Eldritch Knight / Arcane Trickster use the Wizard spell list
    const spellListId = (clsProg === "none" && subId && THIRD_CASTER_SUBCLASS_LISTS[subId])
      ? THIRD_CASTER_SUBCLASS_LISTS[subId]
      : classId;

    result.push({
      identifier: classId,
      name: cls.name || classId,
      level: classLevel,
      progression,
      maxSpellLevel,
      spellListId,
      subclassId: subId,
      subclassName: sub?.name || null
    });
  }

  // If the character has a single caster class, never report a maxSpellLevel lower than
  // the actual spell slots present on the sheet (e.g. 2024 half-casters / KCLL Spellblade Lv. 1).
  const spellsObj = actor.system?.spells ?? {};
  let highestSlot = 0;
  for (let lvl = 1; lvl <= 9; lvl++) {
    if (Number(spellsObj[`spell${lvl}`]?.max ?? 0) > 0) highestSlot = lvl;
  }
  if (Number(spellsObj.pact?.max ?? 0) > 0) {
    highestSlot = Math.max(highestSlot, Number(spellsObj.pact?.level ?? 1));
  }

  if (result.length === 1 && highestSlot > result[0].maxSpellLevel) {
    result[0].maxSpellLevel = highestSlot;
  }

  // Fallback: character has spell slots (e.g. from custom feat/background) even without a standard caster class
  if (!result.length && highestSlot > 0) {
    result.push({
      identifier: "all",
      name: t("SOVAS_BAGS.SpellPicker.GenericCaster"),
      level: Number(actor.system?.details?.level ?? 1),
      progression: "custom",
      maxSpellLevel: highestSlot,
      spellListId: "",
      subclassId: null,
      subclassName: null
    });
  }

  return result;
}

/**
 * Collect all available class spell list choices (from dnd5e registry + supplemental lists).
 * @returns {Array<{ id: string, label: string }>}
 */
export function getAvailableSpellLists() {
  const byId = new Map();
  const registry = globalThis.dnd5e?.registry?.spellLists;

  if (registry?.options && Array.isArray(registry.options)) {
    for (const opt of registry.options) {
      const [type, id] = String(opt?.value || "").split(":");
      if (type !== "class" || !id) continue;
      const list = registry.forType?.("class", id);
      if (list?.identifiers?.size || list?.uuids?.size) {
        byId.set(id.toLowerCase(), opt.label || id);
      }
    }
  }

  const prettyLabels = {
    artificer: "Artificer",
    bard: "Bard",
    cleric: "Cleric",
    druid: "Druid",
    paladin: "Paladin",
    ranger: "Ranger",
    sorcerer: "Sorcerer",
    warlock: "Warlock",
    wizard: "Wizard",
    spellblade: "Spellblade"
  };

  for (const id of Object.keys(SUPPLEMENTAL_CLASS_SPELLS)) {
    if (!byId.has(id)) {
      byId.set(id, prettyLabels[id] || id.charAt(0).toUpperCase() + id.slice(1));
    }
  }

  return Array.from(byId.entries())
    .map(([id, label]) => ({ id, label }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

function getSavedCustomSpellLists(actor, classIdentifier) {
  const raw = actor?.getFlag?.(MODULE_ID, "customSpellLists")?.[classIdentifier];
  if (!Array.isArray(raw)) return [];
  return raw.filter((id) => typeof id === "string" && id.length > 0);
}

async function saveCustomSpellLists(actor, classIdentifier, listIds) {
  if (!actor || !classIdentifier || (!actor.isOwner && !game.user?.isGM)) return;
  const current = foundry.utils.deepClone(actor.getFlag(MODULE_ID, "customSpellLists") || {});
  if (listIds.length) {
    current[classIdentifier] = listIds;
  } else {
    delete current[classIdentifier];
  }
  await actor.setFlag(MODULE_ID, "customSpellLists", current);
}

/**
 * Retrieve the set of allowed spell identifiers & UUIDs for one or more class spell lists
 * (+ optional subclass list) from dnd5e v6's official SpellListRegistry & supplemental lists.
 */
function getClassSpellMatcher(spellListIds, subclassId = null) {
  const identifiers = new Set();
  const uuids = new Set();
  const registry = globalThis.dnd5e?.registry?.spellLists;
  const idArray = Array.isArray(spellListIds)
    ? spellListIds.filter(Boolean)
    : spellListIds ? [spellListIds] : [];

  const mergeList = (list) => {
    if (!list) return;
    if (list.identifiers) {
      for (const id of list.identifiers) identifiers.add(String(id).toLowerCase());
    }
    if (list.uuids) {
      for (const u of list.uuids) uuids.add(String(u));
    }
  };

  for (const listId of idArray) {
    const key = String(listId).toLowerCase();
    if (registry && typeof registry.forType === "function") {
      mergeList(registry.forType("class", key));
    }
    const extra = SUPPLEMENTAL_CLASS_SPELLS[key];
    if (Array.isArray(extra)) {
      for (const id of extra) identifiers.add(id);
    }
  }

  if (subclassId && registry && typeof registry.forType === "function") {
    mergeList(registry.forType("subclass", subclassId));
  }

  return {
    hasList: identifiers.size > 0 || uuids.size > 0,
    matches(spell) {
      if (uuids.has(spell.uuid)) return true;
      if (spell.identifier && identifiers.has(spell.identifier)) return true;
      if (spell.slug && identifiers.has(spell.slug)) return true;
      return false;
    }
  };
}

/**
 * Compute a priority rank for deduplicating spells across compendiums
 * (prefers official 2024 PHB > official modules > custom modules > SRD).
 */
function packPriority(pack) {
  const col = String(pack.collection || "").toLowerCase();
  if (col.includes("dnd-players-handbook")) return 100;
  if (col.startsWith("dnd-")) return 80;
  if (col.startsWith("dnd5e.")) return 40;
  return 60;
}

/**
 * Scan and index all spells across every accessible Item compendium pack.
 * @param {boolean} forceRefresh
 */
export async function loadAllCompendiumSpells(forceRefresh = false) {
  if (cachedSpellIndex && !forceRefresh) {
    return { spells: cachedSpellIndex, packs: cachedPackList };
  }

  const itemPacks = Array.from(game.packs ?? []).filter(
    (p) => p.documentName === "Item" && (p.visible || game.user?.isGM)
  );

  const fields = [
    "system.level",
    "system.school",
    "system.identifier",
    "system.properties",
    "system.source"
  ];

  const allSpells = [];
  const packsWithSpells = [];

  await Promise.all(itemPacks.map(async (pack) => {
    try {
      const idx = await pack.getIndex({ fields });
      let count = 0;
      const prio = packPriority(pack);
      const packLabel = pack.metadata?.label || pack.title || pack.collection;

      for (const entry of idx) {
        if (entry.type !== "spell") continue;
        count++;
        const level = Number(entry.system?.level ?? 0);
        const rawProps = entry.system?.properties;
        const propSet = new Set(Array.isArray(rawProps) ? rawProps : rawProps instanceof Set ? rawProps : []);
        const identifier = String(entry.system?.identifier || "").toLowerCase();
        const slug = slugify(entry.name);
        const rules = entry.system?.source?.rules || "";

        allSpells.push({
          uuid: entry.uuid || `Compendium.${pack.collection}.Item.${entry._id}`,
          id: entry._id,
          name: entry.name || "Spell",
          img: entry.img || "icons/magic/symbols/runes-star-blue.webp",
          level: Number.isFinite(level) ? Math.max(0, Math.min(9, level)) : 0,
          school: String(entry.system?.school || "").toLowerCase(),
          identifier,
          slug,
          concentration: propSet.has("concentration"),
          ritual: propSet.has("ritual"),
          rules,
          packCollection: pack.collection,
          packLabel,
          priority: prio + (rules === "2024" ? 15 : 0)
        });
      }

      if (count > 0) {
        packsWithSpells.push({ collection: pack.collection, label: packLabel, count });
      }
    } catch (err) {
      console.warn(`Sova's Bags | Spell Picker skipped pack ${pack.collection}:`, err);
    }
  }));

  allSpells.sort((a, b) => {
    if (a.level !== b.level) return a.level - b.level;
    return a.name.localeCompare(b.name);
  });
  packsWithSpells.sort((a, b) => a.label.localeCompare(b.label));

  cachedSpellIndex = allSpells;
  cachedPackList = packsWithSpells;
  return { spells: cachedSpellIndex, packs: cachedPackList };
}

function getOwnedSpellMap(actor) {
  const byId = new Map();
  const bySlug = new Map();
  for (const item of actor?.items ?? []) {
    if (item.type !== "spell") continue;
    const id = String(item.system?.identifier || "").toLowerCase();
    const slug = slugify(item.name);
    if (id) byId.set(id, item);
    if (slug) bySlug.set(slug, item);
  }
  return {
    find(spell) {
      return (spell.identifier && byId.get(spell.identifier)) || bySlug.get(spell.slug) || null;
    },
    count: Array.from(actor?.items ?? []).filter((i) => i.type === "spell").length
  };
}

function getSchoolLabel(schoolKey) {
  if (!schoolKey) return "";
  const cfg = globalThis.CONFIG?.DND5E?.spellSchools?.[schoolKey];
  if (!cfg) return schoolKey.toUpperCase();
  const raw = typeof cfg === "string" ? cfg : cfg.label || schoolKey;
  return game?.i18n?.localize?.(raw) || raw;
}

const BaseApp = globalThis.foundry?.applications?.api?.ApplicationV2 ?? globalThis.Application ?? class {};

export class SovaSpellPickerApp extends BaseApp {
  constructor(actor, options = {}) {
    super(options);
    this.actor = actor;
    this.casterClasses = getCasterClasses(actor);
    this.pickerState = {
      classIdx: 0,
      search: "",
      levelFilter: "all", // "all" or 0..9
      packFilter: "all",
      onlyClassList: true,
      onlyAllowedLevel: true,
      deduplicate: true,
      showCustomListPicker: false,
      loading: true
    };
    this._spells = [];
    this._packs = [];
    this._availableLists = [];
  }

  static DEFAULT_OPTIONS = {
    id: "sovas-bags-spell-picker",
    tag: "div",
    classes: ["sova-spell-picker-app"],
    window: {
      title: "SOVAS_BAGS.SpellPicker.WindowTitle",
      icon: "fa-solid fa-wand-sparkles",
      resizable: true
    },
    position: {
      width: 680,
      height: 640
    }
  };

  get title() {
    return `${t("SOVAS_BAGS.SpellPicker.WindowTitle")} — ${this.actor?.name || ""}`;
  }

  get activeClass() {
    return this.casterClasses[this.pickerState.classIdx] || this.casterClasses[0] || {
      identifier: "all",
      name: t("SOVAS_BAGS.SpellPicker.GenericCaster"),
      level: 1,
      progression: "custom",
      maxSpellLevel: 9,
      spellListId: "",
      subclassId: null
    };
  }

  async _renderHTML() {
    if (this.pickerState.loading) {
      const { spells, packs } = await loadAllCompendiumSpells(false);
      this._spells = spells;
      this._packs = packs;
      this._availableLists = getAvailableSpellLists();
      this.pickerState.loading = false;
    }

    const wrapper = document.createElement("div");
    wrapper.className = "sova-sp-root";
    this._populateWrapper(wrapper);
    return wrapper;
  }

  _replaceHTML(result, content) {
    content.replaceChildren(result);
  }

  _getEffectiveListIds() {
    const cls = this.activeClass;
    const saved = getSavedCustomSpellLists(this.actor, cls.identifier);
    if (saved.length) return { ids: saved, isCustomOverride: true, hasNativeList: getClassSpellMatcher(cls.spellListId, cls.subclassId).hasList };
    const nativeMatcher = getClassSpellMatcher(cls.spellListId, cls.subclassId);
    return {
      ids: cls.spellListId ? [cls.spellListId] : [],
      isCustomOverride: false,
      hasNativeList: nativeMatcher.hasList
    };
  }

  _getFilteredSpells() {
    const cls = this.activeClass;
    const { ids, isCustomOverride, hasNativeList } = this._getEffectiveListIds();
    const matcher = getClassSpellMatcher(ids, isCustomOverride ? null : cls.subclassId);
    const enforceClass = this.pickerState.onlyClassList && matcher.hasList;
    const q = this.pickerState.search.trim().toLowerCase();

    let list = this._spells.filter((sp) => {
      if (this.pickerState.packFilter !== "all" && sp.packCollection !== this.pickerState.packFilter) return false;
      if (this.pickerState.onlyAllowedLevel && sp.level > cls.maxSpellLevel) return false;
      if (this.pickerState.levelFilter !== "all" && sp.level !== Number(this.pickerState.levelFilter)) return false;
      if (enforceClass && !matcher.matches(sp)) return false;
      if (q && !sp.name.toLowerCase().includes(q) && !sp.packLabel.toLowerCase().includes(q)) return false;
      return true;
    });

    if (this.pickerState.deduplicate && this.pickerState.packFilter === "all") {
      const bestByKey = new Map();
      for (const sp of list) {
        const key = `${sp.level}:${sp.slug || sp.identifier}`;
        const prev = bestByKey.get(key);
        if (!prev || sp.priority > prev.priority) {
          bestByKey.set(key, sp);
        }
      }
      list = Array.from(bestByKey.values()).sort((a, b) => {
        if (a.level !== b.level) return a.level - b.level;
        return a.name.localeCompare(b.name);
      });
    }

    return { list, hasClassRegistry: matcher.hasList, isCustomOverride, hasNativeList, selectedListIds: ids };
  }

  _populateWrapper(wrapper) {
    const cls = this.activeClass;
    const owned = getOwnedSpellMap(this.actor);
    const { list, hasClassRegistry, isCustomOverride, hasNativeList, selectedListIds } = this._getFilteredSpells();
    const autoPromptCustom = !hasNativeList && !isCustomOverride;
    const showListDrawer = this.pickerState.showCustomListPicker || autoPromptCustom;

    const classSelectorHtml = this.casterClasses.length > 1
      ? `
        <select class="sova-sp-class-select">
          ${this.casterClasses.map((c, idx) => `
            <option value="${idx}" ${idx === this.pickerState.classIdx ? "selected" : ""}>
              ${foundry.utils.escapeHTML(c.name)} (${t("SOVAS_BAGS.SpellPicker.LevelShort", { level: c.level })} • ${t("SOVAS_BAGS.SpellPicker.MaxSpellShort", { max: c.maxSpellLevel })})
            </option>
          `).join("")}
        </select>
      `
      : `
        <div class="sova-sp-class-pill">
          <i class="fa-solid fa-hat-wizard" inert></i>
          <span>${foundry.utils.escapeHTML(cls.name)} (${t("SOVAS_BAGS.SpellPicker.LevelShort", { level: cls.level })})</span>
          <span class="sova-sp-max-badge">${t("SOVAS_BAGS.SpellPicker.MaxSpellShort", { max: cls.maxSpellLevel })}</span>
        </div>
      `;

    const maxPillLevel = this.pickerState.onlyAllowedLevel ? cls.maxSpellLevel : 9;
    let levelPillsHtml = `<button type="button" class="sova-sp-lvl-pill ${this.pickerState.levelFilter === "all" ? "is-active" : ""}" data-lvl="all">${foundry.utils.escapeHTML(t("SOVAS_BAGS.SpellPicker.AllLevels"))}</button>`;
    for (let l = 0; l <= maxPillLevel; l++) {
      const label = l === 0 ? "0" : String(l);
      const active = this.pickerState.levelFilter !== "all" && Number(this.pickerState.levelFilter) === l ? "is-active" : "";
      levelPillsHtml += `<button type="button" class="sova-sp-lvl-pill ${active}" data-lvl="${l}">${label}</button>`;
    }

    const packOptionsHtml = `
      <option value="all" ${this.pickerState.packFilter === "all" ? "selected" : ""}>${foundry.utils.escapeHTML(t("SOVAS_BAGS.SpellPicker.AllCompendiums", { count: this._packs.length }))}</option>
      ${this._packs.map((p) => `
        <option value="${foundry.utils.escapeHTML(p.collection)}" ${this.pickerState.packFilter === p.collection ? "selected" : ""}>
          ${foundry.utils.escapeHTML(p.label)} (${p.count})
        </option>
      `).join("")}
    `;

    const activeSet = new Set(isCustomOverride ? selectedListIds : []);
    const customListDrawerHtml = showListDrawer
      ? `
        <div class="sova-sp-custom-drawer ${autoPromptCustom ? "is-prompt" : ""}">
          <div class="sova-sp-custom-header">
            <span>
              <i class="fa-solid fa-list-check" inert></i>
              ${foundry.utils.escapeHTML(
                autoPromptCustom
                  ? t("SOVAS_BAGS.SpellPicker.CustomClassPrompt", { cls: cls.name })
                  : t("SOVAS_BAGS.SpellPicker.CustomListsTitle", { cls: cls.name })
              )}
            </span>
            ${isCustomOverride
              ? `<button type="button" class="sova-sp-reset-lists-btn">${foundry.utils.escapeHTML(t("SOVAS_BAGS.SpellPicker.ResetLists"))}</button>`
              : ""}
          </div>
          <div class="sova-sp-custom-chips">
            ${this._availableLists.map((opt) => {
              const checked = activeSet.has(opt.id) ? "checked" : "";
              return `
                <label class="sova-sp-chip ${checked ? "is-selected" : ""}">
                  <input type="checkbox" name="customSpellList" value="${foundry.utils.escapeHTML(opt.id)}" ${checked} />
                  <span>${foundry.utils.escapeHTML(opt.label)}</span>
                </label>
              `;
            }).join("")}
          </div>
        </div>
      `
      : "";

    const customListBtnLabel = isCustomOverride
      ? t("SOVAS_BAGS.SpellPicker.CustomListsButtonActive", { count: selectedListIds.length })
      : t("SOVAS_BAGS.SpellPicker.CustomListsButton");

    wrapper.innerHTML = `
      <div class="sova-sp-header">
        <div class="sova-sp-header-left">
          ${classSelectorHtml}
          <button type="button" class="sova-sp-lists-btn ${isCustomOverride || showListDrawer ? "is-active" : ""}" title="${foundry.utils.escapeHTML(t("SOVAS_BAGS.SpellPicker.CustomListsButtonHint"))}">
            <i class="fa-solid fa-sliders" inert></i> ${foundry.utils.escapeHTML(customListBtnLabel)}
          </button>
        </div>
        <div class="sova-sp-stats">
          <span class="sova-sp-stat-pill" data-sp-owned-count>${foundry.utils.escapeHTML(t("SOVAS_BAGS.SpellPicker.OnSheetCount", { count: owned.count }))}</span>
          <span class="sova-sp-stat-pill" data-sp-shown-count>${foundry.utils.escapeHTML(t("SOVAS_BAGS.SpellPicker.ShownCount", { count: list.length }))}</span>
          <button type="button" class="sova-sp-refresh-btn" title="${foundry.utils.escapeHTML(t("SOVAS_BAGS.SpellPicker.RefreshTitle"))}">
            <i class="fa-solid fa-rotate" inert></i>
          </button>
        </div>
      </div>

      ${customListDrawerHtml}

      <div class="sova-sp-controls">
        <input type="search" class="sova-sp-search" value="${foundry.utils.escapeHTML(this.pickerState.search)}" placeholder="${foundry.utils.escapeHTML(t("SOVAS_BAGS.SpellPicker.SearchPlaceholder"))}" />
        <select class="sova-sp-pack-select">${packOptionsHtml}</select>
      </div>

      <div class="sova-sp-levels">${levelPillsHtml}</div>

      <div class="sova-sp-toggles">
        <label class="sova-sp-toggle">
          <input type="checkbox" data-toggle="onlyClassList" ${this.pickerState.onlyClassList ? "checked" : ""} ${hasClassRegistry ? "" : "disabled"} />
          <span>${foundry.utils.escapeHTML(t("SOVAS_BAGS.SpellPicker.OnlyClassList"))}</span>
        </label>
        <label class="sova-sp-toggle">
          <input type="checkbox" data-toggle="onlyAllowedLevel" ${this.pickerState.onlyAllowedLevel ? "checked" : ""} />
          <span>${foundry.utils.escapeHTML(t("SOVAS_BAGS.SpellPicker.OnlyAllowedLevel", { max: cls.maxSpellLevel }))}</span>
        </label>
        <label class="sova-sp-toggle">
          <input type="checkbox" data-toggle="deduplicate" ${this.pickerState.deduplicate ? "checked" : ""} />
          <span>${foundry.utils.escapeHTML(t("SOVAS_BAGS.SpellPicker.Deduplicate"))}</span>
        </label>
      </div>

      <div class="sova-sp-list"></div>
    `;

    this._renderSpellRows(wrapper.querySelector(".sova-sp-list"), list, owned);
    this._bindEvents(wrapper);
  }

  _renderSpellRows(listEl, list, owned) {
    if (!listEl) return;
    if (!list.length) {
      listEl.innerHTML = `<p class="sova-sp-empty">${foundry.utils.escapeHTML(t("SOVAS_BAGS.SpellPicker.Empty"))}</p>`;
      return;
    }

    const grouped = new Map();
    for (const sp of list) {
      if (!grouped.has(sp.level)) grouped.set(sp.level, []);
      grouped.get(sp.level).push(sp);
    }

    let html = "";
    for (const [lvl, spells] of grouped.entries()) {
      const groupTitle = lvl === 0
        ? t("SOVAS_BAGS.SpellPicker.Cantrips")
        : t("SOVAS_BAGS.SpellPicker.SpellLevelHeading", { level: lvl });

      html += `<div class="sova-sp-group-header">${foundry.utils.escapeHTML(groupTitle)} <span>(${spells.length})</span></div>`;
      for (const sp of spells) {
        const existing = owned.find(sp);
        const isOwned = Boolean(existing);
        const tags = [];
        if (sp.school) tags.push(`<span class="sova-sp-tag">${foundry.utils.escapeHTML(getSchoolLabel(sp.school))}</span>`);
        if (sp.concentration) tags.push(`<span class="sova-sp-tag is-conc" title="Concentration">C</span>`);
        if (sp.ritual) tags.push(`<span class="sova-sp-tag is-ritual" title="Rituel">R</span>`);

        const btnLabel = isOwned
          ? `<i class="fa-solid fa-check" inert></i> ${foundry.utils.escapeHTML(t("SOVAS_BAGS.SpellPicker.Added"))}`
          : `<i class="fa-solid fa-plus" inert></i> ${foundry.utils.escapeHTML(t("SOVAS_BAGS.SpellPicker.Add"))}`;

        html += `
          <div class="sova-sp-row ${isOwned ? "is-owned" : ""}" data-uuid="${foundry.utils.escapeHTML(sp.uuid)}">
            <img class="sova-sp-icon" src="${foundry.utils.escapeHTML(sp.img)}" alt="" loading="lazy" />
            <div class="sova-sp-main">
              <a class="sova-sp-name" data-action="inspect" data-uuid="${foundry.utils.escapeHTML(sp.uuid)}" title="${foundry.utils.escapeHTML(t("SOVAS_BAGS.SpellPicker.InspectHint"))}">
                ${foundry.utils.escapeHTML(sp.name)}
              </a>
              <div class="sova-sp-meta">
                ${tags.join("")}
                <span class="sova-sp-source">${foundry.utils.escapeHTML(sp.packLabel)}</span>
              </div>
            </div>
            <button type="button" class="sova-sp-toggle-btn ${isOwned ? "is-owned" : ""}"
              data-action="toggleSpell"
              data-uuid="${foundry.utils.escapeHTML(sp.uuid)}"
              data-owned-id="${existing ? foundry.utils.escapeHTML(existing.id) : ""}">
              ${btnLabel}
            </button>
          </div>
        `;
      }
    }

    listEl.innerHTML = html;
  }

  _updateListInPlace(wrapper) {
    const owned = getOwnedSpellMap(this.actor);
    const { list } = this._getFilteredSpells();
    const listEl = wrapper.querySelector(".sova-sp-list");
    this._renderSpellRows(listEl, list, owned);

    const ownedPill = wrapper.querySelector("[data-sp-owned-count]");
    const shownPill = wrapper.querySelector("[data-sp-shown-count]");
    if (ownedPill) ownedPill.textContent = t("SOVAS_BAGS.SpellPicker.OnSheetCount", { count: owned.count });
    if (shownPill) shownPill.textContent = t("SOVAS_BAGS.SpellPicker.ShownCount", { count: list.length });
  }

  _bindEvents(wrapper) {
    wrapper.querySelector(".sova-sp-class-select")?.addEventListener("change", (ev) => {
      this.pickerState.classIdx = Number(ev.target.value) || 0;
      if (this.pickerState.onlyAllowedLevel && this.pickerState.levelFilter !== "all" && Number(this.pickerState.levelFilter) > this.activeClass.maxSpellLevel) {
        this.pickerState.levelFilter = "all";
      }
      this._populateWrapper(wrapper);
    });

    wrapper.querySelector(".sova-sp-lists-btn")?.addEventListener("click", () => {
      this.pickerState.showCustomListPicker = !this.pickerState.showCustomListPicker;
      this._populateWrapper(wrapper);
    });

    wrapper.querySelector(".sova-sp-reset-lists-btn")?.addEventListener("click", async () => {
      await saveCustomSpellLists(this.actor, this.activeClass.identifier, []);
      this.pickerState.showCustomListPicker = false;
      this._populateWrapper(wrapper);
    });

    wrapper.querySelectorAll('input[name="customSpellList"]').forEach((cb) => {
      cb.addEventListener("change", async () => {
        const picked = Array.from(wrapper.querySelectorAll('input[name="customSpellList"]:checked')).map((el) => el.value);
        await saveCustomSpellLists(this.actor, this.activeClass.identifier, picked);
        this.pickerState.showCustomListPicker = true;
        this._populateWrapper(wrapper);
      });
    });

    wrapper.querySelector(".sova-sp-search")?.addEventListener("input", (ev) => {
      this.pickerState.search = ev.target.value;
      this._updateListInPlace(wrapper);
    });

    wrapper.querySelector(".sova-sp-pack-select")?.addEventListener("change", (ev) => {
      this.pickerState.packFilter = ev.target.value;
      this._updateListInPlace(wrapper);
    });

    wrapper.querySelectorAll(".sova-sp-lvl-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.pickerState.levelFilter = btn.dataset.lvl === "all" ? "all" : Number(btn.dataset.lvl);
        wrapper.querySelectorAll(".sova-sp-lvl-pill").forEach((b) => b.classList.toggle("is-active", b === btn));
        this._updateListInPlace(wrapper);
      });
    });

    wrapper.querySelectorAll(".sova-sp-toggles input[data-toggle]").forEach((cb) => {
      cb.addEventListener("change", () => {
        const key = cb.dataset.toggle;
        this.pickerState[key] = cb.checked;
        if (key === "onlyAllowedLevel") {
          if (cb.checked && this.pickerState.levelFilter !== "all" && Number(this.pickerState.levelFilter) > this.activeClass.maxSpellLevel) {
            this.pickerState.levelFilter = "all";
          }
          this._populateWrapper(wrapper);
        } else {
          this._updateListInPlace(wrapper);
        }
      });
    });

    wrapper.querySelector(".sova-sp-refresh-btn")?.addEventListener("click", async () => {
      const { spells, packs } = await loadAllCompendiumSpells(true);
      this._spells = spells;
      this._packs = packs;
      this._populateWrapper(wrapper);
      ui.notifications?.info(t("SOVAS_BAGS.SpellPicker.Refreshed", { count: spells.length }));
    });

    const listEl = wrapper.querySelector(".sova-sp-list");
    listEl?.addEventListener("click", async (ev) => {
      const inspectLink = ev.target.closest('[data-action="inspect"]');
      if (inspectLink) {
        ev.preventDefault();
        const doc = await fromUuid(inspectLink.dataset.uuid).catch(() => null);
        doc?.sheet?.render?.(true);
        return;
      }

      const toggleBtn = ev.target.closest('[data-action="toggleSpell"]');
      if (!toggleBtn || toggleBtn.disabled) return;
      ev.preventDefault();

      if (!this.actor?.isOwner && !game.user?.isGM) {
        ui.notifications?.warn(t("SOVAS_BAGS.SpellPicker.NoPermission"));
        return;
      }

      toggleBtn.disabled = true;
      try {
        const existingId = toggleBtn.dataset.ownedId;
        if (existingId && this.actor.items.get(existingId)) {
          await this.actor.deleteEmbeddedDocuments("Item", [existingId]);
        } else {
          const doc = await fromUuid(toggleBtn.dataset.uuid).catch(() => null);
          if (!doc) {
            ui.notifications?.warn(t("SOVAS_BAGS.SpellPicker.SpellNotFound"));
            return;
          }
          const itemData = doc.toObject();
          delete itemData._id;
          const cls = this.activeClass;
          if (cls?.identifier && cls.identifier !== "all") {
            itemData.system = itemData.system || {};
            itemData.system.sourceClass = cls.identifier;
          }
          await this.actor.createEmbeddedDocuments("Item", [itemData]);
        }
        this._updateListInPlace(wrapper);
      } catch (err) {
        console.error("Sova's Bags | Spell Picker toggle failed:", err);
      } finally {
        toggleBtn.disabled = false;
      }
    });
  }
}

export function openSpellPicker(actor) {
  const resolved = actor || canvas.tokens?.controlled?.[0]?.actor || game.user?.character;
  if (!resolved) {
    ui.notifications?.warn(t("SOVAS_BAGS.SpellPicker.NoActor"));
    return null;
  }
  const app = new SovaSpellPickerApp(resolved);
  app.render(true);
  return app;
}

/**
 * Inject a discreet Spell Picker button inside the Spells tab of caster character sheets.
 */
function onRenderCharacterSheet(app, element) {
  const root = element instanceof HTMLElement ? element : element?.[0];
  if (!root) return;

  root.querySelectorAll(".sova-spell-picker-btn").forEach((el) => el.remove());

  const actor = app.document ?? app.actor;
  if (!actor || actor.type !== "character") return;
  if (!actor.isOwner && !game.user?.isGM) return;

  const casterClasses = getCasterClasses(actor);
  if (!casterClasses.length) return;

  const spellsTab = root.querySelector('section.tab[data-tab="spells"], .tab[data-tab="spells"]');
  if (!spellsTab) return;

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "sova-spell-picker-btn";
  const tip = t("SOVAS_BAGS.SpellPicker.ButtonTooltip");
  btn.dataset.tooltip = tip;
  btn.setAttribute("aria-label", tip);
  btn.innerHTML = `<i class="fa-solid fa-wand-sparkles" inert></i><span>${foundry.utils.escapeHTML(t("SOVAS_BAGS.SpellPicker.ButtonLabel"))}</span>`;

  btn.addEventListener("click", (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    openSpellPicker(actor);
  });

  // Prefer placing discreetly inside the spells filter/controls row (.middle), fallback to .top
  const middleBar = spellsTab.querySelector(".inventory-element > .middle, .middle");
  if (middleBar) {
    middleBar.appendChild(btn);
  } else {
    const topBar = spellsTab.querySelector("section.top, .top");
    if (topBar) topBar.appendChild(btn);
    else spellsTab.prepend(btn);
  }
}

export function registerSpellPicker() {
  Hooks.on("renderBaseActorSheet", onRenderCharacterSheet);
  Hooks.on("renderCharacterActorSheet", onRenderCharacterSheet);
}
