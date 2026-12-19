/**
 * Sova's Bags — Custom Steinhardt Trick Weapon Automation (Foundry v14 / dnd5e 6.1.2+ / Midi-QoL v14+)
 *
 * Automates "Serment Solaire":
 * - Forme Masse (no `rch` property): live Weapon Mastery selector (`Sap` or `Push`) in Attack dialog.
 * - Transformation (`sgeh-monkeydm-transform`): golden solar glint VFX.
 * - Solar Charges (`0–3` stored on `system.uses` so Steinhardt transforms preserve them):
 *     * +1 charge every time an attack hits (Midi-QoL `RollComplete` or core `dnd5e` `rollAttack`/`rollDamage`).
 *     * Reset to 0/3 on Short or Long Rest.
 * - Jugement Solaire (3 Charges):
 *     * Auto-posts a 1-click Chat Card on hit when at 3/3 charges.
 *     * Consumes 3 charges -> target CON Save (DD = 8 + prof + weapon attack ability mod).
 *     * Fail: 3d8 Fire damage. If killed (HP > 0 -> 0): massive solar explosion VFX/SFX +
 *       1d8 Fire + 1d8 Radiant splash to enemies within 10 ft / 3 m (DEX Save for half).
 *     * Also watches manual uses of `sovaActSavSerm01` from the character sheet for the death explosion.
 */

const MODULE_ID = "sovas-bags";
const SOCKET_NAME = `module.${MODULE_ID}`;
const SERMENT_SOLAIRE_ID = "serment-solaire";
const SERMENT_ICON = "modules/sovas-bags/assets/SermentSolaire_Masse.webp";
const EXPLOSION_SFX = "modules/psfx-patreon/library/3rd-level-spells/fireball/v1/fireball-explosion-01.ogg";
const EXPLOSION_MAIN = "modules/jb2a_patreon/Library/Generic/Explosion/Explosion_05_Regular_Orange_1200x1200.webm";
const EXPLOSION_FLASH = "modules/jb2a_patreon/Library/Generic/Explosion/Explosion_02_Yellow_400x400.webm";
const EXPLOSION_SPARKS = "modules/jb2a_patreon/Library/Generic/Particles/ParticleBurstCircle01_01_Regular_Yellow_600x600.webm";

const _recentAttackTracker = new Map();
const _manualJudgementWatch = new Map(); // actorUuid -> { wielderUuid, dc, expiresAt }

function isResponsibleGM() {
  if (!game?.user?.isGM) return false;
  const activeGM = game.users?.activeGM;
  return activeGM ? activeGM.id === game.user.id : true;
}

function isMidiActive() {
  return Boolean(game.modules?.get("midi-qol")?.active);
}

function hasActiveNonGmOwner(actor) {
  if (!actor || !game?.users) return false;
  for (const u of game.users) {
    if (u.isGM || !u.active) continue;
    if (actor.testUserPermission?.(u, "OWNER")) return true;
  }
  return false;
}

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

export function getSolarCharges(item) {
  const max = Number(item?.system?.uses?.max) || 3;
  const spent = Number(item?.system?.uses?.spent ?? max);
  return Math.max(0, Math.min(max, max - spent));
}

async function setSolarCharges(item, charges) {
  if (!item) return 0;
  const max = Number(item.system?.uses?.max) || 3;
  const clamped = Math.max(0, Math.min(max, Math.round(charges)));
  const nextSpent = Math.max(0, Math.min(max, max - clamped));
  if (Number(item.system?.uses?.spent) !== nextSpent) {
    await item.update({ "system.uses.spent": nextSpent }).catch(() => {});
  }
  return clamped;
}

export function getSermentSaveDC(actor, item) {
  const prof = Number(actor?.system?.attributes?.prof ?? 2);
  const strMod = Number(actor?.system?.abilities?.str?.mod ?? 0);
  const chaMod = Number(actor?.system?.abilities?.cha?.mod ?? 0);

  let usesCha = false;
  for (const eff of item?.effects ?? []) {
    if (eff.disabled) continue;
    const changes = eff.system?.changes ?? eff.changes ?? [];
    for (const c of changes) {
      if (String(c.key || "").includes("attack.ability") && String(c.value || "").toLowerCase() === "cha") {
        usesCha = true;
      }
    }
  }

  const bestMod = usesCha ? Math.max(strMod, chaMod) : strMod;
  return 8 + prof + bestMod;
}

function getTokenCenter(tokOrDoc) {
  const doc = tokOrDoc?.document ?? tokOrDoc;
  if (!doc) return null;
  const obj = tokOrDoc?.object ?? doc?.object;
  if (obj?.center) return obj.center;
  if (typeof doc.getCenterPoint === "function") return doc.getCenterPoint();
  const sizeX = globalThis.canvas?.grid?.sizeX ?? globalThis.canvas?.grid?.size ?? 100;
  const sizeY = globalThis.canvas?.grid?.sizeY ?? globalThis.canvas?.grid?.size ?? 100;
  return {
    x: (doc.x ?? 0) + (doc.width ?? 1) * sizeX * 0.5,
    y: (doc.y ?? 0) + (doc.height ?? 1) * sizeY * 0.5
  };
}

function getFootprintCenters(tokDoc) {
  const grid = globalThis.canvas?.grid;
  const sizeX = grid?.sizeX ?? grid?.size ?? 100;
  const sizeY = grid?.sizeY ?? grid?.size ?? 100;
  const w = Math.max(1, Math.round(tokDoc.width ?? 1));
  const h = Math.max(1, Math.round(tokDoc.height ?? 1));
  if (w === 1 && h === 1) return [getTokenCenter(tokDoc)];

  const pts = [];
  for (let gx = 0; gx < w; gx++) {
    for (let gy = 0; gy < h; gy++) {
      pts.push({
        x: (tokDoc.x ?? 0) + (gx + 0.5) * sizeX,
        y: (tokDoc.y ?? 0) + (gy + 0.5) * sizeY
      });
    }
  }
  return pts;
}

function getFootprintDistanceFeet(tokDocA, tokDocB) {
  const grid = globalThis.canvas?.grid;
  if (!tokDocA || !tokDocB || !grid) return Infinity;
  const ptsA = getFootprintCenters(tokDocA);
  const ptsB = getFootprintCenters(tokDocB);

  let best = Infinity;
  for (const a of ptsA) {
    for (const b of ptsB) {
      let d = Infinity;
      try {
        const res = grid.measurePath?.([a, b]);
        if (Number.isFinite(res?.distance)) d = res.distance;
      } catch {
        // Fallback below
      }
      if (!Number.isFinite(d)) {
        const pxDist = Math.hypot(b.x - a.x, b.y - a.y);
        const gridPx = grid.size || 100;
        const unitDist = globalThis.canvas?.scene?.grid?.distance || 5;
        d = (pxDist / gridPx) * unitDist;
      }
      if (d < best) best = d;
    }
  }
  return best;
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
  const center = token ? getTokenCenter(token) : null;
  if (center && typeof globalThis.canvas?.ping === "function") {
    globalThis.canvas.ping(center, { color: 0xf59e0b, size: 95, duration: 900 });
  }

  if (token && typeof globalThis.Sequence !== "undefined") {
    try {
      const seq = new globalThis.Sequence();
      if (await checkAssetSrc(EXPLOSION_SPARKS)) {
        seq.effect()
          .file(EXPLOSION_SPARKS)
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

async function playSolarExplosionVfx(tokenOrDoc) {
  const doc = tokenOrDoc?.document ?? tokenOrDoc;
  const obj = tokenOrDoc?.object ?? doc?.object;
  const center = getTokenCenter(doc);

  if (center && typeof globalThis.canvas?.ping === "function") {
    globalThis.canvas.ping(center, { color: 0xf97316, size: 220, duration: 1500 });
  }

  if (typeof globalThis.Sequence !== "undefined" && (obj || center)) {
    try {
      const seq = new globalThis.Sequence();
      let hasSteps = false;
      const loc = obj || center;

      if (await checkAssetSrc(EXPLOSION_SFX)) {
        seq.sound().file(EXPLOSION_SFX).volume(0.8);
        hasSteps = true;
      }
      if (await checkAssetSrc(EXPLOSION_FLASH)) {
        seq.effect()
          .file(EXPLOSION_FLASH)
          .atLocation(loc)
          .scaleToObject(3.2)
          .fadeIn(50)
          .fadeOut(250);
        hasSteps = true;
      }
      if (await checkAssetSrc(EXPLOSION_MAIN)) {
        seq.effect()
          .file(EXPLOSION_MAIN)
          .atLocation(loc)
          .scaleToObject(4.2)
          .fadeIn(40)
          .fadeOut(450);
        hasSteps = true;
      }
      if (await checkAssetSrc(EXPLOSION_SPARKS)) {
        seq.effect()
          .file(EXPLOSION_SPARKS)
          .atLocation(loc)
          .scaleToObject(3.6)
          .fadeIn(80)
          .fadeOut(500);
        hasSteps = true;
      }
      if (hasSteps) {
        seq.canvasPan().shake({ duration: 500, strength: 16, rotation: true, fadeOutDuration: 280 });
        await seq.play();
      }
    } catch (err) {
      console.warn("Sova's Bags | Solar Explosion VFX skipped:", err);
    }
  }
}

async function rollActorSaveTotal(actor, ability) {
  if (!actor) return { total: 0, roll: null };
  const ab = actor.system?.abilities?.[ability];
  const saveMod = Number(ab?.save?.value ?? ab?.save ?? ab?.mod ?? 0);
  const formula = saveMod >= 0 ? `1d20 + ${saveMod}` : `1d20 - ${Math.abs(saveMod)}`;
  const roll = await new Roll(formula).evaluate();
  return { total: roll.total, roll };
}

function getWielderDisposition(wielder) {
  const tok = wielder?.getActiveTokens?.(true, true)?.[0];
  if (tok?.document && Number.isFinite(tok.document.disposition)) return tok.document.disposition;
  return wielder?.hasPlayerOwner
    ? CONST.TOKEN_DISPOSITIONS.FRIENDLY
    : CONST.TOKEN_DISPOSITIONS.HOSTILE;
}

function isEnemyToken(candidateDoc, wielder, wielderDisp) {
  if (!candidateDoc?.actor) return false;
  if (candidateDoc.actor.uuid === wielder?.uuid) return false;
  const hp = Number(candidateDoc.actor.system?.attributes?.hp?.value ?? 0);
  if (hp <= 0) return false;

  const candDisp = candidateDoc.disposition;
  if (candDisp === wielderDisp) return false;
  if (wielderDisp === CONST.TOKEN_DISPOSITIONS.FRIENDLY) {
    if (candidateDoc.actor.hasPlayerOwner) return false;
    return candDisp === CONST.TOKEN_DISPOSITIONS.HOSTILE || candDisp === CONST.TOKEN_DISPOSITIONS.NEUTRAL;
  }
  return candDisp !== wielderDisp;
}

async function triggerSolarDeathExplosion({ wielder, targetTokenDoc, targetActor, dc }) {
  await playSolarExplosionVfx(targetTokenDoc || targetActor?.getActiveTokens?.(true, true)?.[0]);

  const blastFire = await new Roll("1d8").evaluate();
  const blastRad = await new Roll("1d8").evaluate();
  const scene = targetTokenDoc?.parent || globalThis.canvas?.scene;
  const wielderDisp = getWielderDisposition(wielder);
  const affectedRows = [];

  if (scene && targetTokenDoc) {
    for (const candDoc of scene.tokens ?? []) {
      if (candDoc.id === targetTokenDoc.id) continue;
      if (!isEnemyToken(candDoc, wielder, wielderDisp)) continue;
      const distFt = getFootprintDistanceFeet(targetTokenDoc, candDoc);
      if (distFt > 10.5) continue;

      const { total: dexTotal } = await rollActorSaveTotal(candDoc.actor, "dex");
      const saved = dexTotal >= dc;
      const dmgPayload = [
        { value: blastFire.total, type: "fire" },
        { value: blastRad.total, type: "radiant" }
      ];
      await candDoc.actor.applyDamage(dmgPayload, { multiplier: saved ? 0.5 : 1 }).catch(() => {});

      const rawSum = blastFire.total + blastRad.total;
      const shownDmg = saved ? Math.floor(rawSum / 2) : rawSum;
      affectedRows.push(
        `<li><strong>${foundry.utils.escapeHTML(candDoc.name || candDoc.actor.name)}</strong> — JDS DEX <strong>${dexTotal}</strong> vs DD ${dc} (${saved ? "Réussi, ½" : "Échec"}) : <strong>${shownDmg}</strong> dégât(s)</li>`
      );
    }
  }

  return {
    blastFire,
    blastRad,
    affectedRows
  };
}

async function updateOrCreateSolarCard(messageId, content, speakerActor, rolls = []) {
  if (messageId) {
    const msg = game.messages?.get(messageId);
    if (msg && (msg.isOwner || game.user?.isGM)) {
      await msg.update({ content }).catch(() => {});
      return msg;
    }
  }
  return ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor: speakerActor }),
    rolls,
    content
  });
}

async function postSolarJudgementPromptCard({ wielder, item, targetTokenDoc }) {
  const dc = getSermentSaveDC(wielder, item);
  const esc = foundry.utils.escapeHTML;
  const targetName = targetTokenDoc?.name || targetTokenDoc?.actor?.name || "Cible actuelle (touche T)";
  const wUuid = esc(wielder.uuid);
  const iUuid = esc(item.uuid);
  const tUuid = esc(targetTokenDoc?.uuid || "");

  await ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor: wielder }),
    content: `
      <div class="sovahp-card cat-negative sova-solar-card">
        <div class="sovahp-header">
          <span class="sovahp-title"><img src="${SERMENT_ICON}" class="sovahex-inline-icon" alt=""> Jugement Solaire</span>
          <span class="sovahp-badge">3 / 3 Charges</span>
        </div>
        <div class="sovahp-effect-box">
          <p><strong>${esc(wielder.name)}</strong> charge <em>Serment Solaire</em> au maximum après avoir touché <strong>${esc(targetName)}</strong> !</p>
          <p>Consommer les <strong>3 Charges</strong> : <strong>JDS CON DD ${dc}</strong> — <strong>3d8 feu</strong> en cas d'échec. Si la cible meurt, elle <strong>explose</strong> (1d8 feu + 1d8 radiant aux ennemis à 3 m).</p>
        </div>
        <div class="sovahex-btn-group">
          <button type="button" class="sovahp-reroll-btn sova-solar-btn"
            data-wielder-uuid="${wUuid}"
            data-item-uuid="${iUuid}"
            data-target-token-uuid="${tUuid}">
            <i class="fa-solid fa-fire-flame-curved"></i> Libérer Jugement Solaire (3/3 Charges)
          </button>
        </div>
      </div>
    `
  });
}

async function executeSolarJudgement({ wielderUuid, itemUuid, targetTokenUuid, fallbackTargetTokenUuid = null, messageId = null }) {
  const wielder = wielderUuid ? await fromUuid(wielderUuid).catch(() => null) : null;
  const item = itemUuid ? await fromUuid(itemUuid).catch(() => null) : null;
  const resolvedTargetDoc =
    (targetTokenUuid ? await fromUuid(targetTokenUuid).catch(() => null) : null) ||
    (fallbackTargetTokenUuid ? await fromUuid(fallbackTargetTokenUuid).catch(() => null) : null);
  const targetDoc = resolvedTargetDoc?.document ?? resolvedTargetDoc;
  const targetActor = targetDoc?.actor ?? null;

  if (!wielder || !item || !targetActor) {
    ui.notifications?.warn("Cible invalide pour Jugement Solaire (ciblez un ennemi avec T).");
    return false;
  }

  if (getSolarCharges(item) < 3) {
    ui.notifications?.warn("Serment Solaire n'a plus ses 3 Charges Solaires.");
    return false;
  }

  await setSolarCharges(item, 0);
  const dc = getSermentSaveDC(wielder, item);
  const esc = foundry.utils.escapeHTML;
  const targetName = targetDoc?.name || targetActor.name;

  const { total: conTotal, roll: conRoll } = await rollActorSaveTotal(targetActor, "con");
  const saved = conTotal >= dc;

  if (saved) {
    const html = `
      <div class="sovahp-card cat-chaos sova-solar-card">
        <div class="sovahp-header">
          <span class="sovahp-title"><img src="${SERMENT_ICON}" class="sovahex-inline-icon" alt=""> Jugement Solaire</span>
          <span class="sovahp-badge">Résisté</span>
        </div>
        <div class="sovahp-effect-box">
          <p><strong>${esc(targetName)}</strong> réussit son jet de sauvegarde de Constitution (<strong>${conTotal}</strong> vs DD <strong>${dc}</strong>) et ne subit aucun dégât.</p>
          <p class="sova-solar-sub"><em>Charges Solaires : 0 / 3</em></p>
        </div>
      </div>
    `;
    await updateOrCreateSolarCard(messageId, html, wielder, conRoll ? [conRoll] : []);
    return true;
  }

  const fireRoll = await new Roll("3d8").evaluate();
  const prevHp = Number(targetActor.system?.attributes?.hp?.value ?? 0);
  await targetActor.applyDamage([{ value: fireRoll.total, type: "fire" }]).catch(() => {});
  const newHp = Number(targetActor.system?.attributes?.hp?.value ?? 0);
  const killed = prevHp > 0 && newHp <= 0;

  let explosionHtml = "";
  const extraRolls = [conRoll, fireRoll].filter(Boolean);
  if (killed) {
    const blast = await triggerSolarDeathExplosion({ wielder, targetTokenDoc: targetDoc, targetActor, dc });
    extraRolls.push(blast.blastFire, blast.blastRad);
    explosionHtml = `
      <div class="sova-solar-explosion-box">
        <div class="sova-solar-explosion-title"><i class="fa-solid fa-burst"></i> EXPLOSION SOLAIRE ! (${blast.blastFire.total} Feu + ${blast.blastRad.total} Radiant)</div>
        ${blast.affectedRows.length
          ? `<ul class="sova-solar-blast-list">${blast.affectedRows.join("")}</ul>`
          : `<p style="margin:3px 0 0 0;font-size:11.5px;">Aucun autre ennemi dans un rayon de 3 m (10 ft).</p>`}
      </div>
    `;
  }

  const html = `
    <div class="sovahp-card cat-negative sova-solar-card">
      <div class="sovahp-header">
        <span class="sovahp-title"><img src="${SERMENT_ICON}" class="sovahex-inline-icon" alt=""> Jugement Solaire</span>
        <span class="sovahp-badge">${killed ? "EXPLOSION !" : `${fireRoll.total} Feu`}</span>
      </div>
      <div class="sovahp-effect-box">
        <p><strong>${esc(targetName)}</strong> rate son JDS de Constitution (<strong>${conTotal}</strong> vs DD <strong>${dc}</strong>) et subit <strong>${fireRoll.total} dégâts de feu</strong> (3d8) !</p>
        ${explosionHtml}
        <p class="sova-solar-sub"><em>Charges Solaires : 0 / 3</em></p>
      </div>
    </div>
  `;
  await updateOrCreateSolarCard(messageId, html, wielder, extraRolls);
  return true;
}

async function onConfirmedSermentHit(wielder, item, targetTokenDoc) {
  if (!wielder || !item) return;
  const oldCharges = getSolarCharges(item);
  const newCharges = Math.min(3, oldCharges + 1);
  if (newCharges > oldCharges) {
    await setSolarCharges(item, newCharges);
  }

  if (newCharges >= 3) {
    const alive = targetTokenDoc?.actor ? Number(targetTokenDoc.actor.system?.attributes?.hp?.value ?? 1) > 0 : true;
    if (alive) {
      await postSolarJudgementPromptCard({ wielder, item, targetTokenDoc });
    }
  } else {
    ui.notifications?.info(`Serment Solaire : ${newCharges}/3 Charge${newCharges > 1 ? "s" : ""} Solaire${newCharges > 1 ? "s" : ""}`);
  }
}

export function attachTrickWeaponChatListeners(rootEl) {
  if (!rootEl) return;
  for (const btn of rootEl.querySelectorAll(".sova-solar-btn")) {
    if (btn.dataset.sovaSolarBound) continue;
    btn.dataset.sovaSolarBound = "1";
    btn.addEventListener("click", async (ev) => {
      ev.preventDefault();
      const wielderUuid = btn.dataset.wielderUuid;
      const itemUuid = btn.dataset.itemUuid;
      const wielder = wielderUuid ? await fromUuid(wielderUuid).catch(() => null) : null;
      if (!wielder || (!wielder.isOwner && !game.user?.isGM)) {
        ui.notifications?.warn("Seul le porteur de Serment Solaire ou le MJ peut libérer Jugement Solaire.");
        return;
      }

      const fallbackTok = Array.from(game.user?.targets ?? [])[0]?.document ?? null;
      const msgEl = btn.closest("[data-message-id]");
      const payload = {
        wielderUuid,
        itemUuid,
        targetTokenUuid: btn.dataset.targetTokenUuid || null,
        fallbackTargetTokenUuid: fallbackTok?.uuid || null,
        messageId: msgEl?.dataset?.messageId ?? null
      };

      btn.disabled = true;
      try {
        if (game.user?.isGM) {
          await executeSolarJudgement(payload);
        } else if (game.users?.activeGM) {
          game.socket?.emit(SOCKET_NAME, { action: "executeSolarJudgement", payload });
        } else {
          ui.notifications?.warn("Un MJ doit être connecté pour résoudre Jugement Solaire.");
        }
      } finally {
        btn.disabled = false;
      }
    });
  }
}

export function registerTrickWeaponAutomation() {
  // 0. Socket handler for non-GM player 1-click Jugement Solaire execution
  game.socket?.on(SOCKET_NAME, async (msg) => {
    if (msg?.action === "executeSolarJudgement" && isResponsibleGM()) {
      await executeSolarJudgement(msg.payload || {});
    }
  });

  // 1. Live `Sap` / `Push` Weapon Mastery selector in Forme Masse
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

  // 2. Persist chosen Forme Masse mastery + Core dnd5e hit charge gain (when Midi-QoL inactive)
  Hooks.on("dnd5e.rollAttack", async (rolls, data) => {
    const item = data?.subject?.item;
    if (!isSermentSolaire(item)) return;

    if (isMaceForm(item) && item.isOwner && !item.inCompendium) {
      const chosen = rolls?.[0]?.options?.mastery;
      if (chosen === "sap" || chosen === "push") {
        const prevPref = item.getFlag?.(MODULE_ID, "preferredMaceMastery");
        const updates = {};
        if (prevPref !== chosen) updates[`flags.${MODULE_ID}.preferredMaceMastery`] = chosen;
        if (item.system?.mastery !== chosen) updates["system.mastery"] = chosen;
        if (Object.keys(updates).length) {
          await item.update(updates).catch(() => {});
        }
      }
    }

    if (isMidiActive() || data?.subject?.type !== "attack") return;
    if (!item.isOwner || item.inCompendium) return;

    const roll = rolls?.[0];
    const targets = Array.from(game.user?.targets ?? []);
    if (!roll) return;

    if (targets.length > 0) {
      const tTok = targets[0];
      const ac = Number(tTok.actor?.system?.attributes?.ac?.value ?? 10);
      const isHit = !roll.isFumble && (roll.isCritical || roll.total >= ac);
      _recentAttackTracker.set(item.uuid, { at: Date.now(), resolved: true });
      if (isHit) {
        await onConfirmedSermentHit(data.subject.actor, item, tTok.document ?? tTok);
      }
    } else {
      _recentAttackTracker.set(item.uuid, { at: Date.now(), resolved: false });
    }
  });

  // 3. Core dnd5e fallback: if player rolled attack without targeting then rolled damage, grant charge once
  Hooks.on("dnd5e.rollDamage", async (_rolls, data) => {
    if (isMidiActive()) return;
    const item = data?.subject?.item;
    if (!isSermentSolaire(item) || data?.subject?.type !== "attack") return;
    if (!item.isOwner || item.inCompendium) return;

    const tracked = _recentAttackTracker.get(item.uuid);
    if (tracked && tracked.resolved && Date.now() - tracked.at < 30000) return;

    _recentAttackTracker.set(item.uuid, { at: Date.now(), resolved: true });
    const targetTok = Array.from(game.user?.targets ?? [])[0];
    await onConfirmedSermentHit(data.subject.actor, item, targetTok?.document ?? targetTok ?? null);
  });

  // 4. Midi-QoL v14 authoritative hit detection (1 charge per hitting attack, no double counting)
  Hooks.on("midi-qol.RollComplete", async (workflow) => {
    const item = workflow?.item;
    if (!isSermentSolaire(item) || workflow?.activity?.type !== "attack") return;
    if (!workflow?.hitTargets?.size) return;

    const wielder = workflow.actor;
    if (!item.isOwner || item.inCompendium) return;
    if (game.user?.isGM && hasActiveNonGmOwner(wielder)) return;

    const hitTok = Array.from(workflow.hitTargets)[0];
    await onConfirmedSermentHit(wielder, item, hitTok?.document ?? hitTok ?? null);
  });

  // 5. Transform VFX + Manual Jugement Solaire sheet activity dynamic DC & death explosion watch
  Hooks.on("dnd5e.preUseActivity", (activity) => {
    const item = activity?.item;
    if (!isSermentSolaire(item)) return;
    if (activity.id !== "sovaActSavSerm01" && !/jugement solaire/i.test(activity.name || "")) return;

    const dc = getSermentSaveDC(activity.actor, item);
    if (activity.save?.dc) {
      activity.updateSource?.({
        "save.dc.calculation": "",
        "save.dc.formula": String(dc)
      });
    }

    const targets = Array.from(game.user?.targets ?? []);
    const expiresAt = Date.now() + 25000;
    for (const tok of targets) {
      if (tok?.actor?.uuid) {
        _manualJudgementWatch.set(tok.actor.uuid, {
          wielderUuid: activity.actor?.uuid || "",
          dc,
          expiresAt
        });
      }
    }
  });

  Hooks.on("dnd5e.postUseActivity", (activity) => {
    const item = activity?.item;
    if (!isSermentSolaire(item)) return;
    if (activity?.type === "sgeh-monkeydm-transform") {
      playSermentTransformVfx(activity.actor);
    }
  });

  Hooks.on("preUpdateActor", (actor, changes, options) => {
    if (foundry.utils.hasProperty(changes, "system.attributes.hp.value")) {
      options._sovaSolarPrevHp = Number(actor.system?.attributes?.hp?.value ?? 0);
    }
  });

  Hooks.on("updateActor", async (actor, changes, options) => {
    if (!isResponsibleGM()) return;
    if (!foundry.utils.hasProperty(changes, "system.attributes.hp.value")) return;

    const watch = _manualJudgementWatch.get(actor.uuid);
    if (!watch) return;
    if (Date.now() > watch.expiresAt) {
      _manualJudgementWatch.delete(actor.uuid);
      return;
    }

    const prevHp = Number(options?._sovaSolarPrevHp ?? 1);
    const newHp = Number(actor.system?.attributes?.hp?.value ?? 0);
    if (!(prevHp > 0 && newHp <= 0)) return;

    _manualJudgementWatch.delete(actor.uuid);
    const wielder = watch.wielderUuid ? await fromUuid(watch.wielderUuid).catch(() => null) : null;
    const tok = actor.getActiveTokens?.(true, true)?.[0];
    const blast = await triggerSolarDeathExplosion({
      wielder,
      targetTokenDoc: tok?.document ?? tok ?? null,
      targetActor: actor,
      dc: watch.dc
    });
    const esc = foundry.utils.escapeHTML;
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: wielder || actor }),
      rolls: [blast.blastFire, blast.blastRad],
      content: `
        <div class="sovahp-card cat-negative sova-solar-card">
          <div class="sovahp-header">
            <span class="sovahp-title"><img src="${SERMENT_ICON}" class="sovahex-inline-icon" alt=""> Explosion Solaire !</span>
            <span class="sovahp-badge">0 PV</span>
          </div>
          <div class="sovahp-effect-box">
            <p><strong>${esc(actor.name)}</strong> explose sous l'effet de <em>Jugement Solaire</em> ! (${blast.blastFire.total} Feu + ${blast.blastRad.total} Radiant)</p>
            ${blast.affectedRows.length
              ? `<ul class="sova-solar-blast-list">${blast.affectedRows.join("")}</ul>`
              : `<p style="margin:3px 0 0 0;font-size:11.5px;">Aucun autre ennemi dans un rayon de 3 m (10 ft).</p>`}
          </div>
        </div>
      `
    });
  });

  // 6. Reset Solar Charges to 0/3 on any Short or Long Rest
  Hooks.on("dnd5e.restCompleted", async (actor) => {
    if (!actor?.items || !actor.isOwner) return;
    if (game.user?.isGM && hasActiveNonGmOwner(actor)) return;
    for (const item of actor.items) {
      if (isSermentSolaire(item) && getSolarCharges(item) > 0) {
        await setSolarCharges(item, 0);
      }
    }
  });
}
