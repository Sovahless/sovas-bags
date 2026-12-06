/**
 * Sova's Bags — Complete Hexblade Warlock Subclass Automation (Foundry v14.371 / dnd5e 6.1.2+ / Midi-QoL v14+)
 *
 * Automates all 5 Hexblade subclass features seamlessly in both core dnd5e 6.1.2 and Midi-QoL v14:
 * 1. Hexblade's Curse:
 *    - Auto-applies & stamps curse ActiveEffect on targeted creature (including via GM socket for players).
 *    - Auto-lowers critical hit threshold to 19–20 on all attack rolls (weapon & spell) against cursed target.
 *    - Auto-adds +@prof damage bonus to damage rolls against cursed target.
 *    - Auto-ends curse if the Hexblade dies or becomes Incapacitated.
 *    - Auto-heals Warlock (level + CHA mod, min 1) when cursed target hits 0 HP (below level 14).
 * 2. Hex Warrior:
 *    - Native Enchantment activity switches bound weapon to Charisma; warns if Two-Handed without Pact of the Blade
 *      and ensures only 1 non-pact Hex Warrior weapon stays bound at a time.
 * 3. Accursed Specter:
 *    - Auto-grants floor(Warlock level / 2) Temporary HP on summon.
 *    - Auto-applies +max(0, CHA mod) bonus to the summoned Specter's attack rolls.
 *    - Auto-dismisses remaining Accursed Specter tokens when the Hexblade completes a Long Rest.
 * 4. Armor of Hexes:
 *    - Prompts Reaction 1d6 when a cursed target hits the Hexblade: turns Hit into a Miss on 4–6 automatically
 *      in Midi-QoL (`midi-qol.hitsChecked`) or posts a 1-click Reaction roll card in core dnd5e (`dnd5e.postRollAttack`).
 * 5. Master of Hexes:
 *    - At level 14+, when a cursed target hits 0 HP, posts an interactive 1-click choice card allowing the Hexblade
 *      either to regain HP or to transfer the curse to a new target within 30 ft (forfeiting healing, 0 uses spent).
 */

export const MODULE_ID = "sovas-bags";
const SOCKET_NAME = `module.${MODULE_ID}`;
const CURSE_ICON = "icons/magic/death/skull-horned-goat-pentagram-red.webp";
const SPECTER_BOND_ICON = "icons/magic/death/undead-ghost-strike-white.webp";
const ARMOR_HEX_ICON = "icons/magic/defensive/shield-barrier-glowing-blue.webp";
const MASTER_HEX_ICON = "icons/magic/death/skull-energy-light-purple.webp";

const PENDING_ARMOR_PROMPTS = new Map();

function isResponsibleGM() {
  if (!game?.user?.isGM) return false;
  const activeGM = game.users?.activeGM;
  return activeGM ? activeGM.id === game.user.id : true;
}

function isMidiActive() {
  return Boolean(game.modules?.get("midi-qol")?.active);
}

export function isActorIncapacitated(actor) {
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

export function getWarlockLevel(actor) {
  if (!actor) return 0;
  const wlk = actor.classes?.warlock?.system?.levels;
  if (Number.isFinite(Number(wlk)) && Number(wlk) > 0) return Number(wlk);
  const itemWlk = actor.items?.find(
    (i) => i.type === "class" && (i.system?.identifier === "warlock" || /warlock|occultiste/i.test(i.name || ""))
  );
  if (itemWlk && Number.isFinite(Number(itemWlk.system?.levels))) return Number(itemWlk.system.levels);
  return Number(actor.system?.details?.level ?? 1);
}

export function getHexCurseHealAmount(warlock) {
  const level = getWarlockLevel(warlock);
  const chaMod = Number(warlock?.system?.abilities?.cha?.mod ?? 0);
  return Math.max(1, level + chaMod);
}

export function hasFeature(actor, identifier, fallbackRegex = null) {
  if (!actor?.items) return false;
  return actor.items.some((item) => {
    if (item.system?.identifier === identifier) return true;
    if (fallbackRegex && fallbackRegex.test(item.name || "")) return true;
    return false;
  });
}

/**
 * Find an active Hexblade's Curse effect on `targetActor`.
 * If `attacker` is supplied, matches only curses placed by `attacker`.
 */
export function getHexCurseOnActor(targetActor, attacker = null) {
  if (!targetActor?.effects) return null;
  for (const eff of targetActor.effects) {
    if (eff.disabled) continue;
    const sbFlags = eff.flags?.[MODULE_ID];
    const isCurse =
      Boolean(sbFlags?.isHexbladesCurse) ||
      eff.name === "Hexblade's Curse" ||
      eff.name === "Malédiction du Magelame" ||
      String(eff.origin || "").includes("sovawlkHexCurse0") ||
      String(eff.origin || "").includes("hexblades-curse");
    if (!isCurse) continue;

    if (!attacker) return eff;

    const cursedBy = sbFlags?.cursedByActorUuid;
    if (cursedBy) {
      if (cursedBy === attacker.uuid || cursedBy.endsWith(`.${attacker.id}`) || attacker.uuid.endsWith(`.${cursedBy}`)) {
        return eff;
      }
      continue;
    }

    if (eff.origin && String(eff.origin).startsWith(attacker.uuid)) {
      return eff;
    }
  }
  return null;
}

function buildHexCurseEffectData(warlock, durationSeconds = 60) {
  const curseItem = warlock?.items?.find((i) => i.system?.identifier === "hexblades-curse");
  return {
    _id: foundry.utils.randomID(),
    name: curseItem?.name || "Hexblade's Curse",
    type: "base",
    img: curseItem?.img || CURSE_ICON,
    origin: curseItem?.uuid || warlock?.uuid || null,
    disabled: false,
    transfer: false,
    statuses: [],
    system: {
      changes: []
    },
    duration: {
      value: Math.max(6, Math.round(Number(durationSeconds) || 60)),
      units: "seconds",
      expiry: "turnEnd",
      expired: false
    },
    description: `<p>Maudit par <strong>${foundry.utils.escapeHTML(warlock?.name || "Hexblade")}</strong> : bonus de dégâts <code>+@prof</code>, critique sur <code>19–20</code>, et soin / transfert à 0 PV.</p>`,
    flags: {
      [MODULE_ID]: {
        isHexbladesCurse: true,
        cursedByActorUuid: warlock?.uuid || null
      }
    }
  };
}

async function playSubtleHexVfx(tokenOrDoc, colorHex = 0xdc2626) {
  const token = tokenOrDoc?.object ?? tokenOrDoc;
  if (!token) return;
  if (typeof TokenMagic !== "undefined" && typeof TokenMagic.addUpdateFilters === "function") {
    try {
      const filterId = "sovasBagsHexbladeGlow";
      await TokenMagic.addUpdateFilters(token, [{
        filterType: "glow",
        filterId,
        outerStrength: 4,
        innerStrength: 1,
        color: colorHex,
        quality: 0.5,
        padding: 10
      }]);
      setTimeout(() => {
        TokenMagic.deleteFilters(token, filterId)?.catch?.(() => {});
      }, 2200);
    } catch {
      // Ignore optional TokenMagic errors
    }
  }
}

/**
 * Execute curse application/removal locally (must run on a client that owns `targetActor`, e.g. GM).
 */
async function executeApplyHexCurse({ warlockUuid, targetActorUuid, durationSeconds = 60, clearOthers = true }) {
  const warlock = warlockUuid ? await fromUuid(warlockUuid).catch(() => null) : null;
  const targetDoc = targetActorUuid ? await fromUuid(targetActorUuid).catch(() => null) : null;
  const targetActor = targetDoc?.actor ?? targetDoc;
  if (!warlock || !targetActor) return false;

  if (clearOthers && canvas?.scene) {
    for (const tokDoc of canvas.scene.tokens ?? []) {
      const a = tokDoc.actor;
      if (!a || a.uuid === targetActor.uuid) continue;
      const oldEff = getHexCurseOnActor(a, warlock);
      if (oldEff && a.isOwner) {
        await oldEff.delete().catch(() => {});
      }
    }
  }

  const existing = getHexCurseOnActor(targetActor);
  if (existing) {
    await existing.update({
      origin: warlock.items?.find((i) => i.system?.identifier === "hexblades-curse")?.uuid || warlock.uuid,
      "duration.value": Math.max(6, Math.round(Number(durationSeconds) || 60)),
      [`flags.${MODULE_ID}.isHexbladesCurse`]: true,
      [`flags.${MODULE_ID}.cursedByActorUuid`]: warlock.uuid
    }).catch(() => {});
  } else {
    const effData = buildHexCurseEffectData(warlock, durationSeconds);
    await targetActor.createEmbeddedDocuments("ActiveEffect", [effData]).catch((err) => {
      console.warn("Sova's Bags | Could not apply Hexblade's Curse effect:", err);
    });
  }

  const tok = targetActor.getActiveTokens?.(true, true)?.[0] ?? null;
  playSubtleHexVfx(tok, 0xdc2626);
  return true;
}

async function requestApplyHexCurse(payload) {
  const targetDoc = payload.targetActorUuid ? await fromUuid(payload.targetActorUuid).catch(() => null) : null;
  const targetActor = targetDoc?.actor ?? targetDoc;
  if (targetActor?.isOwner) {
    return executeApplyHexCurse(payload);
  }
  if (!game.users?.activeGM) {
    ui.notifications?.warn("Sova's Bags | Aucun MJ connecté pour appliquer la Malédiction du Magelame sur cette cible.");
    return false;
  }
  game.socket?.emit(SOCKET_NAME, { action: "applyHexCurse", payload });
  return true;
}

async function executeClearWarlockCurses(warlockUuid) {
  const warlock = warlockUuid ? await fromUuid(warlockUuid).catch(() => null) : null;
  if (!warlock || !canvas?.scene) return;
  for (const tokDoc of canvas.scene.tokens ?? []) {
    const a = tokDoc.actor;
    if (!a?.isOwner) continue;
    const eff = getHexCurseOnActor(a, warlock);
    if (eff) await eff.delete().catch(() => {});
  }
}

async function executeHealWarlock({ warlockUuid, healAmount }) {
  const warlock = warlockUuid ? await fromUuid(warlockUuid).catch(() => null) : null;
  if (!warlock || !warlock.isOwner) return false;
  const curHp = Number(warlock.system?.attributes?.hp?.value ?? 0);
  const maxHp = Number(warlock.system?.attributes?.hp?.max ?? curHp);
  const effectiveMax = Math.max(0, maxHp + Number(warlock.system?.attributes?.hp?.tempmax ?? 0));
  const nextHp = Math.min(effectiveMax, curHp + Math.max(1, Number(healAmount) || 1));
  if (nextHp > curHp) {
    await warlock.update({ "system.attributes.hp.value": nextHp });
  }
  const tok = warlock.getActiveTokens?.(true, true)?.[0] ?? null;
  playSubtleHexVfx(tok, 0x4ade80);
  return true;
}

async function executeUpdateChatCard({ messageId, content }) {
  const msg = game.messages?.get(messageId);
  if (!msg) return;
  if (msg.isOwner || game.user?.isGM) {
    await msg.update({ content }).catch(() => {});
  }
}

/**
 * Resolve target Actor5e documents for a pending attack or damage roll across Midi-QoL and core dnd5e 6.x.
 */
function resolveRollTargetActors(rollConfig, messageConfig) {
  const actors = [];
  const seen = new Set();
  const pushActor = (act) => {
    if (act && !seen.has(act.uuid)) {
      seen.add(act.uuid);
      actors.push(act);
    }
  };

  // 1. Midi-QoL workflow targets
  const wfTargets = rollConfig?.workflow?.targets ?? rollConfig?.midiOptions?.workflow?.targets;
  if (wfTargets && typeof wfTargets[Symbol.iterator] === "function") {
    for (const tok of wfTargets) {
      pushActor(tok?.actor ?? tok?.document?.actor);
    }
  }

  // 2. dnd5e 6.x ChatMessage system.targets descriptors
  const msgTargets = messageConfig?.data?.system?.targets;
  if (Array.isArray(msgTargets)) {
    for (const desc of msgTargets) {
      if (!desc?.uuid || typeof fromUuidSync !== "function") continue;
      try {
        const doc = fromUuidSync(desc.uuid);
        pushActor(doc?.actor ?? (doc?.documentName === "Actor" ? doc : null));
      } catch {
        // Ignore unresolvable UUID
      }
    }
  }

  // 3. Current user canvas targets
  if (!actors.length && game.user?.targets) {
    for (const tok of game.user.targets) {
      pushActor(tok?.actor);
    }
  }

  return actors;
}

function getRemainingCurseSeconds(effect) {
  if (!effect) return 60;
  const rem = Number(effect.duration?.remaining);
  if (Number.isFinite(rem) && rem > 0) return Math.max(6, Math.round(rem));
  const val = Number(effect.duration?.value ?? effect.duration?.seconds ?? 60);
  return Number.isFinite(val) && val > 0 ? val : 60;
}

function getGridDistanceFeet(tokA, tokB) {
  const a = tokA?.object ?? tokA;
  const b = tokB?.object ?? tokB;
  if (!a || !b || !canvas?.grid) return 0;
  try {
    const ptA = a.center ?? a.getCenterPoint?.() ?? { x: a.x, y: a.y };
    const ptB = b.center ?? b.getCenterPoint?.() ?? { x: b.x, y: b.y };
    const measured = canvas.grid.measurePath?.([ptA, ptB]);
    if (Number.isFinite(measured?.distance)) return measured.distance;
  } catch {
    // Ignore measurement fallback
  }
  return 0;
}

async function postCurseSlainCard({ warlock, slainActor, healAmount, hasMasterOfHexes, remainingSec }) {
  const warlockName = foundry.utils.escapeHTML(warlock.name || "Hexblade");
  const slainName = foundry.utils.escapeHTML(slainActor.name || "Cible maudite");

  if (!hasMasterOfHexes) {
    await executeHealWarlock({ warlockUuid: warlock.uuid, healAmount });
    const content = `
      <div class="sovahp-card cat-positive sovahex-card">
        <div class="sovahp-header">
          <span class="sovahp-title"><img src="${CURSE_ICON}" class="sovahex-inline-icon" alt=""> Hexblade's Curse</span>
          <span class="sovahp-badge">+${healAmount} PV</span>
        </div>
        <div class="sovahp-effect-box">
          <p><strong>${slainName}</strong> succombe à la malédiction ! <strong>${warlockName}</strong> récupère automatiquement <strong>${healAmount} PV</strong>.</p>
        </div>
      </div>
    `;
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: warlock }),
      content
    });
    return;
  }

  const wUuid = foundry.utils.escapeHTML(warlock.uuid);
  const content = `
    <div class="sovahp-card cat-chaos sovahex-card">
      <div class="sovahp-header">
        <span class="sovahp-title"><img src="${MASTER_HEX_ICON}" class="sovahex-inline-icon" alt=""> Master of Hexes</span>
        <span class="sovahp-badge">Cible Vaincue</span>
      </div>
      <div class="sovahp-effect-box">
        <p><strong>${slainName}</strong> est tombé(e). <strong>${warlockName}</strong> peut récupérer ses PV ou transférer la malédiction à une nouvelle cible visible (≤ 30 ft) :</p>
      </div>
      <div class="sovahex-btn-group">
        <button type="button" class="sovahp-reroll-btn sovahex-action-btn"
          data-hex-action="masterHeal"
          data-warlock-uuid="${wUuid}"
          data-heal-amount="${healAmount}">
          <i class="fa-solid fa-heart-pulse"></i> Récupérer +${healAmount} PV
        </button>
        <button type="button" class="sovahp-reroll-btn sovahex-action-btn sovahex-btn-alt"
          data-hex-action="masterTransfer"
          data-warlock-uuid="${wUuid}"
          data-remaining-sec="${remainingSec}">
          <i class="fa-solid fa-skull"></i> Transférer (Cible ≤ 30 ft)
        </button>
      </div>
    </div>
  `;

  await ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor: warlock }),
    content
  });
}

async function rollAndPostArmorOfHexes({ warlock, attackerName = "L'attaquant", existingMessageId = null }) {
  const d6Roll = await new Roll("1d6").evaluate();
  if (game.dice3d?.showForRoll) {
    await game.dice3d.showForRoll(d6Roll, game.user, true).catch(() => {});
  }
  const deflected = d6Roll.total >= 4;
  const wName = foundry.utils.escapeHTML(warlock?.name || "Hexblade");
  const atkName = foundry.utils.escapeHTML(attackerName);

  const cat = deflected ? "cat-overdrive" : "cat-negative";
  const badge = deflected ? "4–6 : ATTAQUE ÉVITÉE !" : "1–3 : TOUCHÉ";
  const summary = deflected
    ? `<p><strong>${wName}</strong> déploie son <em>Armure de Maléfices</em> contre <strong>${atkName}</strong> : avec un <strong>${d6Roll.total}</strong> sur 1d6, l'attaque <strong>échoue automatiquement</strong> !</p>`
    : `<p><strong>${wName}</strong> tente d'invoquer son <em>Armure de Maléfices</em> contre <strong>${atkName}</strong>, mais obtient <strong>${d6Roll.total}</strong> sur 1d6 (4+ requis) — l'attaque passe.</p>`;

  const content = `
    <div class="sovahp-card ${cat} sovahex-card">
      <div class="sovahp-header">
        <span class="sovahp-title"><img src="${ARMOR_HEX_ICON}" class="sovahex-inline-icon" alt=""> Armor of Hexes</span>
        <span class="sovahp-badge">${badge}</span>
      </div>
      <div class="sovahp-dice-row">
        <div class="sovahp-die-pill">
          <span class="die-label">Jet de Réaction (1d6, 4+ évite)</span>
          <span class="die-val">${d6Roll.total}</span>
        </div>
      </div>
      <div class="sovahp-effect-box">${summary}</div>
    </div>
  `;

  if (existingMessageId) {
    const msg = game.messages?.get(existingMessageId);
    if (msg && (msg.isOwner || game.user?.isGM)) {
      await msg.update({ content });
    } else {
      game.socket?.emit(SOCKET_NAME, { action: "updateChatCard", payload: { messageId: existingMessageId, content } });
    }
  } else {
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: warlock }),
      rolls: [d6Roll],
      content
    });
  }

  if (deflected) {
    const tok = warlock?.getActiveTokens?.(true, true)?.[0] ?? null;
    playSubtleHexVfx(tok, 0x38bdf8);
  }

  return { d6Roll, deflected };
}

async function promptLocalArmorOfHexes({ warlockName, attackerName }) {
  const DialogV2 = foundry?.applications?.api?.DialogV2;
  if (!DialogV2) return false;
  try {
    return Boolean(await DialogV2.confirm({
      window: {
        title: "Armor of Hexes — Réaction (1d6)",
        icon: "fa-solid fa-shield-halved"
      },
      content: `<p><strong>${foundry.utils.escapeHTML(attackerName)}</strong> (affecté par votre <em>Malédiction du Magelame</em>) touche <strong>${foundry.utils.escapeHTML(warlockName)}</strong> !</p><p>Utiliser votre <strong>Réaction (Armor of Hexes)</strong> pour lancer <code>1d6</code> (sur <strong>4, 5 ou 6</strong>, l'attaque échoue) ?</p>`,
      yes: { label: "Utiliser ma Réaction (1d6)", default: true },
      no: { label: "Ignorer" },
      rejectClose: false
    }));
  } catch {
    return false;
  }
}

function findActiveNonGMOwner(actor) {
  if (!actor || !game.users) return null;
  for (const u of game.users) {
    if (!u.active || u.isGM) continue;
    if (actor.testUserPermission?.(u, "OWNER")) return u;
  }
  return null;
}

async function askOwnerArmorOfHexes(warlock, attackerName) {
  const playerOwner = findActiveNonGMOwner(warlock);
  if (!playerOwner || playerOwner.id === game.user?.id) {
    if (warlock.isOwner || game.user?.isGM) {
      return promptLocalArmorOfHexes({ warlockName: warlock.name, attackerName });
    }
    return false;
  }

  const requestId = foundry.utils.randomID();
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      PENDING_ARMOR_PROMPTS.delete(requestId);
      resolve(false);
    }, 15000);
    PENDING_ARMOR_PROMPTS.set(requestId, { resolve, timer });
    game.socket?.emit(SOCKET_NAME, {
      action: "promptArmorOfHexes",
      payload: {
        requestId,
        targetUserId: playerOwner.id,
        warlockName: warlock.name,
        attackerName
      }
    });
  });
}

export function attachHexbladeChatListeners(rootEl) {
  if (!rootEl) return;
  const buttons = rootEl.querySelectorAll(".sovahex-action-btn");
  for (const btn of buttons) {
    if (btn.dataset.sovahexBound) continue;
    btn.dataset.sovahexBound = "1";
    btn.addEventListener("click", async (ev) => {
      ev.preventDefault();
      const action = btn.dataset.hexAction;
      const warlockUuid = btn.dataset.warlockUuid;
      const warlock = warlockUuid ? await fromUuid(warlockUuid).catch(() => null) : null;
      if (!warlock) return;

      if (!warlock.isOwner && !game.user?.isGM) {
        ui.notifications?.warn("Seul le propriétaire du Magelame ou le MJ peut activer cet effet.");
        return;
      }

      const msgEl = btn.closest("[data-message-id]");
      const messageId = msgEl?.dataset?.messageId ?? null;

      if (action === "masterHeal") {
        const healAmount = Math.max(1, Number(btn.dataset.healAmount) || getHexCurseHealAmount(warlock));
        if (warlock.isOwner) {
          await executeHealWarlock({ warlockUuid: warlock.uuid, healAmount });
        } else {
          game.socket?.emit(SOCKET_NAME, { action: "healWarlock", payload: { warlockUuid: warlock.uuid, healAmount } });
        }
        if (messageId) {
          const resolvedHtml = `
            <div class="sovahp-card cat-positive sovahex-card">
              <div class="sovahp-header">
                <span class="sovahp-title"><img src="${CURSE_ICON}" class="sovahex-inline-icon" alt=""> Hexblade's Curse</span>
                <span class="sovahp-badge">+${healAmount} PV</span>
              </div>
              <div class="sovahp-effect-box">
                <p><strong>${foundry.utils.escapeHTML(warlock.name)}</strong> choisit de récupérer <strong>+${healAmount} PV</strong>.</p>
              </div>
            </div>
          `;
          if (game.messages?.get(messageId)?.isOwner || game.user?.isGM) {
            await executeUpdateChatCard({ messageId, content: resolvedHtml });
          } else {
            game.socket?.emit(SOCKET_NAME, { action: "updateChatCard", payload: { messageId, content: resolvedHtml } });
          }
        }
        return;
      }

      if (action === "masterTransfer") {
        if (isActorIncapacitated(warlock)) {
          ui.notifications?.warn("Impossible de transférer la malédiction en étant Neutralisé (Incapacitated).");
          return;
        }
        const newTarget = Array.from(game.user?.targets ?? [])[0];
        if (!newTarget?.actor) {
          ui.notifications?.warn("Ciblez d'abord une créature (touche T) à 30 ft maximum avant de cliquer sur Transférer.");
          return;
        }
        if ((newTarget.actor.system?.attributes?.hp?.value ?? 1) <= 0) {
          ui.notifications?.warn("Veuillez cibler une créature encore en vie.");
          return;
        }
        const warlockTok = warlock.getActiveTokens?.(true, true)?.[0];
        const dist = warlockTok ? getGridDistanceFeet(warlockTok, newTarget) : 0;
        if (dist > 30.5) {
          ui.notifications?.warn(`Cible hors de portée (${Math.round(dist)} ft > 30 ft maximum pour Master of Hexes).`);
          return;
        }
        const remainingSec = Math.max(6, Number(btn.dataset.remainingSec) || 60);
        await requestApplyHexCurse({
          warlockUuid: warlock.uuid,
          targetActorUuid: newTarget.actor.uuid,
          durationSeconds: remainingSec,
          clearOthers: true
        });
        if (messageId) {
          const resolvedHtml = `
            <div class="sovahp-card cat-chaos sovahex-card">
              <div class="sovahp-header">
                <span class="sovahp-title"><img src="${MASTER_HEX_ICON}" class="sovahex-inline-icon" alt=""> Master of Hexes</span>
                <span class="sovahp-badge">Transférée</span>
              </div>
              <div class="sovahp-effect-box">
                <p><strong>${foundry.utils.escapeHTML(warlock.name)}</strong> transfère sa <em>Malédiction du Magelame</em> sur <strong>${foundry.utils.escapeHTML(newTarget.name || newTarget.actor.name)}</strong> (sans soin).</p>
              </div>
            </div>
          `;
          if (game.messages?.get(messageId)?.isOwner || game.user?.isGM) {
            await executeUpdateChatCard({ messageId, content: resolvedHtml });
          } else {
            game.socket?.emit(SOCKET_NAME, { action: "updateChatCard", payload: { messageId, content: resolvedHtml } });
          }
        }
        return;
      }

      if (action === "armorOfHexes") {
        const attackerName = btn.dataset.attackerName || "L'attaquant";
        await rollAndPostArmorOfHexes({ warlock, attackerName, existingMessageId: messageId });
      }
    });
  }
}

export function registerHexbladeAutomation() {
  // 1. Socket listener for multi-user GM relay & player reaction prompts
  game.socket?.on(SOCKET_NAME, async (message) => {
    if (!message?.action) return;
    const { action, payload } = message;

    if (action === "applyHexCurse" && isResponsibleGM()) {
      await executeApplyHexCurse(payload);
    } else if (action === "clearWarlockCurses" && isResponsibleGM()) {
      await executeClearWarlockCurses(payload?.warlockUuid);
    } else if (action === "healWarlock" && isResponsibleGM()) {
      await executeHealWarlock(payload);
    } else if (action === "updateChatCard" && isResponsibleGM()) {
      await executeUpdateChatCard(payload);
    } else if (action === "promptArmorOfHexes" && payload?.targetUserId === game.user?.id) {
      const accepted = await promptLocalArmorOfHexes({
        warlockName: payload.warlockName,
        attackerName: payload.attackerName
      });
      game.socket?.emit(SOCKET_NAME, {
        action: "armorOfHexesResponse",
        payload: { requestId: payload.requestId, accepted }
      });
    } else if (action === "armorOfHexesResponse" && payload?.requestId) {
      const pending = PENDING_ARMOR_PROMPTS.get(payload.requestId);
      if (pending) {
        clearTimeout(pending.timer);
        PENDING_ARMOR_PROMPTS.delete(payload.requestId);
        pending.resolve(Boolean(payload.accepted));
      }
    }
  });

  // 2. Activity activation: Hexblade's Curse & Master of Hexes target application
  Hooks.on("dnd5e.postUseActivity", async (activity) => {
    const item = activity?.item;
    const warlock = activity?.actor;
    if (!item || !warlock) return;

    const identifier = item.system?.identifier;

    if (identifier === "hexblades-curse" && activity.type === "utility") {
      const targetToken = Array.from(game.user?.targets ?? [])[0];
      if (!targetToken?.actor) return;
      await requestApplyHexCurse({
        warlockUuid: warlock.uuid,
        targetActorUuid: targetToken.actor.uuid,
        durationSeconds: 60,
        clearOthers: true
      });
      return;
    }

    if (identifier === "master-of-hexes") {
      if (isActorIncapacitated(warlock)) {
        ui.notifications?.warn("Impossible d'utiliser Master of Hexes en étant Neutralisé (Incapacitated).");
        return;
      }
      const targetToken = Array.from(game.user?.targets ?? [])[0];
      if (!targetToken?.actor) {
        ui.notifications?.warn("Ciblez une créature à 30 ft maximum pour transférer votre Malédiction du Magelame.");
        return;
      }
      const warlockTok = warlock.getActiveTokens?.(true, true)?.[0];
      const dist = warlockTok ? getGridDistanceFeet(warlockTok, targetToken) : 0;
      if (dist > 30.5) {
        ui.notifications?.warn(`Cible hors de portée (${Math.round(dist)} ft > 30 ft maximum).`);
        return;
      }
      await requestApplyHexCurse({
        warlockUuid: warlock.uuid,
        targetActorUuid: targetToken.actor.uuid,
        durationSeconds: 60,
        clearOthers: true
      });
    }
  });

  // 3. Hex Warrior weapon bond management (warn on Two-Handed without Pact of the Blade & keep 1 active Hex Warrior bond)
  Hooks.on("createActiveEffect", async (effect, _options, userId) => {
    if (userId !== game.user?.id) return;
    if (!effect?.flags?.[MODULE_ID]?.isHexWarriorEnchantment && effect?.name !== "Hex Warrior Weapon") return;
    const weapon = effect.parent;
    if (!weapon || weapon.documentName !== "Item" || weapon.type !== "weapon") return;
    const actor = weapon.parent;
    if (!actor || actor.documentName !== "Actor") return;

    const isTwoHanded = Boolean(weapon.system?.properties?.has?.("two"));
    const hasPactOfTheBlade =
      hasFeature(actor, "pact-of-the-blade", /pact of the blade|pacte de la lame/i) ||
      weapon.effects?.some((e) => e.type === "enchantment" && /pact weapon/i.test(e.name || ""));

    if (isTwoHanded && !hasPactOfTheBlade) {
      ui.notifications?.warn(
        `Hex Warrior : "${weapon.name}" possède la propriété À deux mains (Two-Handed). Sans Pacte de la Lame, Hex Warrior ne s'applique qu'aux armes sans cette propriété.`
      );
    }

    // Remove previous Hex Warrior enchantments on other weapons of the same actor (1 Hex Warrior weapon per Long Rest)
    for (const otherItem of actor.items ?? []) {
      if (otherItem.id === weapon.id || otherItem.type !== "weapon") continue;
      for (const eff of otherItem.effects ?? []) {
        if (eff.flags?.[MODULE_ID]?.isHexWarriorEnchantment || eff.name === "Hex Warrior Weapon") {
          await eff.delete().catch(() => {});
        }
      }
    }
  });

  // 4. Hexblade's Curse: Critical Hit on 19–20 against cursed target
  Hooks.on("dnd5e.preRollAttack", (rollConfig, _dialogConfig, messageConfig) => {
    const activity = rollConfig?.subject;
    const attacker = activity?.actor;
    if (!attacker || isActorIncapacitated(attacker)) return;

    const targets = resolveRollTargetActors(rollConfig, messageConfig);
    if (!targets.length) return;
    if (!targets.some((t) => Boolean(getHexCurseOnActor(t, attacker)))) return;

    for (const r of rollConfig.rolls ?? []) {
      r.options ??= {};
      const current = Number.isFinite(Number(r.options.criticalSuccess)) ? Number(r.options.criticalSuccess) : 20;
      r.options.criticalSuccess = Math.min(current, 19);
    }
  });

  // 5. Hexblade's Curse: +@prof bonus damage on damage rolls against cursed target
  Hooks.on("dnd5e.preRollDamage", (rollConfig, _dialogConfig, messageConfig) => {
    const activity = rollConfig?.subject;
    if (!activity || activity.type === "heal") return;
    const attacker = activity?.actor;
    if (!attacker || isActorIncapacitated(attacker)) return;

    const targets = resolveRollTargetActors(rollConfig, messageConfig);
    if (!targets.length) return;
    if (!targets.some((t) => Boolean(getHexCurseOnActor(t, attacker)))) return;

    const prof = Number(attacker.system?.attributes?.prof ?? 0);
    if (prof <= 0) return;

    const firstRoll = rollConfig.rolls?.[0];
    if (!firstRoll) return;
    firstRoll.options ??= {};
    if (firstRoll.options._sovaHexCurseProfAdded) return;
    firstRoll.options._sovaHexCurseProfAdded = true;
    firstRoll.parts ??= [];
    firstRoll.data ??= {};
    firstRoll.data.hexCurseProf = prof;
    firstRoll.parts.push("@hexCurseProf");
  });

  // 6. Track pre-update HP so 0-HP transition fires exactly once
  Hooks.on("preUpdateActor", (actor, changes, options) => {
    if (foundry.utils.hasProperty(changes, "system.attributes.hp.value")) {
      options._sovaPrevHp = Number(actor.system?.attributes?.hp?.value ?? 0);
    }
  });

  // 7. Cursed target hits 0 HP -> Auto-heal or Master of Hexes choice; OR Hexblade hits 0 HP -> end curses
  Hooks.on("updateActor", async (actor, changes, options) => {
    if (!isResponsibleGM()) return;
    if (!foundry.utils.hasProperty(changes, "system.attributes.hp.value")) return;

    const prevHp = Number(options?._sovaPrevHp ?? 1);
    const newHp = Number(actor.system?.attributes?.hp?.value ?? 0);
    if (!(prevHp > 0 && newHp <= 0)) return;

    // Case A: If a Hexblade drops to 0 HP, end any active curses they placed
    if (hasFeature(actor, "hexblades-curse")) {
      await executeClearWarlockCurses(actor.uuid);
    }

    // Case B: If a cursed creature drops to 0 HP, trigger Curse Healing or Master of Hexes
    const curseEff = getHexCurseOnActor(actor);
    if (!curseEff) return;

    const warlockUuid = curseEff.flags?.[MODULE_ID]?.cursedByActorUuid;
    const warlock = warlockUuid ? await fromUuid(warlockUuid).catch(() => null) : null;
    const remainingSec = getRemainingCurseSeconds(curseEff);

    await curseEff.delete().catch(() => {});

    if (!warlock || isActorIncapacitated(warlock)) return;

    const healAmount = getHexCurseHealAmount(warlock);
    const hasMaster = hasFeature(warlock, "master-of-hexes", /master of hexes|maître des maléfices/i);
    await postCurseSlainCard({
      warlock,
      slainActor: actor,
      healAmount,
      hasMasterOfHexes: hasMaster,
      remainingSec
    });
  });

  // 8. End Hexblade's Curse early if the Hexblade becomes Incapacitated
  Hooks.on("applyActiveEffect", (actor, change) => {
    if (!isResponsibleGM() || !actor) return;
    if (isActorIncapacitated(actor) && hasFeature(actor, "hexblades-curse")) {
      executeClearWarlockCurses(actor.uuid);
    }
  });

  // 9. Accursed Specter: Post-summon Temp HP (floor(Warlock level / 2)) & +CHA Attack Bonus
  Hooks.on("dnd5e.postSummon", async (activity, _profile, createdTokens) => {
    if (activity?.item?.system?.identifier !== "accursed-specter") return;
    const warlock = activity.actor;
    if (!warlock || !Array.isArray(createdTokens) || !createdTokens.length) return;

    const warlockLevels = getWarlockLevel(warlock);
    const tempHp = Math.max(1, Math.floor(warlockLevels / 2));
    const chaBonus = Math.max(0, Number(warlock.system?.abilities?.cha?.mod ?? 0));
    const warlockToken = warlock.getActiveTokens?.(true, true)?.[0];
    const desiredDisposition = warlockToken?.document?.disposition ?? CONST.TOKEN_DISPOSITIONS.FRIENDLY;

    for (const tokDoc of createdTokens) {
      if (tokDoc.disposition !== desiredDisposition) {
        await tokDoc.update({ disposition: desiredDisposition }).catch(() => {});
      }
      await tokDoc.setFlag(MODULE_ID, "accursedSpecterOwner", warlock.uuid).catch(() => {});

      const specterActor = tokDoc.actor;
      if (!specterActor) continue;

      await specterActor.update({ "system.attributes.hp.temp": tempHp }).catch(() => {});

      if (chaBonus > 0) {
        const bonusStr = `+${chaBonus}`;
        const bondEffect = {
          _id: foundry.utils.randomID(),
          name: `Hexblade's Bond (+${chaBonus} Attack)`,
          type: "base",
          img: SPECTER_BOND_ICON,
          origin: activity.item.uuid,
          disabled: false,
          transfer: false,
          statuses: [],
          system: {
            changes: [
              { key: "system.rolls.attack.mwak.bonus", type: "add", value: bonusStr },
              { key: "system.rolls.attack.rwak.bonus", type: "add", value: bonusStr },
              { key: "system.rolls.attack.msak.bonus", type: "add", value: bonusStr },
              { key: "system.rolls.attack.rsak.bonus", type: "add", value: bonusStr }
            ]
          },
          description: `<p>Bonus aux jets d'attaque égal au modificateur de Charisme du Magelame (<code>+${chaBonus}</code>).</p>`,
          flags: {
            [MODULE_ID]: { isAccursedSpecterBond: true }
          }
        };
        await specterActor.createEmbeddedDocuments("ActiveEffect", [bondEffect]).catch(() => {});
      }
      playSubtleHexVfx(tokDoc, 0xa855f7);
    }
  });

  // 10. Accursed Specter: Vanish to the afterlife at the end of the Warlock's Long Rest
  Hooks.on("dnd5e.restCompleted", async (actor, result) => {
    if (!result?.longRest || !actor || !canvas?.scene) return;
    const toDelete = [];
    for (const tokDoc of canvas.scene.tokens ?? []) {
      if (tokDoc.getFlag?.(MODULE_ID, "accursedSpecterOwner") === actor.uuid) {
        toDelete.push(tokDoc.id);
      }
    }
    if (!toDelete.length) return;
    if (canvas.scene.isOwner || game.user?.isGM) {
      await canvas.scene.deleteEmbeddedDocuments("Token", toDelete).catch(() => {});
    }
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: `
        <div class="sovahp-card cat-chaos sovahex-card">
          <div class="sovahp-header">
            <span class="sovahp-title"><img src="${SPECTER_BOND_ICON}" class="sovahex-inline-icon" alt=""> Accursed Specter</span>
            <span class="sovahp-badge">Repos Long</span>
          </div>
          <div class="sovahp-effect-box">
            <p>Le repos long s'achève : le <strong>Spectre Maudit</strong> lié à <strong>${foundry.utils.escapeHTML(actor.name)}</strong> regagne l'au-delà.</p>
          </div>
        </div>
      `
    });
  });

  // 11a. Armor of Hexes — Full Midi-QoL v14 integration (intercepts hit and turns it into a Miss on 4–6!)
  Hooks.on("midi-qol.hitsChecked", async (workflow) => {
    const attacker = workflow?.actor;
    if (!attacker || !workflow?.hitTargets?.size) return;

    for (const defToken of Array.from(workflow.hitTargets)) {
      const defActor = defToken?.actor;
      if (!defActor) continue;
      if (!hasFeature(defActor, "armor-of-hexes", /armor of hexes|armure de maléfices/i)) continue;
      if (isActorIncapacitated(defActor)) continue;
      if (defActor.statuses?.has("reaction")) continue;
      if (!getHexCurseOnActor(attacker, defActor)) continue;

      const useReaction = await askOwnerArmorOfHexes(defActor, attacker.name || "L'attaquant");
      if (!useReaction) continue;

      if (globalThis.MidiQOL?.setReactionUsed) {
        await globalThis.MidiQOL.setReactionUsed({ actor: defActor }).catch(() => {});
      } else {
        await defActor.toggleStatusEffect?.("reaction", { active: true }).catch(() => {});
      }

      const { deflected } = await rollAndPostArmorOfHexes({
        warlock: defActor,
        attackerName: attacker.name || "L'attaquant"
      });

      if (deflected) {
        workflow.hitTargets.delete(defToken);
        workflow.hitTargetsEC?.delete?.(defToken);
      }
    }
  });

  // 11b. Armor of Hexes — Core dnd5e 6.1.2 prompt card when Midi-QoL is inactive
  Hooks.on("dnd5e.postRollAttack", async (rolls, { subject } = {}) => {
    if (isMidiActive()) return;
    const roll = rolls?.[0];
    const attacker = subject?.actor;
    if (!roll || !attacker || roll.isFumble) return;

    const targets = Array.from(game.user?.targets ?? []);
    for (const defToken of targets) {
      const defActor = defToken?.actor;
      if (!defActor) continue;
      if (!hasFeature(defActor, "armor-of-hexes", /armor of hexes|armure de maléfices/i)) continue;
      if (isActorIncapacitated(defActor)) continue;
      if (!getHexCurseOnActor(attacker, defActor)) continue;

      const ac = Number(defActor.system?.attributes?.ac?.value ?? 10);
      if (!roll.isCritical && roll.total < ac) continue;

      const wUuid = foundry.utils.escapeHTML(defActor.uuid);
      const atkName = foundry.utils.escapeHTML(attacker.name || "L'attaquant");
      const defName = foundry.utils.escapeHTML(defActor.name || "Hexblade");

      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: defActor }),
        content: `
          <div class="sovahp-card cat-overdrive sovahex-card">
            <div class="sovahp-header">
              <span class="sovahp-title"><img src="${ARMOR_HEX_ICON}" class="sovahex-inline-icon" alt=""> Armor of Hexes</span>
              <span class="sovahp-badge">Réaction Disponible</span>
            </div>
            <div class="sovahp-effect-box">
              <p><strong>${atkName}</strong> (maudit) touche <strong>${defName}</strong> (jet : <strong>${roll.total}</strong> contre CA <strong>${ac}</strong>).</p>
            </div>
            <div class="sovahex-btn-group">
              <button type="button" class="sovahp-reroll-btn sovahex-action-btn"
                data-hex-action="armorOfHexes"
                data-warlock-uuid="${wUuid}"
                data-attacker-name="${atkName}">
                <i class="fa-solid fa-shield-halved"></i> Réaction : Lancer 1d6 (4–6 = Raté)
              </button>
            </div>
          </div>
        `
      });
    }
  });
}
