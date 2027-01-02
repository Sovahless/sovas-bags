/**
 * Sova's Bags — Chaosforger (5.5 / RNG Absolu) Automation Engine
 *
 * Features:
 * - Infinite affix & corruption stacking on weapons, armor, and shields (stored in item flags + description + live ActiveEffects v2)
 * - Per-item Instability counter with optional Escalier de Risque (world setting)
 * - Forge à Chaud (Bonus Action, 1d20): Nat 1 (or Instability threshold) explodes AoE + destroys the item; 20 = double affix with +0 Instability
 * - Orbe de Vaal Corruption (1d100 or 1d6): Brick/Cendre deletes the item from the sheet; Jackpots grant extreme power + dirty maluses
 * - Bricolage de Survie: 1-click scrap weapon or scrap armor creation when left naked
 */

import { playChaosForgeVfx } from "./chaosforger-vfx.mjs";

const MODULE_ID = "sovas-bags";
const FLAG_KEY = "chaosforge";
const RISK_SETTING = "chaosforgerEscalatingRisk";

const ANVIL_ICON = "icons/skills/trades/smithing-anvil-silver-red.webp";
const VAAL_ICON = "icons/commodities/gems/gem-cluster-red.webp";
const SCRAP_ICON = "icons/skills/trades/smithing-tongs-metal-red.webp";

const HOT_FORGE_AFFIXES = [
  {
    kind: "prefix",
    name: "Flamme de Vaal",
    titlePos: "prefix",
    titleWord: "Flaming",
    bonusText: "+1d6 dégâts de feu sur chaque touche",
    malusText: "",
    damagePart: { number: 1, denomination: 6, types: ["fire"] },
    changes: []
  },
  {
    kind: "prefix",
    name: "Foudre Instable",
    titlePos: "prefix",
    titleWord: "Shocking",
    bonusText: "+1d6 dégâts de foudre (arc 5 ft sur critique)",
    malusText: "",
    damagePart: { number: 1, denomination: 6, types: ["lightning"] },
    triggers: { critArc: true },
    changes: []
  },
  {
    kind: "prefix",
    name: "Tranchant du Chaos",
    titlePos: "prefix",
    titleWord: "Chaotic",
    bonusText: "+1 aux jets d'attaque et de dégâts",
    malusText: "",
    changes: [
      { key: "system.rolls.attack.mwak.bonus", type: "add", value: "1" },
      { key: "system.rolls.damage.mwak.bonus", type: "add", value: "1" },
      { key: "system.rolls.attack.rwak.bonus", type: "add", value: "1" },
      { key: "system.rolls.damage.rwak.bonus", type: "add", value: "1" }
    ]
  },
  {
    kind: "prefix",
    name: "Brutalité Forge-Sang",
    titlePos: "prefix",
    titleWord: "Brutal",
    bonusText: "+2 aux dégâts des attaques d'arme",
    malusText: "",
    changes: [
      { key: "system.rolls.damage.mwak.bonus", type: "add", value: "2" },
      { key: "system.rolls.damage.rwak.bonus", type: "add", value: "2" }
    ]
  },
  {
    kind: "prefix",
    name: "Carapace Runique",
    titlePos: "prefix",
    titleWord: "Runic",
    bonusText: "+1 à la Classe d'Armure (CA)",
    malusText: "",
    changes: [
      { key: "system.attributes.ac.bonus", type: "add", value: "1" }
    ]
  },
  {
    kind: "suffix",
    name: "de Vitesse d'Étincelle",
    titlePos: "suffix",
    titleWord: "of Spark Speed",
    bonusText: "+10 ft de vitesse de déplacement",
    malusText: "",
    changes: [
      { key: "system.attributes.movement.speeds.walk", type: "add", value: "10" }
    ]
  },
  {
    kind: "suffix",
    name: "de Surcharge Critique",
    titlePos: "suffix",
    titleWord: "of Critical Overload",
    bonusText: "Critique élargi sur 19–20 avec cette pièce",
    malusText: "",
    critThreshold: 19,
    changes: []
  },
  {
    kind: "suffix",
    name: "d'Acier Vampirique",
    titlePos: "suffix",
    titleWord: "of Vampiric Steel",
    bonusText: "Récupère 1d4 PV à chaque attaque qui touche",
    malusText: "",
    triggers: { onHitHeal: "1d4" },
    changes: []
  },
  {
    kind: "suffix",
    name: "d'Épines de Scories",
    titlePos: "suffix",
    titleWord: "of Slag Thorns",
    bonusText: "Renvoie 1d6 dégâts perforants aux attaquants au CaC",
    malusText: "",
    triggers: { thorns: { formula: "1d6", type: "perforants" } },
    changes: []
  },
  {
    kind: "suffix",
    name: "de Poids Plume",
    titlePos: "suffix",
    titleWord: "of Featherweight",
    bonusText: "+2 aux jets d'Initiative",
    malusText: "",
    changes: [
      { key: "system.attributes.init.roll.bonus", type: "add", value: "2" }
    ]
  },
  {
    kind: "suffix",
    name: "d'Impact Sismique",
    titlePos: "suffix",
    titleWord: "of Seismic Impact",
    bonusText: "Repousse la cible de 5 ft sur chaque touche",
    malusText: "",
    triggers: { pushFt: 5 },
    changes: []
  },
  {
    kind: "suffix",
    name: "de Trempe Ignifuge",
    titlePos: "suffix",
    titleWord: "of Fireproofing",
    bonusText: "Réduit les dégâts de feu subis de 3",
    malusText: "",
    changes: [
      { key: "system.traits.dm.amount.fire", type: "add", value: "-3" }
    ]
  }
];

const VAAL_IMPLICITS = [
  {
    kind: "implicit",
    name: "Implicite de Vaal : Fil Sanglant",
    titlePos: "prefix",
    titleWord: "Blood-Edged",
    bonusText: "+1 aux attaques et +1d4 dégâts nécrotiques",
    malusText: "",
    damagePart: { number: 1, denomination: 4, types: ["necrotic"] },
    changes: [
      { key: "system.rolls.attack.mwak.bonus", type: "add", value: "1" },
      { key: "system.rolls.attack.rwak.bonus", type: "add", value: "1" }
    ]
  },
  {
    kind: "implicit",
    name: "Implicite de Vaal : Blindage Cendreux",
    titlePos: "prefix",
    titleWord: "Ashen",
    bonusText: "+1 CA et +1 aux jets de sauvegarde de CON",
    malusText: "",
    changes: [
      { key: "system.attributes.ac.bonus", type: "add", value: "1" },
      { key: "system.abilities.con.save.roll.bonus", type: "add", value: "1" }
    ]
  },
  {
    kind: "implicit",
    name: "Implicite de Vaal : Élan Volcanique",
    titlePos: "prefix",
    titleWord: "Volcanic",
    bonusText: "+5 ft de vitesse et +2 Initiative",
    malusText: "",
    changes: [
      { key: "system.attributes.movement.speeds.walk", type: "add", value: "5" },
      { key: "system.attributes.init.roll.bonus", type: "add", value: "2" }
    ]
  }
];

const VAAL_MAJOR_CORRUPTIONS = [
  {
    kind: "corruption",
    name: "Corruption : Lame Vorpale Instable",
    titlePos: "prefix",
    titleWord: "Vorpal",
    bonusText: "Critique élargi 18–20 et +1d8 dégâts de force",
    malusText: "Malus : -2 à tous les jets de sauvegarde",
    critThreshold: 18,
    damagePart: { number: 1, denomination: 8, types: ["force"] },
    changes: [
      { key: "system.rolls.ability.save.bonus", type: "add", value: "-2" }
    ]
  },
  {
    kind: "corruption",
    name: "Corruption : Cœur de Magma",
    titlePos: "prefix",
    titleWord: "Magma-Hearted",
    bonusText: "+2d6 dégâts de feu sur chaque attaque d'arme",
    malusText: "Malus : 1d4 auto-dégâts de feu à chaque attaque effectuée",
    damagePart: { number: 2, denomination: 6, types: ["fire"] },
    triggers: { selfDamage: { formula: "1d4", type: "feu" } },
    changes: []
  },
  {
    kind: "corruption",
    name: "Corruption : Plastron d'Obsidienne",
    titlePos: "prefix",
    titleWord: "Obsidian",
    bonusText: "+3 CA tant que la pièce tient",
    malusText: "Malus : -10 ft de vitesse de déplacement",
    changes: [
      { key: "system.attributes.ac.bonus", type: "add", value: "3" },
      { key: "system.attributes.movement.speeds.walk", type: "add", value: "-10" }
    ]
  },
  {
    kind: "corruption",
    name: "Corruption : Siphon de Fureur",
    titlePos: "suffix",
    titleWord: "of Fury Siphon",
    bonusText: "Récupère 1d8 PV à chaque touche",
    malusText: "Malus : -2 CA (armure fissurée)",
    triggers: { onHitHeal: "1d8" },
    changes: [
      { key: "system.attributes.ac.bonus", type: "add", value: "-2" }
    ]
  }
];

const VAAL_JACKPOTS = [
  {
    kind: "jackpot",
    name: "JACKPOT : Sangsue de Vaal",
    titlePos: "suffix",
    titleWord: "of the Vaal Leech",
    bonusText: "Vol de vie massif : récupère 50% des dégâts infligés en PV",
    malusText: "Contrepartie sale : Aimant à aggro (les ennemis ont Avantage aux attaques contre vous)",
    triggers: { lifestealPct: 0.5, aggroMagnet: true },
    changes: []
  },
  {
    kind: "jackpot",
    name: "JACKPOT : Exécution Absolue",
    titlePos: "suffix",
    titleWord: "of Absolute Execution",
    bonusText: "Critique élargi 17–20 + triple les dés de dégâts sur coup critique",
    malusText: "Contrepartie sale : Auto-dégâts (subissez 1d6 dégâts de feu/nécrotiques par attaque)",
    critThreshold: 17,
    triggers: { tripleCrit: true, selfDamage: { formula: "1d6", type: "feu/nécrotiques" } },
    changes: []
  },
  {
    kind: "jackpot",
    name: "JACKPOT : Écho de Double Frappe",
    titlePos: "prefix",
    titleWord: "Echoing",
    bonusText: "Double Frappe : 1 attaque d'arme gratuite supplémentaire par tour",
    malusText: "Contrepartie sale : Désavantage aux jets de sauvegarde (-3 aux JdS)",
    triggers: { extraAttack: true },
    changes: [
      { key: "system.rolls.ability.save.bonus", type: "add", value: "-3" },
      { key: "system.rolls.ability.save.mode", type: "add", value: "-1" }
    ]
  },
  {
    kind: "jackpot",
    name: "JACKPOT : Bastion de Sang-Fer",
    titlePos: "prefix",
    titleWord: "Blood-Iron",
    bonusText: "+4 CA et renvoie 2d6 dégâts de force à chaque attaque reçue",
    malusText: "Contrepartie sale : -15 ft de vitesse + Aimant à aggro",
    triggers: { thorns: { formula: "2d6", type: "force" }, aggroMagnet: true },
    changes: [
      { key: "system.attributes.ac.bonus", type: "add", value: "4" },
      { key: "system.attributes.movement.speeds.walk", type: "add", value: "-15" }
    ]
  },
  {
    kind: "jackpot",
    name: "JACKPOT : Fureur du Cataclysme",
    titlePos: "prefix",
    titleWord: "Cataclysmic",
    bonusText: "+3d6 dégâts de feu/force sur chaque touche",
    malusText: "Contrepartie sale : 1d8 auto-dégâts de feu par attaque et -2 CA",
    damagePart: { number: 3, denomination: 6, types: ["fire"] },
    triggers: { selfDamage: { formula: "1d8", type: "feu" } },
    changes: [
      { key: "system.attributes.ac.bonus", type: "add", value: "-2" }
    ]
  }
];

const ALL_AFFIX_DEFS_BY_NAME = new Map(
  [...HOT_FORGE_AFFIXES, ...VAAL_IMPLICITS, ...VAAL_MAJOR_CORRUPTIONS, ...VAAL_JACKPOTS].map((a) => [a.name, a])
);

function isEscalatingRiskEnabled() {
  try {
    return Boolean(game?.settings?.get(MODULE_ID, RISK_SETTING));
  } catch {
    return true;
  }
}

function randomPick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function isForgeableItem(item) {
  if (!item) return false;
  if (item.type === "weapon") return true;
  if (item.type === "equipment") {
    const t = String(item.system?.type?.value || "").toLowerCase();
    return ["light", "medium", "heavy", "shield", "clothing"].includes(t) || Boolean(item.system?.armor?.value);
  }
  return false;
}

export function getItemChaosData(item) {
  const raw = item?.getFlag?.(MODULE_ID, FLAG_KEY);
  return {
    instability: Math.max(0, Math.floor(Number(raw?.instability ?? 0))),
    permanentInstability: Math.max(0, Math.floor(Number(raw?.permanentInstability ?? 0))),
    affixes: Array.isArray(raw?.affixes) ? [...raw.affixes] : []
  };
}

/**
 * Compute live risk thresholds for an item based on its Instability, Escalier de Risque,
 * and whether the item belongs to ANOTHER actor (ultra-risky!).
 * - Base punitive curve: +1 explosion threshold every 2 Instability on d20 (up to 19),
 *   +5% Brick per Instability on d100 (up to 95%), +1 per 2 Instability on d6 (up to 5).
 * - Forging someone else's gear (isOtherActor): +9 on d20 (+45% explosion -> 50% at Instab 0!), +45% Brick on d100 (65% at Instab 0!), +3 Brick on d6 (1-4 = 67% at Instab 0!)
 */
export function computeChaosRisk(instability, actor = null, { isOtherActor = false } = {}) {
  const inst = Math.max(0, Math.floor(Number(instability) || 0));
  const escalating = isEscalatingRiskEnabled();
  const baseHotMax = escalating ? 1 + Math.floor(inst / 2) : 1;
  const hotForgeExplodeMax = Math.min(19, baseHotMax + (isOtherActor ? 9 : 0));
  const baseBrickPct = 20 + (escalating ? inst * 5 : 0);
  const vaalBrickPct = Math.min(95, baseBrickPct + (isOtherActor ? 45 : 0));
  const baseD6Max = escalating ? 1 + Math.floor(inst / 2) : 1;
  const vaalBrickD6Max = Math.min(5, baseD6Max + (isOtherActor ? 3 : 0));
  const isGambler = hasSubclass(actor, "vaal-gambler");
  const vaalJackpotMin = isGambler ? 81 : 86;
  return {
    instability: inst,
    escalating,
    isOtherActor: Boolean(isOtherActor),
    hotForgeExplodeMax,
    hotForgeExplodePct: hotForgeExplodeMax * 5,
    vaalBrickPct,
    vaalBrickD6Max,
    vaalJackpotMin
  };
}

function hasSubclass(actor, identifier) {
  if (!actor?.items) return false;
  return actor.items.some(
    (i) => i.type === "subclass" && (i.system?.identifier === identifier || i.identifier === identifier)
  );
}

function findAshFeature(actor) {
  return actor?.items?.find(
    (i) => i.type === "feat" && (i.system?.identifier === "cendres-de-vaal" || /cendres de vaal/i.test(i.name || ""))
  ) ?? null;
}

function getAshRemaining(actor) {
  const feat = findAshFeature(actor);
  if (!feat) return { feat: null, value: 99, max: 99 };
  const max = Number(feat.system?.uses?.max ?? 0) || 3;
  const spent = Number(feat.system?.uses?.spent ?? 0);
  return { feat, value: Math.max(0, max - spent), max };
}

async function adjustAsh(actor, delta) {
  const { feat, max } = getAshRemaining(actor);
  if (!feat) return;
  const curSpent = Number(feat.system?.uses?.spent ?? 0);
  const nextSpent = Math.max(0, Math.min(max, curSpent - delta));
  if (nextSpent !== curSpent) {
    await feat.update({ "system.uses.spent": nextSpent }).catch(() => {});
  }
}

function stripLegacyChaosBlocks(html) {
  let s = String(html || "");
  // Remove comment-wrapped blocks, <div class="sova-cf-item-block"> blocks, and <details class="sova-cf-item-block"> blocks
  s = s.replace(/<!-- sova-chaosforge-start -->[\s\S]*?<!-- sova-chaosforge-end -->/g, "");
  s = s.replace(/(?:<hr\s*\/?>)?\s*<(?:div|details)[^>]*class="[^"]*sova-cf-item-block[^"]*"[^>]*>[\s\S]*?<\/(?:div|details)>/gi, "");
  // Also clean up any already-duplicated ProseMirror-stripped blocks from v1.5.0
  s = s.replace(/(?:<hr\s*\/?>)?\s*<p>\s*<strong>\s*⚡\s*Chaosforger[\s\S]*?<\/ul>/gi, "");
  return s.trim();
}

function groupAffixes(affixes) {
  const map = new Map();
  for (const a of affixes) {
    const key = `${a.kind}:${a.name}`;
    const existing = map.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(key, { ...a, count: 1 });
    }
  }
  return Array.from(map.values());
}

function buildItemChaosDescriptionBlock(data) {
  const esc = foundry.utils.escapeHTML;
  const grouped = groupAffixes(data.affixes);
  const rows = grouped.map((a) => {
    const badge = a.kind === "jackpot"
      ? "🏆"
      : a.kind === "corruption"
        ? "🩸"
        : a.kind === "implicit"
          ? "💎"
          : "🔥";
    const qty = a.count > 1 ? ` <strong>(×${a.count})</strong>` : "";
    const tempTag = a.temporary ? ` <em>(Repos Long)</em>` : "";
    const malus = a.malusText ? ` <span style="color:#f87171;">[${esc(a.malusText)}]</span>` : "";
    return `<li>${badge} <strong>${esc(a.name)}</strong>${qty}${tempTag} : ${esc(a.bonusText)}${malus}</li>`;
  }).join("");

  return `<details class="sova-cf-item-block"><summary><strong>⚡ Chaosforger — Instab. ${data.instability} • ${data.affixes.length} affixe(s)</strong></summary><ul>${rows}</ul></details>`;
}

/**
 * Build a gloriously escalating Diablo/PoE-style item name from baseName + all active affixes.
 * Example: "Longsword" -> "Flaming Longsword of Chaos" -> "Brutal Flaming Longsword of Chaos & of Spark Speed"
 * Duplicate stacks escalate playfully ("Double-Flaming", "Triple-Flaming", "Omega-Flaming ×4").
 */
function buildChaosItemName(baseName, affixes) {
  const cleanBase = String(baseName || "").trim();
  if (!cleanBase || !Array.isArray(affixes) || !affixes.length) return cleanBase;

  const prefixCounts = new Map();
  const suffixCounts = new Map();

  for (const aff of affixes) {
    const def = ALL_AFFIX_DEFS_BY_NAME.get(aff.name);
    const pos = def?.titlePos || (aff.kind === "suffix" ? "suffix" : "prefix");
    const word = def?.titleWord;
    if (!word) continue;
    const target = pos === "suffix" ? suffixCounts : prefixCounts;
    target.set(word, (target.get(word) || 0) + 1);
  }

  const formatPrefix = (word, count) => {
    if (count === 1) return word;
    if (count === 2) return `Double-${word}`;
    if (count === 3) return `Triple-${word}`;
    return `Omega-${word} ×${count}`;
  };

  const formatSuffix = (word, count) => (count > 1 ? `${word} ×${count}` : word);

  // Reverse prefix order so the newest prefix lands right at the front ("Precise Flaming Longsword")
  const prefixes = Array.from(prefixCounts.entries())
    .reverse()
    .map(([w, c]) => formatPrefix(w, c));

  const suffixes = Array.from(suffixCounts.entries()).map(([w, c]) => formatSuffix(w, c));

  let result = prefixes.length ? `${prefixes.join(" ")} ${cleanBase}` : cleanBase;
  if (suffixes.length === 1) {
    result = `${result} ${suffixes[0]}`;
  } else if (suffixes.length > 1) {
    const last = suffixes[suffixes.length - 1];
    const head = suffixes.slice(0, -1).join(", ");
    result = `${result} ${head} & ${last}`;
  }
  return result;
}

async function applyAffixesToItem(item, newAffixes, instabilityDelta, { temporary = false } = {}) {
  const rawFlag = item?.getFlag?.(MODULE_ID, FLAG_KEY) || {};
  const current = getItemChaosData(item);
  const baseName = typeof rawFlag.baseName === "string" && rawFlag.baseName.trim()
    ? rawFlag.baseName
    : item.name;
  const baseDescription = typeof rawFlag.baseDescription === "string"
    ? rawFlag.baseDescription
    : stripLegacyChaosBlocks(item.system?.description?.value || "");
  const hadMgc = typeof rawFlag.hadMgc === "boolean"
    ? rawFlag.hadMgc
    : Boolean(item.system?.properties?.has?.("mgc") || (Array.isArray(item.system?.properties) && item.system.properties.includes("mgc")));

  // Snapshot original weapon attack damage.parts & crit thresholds once before any Chaosforger modification
  const baseAttackSnapshot = rawFlag.baseAttackSnapshot
    ? foundry.utils.deepClone(rawFlag.baseAttackSnapshot)
    : {};
  if (item.type === "weapon" && item.system?.activities && !rawFlag.baseAttackSnapshot) {
    for (const act of Array.from(item.system.activities)) {
      if (act?.type !== "attack") continue;
      baseAttackSnapshot[act.id] = {
        parts: Array.isArray(act.damage?.parts)
          ? act.damage.parts.map((p) => (typeof p.toObject === "function" ? p.toObject() : foundry.utils.deepClone(p)))
          : [],
        critThreshold: Number(act.attack?.critical?.threshold) || null
      };
    }
  }

  const nextData = {
    instability: Math.max(0, current.instability + instabilityDelta),
    permanentInstability: Math.max(0, current.permanentInstability + (temporary ? 0 : instabilityDelta)),
    baseName,
    baseDescription,
    hadMgc,
    baseAttackSnapshot,
    affixes: [
      ...current.affixes,
      ...newAffixes.map((a) => ({
        kind: a.kind,
        name: a.name,
        bonusText: a.bonusText,
        malusText: a.malusText || "",
        damagePart: a.damagePart ? foundry.utils.deepClone(a.damagePart) : null,
        critThreshold: Number.isFinite(a.critThreshold) ? a.critThreshold : null,
        temporary: Boolean(temporary),
        ts: Date.now()
      }))
    ]
  };

  const updatedDesc = `${baseDescription}${buildItemChaosDescriptionBlock(nextData)}`;
  const forgedName = buildChaosItemName(baseName, nextData.affixes);

  const updatePayload = {
    name: forgedName,
    [`flags.${MODULE_ID}.${FLAG_KEY}`]: nextData,
    "system.description.value": updatedDesc
  };

  // Lv. 6 Résonance d'Instabilité: forged weapons with >= 1 affix count as magical ("mgc")
  if (item.type === "weapon" && nextData.affixes.length >= 1 && hasChaosFeature(item.actor, "resonance-instabilite", /r[eé]sonance d'instabilit[eé]/i, 6)) {
    const curProps = item.system?.properties instanceof Set
      ? Array.from(item.system.properties)
      : Array.isArray(item.system?.properties) ? [...item.system.properties] : [];
    if (!curProps.includes("mgc")) {
      updatePayload["system.properties"] = [...curProps, "mgc"];
    }
  }

  // Rebuild weapon attack damage.parts & crit threshold cleanly from base snapshot + all active affixes
  let appliedDirectDamage = false;
  let appliedDirectCrit = false;
  if (item.type === "weapon" && item.system?.activities) {
    const attackActivities = Array.from(item.system.activities).filter((a) => a?.type === "attack");
    for (const act of attackActivities) {
      const snap = baseAttackSnapshot[act.id] || { parts: [], critThreshold: null };
      const rebuiltParts = foundry.utils.deepClone(snap.parts);
      let curCrit = Number(snap.critThreshold) || 20;

      for (const aff of nextData.affixes) {
        if (aff.damagePart) {
          rebuiltParts.push({
            number: aff.damagePart.number,
            denomination: aff.damagePart.denomination,
            bonus: aff.damagePart.bonus || "",
            types: [...aff.damagePart.types],
            custom: { enabled: false, formula: "" },
            scaling: { mode: "", number: 1, formula: "" }
          });
          appliedDirectDamage = true;
        }
        if (Number.isFinite(aff.critThreshold) && aff.critThreshold < curCrit) {
          curCrit = aff.critThreshold;
          appliedDirectCrit = true;
        }
      }

      updatePayload[`system.activities.${act.id}.damage.parts`] = rebuiltParts;
      updatePayload[`system.activities.${act.id}.attack.critical.threshold`] = curCrit < 20 ? curCrit : snap.critThreshold;
    }
  }

  await item.update(updatePayload);

  // Create real dnd5e v6 ActiveEffect v2 entries for mechanical changes (and fallbacks on armor/shields)
  const effectsToCreate = [];
  for (const aff of newAffixes) {
    const chList = Array.isArray(aff.changes) ? [...aff.changes] : [];
    if (aff.damagePart && !appliedDirectDamage) {
      const dtype = aff.damagePart.types?.[0] || "fire";
      const dmgVal = `${aff.damagePart.number}d${aff.damagePart.denomination}[${dtype}]`;
      chList.push(
        { key: "system.rolls.damage.mwak.bonus", type: "add", value: dmgVal },
        { key: "system.rolls.damage.rwak.bonus", type: "add", value: dmgVal }
      );
    }
    if (Number.isFinite(aff.critThreshold) && !appliedDirectCrit) {
      chList.push({
        key: "flags.dnd5e.weaponCriticalThreshold",
        type: "downgrade",
        value: String(aff.critThreshold)
      });
    }
    if (!chList.length) continue;
    effectsToCreate.push({
      _id: foundry.utils.randomID(),
      name: `Chaosforge : ${aff.name}`,
      img: aff.kind === "jackpot" || aff.kind === "corruption" ? VAAL_ICON : ANVIL_ICON,
      type: "base",
      statuses: [],
      transfer: true,
      disabled: false,
      system: {
        changes: chList.map((ch) => ({
          key: ch.key,
          type: ch.type || "add",
          value: String(ch.value)
        }))
      },
      flags: {
        [MODULE_ID]: {
          chaosforgeAffix: aff.name,
          chaosforgeTemporary: Boolean(temporary)
        }
      }
    });
  }
  if (effectsToCreate.length) {
    await item.createEmbeddedDocuments("ActiveEffect", effectsToCreate).catch((err) => {
      console.warn("Sova's Bags | Could not attach Chaosforge ActiveEffect:", err);
    });
  }

  return nextData;
}

/**
 * Cool down all temporary Hot-Forge affixes on an actor's items (called on Long Rest).
 * Permanent Orbe de Vaal corruptions & their Instability remain intact.
 */
export async function cooldownHotForgeItems(actor) {
  if (!actor?.items) return 0;
  let removedTotal = 0;
  const affectedNames = [];

  for (const item of actor.items) {
    const rawFlag = item.getFlag?.(MODULE_ID, FLAG_KEY);
    if (!rawFlag) continue;

    const allAffixes = Array.isArray(rawFlag.affixes) ? rawFlag.affixes : [];
    const keptAffixes = allAffixes.filter((a) => !a.temporary && a.kind !== "prefix" && a.kind !== "suffix");
    const removedCount = allAffixes.length - keptAffixes.length;
    const permInst = Math.max(0, Math.floor(Number(rawFlag.permanentInstability ?? 0)));
    const curInst = Math.max(0, Math.floor(Number(rawFlag.instability ?? 0)));

    if (removedCount === 0 && curInst === permInst) continue;

    removedTotal += removedCount;
    affectedNames.push(item.name);

    const baseName = typeof rawFlag.baseName === "string" && rawFlag.baseName.trim()
      ? rawFlag.baseName
      : item.name;
    const baseDescription = typeof rawFlag.baseDescription === "string"
      ? rawFlag.baseDescription
      : stripLegacyChaosBlocks(item.system?.description?.value || "");
    const baseAttackSnapshot = rawFlag.baseAttackSnapshot || {};

    const nextData = {
      instability: permInst,
      permanentInstability: permInst,
      baseName,
      baseDescription,
      hadMgc: Boolean(rawFlag.hadMgc),
      baseAttackSnapshot,
      affixes: keptAffixes
    };

    const updatedDesc = keptAffixes.length
      ? `${baseDescription}${buildItemChaosDescriptionBlock(nextData)}`
      : baseDescription;
    const restoredName = keptAffixes.length ? buildChaosItemName(baseName, keptAffixes) : baseName;

    const updatePayload = {
      name: restoredName,
      [`flags.${MODULE_ID}.${FLAG_KEY}`]: nextData,
      "system.description.value": updatedDesc
    };

    if (item.type === "weapon" && keptAffixes.length === 0 && !rawFlag.hadMgc) {
      const curProps = item.system?.properties instanceof Set
        ? Array.from(item.system.properties)
        : Array.isArray(item.system?.properties) ? [...item.system.properties] : [];
      if (curProps.includes("mgc")) {
        updatePayload["system.properties"] = curProps.filter((p) => p !== "mgc");
      }
    }

    if (item.type === "weapon" && item.system?.activities) {
      for (const act of Array.from(item.system.activities)) {
        if (act?.type !== "attack") continue;
        const snap = baseAttackSnapshot[act.id];
        if (!snap) continue;
        const rebuiltParts = foundry.utils.deepClone(snap.parts || []);
        let curCrit = Number(snap.critThreshold) || 20;
        for (const aff of keptAffixes) {
          if (aff.damagePart) {
            rebuiltParts.push({
              number: aff.damagePart.number,
              denomination: aff.damagePart.denomination,
              bonus: aff.damagePart.bonus || "",
              types: [...aff.damagePart.types],
              custom: { enabled: false, formula: "" },
              scaling: { mode: "", number: 1, formula: "" }
            });
          }
          if (Number.isFinite(aff.critThreshold) && aff.critThreshold < curCrit) {
            curCrit = aff.critThreshold;
          }
        }
        updatePayload[`system.activities.${act.id}.damage.parts`] = rebuiltParts;
        updatePayload[`system.activities.${act.id}.attack.critical.threshold`] = curCrit < 20 ? curCrit : snap.critThreshold;
      }
    }

    await item.update(updatePayload).catch(() => {});

    // Remove temporary Hot-Forge ActiveEffects on this item
    const tempEffectIds = Array.from(item.effects ?? [])
      .filter((e) => e.flags?.[MODULE_ID]?.chaosforgeTemporary === true)
      .map((e) => e.id);
    if (tempEffectIds.length) {
      await item.deleteEmbeddedDocuments("ActiveEffect", tempEffectIds).catch(() => {});
    }
  }

  if (affectedNames.length) {
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: `
        <div class="sovahp-card cat-chaos sova-cf-card">
          <div class="sovahp-header">
            <span class="sovahp-title"><img src="${ANVIL_ICON}" class="sovahex-inline-icon" alt=""> Refroidissement de Forge</span>
            <span class="sovahp-badge">Repos Long</span>
          </div>
          <div class="sovahp-effect-box">
            <p>Les affixes temporaires de <strong>Forge à Chaud</strong> (${removedTotal}) refroidissent et se dissipent sur : <strong>${foundry.utils.escapeHTML(affectedNames.join(", "))}</strong>. <em>Les Corruptions d'Orbe de Vaal restent permanentes.</em></p>
          </div>
        </div>
      `
    });
  }

  return removedTotal;
}

/**
 * Execute Forge à Chaud (1d20, 1 Cendre de Vaal) on a chosen item.
 */
export async function executeHotForge(actor, item) {
  if (!actor || !item) return null;
  const ash = getAshRemaining(actor);
  if (ash.feat && ash.value < 1) {
    ui.notifications?.warn("Sova's Bags | Plus assez de Cendres de Vaal (coût : 1 Cendre).");
    return null;
  }

  const ownerActor = item.parent || actor;
  const isOtherActor = Boolean(ownerActor && actor && ownerActor.id !== actor.id);
  const vfxActor = ownerActor?.getActiveTokens?.(true, true)?.[0] ? ownerActor : actor;
  const data = getItemChaosData(item);
  const risk = computeChaosRisk(data.instability, actor, { isOtherActor });
  await adjustAsh(actor, -1);

  const d20 = await new Roll("1d20").evaluate();
  const total = d20.total;
  const itemName = item.name;
  const esc = foundry.utils.escapeHTML;
  const allyNote = isOtherActor
    ? `<p style="color:#fca5a5;"><strong>⚠️ Forge suicidaire sur l'équipement de ${esc(ownerActor.name)}</strong> (+9 seuil d'explosion).</p>`
    : "";

  // DISASTER: Nat 1 (or <= Escalier de Risque threshold) -> EXPLOSION + DESTRUCTION!
  if (total <= risk.hotForgeExplodeMax) {
    // Lv. 9 Trempe du Chaos (1/Long Rest): save the item by quenching it in blood (+2 Instability, 2d6 fire self-damage)
    const quench = findChaosFeatWithUses(actor, "trempe-du-chaos", /^trempe du chaos/i);
    if (quench.feat && quench.remaining >= 1) {
      const saveIt = await foundry.applications.api.DialogV2.confirm({
        window: { title: "Trempe du Chaos (1/Repos Long)", icon: "fa-solid fa-droplet" },
        content: `<p>Votre jet de Forge à Chaud est <strong>${total}</strong> (≤ ${risk.hotForgeExplodeMax}) : <strong>${esc(itemName)}</strong> va <strong>exploser</strong> !</p><p>Voulez-vous utiliser <strong>Trempe du Chaos</strong> (1/Repos Long) pour la sauver ?<br><em>L'objet survit avec tous ses affixes, mais gagne <strong>+2 Instabilité</strong> et vous subissez <strong>2d6 dégâts de feu</strong>.</em></p>`
      });
      if (saveIt) {
        await consumeFeatUse(quench.feat);
        const selfRoll = await new Roll("2d6").evaluate();
        await actor.applyDamage(selfRoll.total, { sovaChaosSelfDamage: true }).catch(() => {});
        const nextInst = await bumpItemInstability(item, 2);
        playChaosForgeVfx(actor, "vaal-major", {
          title: "🩸 TREMPE DU CHAOS !",
          subtitle: `${itemName} survit (+2 Instab. • ${selfRoll.total} dégâts feu)`
        });
        await ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor }),
          rolls: [d20, selfRoll],
          content: `
            <div class="sovahp-card cat-chaos sova-cf-card">
              <div class="sovahp-header">
                <span class="sovahp-title"><img src="${ANVIL_ICON}" class="sovahex-inline-icon" alt=""> Trempe du Chaos — Pièce sauvée !</span>
                <span class="sovahp-badge">d20 : ${total} • Instab. ${nextInst}</span>
              </div>
              <div class="sovahp-effect-box">
                <p>🩸 <strong>${esc(actor.name)}</strong> trempe <strong>${esc(itemName)}</strong> dans son propre sang ! La pièce survit avec ses ${data.affixes.length} affixe(s), gagne <strong>+2 Instabilité</strong> (total : <strong>${nextInst}</strong>) et inflige <strong>${selfRoll.total} dégâts de feu</strong> au Chaosforger.</p>
              </div>
            </div>
          `
        });
        return { outcome: "quenched", d20, selfRoll };
      }
    }

    // Lv. 14 Alchimie des Cendres (Reaction): transfer 1 random affix before destruction
    await promptAshAlchemyTransfer(actor, item, data.affixes);

    const bonusDice = Math.max(0, data.instability);
    const hasResonance = hasChaosFeature(actor, "resonance-instabilite", /r[eé]sonance d'instabilit[eé]/i, 6);
    const resonanceFlat = hasResonance ? data.affixes.length * 2 : 0;
    const dmgFormula = resonanceFlat > 0 ? `${2 + bonusDice}d6 + ${resonanceFlat}` : `${2 + bonusDice}d6`;
    const dmgRoll = await new Roll(dmgFormula).evaluate();
    const pb = Number(actor.system?.attributes?.prof ?? 2);
    const mod = Math.max(
      Number(actor.system?.abilities?.con?.mod ?? 0),
      Number(actor.system?.abilities?.int?.mod ?? 0)
    );
    const dc = 8 + pb + mod;

    playChaosForgeVfx(vfxActor, "hotforge-explode", {
      title: "💥 EXPLOSION DE FORGE !",
      subtitle: isOtherActor
        ? `${itemName} (${ownerActor.name}) se désintègre (${dmgRoll.total} dégâts feu)`
        : `${itemName} se désintègre (${dmgRoll.total} dégâts feu)`
    });
    await ownerActor.deleteEmbeddedDocuments("Item", [item.id]);
    await adjustAsh(actor, +1); // +1 consolation Cendre de Vaal

    const resonanceNote = resonanceFlat > 0
      ? `<p>⚡ <em>Résonance d'Instabilité : +${resonanceFlat} dégâts de feu inclus (+2 × ${data.affixes.length} affixes, ennemis uniquement).</em></p>`
      : "";

    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      rolls: [d20, dmgRoll],
      content: `
        <div class="sovahp-card cat-negative sova-cf-card">
          <div class="sovahp-header">
            <span class="sovahp-title"><img src="${ANVIL_ICON}" class="sovahex-inline-icon" alt=""> Forge à Chaud — EXPLOSION !</span>
            <span class="sovahp-badge">d20 : ${total} (≤ ${risk.hotForgeExplodeMax})</span>
          </div>
          <div class="sovahp-effect-box">
            ${allyNote}
            <p><strong>${esc(itemName)}</strong> (Instabilité ${data.instability}) <strong>EXPLOSE et se désintègre en cendres</strong> — la pièce est rayée de la fiche de <strong>${esc(ownerActor.name)}</strong> !</p>
            <p><strong>Explosion (10 ft) :</strong> <strong>${dmgRoll.total} dégâts de feu</strong> (<code>${dmgFormula}</code>, JdS DEX DD <strong>${dc}</strong> pour moitié).</p>
            ${resonanceNote}
            <p><em>+1 Cendre de Vaal récupérée dans les décombres.</em></p>
          </div>
        </div>
      `
    });
    return { outcome: "explode", d20, dmgRoll };
  }

  // CRIT: Nat 20 -> DOUBLE AFFIX (TEMPORARY) + 0 INSTABILITY!
  if (total === 20) {
    const a1 = randomPick(HOT_FORGE_AFFIXES);
    let a2 = randomPick(HOT_FORGE_AFFIXES);
    if (a2.name === a1.name) a2 = randomPick(HOT_FORGE_AFFIXES);
    const next = await applyAffixesToItem(item, [a1, a2], 0, { temporary: true });
    playChaosForgeVfx(vfxActor, "hotforge-crit", {
      title: "🌟 20 NATUREL — FORGE CRITIQUE !",
      subtitle: isOtherActor ? `${item.name} (${ownerActor.name})` : item.name
    });

    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      rolls: [d20],
      content: `
        <div class="sovahp-card cat-overdrive sova-cf-card">
          <div class="sovahp-header">
            <span class="sovahp-title"><img src="${ANVIL_ICON}" class="sovahex-inline-icon" alt=""> Forge à Chaud — CRITIQUE !</span>
            <span class="sovahp-badge">20 NATUREL</span>
          </div>
          <div class="sovahp-effect-box">
            ${allyNote}
            <p><strong>${esc(item.name)}</strong> reçoit <strong>2 affixes sans augmenter son Instabilité</strong> (Instabilité : <strong>${next.instability}</strong>, Total : ${next.affixes.length} affixes) :</p>
            <ul>
              <li>🔥 <strong>${esc(a1.name)}</strong> : ${esc(a1.bonusText)}</li>
              <li>🔥 <strong>${esc(a2.name)}</strong> : ${esc(a2.bonusText)}</li>
            </ul>
          </div>
        </div>
      `
    });
    return { outcome: "crit", d20, affixes: [a1, a2] };
  }

  // NORMAL SUCCESS (2–19) -> +1 Temporary Affix + 1 Instability
  const aff = randomPick(HOT_FORGE_AFFIXES);
  const next = await applyAffixesToItem(item, [aff], 1, { temporary: true });
  playChaosForgeVfx(vfxActor, "hotforge-success", {
    title: "🔥 FORGE À CHAUD",
    subtitle: isOtherActor ? `${item.name} (${ownerActor.name})` : item.name
  });

  await ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor }),
    rolls: [d20],
    content: `
      <div class="sovahp-card cat-positive sova-cf-card">
        <div class="sovahp-header">
          <span class="sovahp-title"><img src="${ANVIL_ICON}" class="sovahex-inline-icon" alt=""> Forge à Chaud</span>
          <span class="sovahp-badge">d20 : ${total} • Instab. ${next.instability}</span>
        </div>
        <div class="sovahp-effect-box">
          ${allyNote}
          <p><strong>${esc(item.name)}</strong> empile un nouvel affixe (${next.affixes.length} au total) :</p>
          <p>🔥 <strong>${esc(aff.name)}</strong> — ${esc(aff.bonusText)}</p>
        </div>
      </div>
    `
  });
  return { outcome: "success", d20, affix: aff };
}

function getChaosforgerLevel(actor) {
  if (!actor) return 0;
  const cls = actor.classes?.chaosforger
    || actor.items?.find((i) => i.type === "class" && (i.system?.identifier === "chaosforger" || /^chaosforger$/i.test(i.name || "")));
  return Number(cls?.system?.levels ?? 0);
}

function hasChaosFeature(actor, identifier, nameRegex, minLevel = 2) {
  if (!actor?.items) return false;
  const hasFeat = actor.items.some(
    (i) => i.type === "feat" && (String(i.system?.identifier || "").toLowerCase() === identifier || nameRegex.test(i.name || ""))
  );
  if (hasFeat) return true;
  const lvl = getChaosforgerLevel(actor);
  // If actor has Chaosforger class, enforce level gate; if GM tests on a non-Chaosforger actor, allow.
  return lvl === 0 ? true : lvl >= minLevel;
}

function findChaosFeatWithUses(actor, identifier, nameRegex) {
  const feat = actor?.items?.find(
    (i) => i.type === "feat" && (String(i.system?.identifier || "").toLowerCase() === identifier || nameRegex.test(i.name || ""))
  ) ?? null;
  if (!feat) return { feat: null, remaining: 0, max: 0 };
  const max = Number(feat.system?.uses?.max ?? 0) || 1;
  const spent = Number(feat.system?.uses?.spent ?? 0);
  return { feat, remaining: Math.max(0, max - spent), max };
}

async function consumeFeatUse(feat) {
  if (!feat) return;
  const max = Number(feat.system?.uses?.max ?? 0) || 1;
  const curSpent = Number(feat.system?.uses?.spent ?? 0);
  await feat.update({ "system.uses.spent": Math.min(max, curSpent + 1) }).catch(() => {});
}

async function bumpItemInstability(item, delta = 1) {
  const rawFlag = item?.getFlag?.(MODULE_ID, FLAG_KEY) || {};
  const cur = getItemChaosData(item);
  const nextInst = Math.max(0, cur.instability + delta);
  const nextData = {
    ...rawFlag,
    instability: nextInst,
    permanentInstability: Math.max(0, cur.permanentInstability + delta),
    baseName: rawFlag.baseName || item.name,
    baseDescription: typeof rawFlag.baseDescription === "string"
      ? rawFlag.baseDescription
      : stripLegacyChaosBlocks(item.system?.description?.value || ""),
    affixes: cur.affixes
  };
  const updatedDesc = nextData.affixes.length
    ? `${nextData.baseDescription}${buildItemChaosDescriptionBlock(nextData)}`
    : nextData.baseDescription;
  await item.update({
    [`flags.${MODULE_ID}.${FLAG_KEY}`]: nextData,
    "system.description.value": updatedDesc
  }).catch(() => {});
  return nextInst;
}

function countEquippedAffixes(actor) {
  if (!actor?.items) return 0;
  let total = 0;
  for (const it of actor.items) {
    if (!it.system?.equipped || !isForgeableItem(it)) continue;
    total += getItemChaosData(it).affixes.length;
  }
  return total;
}

/**
 * Lv. 14 Alchimie des Cendres: on item destruction (Explosion or Brick), offer Reaction
 * to transfer 1 random affix onto another equipped weapon/armor/shield (+1 Instability).
 */
async function promptAshAlchemyTransfer(actor, destroyedItem, destroyedAffixes) {
  if (!actor || !Array.isArray(destroyedAffixes) || !destroyedAffixes.length) return false;
  if (!hasChaosFeature(actor, "alchimie-des-cendres", /alchimie des cendres/i, 14)) return false;

  const targets = Array.from(actor.items ?? []).filter(
    (it) => it.id !== destroyedItem?.id && it.system?.equipped && isForgeableItem(it)
  );
  if (!targets.length) return false;

  const esc = foundry.utils.escapeHTML;
  const buttons = targets.map((t) => ({
    action: t.id,
    label: t.name,
    icon: "fa-solid fa-fire-flame-curved"
  }));
  buttons.push({ action: "skip", label: "Ne pas utiliser la Réaction" });

  const pickedId = await foundry.applications.api.DialogV2.wait({
    window: { title: "Alchimie des Cendres (Réaction — Niv. 14)", icon: "fa-solid fa-recycle" },
    content: `<p><strong>${esc(destroyedItem.name)}</strong> est détruite ! Utilisez votre <strong>Réaction</strong> pour transférer <strong>1 affixe aléatoire</strong> sur une autre pièce équipée (<code>+1 Instabilité</code>) :</p>`,
    buttons
  });

  if (!pickedId || pickedId === "skip") return false;
  const targetItem = targets.find((t) => t.id === pickedId);
  if (!targetItem) return false;

  const pickedAffix = randomPick(destroyedAffixes);
  const def = ALL_AFFIX_DEFS_BY_NAME.get(pickedAffix.name) || pickedAffix;
  const next = await applyAffixesToItem(targetItem, [def], 1, { temporary: Boolean(pickedAffix.temporary) });

  playChaosForgeVfx(actor, "vaal-implicit", {
    title: "♻️ ALCHIMIE DES CENDRES",
    subtitle: `${def.name} → ${targetItem.name}`
  });

  await ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor }),
    content: `
      <div class="sovahp-card cat-positive sova-cf-card">
        <div class="sovahp-header">
          <span class="sovahp-title"><img src="${VAAL_ICON}" class="sovahex-inline-icon" alt=""> Alchimie des Cendres (Réaction)</span>
          <span class="sovahp-badge">Instab. ${next.instability}</span>
        </div>
        <div class="sovahp-effect-box">
          <p>♻️ L'affixe <strong>${esc(def.name)}</strong> est sauvé des cendres de <strong>${esc(destroyedItem.name)}</strong> et soudé sur <strong>${esc(targetItem.name)}</strong> (<code>+1 Instabilité</code>) !</p>
        </div>
      </div>
    `
  });
  return true;
}

function evaluateVaalTier(total, mode, data, risk, actor) {
  if (mode === "d6") {
    const brickMax = risk.vaalBrickD6Max;
    const jackpotMin = (hasSubclass(actor, "vaal-gambler") && data.instability >= 3) ? 5 : 6;
    if (total <= brickMax) return "brick";
    if (total >= jackpotMin) return "jackpot";
    if (total >= 4) return "major";
    return "implicit";
  }
  if (total <= risk.vaalBrickPct) return "brick";
  if (total >= risk.vaalJackpotMin) return "jackpot";
  if (total >= 56) return "major";
  return "implicit";
}

const VAAL_TIER_RANK = { brick: 0, implicit: 1, major: 2, jackpot: 3 };

/**
 * Execute Orbe de Vaal : Corruption (mode "d100" or "d6", 2 Cendres de Vaal).
 * Lv. 18 Maître de l'Orbe de Vaal rolls twice and keeps the best (double Brick = 8d6 cataclysm!).
 */
export async function executeVaalCorruption(actor, item, mode = "d100") {
  if (!actor || !item) return null;
  if (!hasChaosFeature(actor, "orbe-de-vaal", /^orbe de vaal/i, 2)) {
    ui.notifications?.warn("Sova's Bags | Orbe de Vaal : Corruption se débloque au niveau 2 de Chaosforger.");
    return null;
  }
  const ash = getAshRemaining(actor);
  if (ash.feat && ash.value < 2) {
    ui.notifications?.warn("Sova's Bags | Il faut 2 Cendres de Vaal pour une Corruption.");
    return null;
  }

  const ownerActor = item.parent || actor;
  const isOtherActor = Boolean(ownerActor && actor && ownerActor.id !== actor.id);
  const vfxActor = ownerActor?.getActiveTokens?.(true, true)?.[0] ? ownerActor : actor;
  const data = getItemChaosData(item);
  const risk = computeChaosRisk(data.instability, actor, { isOtherActor });
  await adjustAsh(actor, -2);

  const formula = mode === "d6" ? "1d6" : "1d100";
  const isMaster = hasChaosFeature(actor, "maitre-orbe-vaal", /ma[iî]tre de l'orbe de vaal/i, 18);
  const roll1 = await new Roll(formula).evaluate();
  const roll2 = isMaster ? await new Roll(formula).evaluate() : null;

  const t1 = evaluateVaalTier(roll1.total, mode, data, risk, actor);
  const t2 = roll2 ? evaluateVaalTier(roll2.total, mode, data, risk, actor) : null;

  let roll = roll1;
  let tier = t1;
  let doubleBrickCataclysm = false;
  let rollBadge = `${formula} : ${roll1.total}`;
  const chatRolls = roll2 ? [roll1, roll2] : [roll1];

  if (roll2) {
    if (t1 === "brick" && t2 === "brick") {
      doubleBrickCataclysm = true;
      tier = "brick";
    } else if (VAAL_TIER_RANK[t2] > VAAL_TIER_RANK[t1] || (VAAL_TIER_RANK[t2] === VAAL_TIER_RANK[t1] && roll2.total > roll1.total)) {
      roll = roll2;
      tier = t2;
    }
    rollBadge = `Maître Vaal (${roll1.total} / ${roll2.total}) → ${roll.total}`;
  }

  const total = roll.total;
  const itemName = item.name;
  const esc = foundry.utils.escapeHTML;
  const allyNote = isOtherActor
    ? `<p style="color:#fca5a5;"><strong>⚠️ Corruption suicidaire sur l'équipement de ${esc(ownerActor.name)}</strong> (+45% Brick d100 / +3 Brick d6).</p>`
    : "";

  // BRICK / CENDRE -> ITEM DELETED
  if (tier === "brick") {
    // Lv. 14 Alchimie des Cendres (Reaction)
    await promptAshAlchemyTransfer(actor, item, data.affixes);

    let cataclysmRoll = null;
    let cataclysmHtml = "";
    if (doubleBrickCataclysm) {
      cataclysmRoll = await new Roll("8d6").evaluate();
      chatRolls.push(cataclysmRoll);
      cataclysmHtml = `
        <p style="color:#fca5a5;"><strong>☄️ DOUBLE BRICK — CATACLYSME (Maître de l'Orbe de Vaal) :</strong> <strong>${cataclysmRoll.total} dégâts de feu/force</strong> (<code>8d6</code>) dans un rayon de 20 ft (ennemis et vous-même) !</p>
        <div class="sovahp-actions"><button type="button" class="sova-card-btn" data-chaos-combat="selfdmg" data-actor-uuid="${esc(actor.uuid)}" data-amount="${cataclysmRoll.total}">🩸 Subir ${cataclysmRoll.total} dégâts du Cataclysme</button></div>
      `;
    }

    playChaosForgeVfx(vfxActor, doubleBrickCataclysm ? "hotforge-explode" : "vaal-brick", {
      title: doubleBrickCataclysm ? "☄️ DOUBLE BRICK — CATACLYSME !" : "💀 BRICK — RÉDUIT EN CENDRES",
      subtitle: doubleBrickCataclysm
        ? `${itemName} (${ownerActor.name}) explose (${cataclysmRoll.total} dégâts)`
        : `${itemName} (${ownerActor.name}) est détruit !`
    });
    await ownerActor.deleteEmbeddedDocuments("Item", [item.id]);
    await adjustAsh(actor, +1);

    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      rolls: chatRolls,
      content: `
        <div class="sovahp-card cat-negative sova-cf-card">
          <div class="sovahp-header">
            <span class="sovahp-title"><img src="${VAAL_ICON}" class="sovahex-inline-icon" alt=""> Orbe de Vaal — ${doubleBrickCataclysm ? "DOUBLE BRICK !" : "BRICK !"}</span>
            <span class="sovahp-badge">${rollBadge}</span>
          </div>
          <div class="sovahp-effect-box">
            ${allyNote}
            <p>💀 <strong>${esc(itemName)}</strong> s'effrite en cendres noires ! La pièce est <strong>rayée de la fiche de ${esc(ownerActor.name)}</strong> jusqu'à craft ou récupération !</p>
            ${cataclysmHtml}
            <p><em>+1 Cendre de Vaal récupérée. Utilise <strong>Bricolage de Survie</strong> si tu as besoin de débris en urgence.</em></p>
          </div>
        </div>
      `
    });
    return { outcome: "brick", roll, cataclysmRoll };
  }

  const pool = tier === "jackpot"
    ? VAAL_JACKPOTS
    : tier === "major"
      ? VAAL_MAJOR_CORRUPTIONS
      : VAAL_IMPLICITS;
  const chosen = randomPick(pool);
  const instDelta = tier === "implicit" ? 1 : 2;
  const next = await applyAffixesToItem(item, [chosen], instDelta);
  const vaalPreset = tier === "jackpot" ? "vaal-jackpot" : tier === "major" ? "vaal-major" : "vaal-implicit";
  const vaalTitle = tier === "jackpot" ? "🏆 JACKPOT DE VAAL !" : tier === "major" ? "🩸 CORRUPTION MAJEURE" : "💎 IMPLICITE DE VAAL";
  playChaosForgeVfx(vfxActor, vaalPreset, {
    title: vaalTitle,
    subtitle: isOtherActor ? `${item.name} (${ownerActor.name})` : item.name
  });

  const cat = tier === "jackpot" ? "cat-overdrive" : tier === "major" ? "cat-chaos" : "cat-positive";
  const label = tier === "jackpot" ? "🏆 JACKPOT DE VAAL !" : tier === "major" ? "🩸 Corruption Majeure" : "💎 Implicite de Vaal";
  const malusLine = chosen.malusText
    ? `<p style="color:#fca5a5;"><strong>⚠ ${esc(chosen.malusText)}</strong></p>`
    : "";

  await ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor }),
    rolls: chatRolls,
    content: `
      <div class="sovahp-card ${cat} sova-cf-card">
        <div class="sovahp-header">
          <span class="sovahp-title"><img src="${VAAL_ICON}" class="sovahex-inline-icon" alt=""> ${label}</span>
          <span class="sovahp-badge">${rollBadge} • Instab. ${next.instability}</span>
        </div>
        <div class="sovahp-effect-box">
          ${allyNote}
          <p><strong>${esc(item.name)}</strong> survit à la Corruption (${next.affixes.length} affixes empilés) :</p>
          <p><strong>${esc(chosen.name)}</strong> — ${esc(chosen.bonusText)}</p>
          ${malusLine}
        </div>
      </div>
    `
  });
  return { outcome: tier, roll, affix: chosen };
}

/**
 * Lv. 20 Apothéose de Vaal — Double Corruption (1/Long Rest):
 * Immediately grants 2 Hot-Forge affixes (temporary) + 1 guaranteed Vaal Jackpot (permanent) (+3 Instability).
 */
export async function executeDoubleCorruption(actor, item) {
  if (!actor || !item) return null;
  if (!hasChaosFeature(actor, "apotheose-de-vaal", /apoth[eé]ose de vaal/i, 20)) {
    ui.notifications?.warn("Sova's Bags | Double Corruption se débloque au niveau 20 (Apothéose de Vaal).");
    return null;
  }
  const apoth = findChaosFeatWithUses(actor, "apotheose-de-vaal", /apoth[eé]ose de vaal/i);
  if (apoth.feat && apoth.remaining < 1) {
    ui.notifications?.warn("Sova's Bags | Double Corruption a déjà été utilisée (1/Repos Long).");
    return null;
  }

  if (apoth.feat) await consumeFeatUse(apoth.feat);

  const a1 = randomPick(HOT_FORGE_AFFIXES);
  let a2 = randomPick(HOT_FORGE_AFFIXES);
  if (a2.name === a1.name) a2 = randomPick(HOT_FORGE_AFFIXES);
  const jackpot = randomPick(VAAL_JACKPOTS);

  // Apply 2 temporary Hot-Forge affixes (+1 Instab) then 1 permanent Vaal Jackpot (+2 Instab) => +3 total Instability
  await applyAffixesToItem(item, [a1, a2], 1, { temporary: true });
  const next = await applyAffixesToItem(item, [jackpot], 2, { temporary: false });

  playChaosForgeVfx(actor, "vaal-jackpot", {
    title: "👑 APOTHÉOSE — DOUBLE CORRUPTION !",
    subtitle: item.name
  });

  const esc = foundry.utils.escapeHTML;
  await ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor }),
    content: `
      <div class="sovahp-card cat-overdrive sova-cf-card">
        <div class="sovahp-header">
          <span class="sovahp-title"><img src="${VAAL_ICON}" class="sovahex-inline-icon" alt=""> Apothéose de Vaal — Double Corruption !</span>
          <span class="sovahp-badge">1/Repos Long • Instab. ${next.instability}</span>
        </div>
        <div class="sovahp-effect-box">
          <p>👑 <strong>${esc(item.name)}</strong> reçoit <strong>2 affixes de Forge à Chaud + 1 Jackpot de Vaal garanti</strong> (<code>+3 Instabilité</code>) :</p>
          <ul>
            <li>🔥 <strong>${esc(a1.name)}</strong> : ${esc(a1.bonusText)} <em>(Repos Long)</em></li>
            <li>🔥 <strong>${esc(a2.name)}</strong> : ${esc(a2.bonusText)} <em>(Repos Long)</em></li>
            <li>🏆 <strong>${esc(jackpot.name)}</strong> : ${esc(jackpot.bonusText)} <span style="color:#fca5a5;">[${esc(jackpot.malusText)}]</span></li>
          </ul>
        </div>
      </div>
    `
  });
  return { outcome: "double-corruption", affixes: [a1, a2, jackpot] };
}

/**
 * Craft an emergency scrap weapon or scrap armor ("Bricolage de Survie").
 */
export async function openScrapCraftDialog(actor) {
  if (!actor) return;
  if (!hasChaosFeature(actor, "bricolage-de-survie", /^bricolage de survie/i, 2)) {
    ui.notifications?.warn("Sova's Bags | Bricolage de Survie se débloque au niveau 2 de Chaosforger.");
    return;
  }
  const isJugg = hasSubclass(actor, "scrap-juggernaut") && Number(actor.classes?.chaosforger?.system?.levels ?? 0) >= 7;
  const startInst = isJugg ? 0 : 1;

  const choice = await foundry.applications.api.DialogV2.wait({
    window: { title: "Bricolage de Survie", icon: "fa-solid fa-wrench" },
    content: `<p>Assemblez des débris fumants en pièce de fortune (démarre avec <strong>Instabilité ${startInst}</strong>) :</p>`,
    buttons: [
      { action: "weapon", label: isJugg ? "Lame de Débris +1 (1d8)" : "Lame de Débris (1d8)", icon: "fa-solid fa-hammer" },
      { action: "armor", label: isJugg ? "Plaque de Ferraille (CA 15)" : "Plaque de Ferraille (CA 13)", icon: "fa-solid fa-shield" },
      { action: "cancel", label: "Annuler" }
    ]
  });

  if (choice === "weapon") {
    await actor.createEmbeddedDocuments("Item", [{
      name: "Lame de Débris (Fortune)",
      type: "weapon",
      img: "icons/tools/smithing/hammer-sledge-steel-grey.webp",
      system: {
        description: { value: `<p>Arme de fortune assemblée en urgence par un Chaosforger (Instabilité initiale : ${startInst}).</p>` },
        equipped: true,
        proficient: 1,
        magicalBonus: isJugg ? 1 : null,
        type: { value: "martialM", baseItem: "" },
        damage: { base: { number: 1, denomination: 8, types: ["slashing"], bonus: "" } },
        properties: ["ver"]
      },
      flags: { [MODULE_ID]: { [FLAG_KEY]: { instability: startInst, affixes: [] } } }
    }]);
    playChaosForgeVfx(actor, "scrap-craft", {
      title: "🔧 BRICOLAGE DE SURVIE",
      subtitle: "Lame de Débris assemblée"
    });
    ui.notifications?.info(`Lame de Débris ajoutée à ${actor.name} !`);
  } else if (choice === "armor") {
    await actor.createEmbeddedDocuments("Item", [{
      name: "Plaque de Ferraille (Fortune)",
      type: "equipment",
      img: "icons/skills/trades/smithing-anvil-brown.webp",
      system: {
        description: { value: `<p>Armure de fortune assemblée en urgence par un Chaosforger (Instabilité initiale : ${startInst}).</p>` },
        equipped: true,
        proficient: 1,
        type: { value: "medium", baseItem: "" },
        armor: { value: isJugg ? 15 : 13, dex: 2 }
      },
      flags: { [MODULE_ID]: { [FLAG_KEY]: { instability: startInst, affixes: [] } } }
    }]);
    playChaosForgeVfx(actor, "scrap-craft", {
      title: "🔧 BRICOLAGE DE SURVIE",
      subtitle: "Plaque de Ferraille assemblée"
    });
    ui.notifications?.info(`Plaque de Ferraille ajoutée à ${actor.name} !`);
  }
}

const BaseApp = globalThis.foundry?.applications?.api?.ApplicationV2 ?? globalThis.Application ?? class {};

export class SovaChaosForgeApp extends BaseApp {
  constructor(actor, options = {}) {
    super(options);
    this.actor = actor;
    this.forgeState = {
      targetActorId: actor?.id || null,
      selectedItemId: null
    };
  }

  static DEFAULT_OPTIONS = {
    id: "sovas-bags-chaosforge",
    tag: "div",
    classes: ["sova-chaosforge-app"],
    window: {
      title: "Atelier du Chaosforger (Forge à Chaud & Orbe de Vaal)",
      icon: "fa-solid fa-fire-flame-curved",
      resizable: true
    },
    position: {
      width: 620,
      height: "auto"
    }
  };

  get title() {
    return `Atelier du Chaosforger — ${this.actor?.name || ""}`;
  }

  async _renderHTML() {
    const wrapper = document.createElement("div");
    wrapper.className = "sova-cf-root";
    this._populate(wrapper);
    return wrapper;
  }

  _replaceHTML(result, content) {
    content.replaceChildren(result);
  }

  _getCandidateActors() {
    const map = new Map();
    if (this.actor) map.set(this.actor.id, this.actor);
    for (const a of game.actors ?? []) {
      if (a.type === "character" && a.items?.some(isForgeableItem)) {
        map.set(a.id, a);
      }
    }
    for (const tok of canvas?.tokens?.placeables ?? []) {
      const a = tok.actor;
      if (!a || map.has(a.id)) continue;
      if ((tok.document?.disposition ?? 0) >= 0 && a.items?.some(isForgeableItem)) {
        map.set(a.id, a);
      }
    }
    return Array.from(map.values());
  }

  _populate(wrapper) {
    const esc = foundry.utils.escapeHTML;
    const ash = getAshRemaining(this.actor);
    const canVaal = hasChaosFeature(this.actor, "orbe-de-vaal", /^orbe de vaal/i, 2);
    const canScrap = hasChaosFeature(this.actor, "bricolage-de-survie", /^bricolage de survie/i, 2);
    const hasApoth = hasChaosFeature(this.actor, "apotheose-de-vaal", /apoth[eé]ose de vaal/i, 20);
    const apothUses = findChaosFeatWithUses(this.actor, "apotheose-de-vaal", /apoth[eé]ose de vaal/i);
    const canDoubleCorrupt = hasApoth && (!apothUses.feat || apothUses.remaining > 0);

    const candidates = this._getCandidateActors();
    if (!candidates.some((a) => a.id === this.forgeState.targetActorId)) {
      this.forgeState.targetActorId = this.actor?.id || candidates[0]?.id || null;
    }
    const targetActor = candidates.find((a) => a.id === this.forgeState.targetActorId) || this.actor;
    const isOtherActor = Boolean(targetActor && this.actor && targetActor.id !== this.actor.id);

    const items = Array.from(targetActor?.items ?? []).filter(isForgeableItem);

    if (!items.some((i) => i.id === this.forgeState.selectedItemId)) {
      this.forgeState.selectedItemId = items.find((i) => i.system?.equipped)?.id || items[0]?.id || null;
    }

    const selectedItem = items.find((i) => i.id === this.forgeState.selectedItemId) || null;
    const selectedData = selectedItem ? getItemChaosData(selectedItem) : null;
    const selectedRisk = selectedData ? computeChaosRisk(selectedData.instability, this.actor, { isOtherActor }) : null;

    const itemRows = items.length
      ? items.map((it) => {
          const d = getItemChaosData(it);
          const r = computeChaosRisk(d.instability, this.actor, { isOtherActor });
          const active = it.id === this.forgeState.selectedItemId ? "is-selected" : "";
          const eqTag = it.system?.equipped ? `<span class="sova-sp-tag is-conc">Équipé</span>` : "";
          return `
            <div class="sova-cf-item-row ${active}" data-item-id="${esc(it.id)}">
              <img class="sova-sp-icon" src="${esc(it.img || ANVIL_ICON)}" alt="" />
              <div class="sova-sp-main">
                <span class="sova-sp-name">${esc(it.name)}</span>
                <div class="sova-sp-meta">
                  ${eqTag}
                  <span class="sova-sp-tag">Affixes : ${d.affixes.length}</span>
                  <span class="sova-sp-tag is-ritual">⚡ Instab. ${d.instability}</span>
                  <span class="sova-sp-tag">Brick : ${r.vaalBrickPct}%</span>
                </div>
              </div>
            </div>
          `;
        }).join("")
      : `<p class="sova-sp-empty">Aucune arme, armure ou bouclier dans l'inventaire. Utilise <strong>Bricolage de Survie</strong> pour forger une pièce de fortune.</p>`;

    const ownerOptions = candidates.map((a) => {
      const label = a.id === this.actor?.id
        ? `${a.name} (Moi — Risque normal)`
        : `⚠️ ${a.name} (Allié — ULTRA RISQUÉ)`;
      const sel = a.id === targetActor?.id ? "selected" : "";
      return `<option value="${esc(a.id)}" ${sel}>${esc(label)}</option>`;
    }).join("");

    const allyWarningHtml = isOtherActor
      ? `<div class="sova-cf-ally-warning">💀 <strong>FORGE SUICIDAIRE SUR L'ÉQUIPEMENT DE ${esc(targetActor.name)} :</strong> +9 au seuil d'explosion Forge à Chaud (+45%, soit 50% dès Instab. 0) • +45% Brick sur Orbe de Vaal d100 (65% dès Instab. 0) • +3 Brick sur d6 !</div>`
      : "";

    const detailHtml = selectedItem
      ? `
        <div class="sova-cf-detail ${isOtherActor ? "is-ally-risk" : ""}">
          <div class="sova-cf-detail-head">
            <strong>${esc(selectedItem.name)}</strong>
            <span>⚡ Instabilité : <strong>${selectedData.instability}</strong> • Explosion Forge : ≤ ${selectedRisk.hotForgeExplodeMax} (${selectedRisk.hotForgeExplodePct}%) • Brick Vaal : ${selectedRisk.vaalBrickPct}% (d6 ≤ ${selectedRisk.vaalBrickD6Max})</span>
          </div>
          <div class="sova-cf-affix-list">
            ${selectedData.affixes.length
              ? `<ul>${groupAffixes(selectedData.affixes).map((a) => `<li><strong>${esc(a.name)}</strong>${a.count > 1 ? ` (×${a.count})` : ""} : ${esc(a.bonusText)}${a.malusText ? ` <em>(${esc(a.malusText)})</em>` : ""}</li>`).join("")}</ul>`
              : `<p class="sova-cf-clean">Pièce vierge (0 affixe empilé).</p>`}
          </div>
          <div class="sova-cf-actions">
            <button type="button" class="sova-card-btn" data-chaos-action="hotForge">
              <i class="fa-solid fa-fire"></i> Forge à Chaud (1d20 • 1 Cendre)
            </button>
            <button type="button" class="sova-card-btn" data-chaos-action="vaal100" ${canVaal ? "" : 'disabled title="Débloqué au niveau 2 (Orbe de Vaal : Corruption)"'}>
              <i class="fa-solid fa-gem"></i> ${canVaal ? "Orbe de Vaal d100 (2 Cendres)" : "🔒 Orbe de Vaal d100 (Niv. 2)"}
            </button>
            <button type="button" class="sova-card-btn" data-chaos-action="vaal6" ${canVaal ? "" : 'disabled title="Débloqué au niveau 2 (Orbe de Vaal : Corruption)"'}>
              <i class="fa-solid fa-dice-d6"></i> ${canVaal ? "Orbe de Vaal d6 (2 Cendres)" : "🔒 Orbe de Vaal d6 (Niv. 2)"}
            </button>
            ${hasApoth ? `<button type="button" class="sova-card-btn" data-chaos-action="doubleCorrupt" ${canDoubleCorrupt ? "" : 'disabled title="Déjà utilisée (1/Repos Long)"'}><i class="fa-solid fa-crown"></i> ${canDoubleCorrupt ? "Double Corruption (1/RL)" : "✓ Double Corruption (utilisée)"}</button>` : ""}
          </div>
        </div>
      `
      : "";

    wrapper.innerHTML = `
      <div class="sova-sp-header">
        <div class="sova-sp-class-pill">
          <i class="fa-solid fa-fire-flame-curved" inert></i>
          <span>Cendres de Vaal : <strong>${ash.feat ? `${ash.value} / ${ash.max}` : "∞"}</strong></span>
        </div>
        <button type="button" class="sova-card-btn" data-chaos-action="scrap" ${canScrap ? "" : 'disabled title="Débloqué au niveau 2 (Bricolage de Survie)"'}>
          <i class="fa-solid fa-wrench"></i> ${canScrap ? "Bricolage de Survie" : "🔒 Bricolage de Survie (Niv. 2)"}
        </button>
      </div>
      <div class="sova-cf-owner-bar">
        <label for="sova-cf-owner-select"><strong>Pièces de :</strong></label>
        <select id="sova-cf-owner-select" class="sova-cf-owner-select">${ownerOptions}</select>
      </div>
      ${allyWarningHtml}
      <div class="sova-cf-items">${itemRows}</div>
      ${detailHtml}
    `;

    wrapper.querySelector(".sova-cf-owner-select")?.addEventListener("change", (ev) => {
      this.forgeState.targetActorId = ev.currentTarget.value;
      this.forgeState.selectedItemId = null;
      this._populate(wrapper);
    });

    wrapper.querySelectorAll(".sova-cf-item-row").forEach((row) => {
      row.addEventListener("click", () => {
        this.forgeState.selectedItemId = row.dataset.itemId;
        this._populate(wrapper);
      });
    });

    wrapper.querySelectorAll("[data-chaos-action]").forEach((btn) => {
      btn.addEventListener("click", async (ev) => {
        ev.preventDefault();
        const act = btn.dataset.chaosAction;
        btn.disabled = true;
        try {
          if (act === "scrap") {
            await openScrapCraftDialog(this.actor);
          } else if (selectedItem) {
            if (isOtherActor && !targetActor?.isOwner && !game.user?.isGM) {
              if (!game.users?.activeGM) {
                ui.notifications?.warn("Sova's Bags | Un MJ connecté est requis pour forger l'équipement d'un autre joueur.");
              } else {
                game.socket.emit(`module.${MODULE_ID}`, {
                  type: "chaosforge-ally-action",
                  action: act,
                  forgerUuid: this.actor.uuid,
                  itemUuid: selectedItem.uuid
                });
                ui.notifications?.info(`Forge envoyée sur ${selectedItem.name} (${targetActor.name})...`);
                setTimeout(() => this._populate(wrapper), 550);
              }
            } else {
              if (act === "hotForge") await executeHotForge(this.actor, selectedItem);
              else if (act === "vaal100") await executeVaalCorruption(this.actor, selectedItem, "d100");
              else if (act === "vaal6") await executeVaalCorruption(this.actor, selectedItem, "d6");
              else if (act === "doubleCorrupt") await executeDoubleCorruption(this.actor, selectedItem);
            }
          }
          this._populate(wrapper);
        } finally {
          btn.disabled = false;
        }
      });
    });
  }
}

export function openChaosForge(actor) {
  const resolved = actor || canvas.tokens?.controlled?.[0]?.actor || game.user?.character;
  if (!resolved) {
    ui.notifications?.warn("Sova's Bags | Sélectionnez un personnage Chaosforger.");
    return null;
  }
  const app = new SovaChaosForgeApp(resolved);
  app.render(true);
  return app;
}

export function registerChaosforgerSettings() {
  game.settings.register(MODULE_ID, RISK_SETTING, {
    name: "SOVAS_BAGS.Chaosforger.EscalatingRiskName",
    hint: "SOVAS_BAGS.Chaosforger.EscalatingRiskHint",
    scope: "world",
    config: true,
    type: Boolean,
    default: true
  });
}

function collectActiveTriggers(actor, weaponItem = null) {
  const out = {
    onHitHeals: [],
    lifestealPct: 0,
    selfDamages: [],
    thorns: [],
    pushFt: 0,
    critArc: false,
    tripleCrit: false,
    extraAttack: false,
    aggroMagnet: false
  };
  if (!actor?.items) return out;

  for (const it of actor.items) {
    if (!it.system?.equipped && it.id !== weaponItem?.id) continue;
    const data = getItemChaosData(it);
    for (const aff of data.affixes) {
      const def = ALL_AFFIX_DEFS_BY_NAME.get(aff.name);
      const t = def?.triggers;
      if (!t) continue;
      if (t.onHitHeal) out.onHitHeals.push(t.onHitHeal);
      if (t.lifestealPct) out.lifestealPct = Math.min(1, out.lifestealPct + t.lifestealPct);
      if (t.selfDamage) out.selfDamages.push(t.selfDamage);
      if (t.thorns) out.thorns.push(t.thorns);
      if (t.pushFt) out.pushFt += t.pushFt;
      if (t.critArc) out.critArc = true;
      if (t.tripleCrit) out.tripleCrit = true;
      if (t.extraAttack) out.extraAttack = true;
      if (t.aggroMagnet) out.aggroMagnet = true;
    }
  }
  return out;
}

export function registerChaosforgerAutomation() {
  // GM socket relay so a player Chaosforger can forge an ally's equipment without needing Owner permission
  game.socket?.on(`module.${MODULE_ID}`, async (payload) => {
    if (payload?.type !== "chaosforge-ally-action") return;
    if (!game.user?.isGM) return;
    const activeGM = game.users?.activeGM;
    if (activeGM && activeGM.id !== game.user.id) return;

    const forger = await fromUuid(payload.forgerUuid).catch(() => null);
    const item = await fromUuid(payload.itemUuid).catch(() => null);
    if (!forger || !item) return;

    if (payload.action === "hotForge") await executeHotForge(forger, item);
    else if (payload.action === "vaal100") await executeVaalCorruption(forger, item, "d100");
    else if (payload.action === "vaal6") await executeVaalCorruption(forger, item, "d6");
    else if (payload.action === "doubleCorrupt") await executeDoubleCorruption(forger, item);
  });

  Hooks.on("dnd5e.postUseActivity", (activity) => {
    const item = activity?.item;
    const actor = activity?.actor;
    if (!item || !actor) return;

    const id = String(item.system?.identifier || "").toLowerCase();
    const nameLower = String(item.name || "").trim().toLowerCase();

    if (id === "forge-a-chaud" || id === "orbe-de-vaal" || id === "apotheose-de-vaal" || nameLower === "forge à chaud" || nameLower.startsWith("orbe de vaal") || nameLower.startsWith("apothéose de vaal")) {
      openChaosForge(actor);
      return;
    }

    if (id === "bricolage-de-survie" || nameLower.startsWith("bricolage de survie")) {
      openScrapCraftDialog(actor);
    }
  });

  // Automatically cool down temporary Hot-Forge affixes when finishing a Long Rest
  Hooks.on("dnd5e.restCompleted", (actor, result) => {
    if (!actor || !result?.longRest) return;
    if (!actor.isOwner && !game.user?.isGM) return;
    void cooldownHotForgeItems(actor);
  });

  // Combat triggers on weapon attack roll: self-damage, crit arc, triple crit, double strike
  Hooks.on("dnd5e.rollAttackV2", async (rolls, { subject } = {}) => {
    const actor = subject?.actor;
    const item = subject?.item;
    if (!actor || item?.type !== "weapon") return;
    if (!actor.isOwner && !game.user?.isGM) return;

    const t = collectActiveTriggers(actor, item);
    const isCrit = Array.isArray(rolls) && rolls.some((r) => r?.isCritical);
    const lines = [];
    const extraRolls = [];
    let selfDmgTotal = 0;

    if (t.selfDamages.length) {
      for (const sd of t.selfDamages) {
        const r = await new Roll(sd.formula).evaluate();
        extraRolls.push(r);
        selfDmgTotal += r.total;
        lines.push(`<li>🩸 <strong>Auto-dégâts :</strong> <strong>${r.total}</strong> dégâts (${sd.formula} ${sd.type})</li>`);
      }
    }
    if (isCrit && t.tripleCrit) {
      lines.push(`<li>💀 <strong>Exécution Absolue (CRITIQUE) :</strong> triplez les dés de dégâts de cette attaque !</li>`);
    }
    if (isCrit && t.critArc) {
      lines.push(`<li>⚡ <strong>Foudre Instable (CRITIQUE) :</strong> arc électrique sur une cible à 5 ft !</li>`);
    }
    if (t.extraAttack) {
      lines.push(`<li>⚔️ <strong>Écho de Double Frappe :</strong> +1 attaque d'arme gratuite disponible ce tour.</li>`);
    }
    if (!lines.length) return;

    const btnHtml = selfDmgTotal > 0
      ? `<div class="sovahp-actions"><button type="button" class="sova-card-btn" data-chaos-combat="selfdmg" data-actor-uuid="${foundry.utils.escapeHTML(actor.uuid)}" data-amount="${selfDmgTotal}">🩸 Appliquer ${selfDmgTotal} auto-dégâts à ${foundry.utils.escapeHTML(actor.name)}</button></div>`
      : "";

    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      rolls: extraRolls,
      content: `
        <div class="sovahp-card cat-chaos sova-cf-card">
          <div class="sovahp-header">
            <span class="sovahp-title"><img src="${VAAL_ICON}" class="sovahex-inline-icon" alt=""> Effets Chaosforge (Attaque)</span>
            <span class="sovahp-badge">${foundry.utils.escapeHTML(item.name)}</span>
          </div>
          <div class="sovahp-effect-box">
            <ul>${lines.join("")}</ul>
            ${btnHtml}
          </div>
        </div>
      `
    });
  });

  // Combat triggers on weapon damage roll: on-hit heal, 50% lifesteal, seismic push
  Hooks.on("dnd5e.rollDamageV2", async (rolls, { subject } = {}) => {
    const actor = subject?.actor;
    const item = subject?.item;
    if (!actor || item?.type !== "weapon") return;
    if (!actor.isOwner && !game.user?.isGM) return;

    const t = collectActiveTriggers(actor, item);
    const totalDmg = Array.isArray(rolls) ? rolls.reduce((sum, r) => sum + (Number(r?.total) || 0), 0) : 0;
    const lines = [];
    const extraRolls = [];
    let totalHeal = 0;

    for (const formula of t.onHitHeals) {
      const r = await new Roll(formula).evaluate();
      extraRolls.push(r);
      totalHeal += r.total;
      lines.push(`<li>💚 <strong>Vol de vie (${formula}) :</strong> +<strong>${r.total}</strong> PV</li>`);
    }
    if (t.lifestealPct > 0 && totalDmg > 0) {
      const ls = Math.floor(totalDmg * t.lifestealPct);
      if (ls > 0) {
        totalHeal += ls;
        lines.push(`<li>🩸 <strong>Sangsue de Vaal (${Math.round(t.lifestealPct * 100)}%) :</strong> +<strong>${ls}</strong> PV sur ${totalDmg} dégâts</li>`);
      }
    }
    if (t.pushFt > 0) {
      lines.push(`<li>💥 <strong>Impact Sismique :</strong> la cible est repoussée de <strong>${t.pushFt} ft</strong>.</li>`);
    }
    // Lv. 11 Surcharge d'Équipement: >= 4 equipped affixes => +1d8 bonus fire/force damage
    if (hasChaosFeature(actor, "surcharge-equipement", /surcharge d'[eé]quipement/i, 11)) {
      const equippedCount = countEquippedAffixes(actor);
      if (equippedCount >= 4) {
        const overRoll = await new Roll("1d8").evaluate();
        extraRolls.push(overRoll);
        lines.push(`<li>🔥 <strong>Surcharge d'Équipement (${equippedCount} affixes) :</strong> +<strong>${overRoll.total}</strong> dégâts de feu/force supplémentaires (<code>1d8</code>)</li>`);
      }
    }
    if (!lines.length) return;

    const btnHtml = totalHeal > 0
      ? `<div class="sovahp-actions"><button type="button" class="sova-card-btn" data-chaos-combat="heal" data-actor-uuid="${foundry.utils.escapeHTML(actor.uuid)}" data-amount="${totalHeal}">💚 Soigner +${totalHeal} PV sur ${foundry.utils.escapeHTML(actor.name)}</button></div>`
      : "";

    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      rolls: extraRolls,
      content: `
        <div class="sovahp-card cat-positive sova-cf-card">
          <div class="sovahp-header">
            <span class="sovahp-title"><img src="${ANVIL_ICON}" class="sovahex-inline-icon" alt=""> Effets Chaosforge (Touche)</span>
            <span class="sovahp-badge">${foundry.utils.escapeHTML(item.name)}</span>
          </div>
          <div class="sovahp-effect-box">
            <ul>${lines.join("")}</ul>
            ${btnHtml}
          </div>
        </div>
      `
    });
  });

  // Track incoming critical hits for Lv. 11 Surcharge d'Équipement
  const lastIncomingCrit = new WeakMap();
  Hooks.on("dnd5e.calculateDamage", (actor, _damages, options) => {
    if (!actor) return;
    if (options?.isCritical) {
      lastIncomingCrit.set(actor, Date.now());
    }
  });

  // Combat triggers when taking damage: Thorns reflect, Aggro Magnet, and Lv. 11 Surcharge crit instability
  Hooks.on("dnd5e.applyDamage", async (actor, amount, options) => {
    if (!actor || !(Number(amount) > 0) || options?.sovaChaosSelfDamage) return;
    if (!game.user?.isGM && !actor.isOwner) return;
    // Prevent duplicate messages when both GM and player are connected
    if (!game.user?.isGM && game.users?.some((u) => u.active && u.isGM)) return;

    const lines = [];
    const extraRolls = [];
    const t = collectActiveTriggers(actor);

    for (const th of t.thorns) {
      const r = await new Roll(th.formula).evaluate();
      extraRolls.push(r);
      lines.push(`<li>🛡️ <strong>Épines / Renvoi :</strong> l'attaquant subit <strong>${r.total}</strong> dégâts ${th.type} (<code>${th.formula}</code>)</li>`);
    }
    if (t.aggroMagnet) {
      lines.push(`<li>🎯 <strong>Aimant à aggro :</strong> les ennemis ont l'Avantage aux attaques contre ${foundry.utils.escapeHTML(actor.name)}.</li>`);
    }

    // Lv. 11 Surcharge d'Équipement: taking a critical hit adds +1 Instability to equipped armor/shield
    const critTs = lastIncomingCrit.get(actor);
    const wasCrit = Boolean(options?.isCritical) || (critTs && Date.now() - critTs < 5000);
    if (wasCrit) lastIncomingCrit.delete(actor);
    if (wasCrit && hasChaosFeature(actor, "surcharge-equipement", /surcharge d'[eé]quipement/i, 11)) {
      const armorPiece = Array.from(actor.items ?? []).find(
        (it) => it.type === "equipment" && it.system?.equipped && isForgeableItem(it)
      );
      if (armorPiece) {
        const nextInst = await bumpItemInstability(armorPiece, 1);
        lines.push(`<li>⚠️ <strong>Surcharge d'Équipement (Critique subi) :</strong> <strong>${foundry.utils.escapeHTML(armorPiece.name)}</strong> gagne <strong>+1 Instabilité</strong> (total : ${nextInst}).</li>`);
      }
    }

    if (!lines.length) return;

    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      rolls: extraRolls,
      content: `
        <div class="sovahp-card cat-chaos sova-cf-card">
          <div class="sovahp-header">
            <span class="sovahp-title"><img src="${VAAL_ICON}" class="sovahex-inline-icon" alt=""> Réaction Chaosforge</span>
            <span class="sovahp-badge">${foundry.utils.escapeHTML(actor.name)}</span>
          </div>
          <div class="sovahp-effect-box">
            <ul>${lines.join("")}</ul>
          </div>
        </div>
      `
    });
  });

  // Chat button handler for 1-click heal / self-damage (strictly isolated via data-chaos-combat)
  Hooks.on("renderChatMessageHTML", (_message, html) => {
    html.querySelectorAll("[data-chaos-combat]").forEach((btn) => {
      btn.addEventListener("click", async (ev) => {
        ev.preventDefault();
        const action = btn.dataset.chaosCombat;
        const uuid = btn.dataset.actorUuid;
        const amount = Math.max(0, Math.floor(Number(btn.dataset.amount) || 0));
        if (!uuid || !amount) return;

        const actor = await fromUuid(uuid).catch(() => null);
        if (!actor || (!actor.isOwner && !game.user?.isGM)) {
          ui.notifications?.warn("Vous n'avez pas la permission de modifier cet acteur.");
          return;
        }

        btn.disabled = true;
        if (action === "heal") {
          await actor.applyDamage(-amount);
          btn.textContent = `✓ +${amount} PV appliqués`;
        } else if (action === "selfdmg") {
          await actor.applyDamage(amount, { sovaChaosSelfDamage: true });
          btn.textContent = `✓ ${amount} auto-dégâts appliqués`;
        }
      });
    });
  });
}
