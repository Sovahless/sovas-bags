/**
 * Sova's Bags — Complete Oathbreaker Paladin Subclass Automation (Foundry v14.371 / dnd5e 6.1.2+ / Midi-QoL v14+)
 *
 * Automates all Oathbreaker features and summoned companions seamlessly:
 * 1. Channel Divinity Cross-Version Resolution (`dnd5e.preUseActivity`):
 *    - Works natively with 2024 Paladin (`feat:channel-divinity-paladin`) AND automatically falls back to legacy
 *      2014 Paladin (`channel-divinity`) or item ID if needed so Conjure Undead & Dreadful Aspect never fail consumption.
 * 2. Conjure Undead:
 *    - Automatically dismisses previous Conjure Undead tokens from the same Paladin ("or until you use this feature again"),
 *      also cleaning them up after 10 rounds (1 minute) in combat or upon Short/Long Rest.
 *    - Ensures friendly disposition, falls back gracefully to core icons if `dnd-monster-manual` is inactive,
 *      and automatically adds summoned Skeletons/Zombies to active Combat immediately after the Paladin's initiative!
 *    - Automates Zombie `Undead Fortitude` (1-click CON save DC 5 + damage taken to drop to 1 HP unless Radiant/Crit).
 * 3. Dreadful Aspect:
 *    - Posts a 1-click chain prompt immediately after an Oathbreaker casts `Divine Smite` while Channel Divinity is available.
 *    - Stamps applied Frightened effects with the Oathbreaker's UUID & Spell Save DC.
 *    - Automatically posts a 1-click end-of-turn Wisdom repeat save card that removes Frightened on success.
 * 4. Aura of Hate:
 *    - Dynamically tracks every Oathbreaker's Aura of Protection (`10 ft` at Lv 7–17, `30 ft` at Lv 18+) on the canvas:
 *      disables the Paladin's own Aura of Hate while Incapacitated, and automatically applies/updates/removes the
 *      non-stacking `+max(1, @abilities.cha.mod)` melee damage bonus on allied Fiends & Undead as tokens move!
 * 5. Dread Lord (Level 20 Capstone):
 *    - Automatically ends Dread Lord if the Paladin becomes Incapacitated or drops to 0 HP.
 *    - At the start of each combatant's turn, if the creature is Frightened of the Oathbreaker and within their
 *      Aura of Protection while Dread Lord is active, automatically rolls & applies `4d10` Psychic damage!
 */

export const MODULE_ID = "sovas-bags";
const SOCKET_NAME = `module.${MODULE_ID}`;

const CONJURE_ICON = "icons/magic/death/hand-dirt-undead-zombie.webp";
const DREADFUL_ICON = "icons/magic/control/fear-fright-monster-grin-red-orange.webp";
const AURA_HATE_ICON = "icons/magic/unholy/strike-body-life-soul-purple.webp";
const DREAD_LORD_ICON = "icons/magic/unholy/silhouette-evil-horned-giant.webp";
const UNDEAD_FORT_ICON = "icons/magic/death/skull-flames-white-blue.webp";

let _auraSyncTimer = null;

function isResponsibleGM() {
  if (!game?.user?.isGM) return false;
  const activeGM = game.users?.activeGM;
  return activeGM ? activeGM.id === game.user.id : true;
}

function isActorIncapacitated(actor) {
  if (!actor) return true;
  const hp = Number(actor.system?.attributes?.hp?.value ?? 1);
  if (hp <= 0) return true;
  const statuses = actor.statuses;
  if (!statuses) return false;
  return (
    statuses.has("incapacitated") ||
    statuses.has("unconscious") ||
    statuses.has("petrified") ||
    statuses.has("paralyzed") ||
    statuses.has("stunned") ||
    statuses.has("dead")
  );
}

export function getPaladinLevel(actor) {
  if (!actor) return 0;
  const pdn = actor.classes?.paladin?.system?.levels;
  if (Number.isFinite(Number(pdn)) && Number(pdn) > 0) return Number(pdn);
  const itemPdn = actor.items?.find(
    (i) => i.type === "class" && (i.system?.identifier === "paladin" || /paladin/i.test(i.name || ""))
  );
  if (itemPdn && Number.isFinite(Number(itemPdn.system?.levels))) return Number(itemPdn.system.levels);
  return Number(actor.system?.details?.level ?? 1);
}

export function getPaladinAuraRadius(paladin) {
  const lvl = getPaladinLevel(paladin);
  return lvl >= 18 ? 30 : 10;
}

function getPaladinSpellSaveDC(paladin) {
  const sysDc = Number(paladin?.system?.attributes?.spell?.dc);
  if (Number.isFinite(sysDc) && sysDc > 0) return sysDc;
  const prof = Number(paladin?.system?.attributes?.prof ?? 2);
  const cha = Number(paladin?.system?.abilities?.cha?.mod ?? 0);
  return 8 + prof + cha;
}

function hasFeature(actor, identifier, fallbackRegex = null) {
  if (!actor?.items) return false;
  return actor.items.some((item) => {
    if (item.system?.identifier === identifier) return true;
    if (fallbackRegex && fallbackRegex.test(item.name || "")) return true;
    return false;
  });
}

function findChannelDivinityItem(actor) {
  if (!actor?.items) return null;
  return (
    actor.items.find((i) => i.system?.identifier === "channel-divinity-paladin") ||
    actor.items.find((i) => i.system?.identifier === "channel-divinity") ||
    actor.items.find((i) => i.type === "feat" && /channel divinity|conduit divin/i.test(i.name || "") && Number(i.system?.uses?.max) > 0) ||
    null
  );
}

function getCreatureType(actor) {
  if (!actor) return "";
  const val = String(actor.system?.details?.type?.value || "").toLowerCase();
  if (val) return val;
  const raceType = String(actor.system?.details?.race?.system?.type?.value || "").toLowerCase();
  return raceType;
}

function getGridDistanceFeet(tokA, tokB) {
  const a = tokA?.object ?? tokA;
  const b = tokB?.object ?? tokB;
  if (!a || !b || !canvas?.grid) return Infinity;
  try {
    const ptA = a.center ?? a.getCenterPoint?.() ?? { x: a.x, y: a.y };
    const ptB = b.center ?? b.getCenterPoint?.() ?? { x: b.x, y: b.y };
    const measured = canvas.grid.measurePath?.([ptA, ptB]);
    if (Number.isFinite(measured?.distance)) return measured.distance;
  } catch {
    // Fallback Euclidean
  }
  return Infinity;
}

async function playOathbreakerGlow(tokenOrDoc, colorHex = 0x9333ea) {
  const token = tokenOrDoc?.object ?? tokenOrDoc;
  if (!token) return;
  if (typeof TokenMagic !== "undefined" && typeof TokenMagic.addUpdateFilters === "function") {
    try {
      const filterId = "sovasBagsOathbreakerGlow";
      await TokenMagic.addUpdateFilters(token, [{
        filterType: "glow",
        filterId,
        outerStrength: 4.2,
        innerStrength: 1.2,
        color: colorHex,
        quality: 0.5,
        padding: 10
      }]);
      setTimeout(() => {
        TokenMagic.deleteFilters(token, filterId)?.catch?.(() => {});
      }, 2400);
    } catch {
      // Ignore optional TokenMagic errors
    }
  }
}

function isDreadLordActive(paladin) {
  if (!paladin?.effects || isActorIncapacitated(paladin)) return false;
  return paladin.effects.some(
    (e) => !e.disabled && (e.flags?.[MODULE_ID]?.isDreadLordAura || e.name === "Dread Lord" || e.name === "Seigneur d'Effroi")
  );
}

function isFrightenedOfPaladin(actor, paladin) {
  if (!actor) return false;
  const hasFrightenedStatus = Boolean(actor.statuses?.has?.("frightened"));
  for (const eff of actor.effects ?? []) {
    if (eff.disabled) continue;
    const isFear =
      eff.statuses?.has?.("frightened") ||
      eff.flags?.[MODULE_ID]?.isOathbreakerFear ||
      eff.flags?.[MODULE_ID]?.isDreadfulAspectFear ||
      /frightened|effrayé|dreadful aspect|wrathful smite|fear/i.test(eff.name || "");
    if (!isFear) continue;
    const fearedBy = eff.flags?.[MODULE_ID]?.fearedByActorUuid;
    if (fearedBy && fearedBy === paladin.uuid) return true;
    if (eff.origin && String(eff.origin).startsWith(paladin.uuid)) return true;
  }
  // If the creature has the generic Frightened condition and no conflicting origin from another actor, count it if hostile
  if (hasFrightenedStatus) {
    const anyOtherOrigin = (actor.effects ?? []).some((e) => {
      if (e.disabled || !e.statuses?.has?.("frightened")) return false;
      const fb = e.flags?.[MODULE_ID]?.fearedByActorUuid;
      return fb && fb !== paladin.uuid;
    });
    if (!anyOtherOrigin) return true;
  }
  return false;
}

/**
 * Dynamically synchronize Aura of Hate across all tokens on the active scene.
 * - Disables/enables the Paladin's own `Aura of Hate (Self)` based on Incapacitated state.
 * - Applies/updates/removes non-stacking `Aura of Hate (Ally)` on allied Fiends & Undead within 10 ft (Lv 7–17) or 30 ft (Lv 18+).
 */
export async function syncOathbreakerAuras() {
  if (!isResponsibleGM() || !canvas?.scene) return;

  const sceneTokens = Array.from(canvas.scene.tokens ?? []);
  const activeOathbreakers = [];

  for (const tokDoc of sceneTokens) {
    const actor = tokDoc.actor;
    if (!actor || !hasFeature(actor, "aura-of-hate", /aura of hate|aura de haine/i)) continue;

    const incap = isActorIncapacitated(actor);

    // Toggle Paladin's own Aura of Hate (Self) effect if Incapacitated
    for (const eff of actor.effects ?? []) {
      if (eff.flags?.[MODULE_ID]?.isAuraOfHateSelf || eff.name === "Aura of Hate (Self)") {
        if (eff.disabled !== incap) {
          await eff.update({ disabled: incap }).catch(() => {});
        }
      }
    }

    if (!incap) {
      const chaBonus = Math.max(1, Number(actor.system?.abilities?.cha?.mod ?? 1));
      const radius = getPaladinAuraRadius(actor);
      activeOathbreakers.push({
        paladin: actor,
        tokenDoc: tokDoc,
        disposition: tokDoc.disposition,
        chaBonus,
        radius
      });
    }
  }

  // Evaluate all allied Fiends and Undead on the scene
  for (const tokDoc of sceneTokens) {
    const targetActor = tokDoc.actor;
    if (!targetActor) continue;

    // Skip the Paladin's own self effect (already handled by Aura of Hate (Self))
    const isSelfAuraHolder = hasFeature(targetActor, "aura-of-hate", /aura of hate|aura de haine/i);
    const cType = getCreatureType(targetActor);
    const isFiendOrUndead = cType === "fiend" || cType === "undead";

    let bestSource = null;
    if (!isSelfAuraHolder && isFiendOrUndead && (targetActor.system?.attributes?.hp?.value ?? 1) > 0) {
      for (const src of activeOathbreakers) {
        if (tokDoc.id === src.tokenDoc.id) continue;
        if (tokDoc.disposition !== src.disposition) continue;
        const dist = getGridDistanceFeet(src.tokenDoc, tokDoc);
        if (dist <= src.radius + 0.5) {
          if (!bestSource || src.chaBonus > bestSource.chaBonus) {
            bestSource = src;
          }
        }
      }
    }

    const existingAllyEff = (targetActor.effects ?? []).find(
      (e) => e.flags?.[MODULE_ID]?.isAuraOfHateAlly || e.name?.startsWith("Aura of Hate (+") || e.name === "Aura of Hate (Ally)"
    );

    if (bestSource) {
      const bonusStr = `+${bestSource.chaBonus}`;
      const desiredName = `Aura of Hate (+${bestSource.chaBonus} Melee)`;
      if (existingAllyEff) {
        const curVal = existingAllyEff.system?.changes?.[0]?.value;
        if (curVal !== bonusStr || existingAllyEff.disabled) {
          await existingAllyEff.update({
            name: desiredName,
            disabled: false,
            "system.changes": [
              { key: "system.rolls.damage.mwak.bonus", type: "add", value: bonusStr },
              { key: "system.rolls.damage.msak.bonus", type: "add", value: bonusStr }
            ],
            [`flags.${MODULE_ID}.auraPaladinUuid`]: bestSource.paladin.uuid
          }).catch(() => {});
        }
      } else {
        const effData = {
          _id: foundry.utils.randomID(),
          name: desiredName,
          type: "base",
          img: AURA_HATE_ICON,
          origin: bestSource.paladin.uuid,
          disabled: false,
          transfer: false,
          statuses: [],
          system: {
            changes: [
              { key: "system.rolls.damage.mwak.bonus", type: "add", value: bonusStr },
              { key: "system.rolls.damage.msak.bonus", type: "add", value: bonusStr }
            ]
          },
          description: `<p>Dans l'<em>Aura de Protection</em> de <strong>${foundry.utils.escapeHTML(bestSource.paladin.name)}</strong> : <code>${bonusStr}</code> aux jets de dégâts au corps à corps.</p>`,
          flags: {
            [MODULE_ID]: {
              isAuraOfHateAlly: true,
              auraPaladinUuid: bestSource.paladin.uuid
            }
          }
        };
        await targetActor.createEmbeddedDocuments("ActiveEffect", [effData]).catch(() => {});
      }
    } else if (existingAllyEff && existingAllyEff.flags?.[MODULE_ID]?.auraDynamic !== false) {
      await existingAllyEff.delete().catch(() => {});
    }
  }
}

export function scheduleAuraOfHateSync() {
  if (_auraSyncTimer) clearTimeout(_auraSyncTimer);
  _auraSyncTimer = setTimeout(() => {
    _auraSyncTimer = null;
    syncOathbreakerAuras();
  }, 120);
}

async function executeBestowManualAura({ paladinUuid, targetActorUuid }) {
  const paladin = paladinUuid ? await fromUuid(paladinUuid).catch(() => null) : null;
  const targetDoc = targetActorUuid ? await fromUuid(targetActorUuid).catch(() => null) : null;
  const targetActor = targetDoc?.actor ?? targetDoc;
  if (!paladin || !targetActor || !targetActor.isOwner) return;

  const chaBonus = Math.max(1, Number(paladin.system?.abilities?.cha?.mod ?? 1));
  const bonusStr = `+${chaBonus}`;
  const existing = (targetActor.effects ?? []).find(
    (e) => e.flags?.[MODULE_ID]?.isAuraOfHateAlly || e.name?.startsWith("Aura of Hate")
  );
  if (existing) {
    await existing.update({
      name: `Aura of Hate (+${chaBonus} Melee)`,
      disabled: false,
      "system.changes": [
        { key: "system.rolls.damage.mwak.bonus", type: "add", value: bonusStr },
        { key: "system.rolls.damage.msak.bonus", type: "add", value: bonusStr }
      ],
      [`flags.${MODULE_ID}.isAuraOfHateAlly`]: true,
      [`flags.${MODULE_ID}.auraDynamic`]: false
    }).catch(() => {});
  } else {
    await targetActor.createEmbeddedDocuments("ActiveEffect", [{
      _id: foundry.utils.randomID(),
      name: `Aura of Hate (+${chaBonus} Melee)`,
      type: "base",
      img: AURA_HATE_ICON,
      origin: paladin.uuid,
      disabled: false,
      transfer: false,
      statuses: [],
      system: {
        changes: [
          { key: "system.rolls.damage.mwak.bonus", type: "add", value: bonusStr },
          { key: "system.rolls.damage.msak.bonus", type: "add", value: bonusStr }
        ]
      },
      flags: {
        [MODULE_ID]: {
          isAuraOfHateAlly: true,
          auraDynamic: false,
          auraPaladinUuid: paladin.uuid
        }
      }
    }]).catch(() => {});
  }
}

async function dismissConjuredUndead(paladinUuid, excludeIds = new Set()) {
  if (!canvas?.scene) return 0;
  const toDelete = [];
  for (const tokDoc of canvas.scene.tokens ?? []) {
    if (excludeIds.has(tokDoc.id)) continue;
    if (tokDoc.getFlag?.(MODULE_ID, "conjuredUndeadOwner") === paladinUuid) {
      toDelete.push(tokDoc.id);
    }
  }
  if (toDelete.length && (canvas.scene.isOwner || game.user?.isGM)) {
    await canvas.scene.deleteEmbeddedDocuments("Token", toDelete).catch(() => {});
  }
  return toDelete.length;
}

export function attachOathbreakerChatListeners(rootEl) {
  if (!rootEl) return;
  const buttons = rootEl.querySelectorAll(".sovaoath-action-btn");
  for (const btn of buttons) {
    if (btn.dataset.sovaoathBound) continue;
    btn.dataset.sovaoathBound = "1";
    btn.addEventListener("click", async (ev) => {
      ev.preventDefault();
      const action = btn.dataset.oathAction;
      const msgEl = btn.closest("[data-message-id]");
      const messageId = msgEl?.dataset?.messageId ?? null;

      // 1. Chain Dreadful Aspect right after Divine Smite
      if (action === "chainDreadfulAspect") {
        const paladinUuid = btn.dataset.paladinUuid;
        const paladin = paladinUuid ? await fromUuid(paladinUuid).catch(() => null) : null;
        if (!paladin || (!paladin.isOwner && !game.user?.isGM)) {
          ui.notifications?.warn("Seul le propriétaire du Paladin ou le MJ peut activer Dreadful Aspect.");
          return;
        }
        const feat = paladin.items?.find((i) => i.system?.identifier === "dreadful-aspect");
        const act = feat?.system?.activities?.contents?.[0] ?? feat?.system?.activities?.get?.("sovadaactivity01");
        if (act?.use) {
          await act.use({ event: ev });
        } else if (feat?.use) {
          await feat.use({}, { event: ev });
        }
        return;
      }

      // 2. End-of-turn Wisdom repeat save against Dreadful Aspect
      if (action === "dreadfulRepeatSave") {
        const actorUuid = btn.dataset.actorUuid;
        const effectId = btn.dataset.effectId;
        const dc = Number(btn.dataset.saveDc) || 13;
        const doc = actorUuid ? await fromUuid(actorUuid).catch(() => null) : null;
        const targetActor = doc?.actor ?? doc;
        if (!targetActor || (!targetActor.isOwner && !game.user?.isGM)) {
          ui.notifications?.warn("Seul le propriétaire de la créature ou le MJ peut lancer ce jet de sauvegarde.");
          return;
        }

        const rolls = await targetActor.rollSavingThrow({ ability: "wis", target: dc });
        const total = rolls?.[0]?.total;
        if (total === undefined || total === null) return;

        const saved = total >= dc;
        if (saved) {
          const eff = targetActor.effects?.get?.(effectId) ??
            (targetActor.effects ?? []).find((e) => e.flags?.[MODULE_ID]?.isDreadfulAspectFear);
          if (eff) await eff.delete().catch(() => {});
        }

        if (messageId) {
          const badge = saved ? "RÉUSSI — LIBÉRÉ !" : "ÉCHEC — EFFRAYÉ";
          const cat = saved ? "cat-positive" : "cat-negative";
          const txt = saved
            ? `<p><strong>${foundry.utils.escapeHTML(targetActor.name)}</strong> réussit son jet de Sagesse (<strong>${total}</strong> vs DD ${dc}) et met fin à <em>Dreadful Aspect</em> !</p>`
            : `<p><strong>${foundry.utils.escapeHTML(targetActor.name)}</strong> échoue son jet de Sagesse (<strong>${total}</strong> vs DD ${dc}) et reste <em>Effrayé</em>.</p>`;
          const updated = `
            <div class="sovahp-card ${cat} sovahex-card">
              <div class="sovahp-header">
                <span class="sovahp-title"><img src="${DREADFUL_ICON}" class="sovahex-inline-icon" alt=""> Dreadful Aspect</span>
                <span class="sovahp-badge">${badge}</span>
              </div>
              <div class="sovahp-effect-box">${txt}</div>
            </div>
          `;
          const msg = game.messages?.get(messageId);
          if (msg && (msg.isOwner || game.user?.isGM)) {
            await msg.update({ content: updated }).catch(() => {});
          }
        }
        return;
      }

      // 3. Zombie Undead Fortitude CON Save (DC 5 + damage taken -> 1 HP on success)
      if (action === "undeadFortitude") {
        const actorUuid = btn.dataset.actorUuid;
        const dc = Number(btn.dataset.saveDc) || 10;
        const doc = actorUuid ? await fromUuid(actorUuid).catch(() => null) : null;
        const zombie = doc?.actor ?? doc;
        if (!zombie || (!zombie.isOwner && !game.user?.isGM)) {
          ui.notifications?.warn("Seul le propriétaire du Zombie ou le MJ peut lancer Vigueur Morte-Vivante.");
          return;
        }

        const rolls = await zombie.rollSavingThrow({ ability: "con", target: dc });
        const total = rolls?.[0]?.total;
        if (total === undefined || total === null) return;

        const saved = total >= dc;
        if (saved) {
          await zombie.update({ "system.attributes.hp.value": 1 }).catch(() => {});
        }

        if (messageId) {
          const badge = saved ? "SURVIT À 1 PV !" : "DÉTRUIT (0 PV)";
          const cat = saved ? "cat-positive" : "cat-negative";
          const txt = saved
            ? `<p><strong>${foundry.utils.escapeHTML(zombie.name)}</strong> réussit son jet de Constitution (<strong>${total}</strong> vs DD ${dc}) et reste debout à <strong>1 PV</strong> !</p>`
            : `<p><strong>${foundry.utils.escapeHTML(zombie.name)}</strong> échoue son jet de Constitution (<strong>${total}</strong> vs DD ${dc}) et s'effondre à 0 PV.</p>`;
          const updated = `
            <div class="sovahp-card ${cat} sovahex-card">
              <div class="sovahp-header">
                <span class="sovahp-title"><img src="${UNDEAD_FORT_ICON}" class="sovahex-inline-icon" alt=""> Undead Fortitude</span>
                <span class="sovahp-badge">${badge}</span>
              </div>
              <div class="sovahp-effect-box">${txt}</div>
            </div>
          `;
          const msg = game.messages?.get(messageId);
          if (msg && (msg.isOwner || game.user?.isGM)) {
            await msg.update({ content: updated }).catch(() => {});
          }
        }
      }
    });
  }
}

export function registerOathbreakerAutomation() {
  // Socket handlers for Oathbreaker actions
  game.socket?.on(SOCKET_NAME, async (message) => {
    if (!message?.action) return;
    if (message.action === "bestowAuraOfHate" && isResponsibleGM()) {
      await executeBestowManualAura(message.payload);
    } else if (message.action === "dismissConjuredUndead" && isResponsibleGM()) {
      await dismissConjuredUndead(message.payload?.paladinUuid);
    }
  });

  // 1. Cross-version Channel Divinity consumption safety (2024 `channel-divinity-paladin` vs 2014 `channel-divinity`)
  Hooks.on("dnd5e.preUseActivity", (activity) => {
    const item = activity?.item;
    const actor = activity?.actor;
    if (!item || !actor) return;
    const id = item.system?.identifier;
    if (id !== "conjure-undead" && id !== "dreadful-aspect") return;

    const cdTarget = activity.consumption?.targets?.[0];
    if (!cdTarget || cdTarget.type !== "itemUses") return;

    const has2024CD = actor.items?.some((i) => i.system?.identifier === "channel-divinity-paladin");
    if (has2024CD) return;

    const fallbackCD = findChannelDivinityItem(actor);
    if (fallbackCD) {
      cdTarget.target = fallbackCD.system?.identifier ? `feat:${fallbackCD.system.identifier}` : fallbackCD.id;
    }
  });

  // 2. Fallback token texture if `dnd-monster-manual` is not active in the world
  Hooks.on("dnd5e.preSummonToken", (activity, _profile, tokenUpdateData) => {
    if (activity?.item?.system?.identifier !== "conjure-undead") return;
    const mmActive = Boolean(game.modules?.get("dnd-monster-manual")?.active);
    if (!mmActive) {
      const texSrc = String(tokenUpdateData?.actor?.prototypeToken?.texture?.src || "");
      if (texSrc.startsWith("modules/dnd-monster-manual/")) {
        tokenUpdateData["texture.src"] = tokenUpdateData.actor.img || CONJURE_ICON;
        tokenUpdateData.randomImg = false;
      }
    }
  });

  // 3. Conjure Undead: Dismiss old summons, set friendly disposition, add to Combat right after Paladin, sync Aura of Hate!
  Hooks.on("dnd5e.postSummon", async (activity, _profile, createdTokens) => {
    if (activity?.item?.system?.identifier !== "conjure-undead") return;
    const paladin = activity.actor;
    if (!paladin || !Array.isArray(createdTokens) || !createdTokens.length) return;

    const newIds = new Set(createdTokens.map((t) => t.id));
    if (canvas?.scene?.isOwner || game.user?.isGM) {
      await dismissConjuredUndead(paladin.uuid, newIds);
    } else {
      game.socket?.emit(SOCKET_NAME, { action: "dismissConjuredUndead", payload: { paladinUuid: paladin.uuid } });
    }

    const paladinToken = paladin.getActiveTokens?.(true, true)?.[0];
    const desiredDisposition = paladinToken?.document?.disposition ?? CONST.TOKEN_DISPOSITIONS.FRIENDLY;
    const currentRound = game.combat?.round ?? null;

    for (const tokDoc of createdTokens) {
      if (tokDoc.disposition !== desiredDisposition) {
        await tokDoc.update({ disposition: desiredDisposition }).catch(() => {});
      }
      await tokDoc.setFlag(MODULE_ID, "conjuredUndeadOwner", paladin.uuid).catch(() => {});
      if (currentRound !== null) {
        await tokDoc.setFlag(MODULE_ID, "conjuredUndeadRound", currentRound).catch(() => {});
      }
      playOathbreakerGlow(tokDoc, 0x22c55e);
    }

    // Share Paladin's initiative count, taking turns immediately after the Paladin
    if (game.combat && (game.user?.isGM || canvas.scene?.isOwner)) {
      const paladinCombatant = game.combat.combatants?.find((c) => c.actor?.uuid === paladin.uuid);
      const baseInit = Number.isFinite(Number(paladinCombatant?.initiative))
        ? Number(paladinCombatant.initiative) - 0.01
        : null;

      const combatantCreates = [];
      for (const tokDoc of createdTokens) {
        const alreadyIn = game.combat.combatants?.some((c) => c.tokenId === tokDoc.id);
        if (!alreadyIn) {
          combatantCreates.push({
            tokenId: tokDoc.id,
            sceneId: canvas.scene.id,
            actorId: tokDoc.actorId,
            hidden: tokDoc.hidden,
            initiative: baseInit
          });
        }
      }
      if (combatantCreates.length) {
        await game.combat.createEmbeddedDocuments("Combatant", combatantCreates).catch(() => {});
      }
    }

    scheduleAuraOfHateSync();
  });

  // 4. Activity usage hooks: Divine Smite -> Dreadful Aspect chain, Bestow Aura of Hate, Dread Lord VFX
  Hooks.on("dnd5e.postUseActivity", async (activity) => {
    const item = activity?.item;
    const actor = activity?.actor;
    if (!item || !actor) return;

    const id = item.system?.identifier;

    // 4a. Divine Smite cast by an Oathbreaker -> offer 1-click Dreadful Aspect chain if Channel Divinity available
    if (id === "divine-smite" || /^divine smite|châtiment divin$/i.test(item.name || "")) {
      if (hasFeature(actor, "dreadful-aspect", /dreadful aspect|aspect effroyable/i)) {
        const cd = findChannelDivinityItem(actor);
        const remainingUses = cd
          ? Math.max(0, (Number(cd.system?.uses?.max) || 0) - (Number(cd.system?.uses?.spent) || 0))
          : 1;
        if (remainingUses > 0) {
          const pUuid = foundry.utils.escapeHTML(actor.uuid);
          await ChatMessage.create({
            speaker: ChatMessage.getSpeaker({ actor }),
            content: `
              <div class="sovahp-card cat-negative sovahex-card">
                <div class="sovahp-header">
                  <span class="sovahp-title"><img src="${DREADFUL_ICON}" class="sovahex-inline-icon" alt=""> Dreadful Aspect</span>
                  <span class="sovahp-badge">Conduit Divin (${remainingUses} dispo)</span>
                </div>
                <div class="sovahp-effect-box">
                  <p>Vous venez de lancer <em>Divine Smite</em> : vous pouvez libérer <strong>Dreadful Aspect</strong> (Émanation 30 ft, JdS Sagesse DD ${getPaladinSpellSaveDC(actor)}) !</p>
                </div>
                <div class="sovahex-btn-group">
                  <button type="button" class="sova-card-btn sovaoath-action-btn"
                    data-oath-action="chainDreadfulAspect"
                    data-paladin-uuid="${pUuid}">
                    <i class="fa-solid fa-skull-crossbones"></i> Libérer Dreadful Aspect (30 ft)
                  </button>
                </div>
              </div>
            `
          });
        }
      }
      return;
    }

    // 4b. Manual Bestow Aura of Hate fallback
    if (id === "aura-of-hate") {
      const targetToken = Array.from(game.user?.targets ?? [])[0];
      if (!targetToken?.actor) return;
      if (targetToken.actor.isOwner) {
        await executeBestowManualAura({ paladinUuid: actor.uuid, targetActorUuid: targetToken.actor.uuid });
      } else {
        game.socket?.emit(SOCKET_NAME, {
          action: "bestowAuraOfHate",
          payload: { paladinUuid: actor.uuid, targetActorUuid: targetToken.actor.uuid }
        });
      }
      return;
    }

    // 4c. Dread Lord activation VFX
    if (id === "dread-lord" && activity.id === "sovadlactdread01") {
      const tok = actor.getActiveTokens?.(true, true)?.[0];
      playOathbreakerGlow(tok, 0x7e22ce);
    }
  });

  // 5. Stamp Oathbreaker's UUID & Spell Save DC onto newly created Frightened effects from Oathbreaker features/spells
  Hooks.on("createActiveEffect", async (effect, _options, userId) => {
    if (userId !== game.user?.id) return;
    if (!effect) return;
    const isFear =
      effect.flags?.[MODULE_ID]?.isDreadfulAspectFear ||
      effect.statuses?.has?.("frightened");
    if (!isFear || !effect.origin) return;

    const originDoc = await fromUuid(effect.origin).catch(() => null);
    const caster = originDoc?.actor ?? (originDoc?.documentName === "Actor" ? originDoc : null);
    if (!caster || !hasFeature(caster, "dreadful-aspect", /dreadful aspect|oathbreaker/i)) return;

    const dc = getPaladinSpellSaveDC(caster);
    await effect.update({
      [`flags.${MODULE_ID}.isOathbreakerFear`]: true,
      [`flags.${MODULE_ID}.fearedByActorUuid`]: caster.uuid,
      [`flags.${MODULE_ID}.saveDc`]: dc
    }).catch(() => {});
  });

  // 6. Canvas & Actor hooks for Dynamic Aura of Hate, Dread Lord Incapacitated shutdown, and Zombie Undead Fortitude
  Hooks.on("canvasReady", () => scheduleAuraOfHateSync());
  Hooks.on("createToken", () => scheduleAuraOfHateSync());
  Hooks.on("deleteToken", () => scheduleAuraOfHateSync());
  Hooks.on("updateToken", (_tokenDoc, changes) => {
    if ("x" in changes || "y" in changes || "elevation" in changes || "disposition" in changes) {
      scheduleAuraOfHateSync();
    }
  });

  // Track unclamped incoming damage (plus Radiant / Critical flags) so Undead Fortitude
  // uses the full damage taken (e.g. 20 -> DC 25) even when the zombie only had 1 HP left.
  const LAST_DAMAGE_BY_ACTOR = new Map();

  Hooks.on("dnd5e.calculateDamage", (actor, damages, options) => {
    if (!actor?.uuid || !hasFeature(actor, "undead-fortitude", /undead fortitude|vigueur morte-vivante/i)) return;
    const wasRadiant = Array.isArray(damages)
      ? damages.some((d) => String(d?.type || "").toLowerCase() === "radiant" && Number(d?.value) > 0)
      : false;
    const wasCritical = Boolean(
      options?.isCritical ||
      options?.midi?.isCritical ||
      options?.originatingMessage?.rolls?.some?.((r) => r?.isCritical)
    );
    const amount = Math.floor(Number(damages?.amount ?? 0));
    if (amount > 0 || wasRadiant || wasCritical) {
      LAST_DAMAGE_BY_ACTOR.set(actor.uuid, { amount, wasRadiant, wasCritical, ts: Date.now() });
    }
  });

  Hooks.on("dnd5e.preApplyDamage", (actor, amount, updates, options) => {
    if (!actor?.uuid || !hasFeature(actor, "undead-fortitude", /undead fortitude|vigueur morte-vivante/i)) return;
    const numAmount = Math.floor(Number(amount ?? 0));
    if (numAmount <= 0) return;

    const prev = LAST_DAMAGE_BY_ACTOR.get(actor.uuid);
    const recent = prev && Date.now() - prev.ts <= 1500 ? prev : null;
    const wasRadiant = Boolean(recent?.wasRadiant);
    const wasCritical = Boolean(
      recent?.wasCritical ||
      options?.isCritical ||
      options?.midi?.isCritical ||
      options?.originatingMessage?.rolls?.some?.((r) => r?.isCritical)
    );
    const payload = { amount: numAmount, wasRadiant, wasCritical, ts: Date.now() };
    LAST_DAMAGE_BY_ACTOR.set(actor.uuid, payload);

    // Attach to the HP update payload when dropping to 0 HP so the GM client always receives
    // the exact unclamped damage even if a player applied damage on their own client.
    const prevHp = Number(actor.system?.attributes?.hp?.value ?? 0);
    const nextHp = Number(foundry.utils.getProperty(updates, "system.attributes.hp.value") ?? prevHp);
    if (prevHp > 0 && nextHp <= 0 && updates && typeof updates === "object") {
      updates[`flags.${MODULE_ID}.lastFatalDamage`] = payload;
    }
  });

  Hooks.on("preUpdateActor", (actor, changes, options) => {
    if (foundry.utils.hasProperty(changes, "system.attributes.hp.value")) {
      options._sovaOathPrevHp = Number(actor.system?.attributes?.hp?.value ?? 0);
    }
  });

  Hooks.on("updateActor", async (actor, changes, options) => {
    if (
      foundry.utils.hasProperty(changes, "system.abilities.cha") ||
      foundry.utils.hasProperty(changes, "system.attributes.hp.value")
    ) {
      scheduleAuraOfHateSync();
    }

    if (!isResponsibleGM()) return;

    // End Dread Lord if Paladin drops to 0 HP or becomes Incapacitated
    if (isActorIncapacitated(actor)) {
      for (const eff of actor.effects ?? []) {
        if (eff.flags?.[MODULE_ID]?.isDreadLordAura || eff.name === "Dread Lord") {
          await eff.delete().catch(() => {});
        }
      }
    }

    // Zombie Undead Fortitude trigger when reduced from >0 HP to 0 HP
    if (foundry.utils.hasProperty(changes, "system.attributes.hp.value")) {
      const prevHp = Number(options?._sovaOathPrevHp ?? 0);
      const newHp = Number(actor.system?.attributes?.hp?.value ?? 0);
      if (prevHp > 0 && newHp <= 0 && hasFeature(actor, "undead-fortitude", /undead fortitude|vigueur morte-vivante/i)) {
        const cached = LAST_DAMAGE_BY_ACTOR.get(actor.uuid);
        LAST_DAMAGE_BY_ACTOR.delete(actor.uuid);
        const recentCache = cached && Date.now() - cached.ts <= 3000 ? cached : null;
        const flagDmg = foundry.utils.getProperty(changes, `flags.${MODULE_ID}.lastFatalDamage`) ?? null;
        const damageInfo = flagDmg || recentCache;

        const dnd5eDmg = options?.dnd5e?.damage;
        const wasRadiant = Boolean(
          damageInfo?.wasRadiant ||
          (Array.isArray(dnd5eDmg?.damages) && dnd5eDmg.damages.some((d) => String(d?.type || "").toLowerCase() === "radiant" && Number(d?.value) > 0))
        );
        const wasCritical = Boolean(
          damageInfo?.wasCritical ||
          options?.dnd5e?.isCritical ||
          options?.midi?.isCritical
        );
        if (!wasRadiant && !wasCritical) {
          const unclampedDmg = Number(
            damageInfo?.amount ||
            options?.midi?.damageTotal ||
            options?.dnd5e?.damage?.amount ||
            0
          );
          const dmgTaken = Math.max(1, Math.floor(unclampedDmg > 0 ? unclampedDmg : (prevHp - newHp)));
          const dc = 5 + dmgTaken;
          const zUuid = foundry.utils.escapeHTML(actor.uuid);
          await ChatMessage.create({
            speaker: ChatMessage.getSpeaker({ actor }),
            content: `
              <div class="sovahp-card cat-chaos sovahex-card">
                <div class="sovahp-header">
                  <span class="sovahp-title"><img src="${UNDEAD_FORT_ICON}" class="sovahex-inline-icon" alt=""> Undead Fortitude</span>
                  <span class="sovahp-badge">DD ${dc} CON</span>
                </div>
                <div class="sovahp-effect-box">
                  <p><strong>${foundry.utils.escapeHTML(actor.name)}</strong> tombe à 0 PV (${dmgTaken} dégâts subis) : s'il réussit un jet de Constitution <strong>DD ${dc}</strong> (sauf dégâts radiants ou critique), il survit à <strong>1 PV</strong> !</p>
                </div>
                <div class="sovahex-btn-group">
                  <button type="button" class="sova-card-btn sovaoath-action-btn"
                    data-oath-action="undeadFortitude"
                    data-actor-uuid="${zUuid}"
                    data-save-dc="${dc}">
                    <i class="fa-solid fa-dice-d20"></i> Jet de Constitution (DD ${dc})
                  </button>
                </div>
              </div>
            `
          });
        }
      }
    }
  });

  Hooks.on("applyActiveEffect", (actor) => {
    scheduleAuraOfHateSync();
    if (isResponsibleGM() && actor && isActorIncapacitated(actor)) {
      for (const eff of actor.effects ?? []) {
        if (eff.flags?.[MODULE_ID]?.isDreadLordAura || eff.name === "Dread Lord") {
          eff.delete().catch(() => {});
        }
      }
    }
  });

  // 7. Combat turn progression:
  //    - End of previous combatant's turn: Dreadful Aspect Wisdom repeat save!
  //    - Start of current combatant's turn: Dread Lord 4d10 Psychic damage & Conjure Undead 1-minute (10-round) expiry!
  Hooks.on("updateCombat", async (combat, changed) => {
    scheduleAuraOfHateSync();
    if (!isResponsibleGM() || !combat?.started) return;
    if (!("turn" in changed) && !("round" in changed)) return;

    // 7a. Previous combatant ending its turn -> Dreadful Aspect Wisdom repeat save
    const prevTokenId = combat.previous?.tokenId;
    if (prevTokenId && canvas?.scene) {
      const prevTok = canvas.scene.tokens?.get(prevTokenId);
      const prevActor = prevTok?.actor;
      if (prevActor && (prevActor.system?.attributes?.hp?.value ?? 1) > 0) {
        const dreadEff = (prevActor.effects ?? []).find(
          (e) => !e.disabled && (e.flags?.[MODULE_ID]?.isDreadfulAspectFear || e.name === "Dreadful Aspect (Frightened)")
        );
        if (dreadEff) {
          let dc = Number(dreadEff.flags?.[MODULE_ID]?.saveDc);
          if (!Number.isFinite(dc) || dc <= 0) {
            const pUuid = dreadEff.flags?.[MODULE_ID]?.fearedByActorUuid;
            const pal = pUuid ? await fromUuid(pUuid).catch(() => null) : null;
            dc = getPaladinSpellSaveDC(pal);
          }
          await ChatMessage.create({
            speaker: ChatMessage.getSpeaker({ actor: prevActor, token: prevTok }),
            content: `
              <div class="sovahp-card cat-negative sovahex-card">
                <div class="sovahp-header">
                  <span class="sovahp-title"><img src="${DREADFUL_ICON}" class="sovahex-inline-icon" alt=""> Dreadful Aspect</span>
                  <span class="sovahp-badge">Fin de Tour — DD ${dc} SAG</span>
                </div>
                <div class="sovahp-effect-box">
                  <p><strong>${foundry.utils.escapeHTML(prevActor.name)}</strong> termine son tour et peut retenter son jet de Sagesse (<strong>DD ${dc}</strong>) pour mettre fin à l'état Effrayé :</p>
                </div>
                <div class="sovahex-btn-group">
                  <button type="button" class="sova-card-btn sovaoath-action-btn"
                    data-oath-action="dreadfulRepeatSave"
                    data-actor-uuid="${foundry.utils.escapeHTML(prevActor.uuid)}"
                    data-effect-id="${foundry.utils.escapeHTML(dreadEff.id)}"
                    data-save-dc="${dc}">
                    <i class="fa-solid fa-dice-d20"></i> Jet de Sagesse (DD ${dc})
                  </button>
                </div>
              </div>
            `
          });
        }
      }
    }

    // 7b. Current combatant starting its turn
    const curCombatant = combat.combatant;
    const curTok = curCombatant?.token;
    const curActor = curCombatant?.actor;
    if (!curTok || !curActor || !canvas?.scene) return;

    // Expire 1-minute (10-round) Conjure Undead tokens when the Paladin starts their 10th round after summoning
    if (hasFeature(curActor, "conjure-undead")) {
      const expiredIds = [];
      for (const tokDoc of canvas.scene.tokens ?? []) {
        if (tokDoc.getFlag?.(MODULE_ID, "conjuredUndeadOwner") !== curActor.uuid) continue;
        const spawnRound = tokDoc.getFlag?.(MODULE_ID, "conjuredUndeadRound");
        if (Number.isFinite(Number(spawnRound)) && combat.round - Number(spawnRound) >= 10) {
          expiredIds.push(tokDoc.id);
        }
      }
      if (expiredIds.length) {
        await canvas.scene.deleteEmbeddedDocuments("Token", expiredIds).catch(() => {});
      }
    }

    // Dread Lord: Frightened creature starting its turn in Aura of Protection takes 4d10 Psychic damage!
    if ((curActor.system?.attributes?.hp?.value ?? 1) <= 0) return;

    for (const tokDoc of canvas.scene.tokens ?? []) {
      const paladin = tokDoc.actor;
      if (!paladin || tokDoc.id === curTok.id) continue;
      if (!isDreadLordActive(paladin)) continue;
      if (tokDoc.disposition === curTok.disposition) continue;

      const radius = getPaladinAuraRadius(paladin);
      const dist = getGridDistanceFeet(tokDoc, curTok);
      if (dist > radius + 0.5) continue;
      if (!isFrightenedOfPaladin(curActor, paladin)) continue;

      const psychicRoll = await new Roll("4d10").evaluate();
      if (game.dice3d?.showForRoll) {
        await game.dice3d.showForRoll(psychicRoll, game.user, true).catch(() => {});
      }

      if (typeof curActor.applyDamage === "function") {
        await curActor.applyDamage([{ value: psychicRoll.total, type: "psychic" }]).catch(() => {});
      }

      playOathbreakerGlow(curTok, 0xc084fc);

      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: paladin, token: tokDoc }),
        rolls: [psychicRoll],
        content: `
          <div class="sovahp-card cat-negative sovahex-card">
            <div class="sovahp-header">
              <span class="sovahp-title"><img src="${DREAD_LORD_ICON}" class="sovahex-inline-icon" alt=""> Dread Lord — Aura of Gloom</span>
              <span class="sovahp-badge">${psychicRoll.total} Psychique</span>
            </div>
            <div class="sovahp-dice-row">
              <div class="sovahp-die-pill">
                <span class="die-label">Dégâts Psychiques (4d10)</span>
                <span class="die-val">${psychicRoll.total}</span>
              </div>
            </div>
            <div class="sovahp-effect-box">
              <p>Effrayé(e) par <strong>${foundry.utils.escapeHTML(paladin.name)}</strong> au début de son tour dans l'Aura de Ténèbres, <strong>${foundry.utils.escapeHTML(curActor.name)}</strong> subit automatiquement <strong>${psychicRoll.total} dégâts psychiques</strong> !</p>
            </div>
          </div>
        `
      });
    }
  });

  // 8. Dismiss Conjure Undead summons on Short or Long Rest (1-minute duration has elapsed)
  Hooks.on("dnd5e.restCompleted", async (actor) => {
    if (!actor || !hasFeature(actor, "conjure-undead")) return;
    await dismissConjuredUndead(actor.uuid);
  });
}
