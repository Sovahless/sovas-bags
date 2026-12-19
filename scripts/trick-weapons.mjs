/**
 * Sova's Bags — Custom Steinhardt Trick Weapon Automation (Foundry v14 / dnd5e 6.1.2+)
 *
 * Handles "Serment Solaire":
 * - Forme Masse (no `rch` property): offers a live Weapon Mastery selector (`Sap` or `Push`)
 *   inside the dnd5e Attack Roll configuration dialog and remembers the last chosen mastery.
 * - Transformation (`sgeh-monkeydm-transform`): plays a subtle golden solar/mechanical glint VFX.
 */

const MODULE_ID = "sovas-bags";
const SERMENT_SOLAIRE_ID = "serment-solaire";

function isSermentSolaire(item) {
  if (!item || item.type !== "weapon") return false;
  return (
    item.system?.identifier === SERMENT_SOLAIRE_ID ||
    item.flags?.[MODULE_ID]?.trickWeapon === SERMENT_SOLAIRE_ID ||
    item.name?.trim().toLowerCase().startsWith("serment solaire")
  );
}

function isMaceForm(item) {
  const props = item?.system?.properties;
  if (!props) return true;
  if (typeof props.has === "function") return !props.has("rch");
  if (Array.isArray(props)) return !props.includes("rch");
  return true;
}

function getMasteryLabel(key) {
  const cfg = globalThis.CONFIG?.DND5E?.weaponMasteries?.[key]?.label;
  if (cfg) return cfg;
  return key === "push" ? "Push" : "Sap";
}

async function checkAssetSrc(path) {
  if (!path) return false;
  const fn = globalThis.foundry?.utils?.srcExists ?? globalThis.srcExists;
  return typeof fn === "function" ? fn(path) : false;
}

async function playSermentTransformVfx(actor) {
  const token =
    actor?.getActiveTokens?.(true, true)?.[0] ||
    globalThis.canvas?.tokens?.controlled?.[0] ||
    null;
  const center = token
    ? (token.getCenterPoint?.() || token.center || { x: token.x, y: token.y })
    : null;
  if (center && typeof globalThis.canvas?.ping === "function") {
    globalThis.canvas.ping(center, { color: 0xf59e0b, size: 95, duration: 900 });
  }

  if (token && typeof globalThis.Sequence !== "undefined") {
    try {
      const seq = new globalThis.Sequence();
      const glint = "modules/jb2a_patreon/Library/Generic/Particles/ParticleBurstCircle01_01_Regular_Yellow_600x600.webm";
      if (await checkAssetSrc(glint)) {
        seq.effect()
          .file(glint)
          .atLocation(token)
          .scaleToObject(1.6)
          .fadeIn(80)
          .fadeOut(280);
        await seq.play();
      }
    } catch (err) {
      console.warn("Sova's Bags | Serment Solaire transform VFX skipped:", err);
    }
  }
}

export function registerTrickWeaponAutomation() {
  Hooks.on("dnd5e.preRollAttack", (rollConfig, dialogConfig) => {
    const item = rollConfig?.subject?.item;
    if (!isSermentSolaire(item) || !isMaceForm(item)) return;

    const flexList = item.flags?.[MODULE_ID]?.flexibleMaceMasteries;
    const allowed = Array.isArray(flexList) && flexList.length ? flexList : ["sap", "push"];
    const preferred =
      item.getFlag?.(MODULE_ID, "preferredMaceMastery") ||
      (allowed.includes(item.system?.mastery) ? item.system.mastery : allowed[0]);

    rollConfig.mastery = preferred;

    const options = dialogConfig?.options;
    if (!options) return;

    const existing = Array.isArray(options.masteryOptions) ? options.masteryOptions : [];
    const byVal = new Map();
    for (const key of allowed) {
      byVal.set(key, {
        value: key,
        label: getMasteryLabel(key),
        selected: key === preferred
      });
    }
    for (const opt of existing) {
      if (!opt?.value || byVal.has(opt.value)) continue;
      byVal.set(opt.value, { ...opt, selected: opt.value === preferred });
    }
    options.masteryOptions = Array.from(byVal.values());
  });

  Hooks.on("dnd5e.rollAttack", async (rolls, data) => {
    const item = data?.subject?.item;
    if (!isSermentSolaire(item) || !isMaceForm(item)) return;
    if (!item.isOwner || item.inCompendium) return;

    const chosen = rolls?.[0]?.options?.mastery;
    if (chosen !== "sap" && chosen !== "push") return;

    const prevPref = item.getFlag?.(MODULE_ID, "preferredMaceMastery");
    const updates = {};
    if (prevPref !== chosen) updates[`flags.${MODULE_ID}.preferredMaceMastery`] = chosen;
    if (item.system?.mastery !== chosen) updates["system.mastery"] = chosen;
    if (Object.keys(updates).length) {
      await item.update(updates).catch(() => {});
    }
  });

  Hooks.on("dnd5e.postUseActivity", (activity) => {
    const item = activity?.item;
    if (!isSermentSolaire(item)) return;
    if (activity?.type !== "sgeh-monkeydm-transform") return;
    playSermentTransformVfx(activity.actor);
  });
}
