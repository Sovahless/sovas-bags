/**
 * Sova's Bags — Pixélomancien (5.5 / Gacha, Fusion & Glitch) Automation Engine
 *
 * Features:
 * - 60 animated pixel-art summons (.webm tokens + crisp .webp portraits) across 2 Gacha Banners (40 Monsters + 20 Heroes/Goddesses/Paladins/Ninjas)
 * - Gacha Summoning (1d100) with Pity Counters (Rare/4, Epic/6, Legendary/10 or /7) + Multi-Tirage ×3
 * - Automatic scaling by Pixélomancien level, INT modifier, Star Rank (★1 → ★4), and Glitch stacks via ActiveEffect v2
 * - Duplicate Fusion (★1+★1 → ★2, ★2+★2 → ★3, ★3+★3 → ★4) & Tier Transmutation (2× Tier N → Tier N+1)
 * - Stackable Glitch Mutations (1d20) with God-Rolls, Corruptions, and explosive 15 ft BSOD crashes (+2 Pixels refund)
 * - Matrix Swap (token coordinate swap), Controlled BSOD Detonation, Reserve Pixel-Dex, and GM Socket Relay for players
 */

import { playPixelmancerVfx } from "./pixelmancer-vfx.mjs";

const MODULE_ID = "sovas-bags";
const SOCKET_NAME = `module.${MODULE_ID}`;
const ACTOR_PACK_ID = `${MODULE_ID}.sovas-bags-actors`;
const STATE_FLAG = "pixelmancerState";
const SUMMON_FLAG = "pixelSummon";
const SUMMON_FOLDER_NAME = "Invocations Pixélomancien";

const ICON_TERMINAL = "icons/commodities/tech/electronics-tech-interface-crystal-yellow.webp";
const ICON_FUSION = "icons/commodities/tech/tube-chamber-lightning.webp";
const ICON_GLITCH = "icons/magic/air/wind-vortex-swirl-blue-purple.webp";
const ICON_ADMIN = "icons/commodities/treasure/crown-blue-gold.webp";

export const RARITY_META = {
  common: { key: "common", tier: 1, label: "Commun", short: "C", color: "#4ade80", next: "rare" },
  rare: { key: "rare", tier: 2, label: "Rare", short: "R", color: "#38bdf8", next: "epic" },
  epic: { key: "epic", tier: 3, label: "Épique", short: "SR", color: "#c084fc", next: "legendary" },
  legendary: { key: "legendary", tier: 4, label: "Légendaire", short: "SSR", color: "#facc15", next: null }
};

export const BANNER_META = {
  monsters: { key: "monsters", label: "Bannière Monstres", icon: "🐉", desc: "40 Monstres (Slimes, Golems, Dragon Doré, Ange de la Mort…)" },
  heroes: { key: "heroes", label: "Bannière Héroïque", icon: "👑", desc: "20 Déesses, Paladins, Ninjas, Samouraï & Archanges" },
  all: { key: "all", label: "Bannière Mixte", icon: "🌀", desc: "Les 60 invocations réunies" }
};

export const PIXEL_MONSTER_CATALOG = [
  // Tier 1 — Commun (CR 0.5) [10]
  { id: "sovapixMob000001", slug: "slime-vert", name: "Slime Vert 8-Bit", rarity: "common", tier: 1, cr: 0.5, role: "Tank Gluant", size: 1 },
  { id: "sovapixMob000002", slug: "gobelin-pixel", name: "Gobelin Pixélisé", rarity: "common", tier: 1, cr: 0.5, role: "Escarmoucheur", size: 1 },
  { id: "sovapixMob000003", slug: "guerrier-squelette", name: "Guerrier Squelette", rarity: "common", tier: 1, cr: 0.5, role: "Soldat Bouclier", size: 1 },
  { id: "sovapixMob000004", slug: "diablotin-glitch", name: "Diablotin Glitch", rarity: "common", tier: 1, cr: 0.5, role: "Artilleur Volant", size: 1 },
  { id: "sovapixMob000005", slug: "feu-follet-arcanique", name: "Feu Follet Arcanique", rarity: "common", tier: 1, cr: 0.5, role: "Soutien & Soin", size: 1 },
  { id: "sovapixMob000006", slug: "chien-des-enfers", name: "Chien des Enfers", rarity: "common", tier: 1, cr: 0.5, role: "Chasseur Rapide", size: 1 },
  { id: "sovapixMob000025", slug: "esprit-des-flammes", name: "Esprit des Flammes", rarity: "common", tier: 1, cr: 0.5, role: "Pyromancienne", size: 1 },
  { id: "sovapixMob000026", slug: "esprit-des-vents", name: "Esprit des Vents", rarity: "common", tier: 1, cr: 0.5, role: "Soutien Véloce", size: 1 },
  { id: "sovapixMob000027", slug: "squelette-epeiste", name: "Squelette Épéiste", rarity: "common", tier: 1, cr: 0.5, role: "Duelliste Osseux", size: 1 },
  { id: "sovapixMob000028", slug: "ecureuil-rodeur", name: "Écureuil Rôdeur", rarity: "common", tier: 1, cr: 0.5, role: "Éclaireur Agile", size: 1 },
  // Tier 2 — Rare (CR 2) [10]
  { id: "sovapixMob000007", slug: "roi-slime", name: "Roi Slime", rarity: "rare", tier: 2, cr: 2, role: "Tank Couronné", size: 2 },
  { id: "sovapixMob000008", slug: "mimique-affamee", name: "Mimique Affamée", rarity: "rare", tier: 2, cr: 2, role: "Piégeur & Contrôle", size: 1 },
  { id: "sovapixMob000009", slug: "golem-de-cristal", name: "Golem de Cristal", rarity: "rare", tier: 2, cr: 2, role: "Forteresse de Glace", size: 1 },
  { id: "sovapixMob000010", slug: "minotaure-pixel", name: "Minotaure Pixel", rarity: "rare", tier: 2, cr: 2, role: "Bruiser Chargeur", size: 2 },
  { id: "sovapixMob000011", slug: "loup-garou-ombre", name: "Loup-Garou d'Ombre", rarity: "rare", tier: 2, cr: 2, role: "Assassin Sauvage", size: 1 },
  { id: "sovapixMob000012", slug: "golem-de-lave", name: "Golem de Lave", rarity: "rare", tier: 2, cr: 2, role: "Tank Explosif", size: 2 },
  { id: "sovapixMob000029", slug: "dullahan-cyan", name: "Dullahan Cyan", rarity: "rare", tier: 2, cr: 2, role: "Chevalier Sans Tête", size: 1 },
  { id: "sovapixMob000030", slug: "destrier-spectral", name: "Destrier Spectral", rarity: "rare", tier: 2, cr: 2, role: "Cavalier Fantôme", size: 2 },
  { id: "sovapixMob000031", slug: "lame-de-magma", name: "Lame de Magma", rarity: "rare", tier: 2, cr: 2, role: "Épéiste Volcanique", size: 1 },
  { id: "sovapixMob000032", slug: "banshee-fantome", name: "Banshee Fantôme", rarity: "rare", tier: 2, cr: 2, role: "Mage Psychique", size: 1 },
  // Tier 3 — Épique (CR 5) [10]
  { id: "sovapixMob000013", slug: "chevalier-noir", name: "Chevalier Noir", rarity: "epic", tier: 3, cr: 5, role: "Paladin Corrompu", size: 1 },
  { id: "sovapixMob000014", slug: "phenix-16bit", name: "Phénix 16-Bit", rarity: "epic", tier: 3, cr: 5, role: "Mage Feu & Renaissance", size: 1 },
  { id: "sovapixMob000015", slug: "faucheuse-spectrale", name: "Faucheuse Spectrale", rarity: "epic", tier: 3, cr: 5, role: "Exécuteur Fantôme", size: 1 },
  { id: "sovapixMob000016", slug: "arachne-du-neant", name: "Arachné du Néant", rarity: "epic", tier: 3, cr: 5, role: "Contrôle & Venin", size: 1 },
  { id: "sovapixMob000017", slug: "seraphin-solaire", name: "Séraphin Solaire", rarity: "epic", tier: 3, cr: 5, role: "Céleste Offensif & Soin", size: 1 },
  { id: "sovapixMob000018", slug: "reine-des-glaces", name: "Reine des Glaces", rarity: "epic", tier: 3, cr: 5, role: "Mage Cryo AoE", size: 1 },
  { id: "sovapixMob000033", slug: "minotaure-abyssal", name: "Minotaure Abyssal", rarity: "epic", tier: 3, cr: 5, role: "Colosse Givrant", size: 2 },
  { id: "sovapixMob000034", slug: "chevaliere-licorne", name: "Chevalière Licorne", rarity: "epic", tier: 3, cr: 5, role: "Lancière Céleste", size: 1 },
  { id: "sovapixMob000035", slug: "liche-necromancienne", name: "Liche Nécromancienne", rarity: "epic", tier: 3, cr: 5, role: "Archimage Nécrotique", size: 1 },
  { id: "sovapixMob000036", slug: "titan-de-magma", name: "Titan de Magma", rarity: "epic", tier: 3, cr: 5, role: "Colosse Incandescent", size: 2 },
  // Tier 4 — Légendaire (CR 9) [10]
  { id: "sovapixMob000019", slug: "dragon-dore", name: "Dragon Doré", rarity: "legendary", tier: 4, cr: 9, role: "Boss Draconique", size: 2 },
  { id: "sovapixMob000020", slug: "cerbere-meka", name: "Cerbère Méka", rarity: "legendary", tier: 4, cr: 9, role: "Juggernaut Cyber-Démon", size: 2 },
  { id: "sovapixMob000021", slug: "kraken-abyssal", name: "Kraken Abyssal", rarity: "legendary", tier: 4, cr: 9, role: "Seigneur des Profondeurs", size: 2 },
  { id: "sovapixMob000022", slug: "kitsune-neuf-queues", name: "Kitsune Neuf-Queues", rarity: "legendary", tier: 4, cr: 9, role: "Archimage & Support", size: 1 },
  { id: "sovapixMob000023", slug: "diablo-ecarlate", name: "Diablo Écarlate", rarity: "legendary", tier: 4, cr: 9, role: "Seigneur Démoniaque", size: 2 },
  { id: "sovapixMob000024", slug: "faucheuse-stellaire", name: "Faucheuse Stellaire", rarity: "legendary", tier: 4, cr: 9, role: "Avatar de la Fin", size: 1 },
  { id: "sovapixMob000037", slug: "seigneur-squelette", name: "Seigneur Squelette", rarity: "legendary", tier: 4, cr: 9, role: "Roi des Os Colossal", size: 2 },
  { id: "sovapixMob000038", slug: "reine-de-sang", name: "Reine de Sang Vampire", rarity: "legendary", tier: 4, cr: 9, role: "Souveraine Écarlate", size: 1 },
  { id: "sovapixMob000039", slug: "archonte-astrale", name: "Archonte Astrale", rarity: "legendary", tier: 4, cr: 9, role: "Chronomancienne Cosmique", size: 1 },
  { id: "sovapixMob000040", slug: "ange-de-la-mort", name: "Ange de la Mort", rarity: "legendary", tier: 4, cr: 9, role: "Séraphin Spectral", size: 2 },

  // ==================== BANNIÈRE HÉROÏQUE — 20 HÉROS, DÉESSES, PALADINS & NINJAS ====================
  // Tier 1 — Commun (CR 0.5) [5]
  { id: "sovapixMob000041", slug: "kunoichi-8bit", name: "Kunoichi 8-Bit", banner: "heroes", rarity: "common", tier: 1, cr: 0.5, role: "Ninja Agile", size: 1 },
  { id: "sovapixMob000042", slug: "neko-ninja", name: "Neko Ninja", banner: "heroes", rarity: "common", tier: 1, cr: 0.5, role: "Assassin Félin", size: 1 },
  { id: "sovapixMob000043", slug: "sorciere-lapine", name: "Sorcière Lapine", banner: "heroes", rarity: "common", tier: 1, cr: 0.5, role: "Apprentie Mage", size: 1 },
  { id: "sovapixMob000044", slug: "archere-sylvestre", name: "Archère Sylvestre", banner: "heroes", rarity: "common", tier: 1, cr: 0.5, role: "Tireuse d'Élite", size: 1 },
  { id: "sovapixMob000045", slug: "clerc-croisee", name: "Clerc Croisée", banner: "heroes", rarity: "common", tier: 1, cr: 0.5, role: "Soigneuse Sacrée", size: 1 },
  // Tier 2 — Rare (CR 2) [5]
  { id: "sovapixMob000046", slug: "samourai-ecarlate", name: "Samouraï Écarlate", banner: "heroes", rarity: "rare", tier: 2, cr: 2, role: "Maître Katana", size: 1 },
  { id: "sovapixMob000047", slug: "miko-onmyoji", name: "Miko Onmyoji", banner: "heroes", rarity: "rare", tier: 2, cr: 2, role: "Exorciste de Feu", size: 1 },
  { id: "sovapixMob000048", slug: "paladin-dargent", name: "Paladin d'Argent", banner: "heroes", rarity: "rare", tier: 2, cr: 2, role: "Gardienne Sacrée", size: 1 },
  { id: "sovapixMob000049", slug: "assassin-du-desert", name: "Assassin du Désert", banner: "heroes", rarity: "rare", tier: 2, cr: 2, role: "Ombre Furtive", size: 1 },
  { id: "sovapixMob000050", slug: "hallebardiere-sombre", name: "Hallebardière Sombre", banner: "heroes", rarity: "rare", tier: 2, cr: 2, role: "Paladin Déchue", size: 1 },
  // Tier 3 — Épique (CR 5) [5]
  { id: "sovapixMob000051", slug: "ninja-lame-azur", name: "Ninja Lame d'Azur", banner: "heroes", rarity: "epic", tier: 3, cr: 5, role: "Maître Shinobi", size: 1 },
  { id: "sovapixMob000052", slug: "paladin-marteau-foudre", name: "Paladin Marteau-Foudre", banner: "heroes", rarity: "epic", tier: 3, cr: 5, role: "Templière d'Orage", size: 1 },
  { id: "sovapixMob000053", slug: "paladin-dechu-azur", name: "Paladin Déchu Azur", banner: "heroes", rarity: "epic", tier: 3, cr: 5, role: "Chevalier Corrompu", size: 1 },
  { id: "sovapixMob000054", slug: "archimage-tempete", name: "Archimage Tempête", banner: "heroes", rarity: "epic", tier: 3, cr: 5, role: "Grande Sorcière", size: 1 },
  { id: "sovapixMob000055", slug: "archange-epeiste", name: "Archange Épéiste", banner: "heroes", rarity: "epic", tier: 3, cr: 5, role: "Valkyrie Céleste", size: 1 },
  // Tier 4 — Légendaire (CR 9) [5]
  { id: "sovapixMob000056", slug: "deesse-solaire", name: "Déesse Solaire", banner: "heroes", rarity: "legendary", tier: 4, cr: 9, role: "Divinité Radiante", size: 2 },
  { id: "sovapixMob000057", slug: "archange-seraphique", name: "Archange Séraphique", banner: "heroes", rarity: "legendary", tier: 4, cr: 9, role: "Souveraine aux 6 Épées", size: 2 },
  { id: "sovapixMob000058", slug: "deesse-de-la-guerre", name: "Déesse de la Guerre", banner: "heroes", rarity: "legendary", tier: 4, cr: 9, role: "Impératrice d'Or & Pourpre", size: 2 },
  { id: "sovapixMob000059", slug: "deesse-prisme", name: "Déesse Prisme Cosmique", banner: "heroes", rarity: "legendary", tier: 4, cr: 9, role: "Avatar Astral", size: 1 },
  { id: "sovapixMob000060", slug: "archange-corrompue", name: "Archange Corrompue", banner: "heroes", rarity: "legendary", tier: 4, cr: 9, role: "Déesse Déchue du Néant", size: 2 }
].map((m) => ({
  banner: "monsters",
  ...m,
  uuid: `Compendium.${ACTOR_PACK_ID}.Actor.${m.id}`,
  portrait: `modules/${MODULE_ID}/assets/pixelmancer/${m.slug}.webp`,
  tokenAnim: `modules/${MODULE_ID}/assets/pixelmancer/${m.slug}.webm`
}));

const CATALOG_BY_SLUG = new Map(PIXEL_MONSTER_CATALOG.map((m) => [m.slug, m]));

const GLITCH_STABLE_POOL = [
  {
    id: "turbo60",
    name: "Turbo 60 FPS",
    kind: "stable",
    desc: "+15 ft vitesse et +3 Initiative",
    changes: [
      { key: "system.attributes.movement.speeds.walk", type: "add", value: "15" },
      { key: "system.attributes.init.roll.bonus", type: "add", value: "3" }
    ]
  },
  {
    id: "hitbox",
    name: "Hitbox Brisée",
    kind: "stable",
    desc: "+2 à la Classe d'Armure (CA)",
    changes: [
      { key: "system.attributes.ac.bonus", type: "add", value: "2" }
    ]
  },
  {
    id: "overdmg",
    name: "Overdamage Bit",
    kind: "stable",
    desc: "+1d6 dégâts bonus (foudre/force) sur toutes les attaques",
    changes: [
      { key: "system.rolls.damage.mwak.bonus", type: "add", value: "1d6" },
      { key: "system.rolls.damage.rwak.bonus", type: "add", value: "1d6" },
      { key: "system.rolls.damage.msak.bonus", type: "add", value: "1d6" },
      { key: "system.rolls.damage.rsak.bonus", type: "add", value: "1d6" }
    ]
  },
  {
    id: "aimbot",
    name: "Aimbot 8-Bit",
    kind: "stable",
    desc: "+2 aux jets d'attaque et Critique élargi 19–20",
    changes: [
      { key: "system.rolls.attack.mwak.bonus", type: "add", value: "2" },
      { key: "system.rolls.attack.rwak.bonus", type: "add", value: "2" },
      { key: "system.rolls.attack.msak.bonus", type: "add", value: "2" },
      { key: "system.rolls.attack.rsak.bonus", type: "add", value: "2" },
      { key: "flags.dnd5e.weaponCriticalThreshold", type: "downgrade", value: "19" }
    ]
  },
  {
    id: "voxelshield",
    name: "Bouclier Voxel",
    kind: "stable",
    desc: "+12 PV temporaires immédiats et +1 aux jets de sauvegarde",
    tempHp: 12,
    changes: [
      { key: "system.rolls.ability.save.bonus", type: "add", value: "1" }
    ]
  },
  {
    id: "vampbit",
    name: "Vampirisme Bit",
    kind: "stable",
    desc: "+1 aux attaques/dégâts et draine 1d6 PV par touche (note tactique)",
    changes: [
      { key: "system.rolls.attack.mwak.bonus", type: "add", value: "1" },
      { key: "system.rolls.damage.mwak.bonus", type: "add", value: "1" },
      { key: "system.rolls.attack.msak.bonus", type: "add", value: "1" },
      { key: "system.rolls.damage.msak.bonus", type: "add", value: "1" }
    ]
  }
];

const GLITCH_CORRUPT_POOL = [
  {
    id: "glasscannon",
    name: "Corruption : Overclock Brutal",
    kind: "corrupt",
    desc: "+2d6 dégâts sur toutes les attaques, mais -2 CA",
    changes: [
      { key: "system.rolls.damage.mwak.bonus", type: "add", value: "2d6" },
      { key: "system.rolls.damage.rwak.bonus", type: "add", value: "2d6" },
      { key: "system.rolls.damage.msak.bonus", type: "add", value: "2d6" },
      { key: "system.rolls.damage.rsak.bonus", type: "add", value: "2d6" },
      { key: "system.attributes.ac.bonus", type: "add", value: "-2" }
    ]
  },
  {
    id: "heavyframe",
    name: "Corruption : Frame Gelée",
    kind: "corrupt",
    desc: "+3 CA et réduction dégâts -2, mais -10 ft vitesse",
    changes: [
      { key: "system.attributes.ac.bonus", type: "add", value: "3" },
      { key: "system.traits.dm.amount.ALL", type: "add", value: "-2" },
      { key: "system.attributes.movement.speeds.walk", type: "add", value: "-10" }
    ]
  },
  {
    id: "critglitch",
    name: "Corruption : Mémoire Corrompue",
    kind: "corrupt",
    desc: "Critique élargi 18–20 et +3 toucher, mais -2 aux jets de sauvegarde",
    changes: [
      { key: "flags.dnd5e.weaponCriticalThreshold", type: "downgrade", value: "18" },
      { key: "system.rolls.attack.mwak.bonus", type: "add", value: "3" },
      { key: "system.rolls.attack.msak.bonus", type: "add", value: "3" },
      { key: "system.rolls.ability.save.bonus", type: "add", value: "-2" }
    ]
  }
];

const ALL_GLITCH_MAP = new Map([...GLITCH_STABLE_POOL, ...GLITCH_CORRUPT_POOL].map((g) => [g.id, g]));

function randomPick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function starString(star = 1) {
  return "★".repeat(Math.clamp(Number(star) || 1, 1, 4));
}

function isResponsibleGM() {
  if (!game.user?.isGM) return false;
  const activeGM = game.users?.activeGM;
  return !activeGM || activeGM.id === game.user.id;
}

export function getPixelmancerLevel(actor) {
  if (!actor) return 0;
  const cls = actor.classes?.pixelmancer
    || Array.from(actor.items ?? []).find((i) => i.type === "class" && (i.system?.identifier === "pixelmancer" || /^pix[eé]lomancien/i.test(i.name || "")));
  return Number(cls?.system?.levels) || 0;
}

export function getPixelmancerSubclass(actor) {
  if (!actor) return null;
  const sub = Array.from(actor.items ?? []).find(
    (i) => i.type === "subclass" && (i.system?.classIdentifier === "pixelmancer" || ["gacha-roller", "fusion-architect", "glitch-hacker"].includes(i.system?.identifier))
  );
  return sub?.system?.identifier || null;
}

export function isPixelmancer(actor) {
  if (!actor) return false;
  return getPixelmancerLevel(actor) > 0
    || Boolean(actor.items?.some((i) => i.type === "feat" && ["memoire-pixelisee", "tirage-gacha"].includes(i.system?.identifier)));
}

function getIntMod(actor) {
  return Number(actor?.system?.abilities?.int?.mod) || 2;
}

function getProfBonus(actor) {
  return Number(actor?.system?.attributes?.prof) || Math.max(2, Math.floor((Math.max(1, getPixelmancerLevel(actor)) - 1) / 4) + 2);
}

export function getPixelState(actor) {
  const raw = actor?.getFlag?.(MODULE_ID, STATE_FLAG) || {};
  return {
    pity: {
      rare: Number(raw.pity?.rare) || 0,
      epic: Number(raw.pity?.epic) || 0,
      legendary: Number(raw.pity?.legendary) || 0,
      totalPulls: Number(raw.pity?.totalPulls) || 0
    },
    reserve: Array.isArray(raw.reserve) ? foundry.utils.deepClone(raw.reserve) : [],
    dex: Array.isArray(raw.dex) ? [...raw.dex] : [],
    banner: ["monsters", "heroes", "all"].includes(raw.banner) ? raw.banner : "all",
    adminActive: Boolean(raw.adminActive),
    guaranteedLegUsed: Boolean(raw.guaranteedLegUsed),
    rerollUsed: Boolean(raw.rerollUsed),
    cloneUsed: Boolean(raw.cloneUsed)
  };
}

async function savePixelState(actor, state) {
  if (!actor) return;
  await actor.setFlag(MODULE_ID, STATE_FLAG, state);
}

function findPixelsFeat(actor) {
  return Array.from(actor?.items ?? []).find(
    (i) => i.type === "feat" && (i.system?.identifier === "memoire-pixelisee" || /^m[eé]moire pix[eé]lis[eé]e/i.test(i.name || ""))
  ) || null;
}

export function getPixelsResource(actor) {
  const feat = findPixelsFeat(actor);
  if (!feat) return { feat: null, value: 99, max: 99 };
  const max = Number(feat.system?.uses?.max) || (Number(actor?.system?.scale?.pixelmancer?.pixels?.value) || 4);
  const spent = Number(feat.system?.uses?.spent) || 0;
  return { feat, value: Math.max(0, max - spent), max };
}

export async function adjustPixels(actor, delta) {
  const res = getPixelsResource(actor);
  if (!res.feat) return res;
  const nextVal = Math.clamp(res.value + delta, 0, res.max);
  const nextSpent = Math.max(0, res.max - nextVal);
  await res.feat.update({ "system.uses.spent": nextSpent });
  return { ...res, value: nextVal };
}

export function getActiveSummonLimit(actor) {
  const lvl = Math.max(1, getPixelmancerLevel(actor));
  const sub = getPixelmancerSubclass(actor);
  const state = getPixelState(actor);
  let limit = lvl >= 17 ? 5 : lvl >= 11 ? 4 : lvl >= 5 ? 3 : 2;
  if (sub === "glitch-hacker" && lvl >= 15) limit += 1;
  if (state.adminActive) limit += 2;
  return limit;
}

export function getReserveLimit(actor) {
  const lvl = Math.max(1, getPixelmancerLevel(actor));
  return lvl >= 14 ? 8 : 6;
}

export function getActivePixelTokens(actor) {
  if (!actor || !canvas?.scene) return [];
  const out = [];
  for (const tokDoc of canvas.scene.tokens ?? []) {
    const flag = tokDoc.getFlag?.(MODULE_ID, SUMMON_FLAG);
    if (flag?.ownerUuid === actor.uuid) {
      out.push(tokDoc);
    }
  }
  return out;
}

export function computeGachaRates(actor) {
  const lvl = Math.max(1, getPixelmancerLevel(actor));
  const sub = getPixelmancerSubclass(actor);
  const state = getPixelState(actor);
  const isGachaSub = sub === "gacha-roller" && lvl >= 3;
  const legPityMax = isGachaSub ? 7 : 10;

  if (state.adminActive) {
    return {
      common: 0, rare: 0, epic: 65, legendary: 35,
      canEpic: true, canLegendary: true,
      pityRareMax: 4, pityEpicMax: 6, pityLegMax: legPityMax,
      rollBonus: isGachaSub ? 15 : 0
    };
  }

  let common = 75, rare = 25, epic = 0, legendary = 0;
  if (lvl >= 9) {
    common = 35; rare = 35; epic = 22; legendary = 8;
  } else if (lvl >= 5) {
    common = 50; rare = 35; epic = 15; legendary = 0;
  }

  // Subclass +15 on d100 effectively shifts probabilities upward
  if (isGachaSub) {
    const shift = Math.min(common, 15);
    common -= shift;
    if (lvl >= 9) {
      epic += 9;
      legendary += 6;
    } else if (lvl >= 5) {
      rare += 6;
      epic += 9;
    } else {
      rare += shift;
    }
  }

  return {
    common, rare, epic, legendary,
    canEpic: lvl >= 5,
    canLegendary: lvl >= 9,
    pityRareMax: 4,
    pityEpicMax: 6,
    pityLegMax: legPityMax,
    rollBonus: isGachaSub ? 15 : 0
  };
}

function rollRarityWithPity(actor, state, { forceRarity = null, minRarity = null } = {}) {
  const rates = computeGachaRates(actor);
  const rawRoll = Math.floor(Math.random() * 100) + 1;
  const effectiveRoll = Math.min(100, rawRoll + rates.rollBonus);
  let rarity = "common";
  let pityReason = "";

  if (forceRarity) {
    rarity = forceRarity;
    pityReason = "Bannière Garantie";
  } else if (rates.canLegendary && state.pity.legendary + 1 >= rates.pityLegMax) {
    rarity = "legendary";
    pityReason = `Pitié Légendaire (${rates.pityLegMax}/${rates.pityLegMax})`;
  } else if (rates.canEpic && state.pity.epic + 1 >= rates.pityEpicMax) {
    rarity = "epic";
    pityReason = `Pitié Épique (${rates.pityEpicMax}/${rates.pityEpicMax})`;
  } else if (state.pity.rare + 1 >= rates.pityRareMax && effectiveRoll <= rates.common) {
    rarity = "rare";
    pityReason = `Pitié Rare (${rates.pityRareMax}/${rates.pityRareMax})`;
  } else {
    if (effectiveRoll > 100 - rates.legendary && rates.legendary > 0) rarity = "legendary";
    else if (effectiveRoll > 100 - rates.legendary - rates.epic && rates.epic > 0) rarity = "epic";
    else if (effectiveRoll > rates.common) rarity = "rare";
    else rarity = "common";
  }

  const order = ["common", "rare", "epic", "legendary"];
  if (minRarity && order.indexOf(rarity) < order.indexOf(minRarity)) {
    rarity = minRarity;
    if (!pityReason) pityReason = "Garantie Multi-Tirage";
  }

  // Update pity counters
  state.pity.totalPulls += 1;
  if (rarity === "legendary") {
    state.pity.legendary = 0;
    state.pity.epic = 0;
    state.pity.rare = 0;
  } else if (rarity === "epic") {
    state.pity.epic = 0;
    state.pity.rare = 0;
    if (rates.canLegendary) state.pity.legendary += 1;
  } else if (rarity === "rare") {
    state.pity.rare = 0;
    if (rates.canEpic) state.pity.epic += 1;
    if (rates.canLegendary) state.pity.legendary += 1;
  } else {
    state.pity.rare += 1;
    if (rates.canEpic) state.pity.epic += 1;
    if (rates.canLegendary) state.pity.legendary += 1;
  }

  return { rarity, rawRoll, effectiveRoll, pityReason };
}

function computeStarProfile(star = 1) {
  const s = Math.clamp(Number(star) || 1, 1, 4);
  if (s === 4) return { hpMult: 2.4, acBonus: 4, atkBonus: 6, dmgBonus: "2d8+6", crit: 18, scale: 1.42, tint: "#fef08a" };
  if (s === 3) return { hpMult: 1.9, acBonus: 3, atkBonus: 4, dmgBonus: "2d6+4", crit: 19, scale: 1.28, tint: "#fde68a" };
  if (s === 2) return { hpMult: 1.4, acBonus: 2, atkBonus: 2, dmgBonus: "1d6+2", crit: null, scale: 1.15, tint: "#ffffff" };
  return { hpMult: 1.0, acBonus: 0, atkBonus: 0, dmgBonus: "", crit: null, scale: 1.0, tint: "#ffffff" };
}

function buildSummonSyncEffect(ownerActor, summonMeta) {
  const lvl = Math.max(1, getPixelmancerLevel(ownerActor));
  const sub = getPixelmancerSubclass(ownerActor);
  const intMod = getIntMod(ownerActor);
  const star = Math.clamp(Number(summonMeta.star) || 1, 1, 4);
  const glitches = Array.isArray(summonMeta.glitches) ? summonMeta.glitches : [];
  const prof = computeStarProfile(star);

  const changes = [];
  let acAdd = prof.acBonus;
  let atkAdd = prof.atkBonus + Math.max(0, Math.floor((lvl - 1) / 5));
  let flatDmgAdd = 0;

  if (sub === "fusion-architect" && star >= 2) {
    if (lvl >= 7) acAdd += 2;
    changes.push({ key: "system.traits.dr.value", type: "add", value: "bludgeoning" });
    changes.push({ key: "system.traits.dr.value", type: "add", value: "piercing" });
    changes.push({ key: "system.traits.dr.value", type: "add", value: "slashing" });
  }
  if (sub === "glitch-hacker" && lvl >= 3 && glitches.length > 0) {
    flatDmgAdd += glitches.length * 2;
    if (lvl >= 10) {
      changes.push({ key: "system.rolls.ability.save.mode", type: "add", value: "1" });
    }
  }

  if (acAdd !== 0) {
    changes.push({ key: "system.attributes.ac.bonus", type: "add", value: String(acAdd) });
  }
  if (atkAdd !== 0) {
    for (const k of ["mwak", "rwak", "msak", "rsak"]) {
      changes.push({ key: `system.rolls.attack.${k}.bonus`, type: "add", value: String(atkAdd) });
    }
  }

  const dmgParts = [];
  if (prof.dmgBonus) dmgParts.push(prof.dmgBonus);
  if (flatDmgAdd > 0) dmgParts.push(String(flatDmgAdd));
  if (sub === "fusion-architect" && lvl >= 7 && star >= 2) dmgParts.push("1d8");
  if (lvl >= 11) {
    const glitchDie = lvl >= 17 ? "1d12" : "1d10";
    dmgParts.push(glitchDie);
  }
  if (dmgParts.length) {
    const dmgExpr = dmgParts.join(" + ");
    for (const k of ["mwak", "rwak", "msak", "rsak"]) {
      changes.push({ key: `system.rolls.damage.${k}.bonus`, type: "add", value: dmgExpr });
    }
  }
  if (prof.crit) {
    changes.push({ key: "flags.dnd5e.weaponCriticalThreshold", type: "downgrade", value: String(prof.crit) });
  }

  // Merge all stacked Glitch mutations
  for (const gId of glitches) {
    const def = ALL_GLITCH_MAP.get(gId);
    if (def?.changes?.length) {
      for (const ch of def.changes) changes.push({ ...ch });
    }
  }

  const labelBits = [starString(star)];
  if (glitches.length) labelBits.push(`Glitch ×${glitches.length}`);
  if (intMod > 0) labelBits.push(`INT +${intMod}`);

  return {
    _id: foundry.utils.randomID(),
    name: `Matrice Pixélomancien (${labelBits.join(" · ")})`,
    img: ICON_TERMINAL,
    type: "base",
    statuses: [],
    disabled: false,
    flags: { [MODULE_ID]: { pixelSyncEffect: true } },
    system: { changes }
  };
}

function computeScaledHp(baseMaxHp, ownerActor, star = 1) {
  const lvl = Math.max(1, getPixelmancerLevel(ownerActor));
  const intMod = Math.max(0, getIntMod(ownerActor));
  const prof = computeStarProfile(star);
  return Math.max(10, Math.round((baseMaxHp + lvl * 2 + intMod * 2) * prof.hpMult));
}

function formatSummonDisplayName(mon, star = 1, glitchCount = 0) {
  const stars = star > 1 ? `${starString(star)} ` : "";
  const gTag = glitchCount > 0 ? ` [G×${glitchCount}]` : "";
  return `${stars}${mon.name}${gTag}`;
}

function findFreeSpawnPoint(casterToken, sizeSquares = 1) {
  const grid = canvas.grid?.size || 100;
  const cx = casterToken?.x ?? Math.round((canvas.dimensions?.width || 2000) / 2);
  const cy = casterToken?.y ?? Math.round((canvas.dimensions?.height || 2000) / 2);
  const occupied = new Set(
    Array.from(canvas.scene?.tokens ?? []).map((t) => `${Math.round(t.x / grid)},${Math.round(t.y / grid)}`)
  );
  const offsets = [
    [1, 0], [-1, 0], [0, 1], [0, -1],
    [1, 1], [-1, 1], [1, -1], [-1, -1],
    [2, 0], [-2, 0], [0, 2], [0, -2],
    [2, 1], [-2, 1], [1, 2], [-1, 2]
  ];
  for (const [dx, dy] of offsets) {
    const nx = cx + dx * grid;
    const ny = cy + dy * grid;
    const key = `${Math.round(nx / grid)},${Math.round(ny / grid)}`;
    if (!occupied.has(key)) {
      return { x: nx, y: ny };
    }
  }
  return { x: cx + grid * Math.max(1, sizeSquares), y: cy };
}

/**
 * Ensure a single reusable base world Actor exists per summoned slug inside "Invocations Pixélomancien".
 * Spawned tokens are unlinked (actorLink: false) so every summon has independent HP, stars & glitches with zero sidebar clutter!
 */
async function ensureBaseSummonActor(mon, ownerUserId) {
  let folder = game.folders?.find((f) => f.type === "Actor" && f.name === SUMMON_FOLDER_NAME);
  if (!folder) {
    folder = await Folder.create({
      name: SUMMON_FOLDER_NAME,
      type: "Actor",
      color: "#06b6d4",
      sorting: "a"
    });
  }

  let baseActor = game.actors?.find(
    (a) => a.folder?.id === folder.id && a.getFlag?.(MODULE_ID, "pixelBaseSlug") === mon.slug
  );

  if (!baseActor) {
    const compDoc = await fromUuid(mon.uuid);
    if (!compDoc) throw new Error(`Compendium actor not found: ${mon.uuid}`);
    const obj = compDoc.toObject();
    delete obj._id;
    obj.folder = folder.id;
    obj.ownership = { default: 2 };
    if (ownerUserId) obj.ownership[ownerUserId] = 3;
    obj.flags = foundry.utils.mergeObject(obj.flags || {}, {
      [MODULE_ID]: { pixelBaseSlug: mon.slug }
    });
    obj.prototypeToken = foundry.utils.mergeObject(obj.prototypeToken || {}, {
      actorLink: false,
      lockRotation: true,
      disposition: CONST.TOKEN_DISPOSITIONS.FRIENDLY,
      texture: {
        src: mon.tokenAnim,
        anchorX: 0.5,
        anchorY: 0.5,
        fit: "contain",
        scaleX: 1,
        scaleY: 1,
        tint: "#ffffff",
        alphaThreshold: 0.25
      }
    });
    baseActor = await Actor.create(obj);
  } else if (ownerUserId && (baseActor.ownership?.[ownerUserId] ?? 0) < 3) {
    await baseActor.update({ [`ownership.${ownerUserId}`]: 3 });
  }

  return baseActor;
}

/**
 * Execute scene-level Token/Actor operations (runs directly if GM/owner, or relayed over socket to active GM).
 */
async function executeGmOp(op, payload) {
  if (game.user?.isGM) {
    return await handleGmOp(op, payload);
  }
  const activeGM = game.users?.activeGM;
  if (!activeGM) {
    ui.notifications?.warn("Sova's Bags | Un MJ doit être connecté pour invoquer ou modifier les tokens sur la scène.");
    return null;
  }
  const reqId = foundry.utils.randomID();
  return await new Promise((resolve) => {
    const timeout = setTimeout(() => {
      cleanup();
      resolve({ ok: true, relayed: true });
    }, 3500);
    const handler = (msg) => {
      if (msg?.type === "pixelmancer-gm-reply" && msg.reqId === reqId) {
        cleanup();
        resolve(msg.result);
      }
    };
    const cleanup = () => {
      clearTimeout(timeout);
      game.socket?.off(SOCKET_NAME, handler);
    };
    game.socket?.on(SOCKET_NAME, handler);
    game.socket?.emit(SOCKET_NAME, {
      type: "pixelmancer-gm-op",
      reqId,
      op,
      payload: { ...payload, requesterId: game.user.id }
    });
  });
}

async function handleGmOp(op, payload) {
  if (!canvas?.scene) return { ok: false, error: "Aucune scène active." };
  const ownerActor = payload.ownerUuid ? await fromUuid(payload.ownerUuid).catch(() => null) : null;

  if (op === "spawn") {
    const mon = CATALOG_BY_SLUG.get(payload.slug);
    if (!mon || !ownerActor) return { ok: false };
    const star = Math.clamp(Number(payload.star) || 1, 1, 4);
    const glitches = Array.isArray(payload.glitches) ? payload.glitches : [];
    const baseActor = await ensureBaseSummonActor(mon, payload.requesterId || game.user.id);
    const baseMaxHp = Number(baseActor.system?.attributes?.hp?.max) || 24;
    const scaledHp = computeScaledHp(baseMaxHp, ownerActor, star);
    const prof = computeStarProfile(star);

    const casterTok = ownerActor.getActiveTokens?.(true, true)?.[0];
    const pos = findFreeSpawnPoint(casterTok, mon.size);
    const dispName = formatSummonDisplayName(mon, star, glitches.length);
    const desiredDisp = casterTok?.document?.disposition ?? CONST.TOKEN_DISPOSITIONS.FRIENDLY;

    const tokenData = await baseActor.getTokenDocument({
      name: dispName,
      x: pos.x,
      y: pos.y,
      disposition: desiredDisp,
      lockRotation: true,
      "texture.src": mon.tokenAnim,
      "texture.scaleX": prof.scale,
      "texture.scaleY": prof.scale,
      "texture.tint": prof.tint,
      flags: {
        [MODULE_ID]: {
          [SUMMON_FLAG]: {
            ownerUuid: ownerActor.uuid,
            slug: mon.slug,
            rarity: mon.rarity,
            tier: mon.tier,
            star,
            glitches,
            baseMaxHp,
            createdAt: Date.now()
          }
        }
      }
    });

    const [createdTok] = await canvas.scene.createEmbeddedDocuments("Token", [tokenData.toObject()]);
    if (createdTok?.actor) {
      await createdTok.actor.update({
        name: dispName,
        "system.attributes.hp.max": scaledHp,
        "system.attributes.hp.value": scaledHp
      });
      const eff = buildSummonSyncEffect(ownerActor, { star, glitches });
      await createdTok.actor.createEmbeddedDocuments("ActiveEffect", [eff]);
    }

    // Auto-add to active Combat right after the Pixélomancien
    if (game.combat && createdTok) {
      const ownerCombatant = game.combat.combatants?.find((c) => c.actor?.uuid === ownerActor.uuid);
      const baseInit = Number.isFinite(Number(ownerCombatant?.initiative))
        ? Number(ownerCombatant.initiative) - 0.01
        : null;
      await game.combat.createEmbeddedDocuments("Combatant", [{
        tokenId: createdTok.id,
        sceneId: canvas.scene.id,
        actorId: createdTok.actorId,
        hidden: createdTok.hidden,
        initiative: baseInit
      }]).catch(() => {});
    }

    return { ok: true, tokenId: createdTok?.id || null };
  }

  if (op === "syncToken") {
    const tokDoc = canvas.scene.tokens.get(payload.tokenId);
    if (!tokDoc || !ownerActor) return { ok: false };
    const meta = foundry.utils.deepClone(tokDoc.getFlag(MODULE_ID, SUMMON_FLAG) || {});
    const mon = CATALOG_BY_SLUG.get(meta.slug);
    if (!mon) return { ok: false };

    if (payload.star != null) meta.star = Math.clamp(Number(payload.star), 1, 4);
    if (Array.isArray(payload.glitches)) meta.glitches = payload.glitches;
    const prof = computeStarProfile(meta.star);
    const dispName = formatSummonDisplayName(mon, meta.star, meta.glitches.length);
    const nextMaxHp = computeScaledHp(meta.baseMaxHp || 24, ownerActor, meta.star);

    await tokDoc.update({
      name: dispName,
      "texture.scaleX": prof.scale,
      "texture.scaleY": prof.scale,
      "texture.tint": prof.tint,
      [`flags.${MODULE_ID}.${SUMMON_FLAG}`]: meta
    });

    const synActor = tokDoc.actor;
    if (synActor) {
      const prevHp = Number(synActor.system?.attributes?.hp?.value) || 0;
      const prevMax = Number(synActor.system?.attributes?.hp?.max) || nextMaxHp;
      let nextHp = payload.fullHeal
        ? nextMaxHp
        : payload.healHalf
          ? Math.min(nextMaxHp, prevHp + Math.ceil(nextMaxHp * 0.5))
          : Math.min(nextMaxHp, prevHp + Math.max(0, nextMaxHp - prevMax));
      if (nextHp <= 0) nextHp = nextMaxHp;

      const upd = {
        name: dispName,
        "system.attributes.hp.max": nextMaxHp,
        "system.attributes.hp.value": nextHp
      };
      if (payload.addTempHp > 0) {
        const curTemp = Number(synActor.system?.attributes?.hp?.temp) || 0;
        upd["system.attributes.hp.temp"] = Math.max(curTemp, payload.addTempHp);
      }
      await synActor.update(upd);

      // Replace sync ActiveEffect cleanly
      const oldIds = Array.from(synActor.effects ?? [])
        .filter((e) => e.getFlag?.(MODULE_ID, "pixelSyncEffect"))
        .map((e) => e.id);
      if (oldIds.length) {
        await synActor.deleteEmbeddedDocuments("ActiveEffect", oldIds);
      }
      const eff = buildSummonSyncEffect(ownerActor, meta);
      await synActor.createEmbeddedDocuments("ActiveEffect", [eff]);
    }

    return { ok: true, tokenId: tokDoc.id, meta };
  }

  if (op === "deleteTokens") {
    const ids = (payload.tokenIds || []).filter((id) => canvas.scene.tokens.has(id));
    if (ids.length) {
      await canvas.scene.deleteEmbeddedDocuments("Token", ids);
    }
    return { ok: true };
  }

  if (op === "swapPositions") {
    const tokA = canvas.scene.tokens.get(payload.tokenAId);
    const tokB = canvas.scene.tokens.get(payload.tokenBId);
    if (!tokA || !tokB) return { ok: false };
    const ax = tokA.x, ay = tokA.y;
    const bx = tokB.x, by = tokB.y;
    await canvas.scene.updateEmbeddedDocuments("Token", [
      { _id: tokA.id, x: bx, y: by },
      { _id: tokB.id, x: ax, y: ay }
    ]);
    return { ok: true };
  }

  return { ok: false };
}

/**
 * Perform Gacha Pull (count = 1 or 3, or forced legendary banner).
 */
export async function executeGachaPull(actor, { count = 1, forceLegendary = false, free = false, banner = null } = {}) {
  if (!actor) return null;
  const lvl = Math.max(1, getPixelmancerLevel(actor));
  const sub = getPixelmancerSubclass(actor);
  const state = getPixelState(actor);
  const activeBanner = ["monsters", "heroes", "all"].includes(banner) ? banner : state.banner;
  const bannerInfo = BANNER_META[activeBanner] || BANNER_META.all;

  if (count > 1 && lvl < 5) {
    ui.notifications?.warn("Sova's Bags | Le Multi-Tirage ×3 se débloque au niveau 5.");
    return null;
  }
  if (forceLegendary) {
    if (sub !== "gacha-roller" || lvl < 15) {
      ui.notifications?.warn("Sova's Bags | Bannière Garantie requiert Voie du Parieur Gacha (niv. 15).");
      return null;
    }
    if (state.guaranteedLegUsed) {
      ui.notifications?.warn("Sova's Bags | Bannière Garantie déjà utilisée (1/Repos Long).");
      return null;
    }
  }

  const pixelCost = free ? 0 : (count === 3 ? 3 : 1);
  const res = getPixelsResource(actor);
  if (res.feat && res.value < pixelCost) {
    ui.notifications?.warn(`Sova's Bags | Pas assez de Pixels (${res.value}/${pixelCost} requis).`);
    return null;
  }

  if (pixelCost > 0) await adjustPixels(actor, -pixelCost);
  if (forceLegendary) state.guaranteedLegUsed = true;

  const limit = getActiveSummonLimit(actor);
  const resLimit = getReserveLimit(actor);
  let currentActive = getActivePixelTokens(actor).length;
  const results = [];
  let bestRarity = "common";
  const order = ["common", "rare", "epic", "legendary"];
  let refundedPixels = 0;

  for (let i = 0; i < count; i++) {
    const minRarity = (count === 3 && i === 2 && !results.some((r) => order.indexOf(r.rarity) >= 1)) ? "rare" : null;
    const pull = rollRarityWithPity(actor, state, {
      forceRarity: forceLegendary ? "legendary" : null,
      minRarity
    });

    const pool = PIXEL_MONSTER_CATALOG.filter((m) => m.rarity === pull.rarity && (activeBanner === "all" || m.banner === activeBanner));
    const mon = randomPick(pool.length ? pool : PIXEL_MONSTER_CATALOG.filter((m) => m.rarity === pull.rarity));
    if (!state.dex.includes(mon.slug)) state.dex.push(mon.slug);
    if (order.indexOf(pull.rarity) > order.indexOf(bestRarity)) bestRarity = pull.rarity;

    let deployed = false;
    if (canvas?.scene && currentActive < limit) {
      const sp = await executeGmOp("spawn", { ownerUuid: actor.uuid, slug: mon.slug, star: 1, glitches: [] });
      if (sp?.ok) {
        deployed = true;
        currentActive += 1;
      }
    }

    if (!deployed) {
      state.reserve.push({ uid: foundry.utils.randomID(), slug: mon.slug, star: 1, glitches: [] });
      if (state.reserve.length > resLimit + 4) state.reserve.shift();
    }

    // Lv. 10 Parieur Gacha — Double Jackpot (+2 Pixels on Epic/Legendary)
    if (sub === "gacha-roller" && lvl >= 10 && (pull.rarity === "epic" || pull.rarity === "legendary")) {
      refundedPixels += 2;
    }

    // Lv. 18 Compilation Instantanée — Free duplicate in Reserve when pulling Common
    let bonusDup = false;
    if (lvl >= 18 && pull.rarity === "common") {
      state.reserve.push({ uid: foundry.utils.randomID(), slug: mon.slug, star: 1, glitches: [] });
      bonusDup = true;
    }

    results.push({ mon, ...pull, deployed, bonusDup });
  }

  if (refundedPixels > 0) await adjustPixels(actor, refundedPixels);
  await savePixelState(actor, state);

  const highlight = results.find((r) => r.rarity === bestRarity) || results[0];
  const rMeta = RARITY_META[bestRarity];
  const casterTok = actor.getActiveTokens?.(true, true)?.[0] || null;
  playPixelmancerVfx(casterTok, `gacha-${bestRarity}`, {
    title: count > 1 ? `🎰 MULTI-TIRAGE ×${count} — ${rMeta.label.toUpperCase()} !` : `🎰 ${rMeta.label.toUpperCase()} — ${highlight.mon.name}`,
    subtitle: highlight.pityReason ? `${highlight.mon.role} · ${highlight.pityReason}` : `${highlight.mon.role} (d100: ${highlight.effectiveRoll})`,
    portrait: highlight.mon.portrait,
    rarity: bestRarity
  });

  const esc = foundry.utils.escapeHTML;
  const rowsHtml = results.map((r) => {
    const rm = RARITY_META[r.rarity];
    const locTag = r.deployed ? `<span class="sova-pix-pill is-field">Sur le terrain</span>` : `<span class="sova-pix-pill is-reserve">En Réserve</span>`;
    const pityTag = r.pityReason ? `<span class="sova-pix-pill is-pity">${esc(r.pityReason)}</span>` : "";
    const dupTag = r.bonusDup ? `<span class="sova-pix-pill is-pity">+1 Doublon (Niv. 18)</span>` : "";
    return `
      <div class="sova-pix-chat-row is-${r.rarity}">
        <img class="sova-pix-chat-sprite" src="${esc(r.mon.portrait)}" alt="" />
        <div class="sova-pix-chat-info">
          <div class="sova-pix-chat-name" style="color:${rm.color};">★ ${esc(r.mon.name)} <small>(${rm.label})</small></div>
          <div class="sova-pix-chat-sub">${esc(r.mon.role)} · d100: <strong>${r.effectiveRoll}</strong> ${locTag} ${pityTag} ${dupTag}</div>
        </div>
      </div>
    `;
  }).join("");

  const refundHtml = refundedPixels > 0 ? `<p>✨ <strong>Double Jackpot :</strong> +${refundedPixels} Pixels remboursés !</p>` : "";

  await ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor }),
    content: `
      <div class="sovahp-card cat-${bestRarity === "legendary" ? "overdrive" : bestRarity === "epic" ? "chaos" : "positive"} sova-pix-card">
        <div class="sovahp-header">
          <span class="sovahp-title"><img src="${ICON_TERMINAL}" class="sovahex-inline-icon" alt=""> ${count > 1 ? `Multi-Tirage Gacha ×${count}` : "Tirage Gacha"} (${bannerInfo.icon} ${esc(bannerInfo.label)})</span>
          <span class="sovahp-badge">-${pixelCost} Pixel${pixelCost > 1 ? "s" : ""}</span>
        </div>
        <div class="sovahp-effect-box">
          ${rowsHtml}
          ${refundHtml}
          <div class="sovahp-actions">
            <button type="button" class="sova-card-btn" data-pixel-action="openTerminal" data-actor-uuid="${esc(actor.uuid)}">
              <i class="fa-solid fa-gamepad"></i> Ouvrir le Terminal
            </button>
          </div>
        </div>
      </div>
    `
  });

  return results;
}

/**
 * Duplicate Fusion (★1+★1 → ★2, ★2+★2 → ★3, ★3+★3 → ★4 for Fusion Architect Lv 15).
 */
export async function executeDuplicateFusion(actor, slug, star) {
  const lvl = Math.max(1, getPixelmancerLevel(actor));
  const sub = getPixelmancerSubclass(actor);
  const maxStar = (sub === "fusion-architect" && lvl >= 15) ? 4 : 3;
  if (star >= maxStar) {
    ui.notifications?.warn(`Sova's Bags | Rang maximum (★${maxStar}) déjà atteint.`);
    return null;
  }

  const pixelCost = (sub === "fusion-architect" && lvl >= 3) ? 0 : 1;
  const res = getPixelsResource(actor);
  if (res.feat && res.value < pixelCost) {
    ui.notifications?.warn("Sova's Bags | Il faut 1 Pixel pour effectuer une Fusion.");
    return null;
  }

  const state = getPixelState(actor);
  const fieldMatches = getActivePixelTokens(actor).filter((t) => {
    const f = t.getFlag(MODULE_ID, SUMMON_FLAG);
    return f?.slug === slug && (Number(f?.star) || 1) === star;
  });
  const reserveMatches = state.reserve.filter((r) => r.slug === slug && (Number(r.star) || 1) === star);

  if (fieldMatches.length + reserveMatches.length < 2) {
    ui.notifications?.warn("Sova's Bags | Il faut 2 exemplaires identiques du même rang ★ pour fusionner.");
    return null;
  }

  if (pixelCost > 0) await adjustPixels(actor, -pixelCost);

  const mon = CATALOG_BY_SLUG.get(slug);
  const nextStar = star + 1;
  let upgradedTokId = null;

  if (fieldMatches.length >= 2) {
    // Keep first field token, delete second, merge glitches
    const keep = fieldMatches[0];
    const consume = fieldMatches[1];
    const keepMeta = keep.getFlag(MODULE_ID, SUMMON_FLAG) || {};
    const conMeta = consume.getFlag(MODULE_ID, SUMMON_FLAG) || {};
    const mergedGlitches = [...(keepMeta.glitches || []), ...(conMeta.glitches || [])];
    await executeGmOp("deleteTokens", { ownerUuid: actor.uuid, tokenIds: [consume.id] });
    await executeGmOp("syncToken", {
      ownerUuid: actor.uuid,
      tokenId: keep.id,
      star: nextStar,
      glitches: mergedGlitches,
      fullHeal: true
    });
    upgradedTokId = keep.id;
  } else if (fieldMatches.length === 1 && reserveMatches.length >= 1) {
    const keep = fieldMatches[0];
    const consume = reserveMatches[0];
    state.reserve = state.reserve.filter((r) => r.uid !== consume.uid);
    const keepMeta = keep.getFlag(MODULE_ID, SUMMON_FLAG) || {};
    const mergedGlitches = [...(keepMeta.glitches || []), ...(consume.glitches || [])];
    await executeGmOp("syncToken", {
      ownerUuid: actor.uuid,
      tokenId: keep.id,
      star: nextStar,
      glitches: mergedGlitches,
      fullHeal: true
    });
    upgradedTokId = keep.id;
  } else {
    // Both in reserve -> consume two, create evolved one (and deploy if room!)
    const [a, b] = reserveMatches;
    state.reserve = state.reserve.filter((r) => r.uid !== a.uid && r.uid !== b.uid);
    const mergedGlitches = [...(a.glitches || []), ...(b.glitches || [])];
    const limit = getActiveSummonLimit(actor);
    if (canvas?.scene && getActivePixelTokens(actor).length < limit) {
      const sp = await executeGmOp("spawn", { ownerUuid: actor.uuid, slug, star: nextStar, glitches: mergedGlitches });
      upgradedTokId = sp?.tokenId || null;
    } else {
      state.reserve.push({ uid: foundry.utils.randomID(), slug, star: nextStar, glitches: mergedGlitches });
    }
  }

  await savePixelState(actor, state);

  const vfxTarget = (upgradedTokId && canvas.scene?.tokens.get(upgradedTokId)?.object) || actor.getActiveTokens?.(true, true)?.[0] || null;
  playPixelmancerVfx(vfxTarget, "fusion-upgrade", {
    title: `🌟 FUSION RÉUSSIE — ${starString(nextStar)} ${mon.name}`,
    subtitle: `Évolution ★${star} → ★${nextStar} · PV max & puissance démultipliés !`,
    portrait: mon.portrait,
    rarity: nextStar >= 3 ? "legendary" : "epic"
  });

  const esc = foundry.utils.escapeHTML;
  await ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor }),
    content: `
      <div class="sovahp-card cat-overdrive sova-pix-card">
        <div class="sovahp-header">
          <span class="sovahp-title"><img src="${ICON_FUSION}" class="sovahex-inline-icon" alt=""> Synthèse &amp; Fusion</span>
          <span class="sovahp-badge">${starString(nextStar)}</span>
        </div>
        <div class="sovahp-effect-box">
          <div class="sova-pix-chat-row is-${mon.rarity}">
            <img class="sova-pix-chat-sprite" src="${esc(mon.portrait)}" alt="" />
            <div class="sova-pix-chat-info">
              <div class="sova-pix-chat-name">${starString(nextStar)} ${esc(mon.name)}</div>
              <div class="sova-pix-chat-sub">2× ★${star} fusionnés en <strong>${starString(nextStar)}</strong> (PV restaurés, CA/Attaque/Dégâts augmentés !)</div>
            </div>
          </div>
        </div>
      </div>
    `
  });

  return { mon, star: nextStar };
}

/**
 * Tier Transmutation: 2 monsters of same rarity -> 1 random monster of next rarity tier!
 */
export async function executeTierTransmutation(actor, sourceRarity) {
  const lvl = Math.max(1, getPixelmancerLevel(actor));
  const sub = getPixelmancerSubclass(actor);
  const nextRarity = RARITY_META[sourceRarity]?.next;
  if (!nextRarity) return null;

  const minLvl = sourceRarity === "common" ? 2
    : sourceRarity === "rare" ? 3
    : (sub === "fusion-architect" ? 6 : 7);

  if (lvl < minLvl) {
    ui.notifications?.warn(`Sova's Bags | La Transmutation vers ${RARITY_META[nextRarity].label} se débloque au niveau ${minLvl}.`);
    return null;
  }

  const pixelCost = (sub === "fusion-architect" && lvl >= 3) ? 0 : 1;
  const res = getPixelsResource(actor);
  if (res.feat && res.value < pixelCost) {
    ui.notifications?.warn("Sova's Bags | Il faut 1 Pixel pour la Transmutation.");
    return null;
  }

  const state = getPixelState(actor);
  const reserveCandidates = state.reserve.filter((r) => CATALOG_BY_SLUG.get(r.slug)?.rarity === sourceRarity);
  const fieldCandidates = getActivePixelTokens(actor).filter((t) => t.getFlag(MODULE_ID, SUMMON_FLAG)?.rarity === sourceRarity);

  if (reserveCandidates.length + fieldCandidates.length < 2) {
    ui.notifications?.warn(`Sova's Bags | Il faut 2 monstres de rareté ${RARITY_META[sourceRarity].label} pour transmuter.`);
    return null;
  }

  if (pixelCost > 0) await adjustPixels(actor, -pixelCost);

  // Prefer consuming reserve first, then field
  let needed = 2;
  const removedNames = [];
  const tokensToDelete = [];
  for (const r of reserveCandidates) {
    if (needed <= 0) break;
    state.reserve = state.reserve.filter((x) => x.uid !== r.uid);
    removedNames.push(CATALOG_BY_SLUG.get(r.slug)?.name || r.slug);
    needed--;
  }
  for (const t of fieldCandidates) {
    if (needed <= 0) break;
    tokensToDelete.push(t.id);
    removedNames.push(t.name);
    needed--;
  }
  if (tokensToDelete.length) {
    await executeGmOp("deleteTokens", { ownerUuid: actor.uuid, tokenIds: tokensToDelete });
  }

  const activeBanner = state.banner || "all";
  const nextPool = PIXEL_MONSTER_CATALOG.filter((m) => m.rarity === nextRarity && (activeBanner === "all" || m.banner === activeBanner));
  const newMon = randomPick(nextPool.length ? nextPool : PIXEL_MONSTER_CATALOG.filter((m) => m.rarity === nextRarity));
  if (!state.dex.includes(newMon.slug)) state.dex.push(newMon.slug);

  const limit = getActiveSummonLimit(actor);
  let deployed = false;
  let newTokId = null;
  if (canvas?.scene && (getActivePixelTokens(actor).length - tokensToDelete.length) < limit) {
    const sp = await executeGmOp("spawn", { ownerUuid: actor.uuid, slug: newMon.slug, star: 1, glitches: [] });
    if (sp?.ok) {
      deployed = true;
      newTokId = sp.tokenId;
    }
  }
  if (!deployed) {
    state.reserve.push({ uid: foundry.utils.randomID(), slug: newMon.slug, star: 1, glitches: [] });
  }
  await savePixelState(actor, state);

  const vfxTarget = (newTokId && canvas.scene?.tokens.get(newTokId)?.object) || actor.getActiveTokens?.(true, true)?.[0] || null;
  playPixelmancerVfx(vfxTarget, nextRarity === "legendary" ? "gacha-legendary" : "fusion-upgrade", {
    title: `🔮 TRANSMUTATION → ${RARITY_META[nextRarity].label.toUpperCase()} !`,
    subtitle: `${newMon.name} forgé depuis ${removedNames.join(" + ")}`,
    portrait: newMon.portrait,
    rarity: nextRarity
  });

  const esc = foundry.utils.escapeHTML;
  await ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor }),
    content: `
      <div class="sovahp-card cat-chaos sova-pix-card">
        <div class="sovahp-header">
          <span class="sovahp-title"><img src="${ICON_FUSION}" class="sovahex-inline-icon" alt=""> Transmutation de Tier</span>
          <span class="sovahp-badge">${RARITY_META[sourceRarity].label} → ${RARITY_META[nextRarity].label}</span>
        </div>
        <div class="sovahp-effect-box">
          <p>Sacrifice : <em>${esc(removedNames.join(" + "))}</em></p>
          <div class="sova-pix-chat-row is-${nextRarity}">
            <img class="sova-pix-chat-sprite" src="${esc(newMon.portrait)}" alt="" />
            <div class="sova-pix-chat-info">
              <div class="sova-pix-chat-name" style="color:${RARITY_META[nextRarity].color};">★ ${esc(newMon.name)}</div>
              <div class="sova-pix-chat-sub">${esc(newMon.role)} · ${deployed ? "Déployé sur le terrain" : "Placé en Réserve"}</div>
            </div>
          </div>
        </div>
      </div>
    `
  });

  return newMon;
}

/**
 * Injection de Glitch (1d20) or Controlled BSOD Detonation!
 */
export async function executeGlitchInjection(actor, tokenId, { forceBsod = false } = {}) {
  const lvl = Math.max(1, getPixelmancerLevel(actor));
  const sub = getPixelmancerSubclass(actor);
  if (lvl < 2) {
    ui.notifications?.warn("Sova's Bags | Injection de Glitch se débloque au niveau 2.");
    return null;
  }
  const tokDoc = canvas?.scene?.tokens?.get(tokenId);
  if (!tokDoc) return null;
  const meta = foundry.utils.deepClone(tokDoc.getFlag(MODULE_ID, SUMMON_FLAG) || {});
  const mon = CATALOG_BY_SLUG.get(meta.slug);
  if (!mon) return null;

  const cost = forceBsod ? 0 : 1;
  const res = getPixelsResource(actor);
  if (cost > 0 && res.feat && res.value < cost) {
    ui.notifications?.warn("Sova's Bags | Il faut 1 Pixel pour injecter un Glitch.");
    return null;
  }
  if (cost > 0) await adjustPixels(actor, -cost);

  const glitches = Array.isArray(meta.glitches) ? [...meta.glitches] : [];
  const crashThreshold = Math.min(12, 1 + glitches.length);
  const godRollMin = (sub === "glitch-hacker" && lvl >= 15) ? 18 : 20;
  const intMod = getIntMod(actor);
  const dc = 8 + getProfBonus(actor) + intMod;

  const roll = forceBsod ? null : await new Roll("1d20").evaluate();
  const total = roll?.total ?? 1;
  const esc = foundry.utils.escapeHTML;

  // === BSOD CRASH / CONTROLLED DETONATION ===
  if (forceBsod || total <= crashThreshold) {
    const baseDice = forceBsod ? (3 + glitches.length) : (sub === "glitch-hacker" && lvl >= 3 ? 4 : 2);
    const dmgFormula = `${baseDice}d8 + ${Math.max(1, intMod)}`;
    const dmgRoll = await new Roll(dmgFormula).evaluate();
    const pos = tokDoc.object?.center || { x: tokDoc.x, y: tokDoc.y };

    playPixelmancerVfx(pos, "glitch-bsod", {
      title: forceBsod ? "💥 DÉTONATION BSOD CONTRÔLÉE !" : "💀 BLUE SCREEN OF DEATH !",
      subtitle: `${tokDoc.name} explose sur 15 ft : ${dmgRoll.total} dégâts de force (JdS DEX DD ${dc})`,
      portrait: mon.portrait,
      rarity: "bsod"
    });

    await executeGmOp("deleteTokens", { ownerUuid: actor.uuid, tokenIds: [tokDoc.id] });
    const refund = 2 + (lvl >= 6 ? (meta.tier >= 3 ? 2 : 1) : 0);
    await adjustPixels(actor, refund);

    const safeAlliesNote = (sub === "glitch-hacker" && lvl >= 3)
      ? `<p>🛡️ <em>Exploit de Mémoire :</em> Vos alliés sont automatiquement épargnés par l'explosion !</p>`
      : "";

    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      rolls: roll ? [roll, dmgRoll] : [dmgRoll],
      content: `
        <div class="sovahp-card cat-negative sova-pix-card">
          <div class="sovahp-header">
            <span class="sovahp-title"><img src="${ICON_GLITCH}" class="sovahex-inline-icon" alt=""> ${forceBsod ? "Détonation BSOD Contrôlée" : "CRASH — BLUE SCREEN OF DEATH !"}</span>
            <span class="sovahp-badge">${roll ? `1d20 : ${total} (≤ ${crashThreshold})` : "VOLONTAIRE"}</span>
          </div>
          <div class="sovahp-effect-box">
            <p>💥 <strong>${esc(tokDoc.name)}</strong> plante dans une déflagration de pixels de <strong>15 ft de rayon</strong> !</p>
            <p><strong>Dégâts de force :</strong> <strong>${dmgRoll.total}</strong> (<code>${dmgFormula}</code>) — <strong>JdS Dextérité DD ${dc}</strong> (moitié en cas de réussite).</p>
            ${safeAlliesNote}
            <p>♻️ <strong>+${refund} Pixels</strong> remboursés dans votre RAM !</p>
          </div>
        </div>
      `
    });
    return { outcome: "bsod", dmgRoll };
  }

  // === GOD-ROLL (20 or 18-20) ===
  if (total >= godRollMin) {
    const pick1 = randomPick(GLITCH_STABLE_POOL);
    const pool2 = GLITCH_STABLE_POOL.filter((g) => g.id !== pick1.id);
    const pick2 = randomPick(pool2);
    glitches.push(pick1.id, pick2.id);
    const tempHp = (pick1.tempHp || 0) + (pick2.tempHp || 0);
    await executeGmOp("syncToken", {
      ownerUuid: actor.uuid,
      tokenId: tokDoc.id,
      glitches,
      fullHeal: true,
      addTempHp: tempHp
    });

    playPixelmancerVfx(tokDoc.object, "glitch-godroll", {
      title: `🌈 GOD-ROLL GLITCH (${total}) !`,
      subtitle: `${mon.name} reçoit ${pick1.name} + ${pick2.name} & soin complet !`,
      portrait: mon.portrait,
      rarity: "legendary"
    });

    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      rolls: [roll],
      content: `
        <div class="sovahp-card cat-overdrive sova-pix-card">
          <div class="sovahp-header">
            <span class="sovahp-title"><img src="${ICON_GLITCH}" class="sovahex-inline-icon" alt=""> Injection de Glitch — GOD-ROLL !</span>
            <span class="sovahp-badge">1d20 : ${total}</span>
          </div>
          <div class="sovahp-effect-box">
            <p>🌈 <strong>${esc(mon.name)}</strong> est soigné à <strong>100% PV</strong> et empile <strong>2 Mutations</strong> :</p>
            <ul>
              <li><strong>${esc(pick1.name)} :</strong> ${esc(pick1.desc)}</li>
              <li><strong>${esc(pick2.name)} :</strong> ${esc(pick2.desc)}</li>
            </ul>
          </div>
        </div>
      `
    });
    return { outcome: "godroll", roll };
  }

  // === CORRUPTION (2–5) OR STABLE MUTATION (6–19) ===
  const isCorrupt = total <= 5;
  const mut = randomPick(isCorrupt ? GLITCH_CORRUPT_POOL : GLITCH_STABLE_POOL);
  glitches.push(mut.id);
  await executeGmOp("syncToken", {
    ownerUuid: actor.uuid,
    tokenId: tokDoc.id,
    glitches,
    addTempHp: mut.tempHp || 0
  });

  playPixelmancerVfx(tokDoc.object, "glitch-ok", {
    title: isCorrupt ? `⚠️ CORRUPTION INSTABLE (${total})` : `⚡ GLITCH INJECTÉ (${total})`,
    subtitle: `${mon.name} : ${mut.name}`,
    portrait: mon.portrait,
    rarity: isCorrupt ? "epic" : "rare"
  });

  await ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor }),
    rolls: [roll],
    content: `
      <div class="sovahp-card cat-${isCorrupt ? "chaos" : "positive"} sova-pix-card">
        <div class="sovahp-header">
          <span class="sovahp-title"><img src="${ICON_GLITCH}" class="sovahex-inline-icon" alt=""> Injection de Glitch</span>
          <span class="sovahp-badge">1d20 : ${total} · Stacks: ${glitches.length}</span>
        </div>
        <div class="sovahp-effect-box">
          <p><strong>${esc(mon.name)}</strong> gagne <strong>${esc(mut.name)}</strong> : ${esc(mut.desc)}.</p>
          <p><em>Prochain seuil de crash BSOD sur ce monstre : ≤ ${Math.min(12, 1 + glitches.length)} sur 1d20.</em></p>
        </div>
      </div>
    `
  });
  return { outcome: isCorrupt ? "corrupt" : "stable", mut, roll };
}

/**
 * Activate Lv. 20 Mode Administrateur (64-Bit): +1★ on all active summons, +50% heal, +2 limit, Epic+ guaranteed!
 */
export async function executeAdminMode(actor) {
  const lvl = getPixelmancerLevel(actor);
  if (lvl < 20) {
    ui.notifications?.warn("Sova's Bags | Mode Administrateur (64-Bit) se débloque au niveau 20.");
    return false;
  }
  const state = getPixelState(actor);
  state.adminActive = !state.adminActive;
  await savePixelState(actor, state);

  if (state.adminActive) {
    const active = getActivePixelTokens(actor);
    for (const tokDoc of active) {
      const meta = tokDoc.getFlag(MODULE_ID, SUMMON_FLAG) || {};
      const nextStar = Math.min(4, (Number(meta.star) || 1) + 1);
      await executeGmOp("syncToken", {
        ownerUuid: actor.uuid,
        tokenId: tokDoc.id,
        star: nextStar,
        healHalf: true
      });
    }
    const casterTok = actor.getActiveTokens?.(true, true)?.[0] || null;
    playPixelmancerVfx(casterTok, "admin-mode", {
      title: "👑 MODE ADMINISTRATEUR 64-BIT ACTIVÉ !",
      subtitle: `+1★ sur ${active.length} monstre(s), +2 limite de terrain, Gacha Épique/Légendaire garanti !`,
      rarity: "legendary"
    });
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: `
        <div class="sovahp-card cat-overdrive sova-pix-card">
          <div class="sovahp-header">
            <span class="sovahp-title"><img src="${ICON_ADMIN}" class="sovahex-inline-icon" alt=""> Mode Administrateur (64-Bit)</span>
            <span class="sovahp-badge">ROOT ACCESS</span>
          </div>
          <div class="sovahp-effect-box">
            <p>👑 <strong>${foundry.utils.escapeHTML(actor.name)}</strong> déverrouille le noyau 64-Bit ! Limite de terrain <strong>+2</strong>, <strong>+1★</strong> et soin +50% sur tous les monstres actifs, et tous les Tirages Gacha garantissent <strong>Épique ou Légendaire</strong> !</p>
          </div>
        </div>
      `
    });
  } else {
    ui.notifications?.info("Mode Administrateur (64-Bit) désactivé.");
  }
  return state.adminActive;
}

// =========================================================================
// INTERACTIVE ARCADE TERMINAL UI (Foundry v14 ApplicationV2)
// =========================================================================
const BaseApp = globalThis.foundry?.applications?.api?.ApplicationV2 ?? globalThis.Application ?? class {};

export class SovaPixelTerminalApp extends BaseApp {
  constructor(actor, options = {}) {
    super(options);
    this.actor = actor;
    this.activeTab = options.tab || "gacha";
    this.dexFilter = "all";
  }

  static DEFAULT_OPTIONS = {
    id: "sovas-bags-pixel-terminal",
    tag: "div",
    classes: ["sova-pixel-terminal-app"],
    window: {
      title: "Terminal Pixélomancien — Gacha, Fusion & Glitch",
      icon: "fa-solid fa-gamepad",
      resizable: true
    },
    position: {
      width: 680,
      height: "auto"
    }
  };

  get title() {
    return `Terminal Pixélomancien — ${this.actor?.name || ""}`;
  }

  async _renderHTML() {
    const root = document.createElement("div");
    root.className = "sova-pix-root";
    this._populate(root);
    return root;
  }

  _replaceHTML(result, content) {
    content.replaceChildren(result);
  }

  _populate(root) {
    const esc = foundry.utils.escapeHTML;
    const actor = this.actor;
    const lvl = Math.max(1, getPixelmancerLevel(actor));
    const sub = getPixelmancerSubclass(actor);
    const state = getPixelState(actor);
    const pixels = getPixelsResource(actor);
    const activeTokens = getActivePixelTokens(actor);
    const fieldLimit = getActiveSummonLimit(actor);
    const reserveLimit = getReserveLimit(actor);
    const rates = computeGachaRates(actor);

    const subLabel = sub === "gacha-roller" ? "Parieur Gacha"
      : sub === "fusion-architect" ? "Architecte de Fusion"
      : sub === "glitch-hacker" ? "Hacker de Glitch"
      : "Sans spécialisation";

    const headerHtml = `
      <div class="sova-pix-topbar">
        <div class="sova-pix-stat-pill is-ram">
          <i class="fa-solid fa-microchip"></i>
          <span>Pixels (RAM) : <strong>${pixels.feat ? `${pixels.value} / ${pixels.max}` : "∞"}</strong></span>
        </div>
        <div class="sova-pix-stat-pill is-field">
          <i class="fa-solid fa-chess-board"></i>
          <span>Terrain : <strong>${activeTokens.length} / ${fieldLimit}</strong></span>
        </div>
        <div class="sova-pix-stat-pill is-lvl">
          <i class="fa-solid fa-star"></i>
          <span>Niv. ${lvl} · ${esc(subLabel)}</span>
        </div>
      </div>
      <nav class="sova-pix-tabs">
        <button type="button" class="sova-pix-tab ${this.activeTab === "gacha" ? "is-active" : ""}" data-pixel-tab="gacha">🎰 Gacha</button>
        <button type="button" class="sova-pix-tab ${this.activeTab === "field" ? "is-active" : ""}" data-pixel-tab="field">⚔️ Terrain (${activeTokens.length})</button>
        <button type="button" class="sova-pix-tab ${this.activeTab === "fusion" ? "is-active" : ""}" data-pixel-tab="fusion">🧬 Fusion &amp; Réserve (${state.reserve.length})</button>
        <button type="button" class="sova-pix-tab ${this.activeTab === "dex" ? "is-active" : ""}" data-pixel-tab="dex">📖 Pixel-Dex (${state.dex.length}/${PIXEL_MONSTER_CATALOG.length})</button>
      </nav>
    `;

    let bodyHtml = "";

    // === TAB 1: GACHA ===
    if (this.activeTab === "gacha") {
      const canMulti = lvl >= 5;
      const canGuarLeg = sub === "gacha-roller" && lvl >= 15 && !state.guaranteedLegUsed;
      const canAdmin = lvl >= 20;
      const activeBanner = state.banner || "all";

      const bannerButtons = ["monsters", "heroes", "all"].map((bk) => {
        const bm = BANNER_META[bk];
        const countIn = bk === "all" ? PIXEL_MONSTER_CATALOG.length : PIXEL_MONSTER_CATALOG.filter((m) => m.banner === bk).length;
        return `
          <button type="button" class="sova-pix-banner-choice ${activeBanner === bk ? "is-selected" : ""}" data-pixel-banner="${bk}" title="${esc(bm.desc)}">
            <span class="sova-pix-bc-title">${bm.icon} ${esc(bm.label)}</span>
            <span class="sova-pix-bc-count">${countIn} unités</span>
          </button>
        `;
      }).join("");

      bodyHtml = `
        <div class="sova-pix-panel">
          <div class="sova-pix-banner-picker">${bannerButtons}</div>
          <div class="sova-pix-rates-bar">
            <span class="sova-pix-rate is-common">Commun ${rates.common}%</span>
            <span class="sova-pix-rate is-rare">Rare ${rates.rare}%</span>
            <span class="sova-pix-rate is-epic">${rates.canEpic ? `Épique ${rates.epic}%` : "🔒 Épique (Niv. 5)"}</span>
            <span class="sova-pix-rate is-legendary">${rates.canLegendary ? `Légendaire ${rates.legendary}%` : "🔒 Légendaire (Niv. 9)"}</span>
          </div>

          <div class="sova-pix-pity-grid">
            <div class="sova-pix-pity-box">
              <span>Pitié Rare+ : <strong>${state.pity.rare} / ${rates.pityRareMax}</strong></span>
              <div class="sova-pix-bar"><div style="width:${Math.min(100, Math.round((state.pity.rare / rates.pityRareMax) * 100))}%;background:#38bdf8;"></div></div>
            </div>
            <div class="sova-pix-pity-box">
              <span>Pitié Épique+ : <strong>${rates.canEpic ? `${state.pity.epic} / ${rates.pityEpicMax}` : "Niv. 5"}</strong></span>
              <div class="sova-pix-bar"><div style="width:${rates.canEpic ? Math.min(100, Math.round((state.pity.epic / rates.pityEpicMax) * 100)) : 0}%;background:#c084fc;"></div></div>
            </div>
            <div class="sova-pix-pity-box">
              <span>Pitié Légendaire : <strong>${rates.canLegendary ? `${state.pity.legendary} / ${rates.pityLegMax}` : "Niv. 9"}</strong></span>
              <div class="sova-pix-bar"><div style="width:${rates.canLegendary ? Math.min(100, Math.round((state.pity.legendary / rates.pityLegMax) * 100)) : 0}%;background:#facc15;"></div></div>
            </div>
          </div>

          <div class="sova-pix-cta-grid">
            <button type="button" class="sova-card-btn sova-pix-bigbtn is-pull1" data-pixel-ui="pull1">
              <i class="fa-solid fa-dice"></i> Tirage Simple <span>(1 Pixel)</span>
            </button>
            <button type="button" class="sova-card-btn sova-pix-bigbtn is-pull3" data-pixel-ui="pull3" ${canMulti ? "" : 'disabled title="Débloqué au niveau 5"'}>
              <i class="fa-solid fa-burst"></i> ${canMulti ? "Multi-Tirage ×3" : "🔒 Multi-Tirage ×3 (Niv. 5)"} <span>(3 Pixels · Rare+ garanti)</span>
            </button>
            ${sub === "gacha-roller" && lvl >= 15 ? `
              <button type="button" class="sova-card-btn sova-pix-bigbtn is-legend" data-pixel-ui="pullLeg" ${canGuarLeg ? "" : "disabled"}>
                <i class="fa-solid fa-crown"></i> ${canGuarLeg ? "Bannière Légendaire Garantie (1 Pixel)" : "✓ Bannière Garantie utilisée (1/RL)"}
              </button>
            ` : ""}
            ${canAdmin ? `
              <button type="button" class="sova-card-btn sova-pix-bigbtn is-admin" data-pixel-ui="toggleAdmin">
                <i class="fa-solid fa-terminal"></i> ${state.adminActive ? "⚡ Désactiver Mode Admin 64-Bit" : "👑 Activer Mode Admin 64-Bit (Niv. 20)"}
              </button>
            ` : ""}
          </div>

          <p class="sova-pix-hint">
            <i class="fa-solid fa-circle-info"></i>
            Total tirages : <strong>${state.pity.totalPulls}</strong>. Les monstres invoqués apparaissent automatiquement près de ton token avec leur animation pixel-art et entrent en Combat juste après toi. Si le terrain est plein, ils vont dans ta <strong>Réserve</strong> prêts à fusionner !
          </p>
        </div>
      `;
    }

    // === TAB 2: FIELD & GLITCHS ===
    if (this.activeTab === "field") {
      const canGlitch = lvl >= 2;
      const canDetonate = sub === "glitch-hacker" && lvl >= 7;
      const canSwap = lvl >= 13;
      const canClone = sub === "fusion-architect" && lvl >= 10 && !state.cloneUsed;

      if (!activeTokens.length) {
        bodyHtml = `<div class="sova-pix-panel"><p class="sova-pix-empty">Aucun monstre pixelisé actif sur cette scène. Lance un <strong>Tirage Gacha</strong> ou déploie un monstre de ta Réserve !</p></div>`;
      } else {
        const cards = activeTokens.map((tok) => {
          const meta = tok.getFlag(MODULE_ID, SUMMON_FLAG) || {};
          const mon = CATALOG_BY_SLUG.get(meta.slug);
          if (!mon) return "";
          const rm = RARITY_META[mon.rarity];
          const star = Number(meta.star) || 1;
          const glitches = Array.isArray(meta.glitches) ? meta.glitches : [];
          const hp = Number(tok.actor?.system?.attributes?.hp?.value) || 0;
          const maxHp = Number(tok.actor?.system?.attributes?.hp?.max) || 1;
          const ac = Number(tok.actor?.system?.attributes?.ac?.value) || 10;
          const crashRisk = Math.min(12, 1 + glitches.length);
          const glitchNames = glitches.map((id) => ALL_GLITCH_MAP.get(id)?.name || id);

          return `
            <div class="sova-pix-unit-card is-${mon.rarity}">
              <img class="sova-pix-unit-img" src="${esc(mon.portrait)}" alt="" />
              <div class="sova-pix-unit-body">
                <div class="sova-pix-unit-head">
                  <strong style="color:${rm.color};">${starString(star)} ${esc(mon.name)}</strong>
                  <span class="sova-pix-pill is-stat">PV ${hp}/${maxHp} · CA ${ac}</span>
                </div>
                <div class="sova-pix-unit-meta">
                  <span>${esc(rm.label)} · ${esc(mon.role)}</span>
                  ${glitches.length ? `<span class="sova-pix-pill is-glitch">⚡ Glitchs ×${glitches.length} (BSOD ≤ ${crashRisk})</span>` : ""}
                </div>
                ${glitchNames.length ? `<div class="sova-pix-glitch-tags">${glitchNames.map((n) => `<span>${esc(n)}</span>`).join("")}</div>` : ""}
                <div class="sova-pix-unit-actions">
                  <button type="button" class="sova-card-btn" data-pixel-ui="glitch" data-token-id="${esc(tok.id)}" ${canGlitch ? "" : "disabled"}>
                    <i class="fa-solid fa-bolt"></i> Glitch (1P)
                  </button>
                  ${canDetonate ? `<button type="button" class="sova-card-btn is-danger" data-pixel-ui="bsod" data-token-id="${esc(tok.id)}"><i class="fa-solid fa-bomb"></i> BSOD</button>` : ""}
                  ${canSwap ? `<button type="button" class="sova-card-btn" data-pixel-ui="swap" data-token-id="${esc(tok.id)}"><i class="fa-solid fa-repeat"></i> Swap (1P)</button>` : ""}
                  ${canClone && star <= 2 ? `<button type="button" class="sova-card-btn" data-pixel-ui="clone" data-token-id="${esc(tok.id)}"><i class="fa-solid fa-clone"></i> Cloner (2P)</button>` : ""}
                  <button type="button" class="sova-card-btn" data-pixel-ui="store" data-token-id="${esc(tok.id)}" title="Ranger en Réserve">
                    <i class="fa-solid fa-box-archive"></i> Réserve
                  </button>
                  <button type="button" class="sova-card-btn is-danger" data-pixel-ui="dismiss" data-token-id="${esc(tok.id)}" title="Désinvoquer (+1 Pixel)">
                    <i class="fa-solid fa-recycle"></i> Recycler
                  </button>
                </div>
              </div>
            </div>
          `;
        }).join("");
        bodyHtml = `<div class="sova-pix-panel sova-pix-unit-list">${cards}</div>`;
      }
    }

    // === TAB 3: FUSION & RESERVE ===
    if (this.activeTab === "fusion") {
      const canFuse = lvl >= 2;
      const maxStar = (sub === "fusion-architect" && lvl >= 15) ? 4 : 3;
      const fuseCost = (sub === "fusion-architect" && lvl >= 3) ? 0 : 1;

      // Count duplicates across field + reserve
      const dupCounts = new Map();
      const addCount = (slug, star) => {
        if (star >= maxStar) return;
        const key = `${slug}::${star}`;
        dupCounts.set(key, (dupCounts.get(key) || 0) + 1);
      };
      for (const t of activeTokens) {
        const f = t.getFlag(MODULE_ID, SUMMON_FLAG);
        if (f?.slug) addCount(f.slug, Number(f.star) || 1);
      }
      for (const r of state.reserve) addCount(r.slug, Number(r.star) || 1);

      const dupButtons = [];
      for (const [key, cnt] of dupCounts.entries()) {
        if (cnt < 2) continue;
        const [slug, sStr] = key.split("::");
        const star = Number(sStr);
        const mon = CATALOG_BY_SLUG.get(slug);
        if (!mon) continue;
        dupButtons.push(`
          <button type="button" class="sova-card-btn sova-pix-fuse-btn is-${mon.rarity}" data-pixel-ui="fuseDup" data-slug="${esc(slug)}" data-star="${star}" ${canFuse ? "" : "disabled"}>
            <img src="${esc(mon.portrait)}" alt="" />
            <span><strong>${esc(mon.name)}</strong><br>2× ${starString(star)} → ${starString(star + 1)} (${fuseCost}P)</span>
          </button>
        `);
      }

      // Count rarities for Tier Transmutation
      const rarCounts = { common: 0, rare: 0, epic: 0, legendary: 0 };
      for (const t of activeTokens) {
        const r = t.getFlag(MODULE_ID, SUMMON_FLAG)?.rarity;
        if (r && rarCounts[r] != null) rarCounts[r]++;
      }
      for (const r of state.reserve) {
        const rar = CATALOG_BY_SLUG.get(r.slug)?.rarity;
        if (rar && rarCounts[rar] != null) rarCounts[rar]++;
      }

      const transConfigs = [
        { from: "common", to: "rare", minLvl: 2 },
        { from: "rare", to: "epic", minLvl: 3 },
        { from: "epic", to: "legendary", minLvl: sub === "fusion-architect" ? 6 : 7 }
      ];
      const transHtml = transConfigs.map((tc) => {
        const unlocked = lvl >= tc.minLvl;
        const enough = rarCounts[tc.from] >= 2;
        return `
          <button type="button" class="sova-card-btn sova-pix-trans-btn is-${tc.to}" data-pixel-ui="transmute" data-rarity="${tc.from}" ${(unlocked && enough) ? "" : "disabled"}>
            🔮 2× ${RARITY_META[tc.from].label} (${rarCounts[tc.from]}) → <strong>${RARITY_META[tc.to].label}</strong>
            ${unlocked ? `(${fuseCost}P)` : `🔒 Niv. ${tc.minLvl}`}
          </button>
        `;
      }).join("");

      const reserveCards = state.reserve.length
        ? state.reserve.map((r) => {
            const mon = CATALOG_BY_SLUG.get(r.slug);
            if (!mon) return "";
            const rm = RARITY_META[mon.rarity];
            return `
              <div class="sova-pix-res-row is-${mon.rarity}">
                <img src="${esc(mon.portrait)}" alt="" />
                <div class="sova-pix-res-info">
                  <strong style="color:${rm.color};">${starString(r.star || 1)} ${esc(mon.name)}</strong>
                  <span>${esc(rm.label)} · ${esc(mon.role)}</span>
                </div>
                <div class="sova-pix-res-btns">
                  <button type="button" class="sova-card-btn" data-pixel-ui="deploy" data-uid="${esc(r.uid)}" ${activeTokens.length < fieldLimit ? "" : 'disabled title="Terrain plein"'}>
                    <i class="fa-solid fa-play"></i> Déployer
                  </button>
                  <button type="button" class="sova-card-btn is-danger" data-pixel-ui="recycleRes" data-uid="${esc(r.uid)}" title="Recycler (+1 Pixel)">
                    <i class="fa-solid fa-recycle"></i>
                  </button>
                </div>
              </div>
            `;
          }).join("")
        : `<p class="sova-pix-empty">Ta Réserve Pixel-Dex est vide (capacité : ${reserveLimit}).</p>`;

      bodyHtml = `
        <div class="sova-pix-panel">
          <div class="sova-pix-section-title">🌟 Fusions de Doublons disponibles (${dupButtons.length})</div>
          <div class="sova-pix-fuse-grid">
            ${dupButtons.length ? dupButtons.join("") : `<p class="sova-pix-empty">Obtiens 2 exemplaires identiques (terrain ou réserve) pour les fusionner en ★★ / ★★★ !</p>`}
          </div>

          <div class="sova-pix-section-title">🔮 Transmutation de Tier (2 monstres → Tier supérieur)</div>
          <div class="sova-pix-trans-grid">${transHtml}</div>

          <div class="sova-pix-section-title">📦 Réserve Pixel-Dex (${state.reserve.length} / ${reserveLimit})</div>
          <div class="sova-pix-res-list">${reserveCards}</div>
        </div>
      `;
    }

    // === TAB 4: PIXEL-DEX ===
    if (this.activeTab === "dex") {
      const dexPool = this.dexFilter === "all"
        ? PIXEL_MONSTER_CATALOG
        : PIXEL_MONSTER_CATALOG.filter((m) => m.banner === this.dexFilter);
      const filterBar = `
        <div class="sova-pix-dex-filters">
          <button type="button" class="sova-pix-tab ${this.dexFilter === "all" ? "is-active" : ""}" data-pixel-dexfilter="all">🌀 Tous (${PIXEL_MONSTER_CATALOG.length})</button>
          <button type="button" class="sova-pix-tab ${this.dexFilter === "monsters" ? "is-active" : ""}" data-pixel-dexfilter="monsters">🐉 Monstres (${PIXEL_MONSTER_CATALOG.filter((m) => m.banner === "monsters").length})</button>
          <button type="button" class="sova-pix-tab ${this.dexFilter === "heroes" ? "is-active" : ""}" data-pixel-dexfilter="heroes">👑 Héros &amp; Déesses (${PIXEL_MONSTER_CATALOG.filter((m) => m.banner === "heroes").length})</button>
        </div>
      `;
      const groups = ["common", "rare", "epic", "legendary"].map((rar) => {
        const rm = RARITY_META[rar];
        const list = dexPool.filter((m) => m.rarity === rar);
        const cards = list.map((m) => {
          const seen = state.dex.includes(m.slug);
          return `
            <div class="sova-pix-dex-card is-${rar} ${seen ? "is-seen" : "is-unseen"}">
              <img src="${esc(m.portrait)}" alt="" />
              <div class="sova-pix-dex-name">${esc(m.name)}</div>
              <div class="sova-pix-dex-role">${esc(m.role)} · FP ${m.cr}</div>
            </div>
          `;
        }).join("");
        return `
          <div class="sova-pix-section-title" style="color:${rm.color};">${rm.label} (${list.filter((m) => state.dex.includes(m.slug)).length}/${list.length})</div>
          <div class="sova-pix-dex-grid">${cards}</div>
        `;
      }).join("");
      bodyHtml = `<div class="sova-pix-panel sova-pix-dex-wrap">${filterBar}${groups}</div>`;
    }

    root.innerHTML = `${headerHtml}${bodyHtml}`;
    this._bindEvents(root);
  }

  _bindEvents(root) {
    root.querySelectorAll("[data-pixel-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.activeTab = btn.dataset.pixelTab;
        this.render({ force: true });
      });
    });

    root.querySelectorAll("[data-pixel-banner]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const nextBanner = btn.dataset.pixelBanner;
        if (!["monsters", "heroes", "all"].includes(nextBanner)) return;
        const st = getPixelState(this.actor);
        st.banner = nextBanner;
        await savePixelState(this.actor, st);
        this.render({ force: true });
      });
    });

    root.querySelectorAll("[data-pixel-dexfilter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.dexFilter = btn.dataset.pixelDexfilter;
        this.render({ force: true });
      });
    });

    root.querySelectorAll("[data-pixel-ui]").forEach((btn) => {
      btn.addEventListener("click", async (ev) => {
        ev.preventDefault();
        const act = btn.dataset.pixelUi;
        btn.disabled = true;
        try {
          if (act === "pull1") {
            await executeGachaPull(this.actor, { count: 1 });
          } else if (act === "pull3") {
            await executeGachaPull(this.actor, { count: 3 });
          } else if (act === "pullLeg") {
            await executeGachaPull(this.actor, { count: 1, forceLegendary: true });
          } else if (act === "toggleAdmin") {
            await executeAdminMode(this.actor);
          } else if (act === "glitch") {
            await executeGlitchInjection(this.actor, btn.dataset.tokenId);
          } else if (act === "bsod") {
            await executeGlitchInjection(this.actor, btn.dataset.tokenId, { forceBsod: true });
          } else if (act === "swap") {
            await this._handleSwap(btn.dataset.tokenId);
          } else if (act === "clone") {
            await this._handleClone(btn.dataset.tokenId);
          } else if (act === "store") {
            await this._handleStoreToken(btn.dataset.tokenId);
          } else if (act === "dismiss") {
            await this._handleDismissToken(btn.dataset.tokenId);
          } else if (act === "deploy") {
            await this._handleDeployReserve(btn.dataset.uid);
          } else if (act === "recycleRes") {
            await this._handleRecycleReserve(btn.dataset.uid);
          } else if (act === "fuseDup") {
            await executeDuplicateFusion(this.actor, btn.dataset.slug, Number(btn.dataset.star) || 1);
          } else if (act === "transmute") {
            await executeTierTransmutation(this.actor, btn.dataset.rarity);
          }
        } finally {
          setTimeout(() => this.render({ force: true }), 180);
        }
      });
    });
  }

  async _handleSwap(tokenId) {
    const casterTok = this.actor.getActiveTokens?.(true, true)?.[0];
    if (!casterTok) {
      ui.notifications?.warn("Sova's Bags | Ton personnage doit avoir un token sur la scène pour utiliser Swap de Matrice.");
      return;
    }
    const res = getPixelsResource(this.actor);
    if (res.feat && res.value < 1) {
      ui.notifications?.warn("Sova's Bags | Il faut 1 Pixel pour Swap de Matrice.");
      return;
    }
    await adjustPixels(this.actor, -1);
    await executeGmOp("swapPositions", { ownerUuid: this.actor.uuid, tokenAId: casterTok.id, tokenBId: tokenId });
    playPixelmancerVfx(casterTok, "swap-matrix", { title: "🔄 SWAP DE MATRICE !", subtitle: "Coordonnées échangées instantanément !" });
  }

  async _handleClone(tokenId) {
    const tokDoc = canvas?.scene?.tokens?.get(tokenId);
    if (!tokDoc) return;
    const meta = tokDoc.getFlag(MODULE_ID, SUMMON_FLAG);
    if (!meta) return;
    const res = getPixelsResource(this.actor);
    if (res.feat && res.value < 2) {
      ui.notifications?.warn("Sova's Bags | Il faut 2 Pixels pour Réplication.");
      return;
    }
    await adjustPixels(this.actor, -2);
    const state = getPixelState(this.actor);
    state.cloneUsed = true;
    const limit = getActiveSummonLimit(this.actor);
    if (getActivePixelTokens(this.actor).length < limit) {
      await executeGmOp("spawn", { ownerUuid: this.actor.uuid, slug: meta.slug, star: meta.star || 1, glitches: [] });
    } else {
      state.reserve.push({ uid: foundry.utils.randomID(), slug: meta.slug, star: meta.star || 1, glitches: [] });
    }
    await savePixelState(this.actor, state);
    const mon = CATALOG_BY_SLUG.get(meta.slug);
    playPixelmancerVfx(tokDoc.object, "fusion-upgrade", {
      title: `🧬 RÉPLICATION — ${mon?.name || tokDoc.name}`,
      subtitle: "Clone matérialisé prêt au combat ou à la fusion !",
      portrait: mon?.portrait || ""
    });
  }

  async _handleStoreToken(tokenId) {
    const tokDoc = canvas?.scene?.tokens?.get(tokenId);
    if (!tokDoc) return;
    const meta = tokDoc.getFlag(MODULE_ID, SUMMON_FLAG);
    if (!meta) return;
    const state = getPixelState(this.actor);
    const maxRes = getReserveLimit(this.actor);
    if (state.reserve.length >= maxRes) {
      ui.notifications?.warn(`Sova's Bags | Réserve pleine (${maxRes}/${maxRes}).`);
      return;
    }
    state.reserve.push({
      uid: foundry.utils.randomID(),
      slug: meta.slug,
      star: Number(meta.star) || 1,
      glitches: Array.isArray(meta.glitches) ? [...meta.glitches] : []
    });
    await savePixelState(this.actor, state);
    await executeGmOp("deleteTokens", { ownerUuid: this.actor.uuid, tokenIds: [tokenId] });
    ui.notifications?.info(`${tokDoc.name} rangé dans la Réserve Pixel-Dex.`);
  }

  async _handleDismissToken(tokenId) {
    const tokDoc = canvas?.scene?.tokens?.get(tokenId);
    if (!tokDoc) return;
    const meta = tokDoc.getFlag(MODULE_ID, SUMMON_FLAG) || {};
    const lvl = getPixelmancerLevel(this.actor);
    const refund = (lvl >= 6 && (meta.tier || 1) >= 3) ? 2 : 1;
    await executeGmOp("deleteTokens", { ownerUuid: this.actor.uuid, tokenIds: [tokenId] });
    await adjustPixels(this.actor, refund);
    ui.notifications?.info(`${tokDoc.name} recyclé (+${refund} Pixel${refund > 1 ? "s" : ""}).`);
  }

  async _handleDeployReserve(uid) {
    const state = getPixelState(this.actor);
    const entry = state.reserve.find((r) => r.uid === uid);
    if (!entry) return;
    if (getActivePixelTokens(this.actor).length >= getActiveSummonLimit(this.actor)) {
      ui.notifications?.warn("Sova's Bags | Limite de monstres actifs sur le terrain atteinte !");
      return;
    }
    state.reserve = state.reserve.filter((r) => r.uid !== uid);
    await savePixelState(this.actor, state);
    await executeGmOp("spawn", {
      ownerUuid: this.actor.uuid,
      slug: entry.slug,
      star: entry.star || 1,
      glitches: entry.glitches || []
    });
    const mon = CATALOG_BY_SLUG.get(entry.slug);
    if (mon) {
      playPixelmancerVfx(this.actor.getActiveTokens?.(true, true)?.[0] || null, `gacha-${mon.rarity}`, {
        title: `⚡ DÉPLOIEMENT — ${starString(entry.star || 1)} ${mon.name}`,
        subtitle: "Déployé depuis la Réserve Pixel-Dex !",
        portrait: mon.portrait,
        rarity: mon.rarity
      });
    }
  }

  async _handleRecycleReserve(uid) {
    const state = getPixelState(this.actor);
    const entry = state.reserve.find((r) => r.uid === uid);
    if (!entry) return;
    state.reserve = state.reserve.filter((r) => r.uid !== uid);
    await savePixelState(this.actor, state);
    await adjustPixels(this.actor, 1);
    ui.notifications?.info("Monstre recyclé depuis la Réserve (+1 Pixel).");
  }
}

const openTerminals = new Map();

export function openPixelTerminal(actor, { tab = "gacha" } = {}) {
  const resolved = actor || canvas.tokens?.controlled?.[0]?.actor || game.user?.character || null;
  if (!resolved) {
    ui.notifications?.warn("Sova's Bags | Sélectionne un personnage Pixélomancien pour ouvrir le Terminal.");
    return null;
  }
  const existing = openTerminals.get(resolved.id);
  if (existing && existing.rendered) {
    existing.activeTab = tab;
    existing.render({ force: true });
    existing.bringToFront?.();
    return existing;
  }
  const app = new SovaPixelTerminalApp(resolved, { tab });
  openTerminals.set(resolved.id, app);
  app.render({ force: true });
  return app;
}

export function attachPixelmancerChatListeners(rootEl) {
  if (!rootEl) return;
  rootEl.querySelectorAll('[data-pixel-action="openTerminal"]').forEach((btn) => {
    if (btn.dataset.sovaPixBound) return;
    btn.dataset.sovaPixBound = "1";
    btn.addEventListener("click", async (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      const actor = btn.dataset.actorUuid ? await fromUuid(btn.dataset.actorUuid).catch(() => null) : null;
      openPixelTerminal(actor);
    });
  });
}

export function registerPixelmancerAutomation() {
  // 1. GM Socket Relay for player summon/upgrade/swap/delete operations
  game.socket?.on(SOCKET_NAME, async (msg) => {
    if (msg?.type !== "pixelmancer-gm-op") return;
    if (!isResponsibleGM()) return;
    const result = await handleGmOp(msg.op, msg.payload || {});
    game.socket?.emit(SOCKET_NAME, {
      type: "pixelmancer-gm-reply",
      reqId: msg.reqId,
      result
    });
  });

  // 2. Open Terminal automatically when using Pixélomancien class features
  Hooks.on("dnd5e.postUseActivity", (activity) => {
    const item = activity?.item;
    const actor = activity?.actor;
    if (!item || !actor) return;
    const id = String(item.system?.identifier || "").toLowerCase();
    const nameLower = String(item.name || "").trim().toLowerCase();

    if (id === "tirage-gacha" || id === "multi-tirage" || nameLower.startsWith("tirage gacha") || nameLower.startsWith("multi-tirage")) {
      openPixelTerminal(actor, { tab: "gacha" });
    } else if (id === "synthese-fusion" || nameLower.startsWith("synthèse & fusion")) {
      openPixelTerminal(actor, { tab: "fusion" });
    } else if (id === "injection-glitch" || id === "swap-matrice" || nameLower.startsWith("injection de glitch") || nameLower.startsWith("swap de matrice")) {
      openPixelTerminal(actor, { tab: "field" });
    } else if (id === "mode-administrateur" || nameLower.startsWith("mode administrateur")) {
      void executeAdminMode(actor);
    }
  });

  // 3. Reset per-rest flags on Short / Long Rest
  Hooks.on("dnd5e.restCompleted", async (actor, result) => {
    if (!actor || !isPixelmancer(actor)) return;
    if (!actor.isOwner && !game.user?.isGM) return;
    const state = getPixelState(actor);
    state.rerollUsed = false;
    state.cloneUsed = false;
    if (result?.longRest) {
      state.guaranteedLegUsed = false;
      state.adminActive = false;
    }
    await savePixelState(actor, state);
  });

  // 4. Inject quick "Terminal Pixel" button on Pixélomancien character sheet headers
  const injectSheetBtn = (app, html) => {
    const actor = app?.actor ?? app?.document;
    if (!actor || actor.type !== "character" || !isPixelmancer(actor)) return;
    const root = html instanceof HTMLElement ? html : html?.[0];
    if (!root) return;
    const header = root.querySelector(".window-header, header.sheet-header");
    if (!header || header.querySelector(".sova-pix-header-btn")) return;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "header-control sova-pix-header-btn";
    btn.title = "Ouvrir le Terminal Pixélomancien";
    btn.innerHTML = `<i class="fa-solid fa-gamepad"></i> <span>Pixel</span>`;
    btn.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      openPixelTerminal(actor);
    });
    const closeBtn = header.querySelector('[data-action="close"], .close');
    if (closeBtn) header.insertBefore(btn, closeBtn);
    else header.appendChild(btn);
  };
  Hooks.on("renderActorSheetV2", injectSheetBtn);
  Hooks.on("renderCharacterActorSheet", injectSheetBtn);

  // 5. Auto-refresh open Terminals when scene tokens change
  const refreshTerminals = () => {
    for (const app of openTerminals.values()) {
      if (app?.rendered) app.render({ force: true });
    }
  };
  Hooks.on("createToken", refreshTerminals);
  Hooks.on("deleteToken", refreshTerminals);
}
