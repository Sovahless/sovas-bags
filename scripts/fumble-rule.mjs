/**
 * Sova's Bags — Homebrew "3rd Critical Failure = Critical Success" Rule & Discreet Tracker
 */

export const MODULE_ID = "sovas-bags";
export const FUMBLE_FLAG = "fumbleCount";
export const CHAT_FLAG = "fumbleRule";
export const CRIT_OVERRIDE_SOUND = `modules/${MODULE_ID}/assets/daga-kotowaru.ogg`;
export const CRIT_FOLLOWUP_SOUND = `modules/${MODULE_ID}/assets/il-vento-doro-finisgde.ogg`;
export const JOJO_KANJI_SPRITE = `modules/${MODULE_ID}/assets/danger-jojo.webp`;
export const JOJO_KANJI_WEBM = `modules/${MODULE_ID}/assets/danger-jojo.webm`;

const DAGA_KOTOWARU_DURATION_MS = 1351;
const IL_VENTO_DORO_DURATION_MS = 6035;
const CRIT_OVERRIDE_TOTAL_MS = DAGA_KOTOWARU_DURATION_MS + IL_VENTO_DORO_DURATION_MS + 120;

const PROCESSED_MESSAGES = new Set();
const PLAYED_VFX_MESSAGES = new Set();

function t(key, data = null) {
  if (!game?.i18n) return key;
  return data ? game.i18n.format(key, data) : game.i18n.localize(key);
}

export function isFumbleRuleEnabled() {
  try {
    return Boolean(game?.settings?.get(MODULE_ID, "fumbleCritRuleEnabled"));
  } catch {
    return false;
  }
}

function isCharactersOnly() {
  try {
    return Boolean(game?.settings?.get(MODULE_ID, "fumbleCritRuleCharactersOnly"));
  } catch {
    return true;
  }
}

function shouldShowChatBadges() {
  try {
    return Boolean(game?.settings?.get(MODULE_ID, "fumbleCritRuleChatBadges"));
  } catch {
    return true;
  }
}

function getJojoVfxMode() {
  try {
    return String(game?.settings?.get(MODULE_ID, "fumbleCritRuleJojoMode") || "thirdOnly");
  } catch {
    return "thirdOnly";
  }
}

export function isEligibleActor(actor) {
  if (!actor) return false;
  if (isCharactersOnly() && actor.type !== "character") return false;
  return actor.type === "character" || actor.type === "npc";
}

export function getFumbleCount(actor) {
  const raw = Number(actor?.getFlag?.(MODULE_ID, FUMBLE_FLAG) ?? 0);
  if (!Number.isFinite(raw)) return 0;
  return Math.max(0, Math.min(2, Math.floor(raw)));
}

export async function setFumbleCount(actor, count) {
  if (!actor) return 0;
  const clamped = Math.max(0, Math.min(2, Math.floor(Number(count) || 0)));
  await actor.setFlag(MODULE_ID, FUMBLE_FLAG, clamped);
  return clamped;
}

export async function resetSessionFumbles() {
  if (!game?.user?.isGM) return 0;
  let count = 0;
  for (const actor of game.actors ?? []) {
    if (getFumbleCount(actor) > 0) {
      await actor.setFlag(MODULE_ID, FUMBLE_FLAG, 0);
      count++;
    }
  }
  return count;
}

/**
 * Determine if an evaluated Roll contains a *kept* critical failure on a d20.
 * Dropped dice (e.g. a 1 rolled and discarded due to Advantage `2d20kh` or Halfling Lucky reroll)
 * are strictly ignored so only actually-kept critical failures count.
 * @param {object} roll
 * @returns {boolean}
 */
export function rollHasKeptCriticalFailure(roll) {
  if (!roll || roll._evaluated === false) return false;
  const dice = Array.isArray(roll.dice)
    ? roll.dice
    : Array.isArray(roll.terms)
      ? roll.terms.filter((term) => term?.faces === 20 && Array.isArray(term.results))
      : [];

  const d20Terms = dice.filter((term) => term?.faces === 20 && Array.isArray(term.results));
  if (!d20Terms.length) return false;

  for (const d20 of d20Terms) {
    const activeResults = d20.results.filter(
      (r) => r && r.active === true && !r.discarded && !r.rerolled
    );
    if (!activeResults.length) continue;

    const threshold = Number.isFinite(Number(d20.options?.criticalFailure))
      ? Number(d20.options.criticalFailure)
      : 1;

    // On D20Roll with Advantage/Disadvantage, d20.total equals the kept roll(s),
    // and activeResults only holds kept dice (never discarded ones).
    if (typeof roll.isFumble === "boolean" && d20 === (roll.d20 ?? d20Terms[0])) {
      if (roll.isFumble && activeResults.some((r) => r.result <= threshold)) {
        return true;
      }
      continue;
    }

    if (activeResults.some((r) => r.result <= threshold)) {
      return true;
    }
  }
  return false;
}

function resolveMessageActor(message) {
  const speaker = message?.speaker ?? {};
  if (speaker.token) {
    const tokenDoc = canvas?.scene?.tokens?.get(speaker.token);
    if (tokenDoc?.actor) return tokenDoc.actor;
  }
  if (speaker.actor) {
    const worldActor = game.actors?.get(speaker.actor);
    if (worldActor) return worldActor;
  }
  return null;
}

function isDamageOnlyMessage(message) {
  const dndType = message?.type ?? message?.flags?.dnd5e?.roll?.type;
  return dndType === "damage";
}

function messageShouldCheckFumble(message) {
  if (!message?.rolls?.length) return false;
  if (message?.flags?.core?.RollTable) return false;
  if (isDamageOnlyMessage(message)) return false;
  return message.rolls.some(rollHasKeptCriticalFailure);
}

function isAuthoritativeClient(message) {
  if (game.users?.activeGM) return game.users.activeGM.isSelf;
  return message?.author?.id === game.user?.id;
}

function computeNextFumbleOutcome(actor) {
  const before = getFumbleCount(actor);
  const rawNext = before + 1;
  const isOverride = rawNext >= 3;
  const countAfter = isOverride ? 0 : rawNext;
  return {
    triggered: true,
    event: isOverride ? "criticalOverride" : "increment",
    isOverride,
    countBefore: before,
    countAfter,
    actorUuid: actor.uuid,
    actorName: actor.name,
  };
}

/**
 * Resolve the canvas Token object associated with a ChatMessage speaker or Actor.
 * @param {ChatMessage} message
 * @param {Actor|null} actor
 * @returns {Token|null}
 */
function resolveMessageToken(message, actor) {
  const tokenId = message?.speaker?.token;
  if (tokenId && canvas?.tokens) {
    const tok = canvas.tokens.get(tokenId);
    if (tok) return tok;
  }
  return actor?.getActiveTokens?.(true, false)?.[0] ?? null;
}

/**
 * Find the currently playing Il Vento d'Oro Sound instance on this client, if any.
 * @returns {object|null}
 */
function findPlayingFollowupSound() {
  try {
    const playing = game?.audio?.playing;
    if (!playing || typeof playing.values !== "function") return null;
    for (const s of playing.values()) {
      if (s?.playing && typeof s.src === "string" && s.src.includes("il-vento-doro-finisgde.ogg")) {
        return s;
      }
    }
  } catch {
    // Ignore audio inspection errors
  }
  return null;
}

/**
 * Spawn transparent JoJo "Menacing" (ゴゴゴゴ) kanjis floating & vibrating around a token on the canvas.
 * On a 3rd critical failure override, lasts until the end of Il Vento d'Oro (~7.5s).
 * @param {Token|null} token
 * @param {{ isOverride?: boolean, countAfter?: number }} info
 */
export async function playJojoMenacingAroundToken(token, info = { isOverride: true }) {
  const mode = getJojoVfxMode();
  if (mode === "off") return;
  if (mode === "thirdOnly" && !info.isOverride) return;
  if (mode === "fumblesOnly" && info.isOverride) return;
  if (!token || !canvas?.ready || !canvas?.interface || typeof PIXI === "undefined") return;

  try {
    const loadTex = foundry?.canvas?.loadTexture ?? globalThis.loadTexture;
    const texture = typeof loadTex === "function"
      ? await loadTex(JOJO_KANJI_SPRITE)
      : PIXI.Texture.from(JOJO_KANJI_SPRITE);
    if (!texture) return;

    const originCenter = token.getCenterPoint?.() ?? token.center ?? { x: token.x, y: token.y };
    const tokenSize = Math.max(token.w || 100, token.h || 100);
    const radius = tokenSize * 0.68;

    const kanjiCount = info.isOverride ? 7 : info.countAfter === 2 ? 6 : 4;
    let targetDurationMs = info.isOverride ? CRIT_OVERRIDE_TOTAL_MS : 3600;
    const maxSafetyMs = info.isOverride ? 15000 : 5000;
    const baseHeight = tokenSize * (info.isOverride ? 0.62 : 0.52);

    const container = new PIXI.Container();
    container.zIndex = 950;
    container.eventMode = "none";

    // Subtle menacing aura ring beneath the floating kanjis
    const aura = new PIXI.Graphics();
    const auraColor = info.isOverride ? 0xfacc15 : info.countAfter === 2 ? 0xc084fc : 0x9333ea;
    aura.lineStyle(3, auraColor, 0.55);
    aura.beginFill(0x581c87, info.isOverride ? 0.18 : 0.14);
    aura.drawCircle(originCenter.x, originCenter.y, radius * 0.92);
    aura.endFill();
    container.addChild(aura);

    // Arrange kanjis around the left & right flanks + upper arc of the token (classic JoJo framing)
    const anglesDeg = [-155, -25, 150, 28, -115, -65, -90];
    const items = [];

    for (let i = 0; i < kanjiCount; i++) {
      const spr = new PIXI.Sprite(texture);
      spr.anchor.set(0.5);
      const scale = (baseHeight / Math.max(1, texture.height || 498)) * (0.88 + (i % 3) * 0.12);
      spr.scale.set(scale);

      const deg = anglesDeg[i % anglesDeg.length] + (Math.random() * 12 - 6);
      const rad = (deg * Math.PI) / 180;
      const dist = radius * (0.88 + (i % 2) * 0.22);
      const baseX = originCenter.x + Math.cos(rad) * dist;
      const baseY = originCenter.y + Math.sin(rad) * dist;

      spr.position.set(baseX, baseY);
      spr.rotation = ((Math.random() * 14 - 7) * Math.PI) / 180;
      spr.alpha = 0;

      container.addChild(spr);
      items.push({
        spr,
        baseX,
        baseY,
        baseScale: scale,
        delayMs: i * 130,
        cycleMs: 2400 + (i % 3) * 320,
        driftSpeed: 18 + (i % 3) * 7,
        phase: Math.random() * Math.PI * 2,
      });
    }

    canvas.interface.addChild(container);

    const startTime = performance.now();
    let sawFollowupPlaying = false;

    const tick = () => {
      if (container.destroyed || !canvas?.app?.ticker) return;
      const now = performance.now();
      const elapsed = now - startTime;

      // Sync end of "danger" VFX with actual Il Vento d'Oro playback on this client when audible
      if (info.isOverride && elapsed < maxSafetyMs) {
        const ventoSound = findPlayingFollowupSound();
        if (ventoSound) {
          sawFollowupPlaying = true;
          const dur = Number(ventoSound.duration);
          const cur = Number(ventoSound.currentTime);
          if (Number.isFinite(dur) && dur > 0 && Number.isFinite(cur) && cur >= 0) {
            const remMs = Math.max(0, (dur - cur) * 1000);
            targetDurationMs = Math.min(maxSafetyMs, elapsed + remMs + 220);
          } else {
            targetDurationMs = Math.min(maxSafetyMs, Math.max(targetDurationMs, elapsed + 450));
          }
        } else if (sawFollowupPlaying && targetDurationMs > elapsed + 450) {
          // Followup track just ended — fade out smoothly right now
          targetDurationMs = elapsed + 420;
        }
      }

      if (elapsed >= targetDurationMs || elapsed >= maxSafetyMs) {
        canvas.app.ticker.remove(tick);
        container.destroy({ children: true });
        return;
      }

      // Follow token smoothly if it moves during Il Vento d'Oro
      if (!token.destroyed) {
        const liveCenter = token.getCenterPoint?.() ?? token.center;
        if (liveCenter) {
          container.position.set(liveCenter.x - originCenter.x, liveCenter.y - originCenter.y);
        }
      }

      const globalFadeOut = elapsed > targetDurationMs - 550
        ? Math.max(0, (targetDurationMs - elapsed) / 550)
        : 1;

      aura.alpha = globalFadeOut * (0.55 + 0.25 * Math.sin(elapsed * 0.01));

      for (const it of items) {
        const localT = elapsed - it.delayMs;
        if (localT < 0) {
          it.spr.alpha = 0;
          continue;
        }

        let riseT = localT;
        let waveAlpha = Math.min(1, localT / 220);

        // On long override sequences (~7.5s), cycle each kanji around the token so they stay framed around it
        if (info.isOverride) {
          const cycleT = localT % it.cycleMs;
          const p = cycleT / it.cycleMs;
          riseT = cycleT;
          if (p < 0.16) waveAlpha = p / 0.16;
          else if (p > 0.78) waveAlpha = Math.max(0, (1 - p) / 0.22);
          else waveAlpha = 1;
        }

        it.spr.alpha = waveAlpha * globalFadeOut;

        // Classic JoJo high-frequency menacing tremble + upward float
        const jitterX = Math.sin(now * 0.055 + it.phase) * 2.4 + (Math.random() - 0.5) * 1.4;
        const jitterY = Math.cos(now * 0.062 + it.phase) * 2.0;
        const riseY = -(riseT / 1000) * it.driftSpeed;
        const pulse = 1 + 0.06 * Math.sin(now * 0.014 + it.phase);

        it.spr.position.set(it.baseX + jitterX, it.baseY + riseY + jitterY);
        it.spr.scale.set(it.baseScale * pulse);
      }
    };

    canvas.app.ticker.add(tick);
  } catch (err) {
    console.warn("Sova's Bags | JoJo menacing VFX skipped:", err);
  }
}

/**
 * Play Daga Kotowaru sound, immediately followed by Il Vento d'Oro when it finishes,
 * plus golden highlight on the speaker's active token when the 3rd critical failure becomes a Critical Success.
 * @param {Actor} actor
 */
async function playCritOverrideFx(actor) {
  try {
    const token = actor?.getActiveTokens?.(true, true)?.[0];
    const center = token?.getCenterPoint?.() || token?.center;
    if (center && typeof canvas?.ping === "function") {
      canvas.ping(center, { color: 0xfacc15, size: 130, duration: 1800 });
    }
  } catch {
    // Non-critical visual enhancement
  }

  try {
    const audioCls = foundry?.audio?.AudioHelper ?? globalThis.AudioHelper;
    if (!audioCls?.play) return;

    // Preload Il Vento d'Oro immediately so transition after Daga Kotowaru is gapless
    try {
      audioCls.preloadSound?.(CRIT_FOLLOWUP_SOUND);
    } catch {
      // Optional preload
    }

    let followupStarted = false;
    let fallbackTimer = null;
    const playFollowup = () => {
      if (followupStarted) return;
      followupStarted = true;
      if (fallbackTimer) clearTimeout(fallbackTimer);
      try {
        audioCls.play({ src: CRIT_FOLLOWUP_SOUND, volume: 0.85, loop: false, channel: "interface" }, true);
      } catch {
        // Non-critical audio fallback
      }
    };

    const startStamp = performance.now();
    const sound1 = await audioCls.play(
      { src: CRIT_OVERRIDE_SOUND, volume: 0.85, loop: false, channel: "interface" },
      true
    );

    if (sound1?.playing && typeof sound1.addEventListener === "function") {
      sound1.addEventListener("end", playFollowup, { once: true });
      sound1.addEventListener("stop", playFollowup, { once: true });
      const durMs = Number.isFinite(Number(sound1.duration)) && sound1.duration > 0
        ? Math.ceil(sound1.duration * 1000) + 120
        : DAGA_KOTOWARU_DURATION_MS + 120;
      fallbackTimer = setTimeout(playFollowup, durMs);
    } else {
      const elapsed = performance.now() - startStamp;
      const remaining = Math.max(0, DAGA_KOTOWARU_DURATION_MS - elapsed);
      fallbackTimer = setTimeout(playFollowup, remaining);
    }
  } catch {
    // Non-critical audio fallback
  }
}

/**
 * Render discreet 3-pip critical failure tracker inside Character/NPC Sheet sidebar.
 * @param {Application} app
 * @param {HTMLElement} element
 */
function onRenderActorSheet(app, element) {
  const root = element instanceof HTMLElement ? element : element?.[0];
  if (!root) return;

  root.querySelectorAll(".sova-fumble-tracker").forEach((el) => el.remove());

  if (!isFumbleRuleEnabled()) return;

  const actor = app.document ?? app.actor;
  if (!isEligibleActor(actor)) return;

  const mountParent = root.querySelector(".sidebar > .card > .stats")
    ?? root.querySelector(".sheet-body .stats");
  if (!mountParent) return;

  const count = getFumbleCount(actor);
  const canEdit = Boolean(actor.isOwner || game.user?.isGM);

  const tracker = document.createElement("div");
  tracker.className = `sova-fumble-tracker${count === 2 ? " is-primed" : ""}`;
  tracker.dataset.count = String(count);

  const tooltip = count === 2
    ? t("SOVAS_BAGS.FumbleRule.TooltipPrimed")
    : t("SOVAS_BAGS.FumbleRule.TooltipNormal", { count });
  tracker.dataset.tooltip = tooltip;
  tracker.setAttribute("aria-label", tooltip);

  let pipsHtml = "";
  for (let i = 1; i <= 3; i++) {
    const filled = i <= count;
    const isThirdPrimed = i === 3 && count === 2;
    pipsHtml += `<button type="button" class="sova-fumble-pip${filled ? " is-filled" : ""}${isThirdPrimed ? " is-next-crit" : ""}" data-pip="${i}" ${canEdit ? "" : "disabled"} aria-label="${i}/3"></button>`;
  }

  tracker.innerHTML = `
    <span class="sova-fumble-label">
      <i class="fa-solid fa-dice-d20" inert></i>
      <span>${foundry.utils.escapeHTML(t("SOVAS_BAGS.FumbleRule.Label"))}</span>
    </span>
    <div class="sova-fumble-pips">${pipsHtml}</div>
    <span class="sova-fumble-count">${count}/3</span>
  `;

  if (canEdit) {
    tracker.addEventListener("pointerdown", (ev) => ev.stopPropagation());
    tracker.addEventListener("contextmenu", async (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      await setFumbleCount(actor, 0);
    });
    tracker.querySelectorAll(".sova-fumble-pip").forEach((btn) => {
      btn.addEventListener("click", async (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        const pipIdx = Number(btn.dataset.pip || 0);
        const cur = getFumbleCount(actor);
        if (pipIdx === 3) {
          await setFumbleCount(actor, 0);
        } else if (pipIdx === cur) {
          await setFumbleCount(actor, Math.max(0, cur - 1));
        } else {
          await setFumbleCount(actor, pipIdx);
        }
      });
    });
  }

  // Insert cleanly right after the last .meter-group (Hit Dice / HP) in .stats
  const meters = mountParent.querySelectorAll(":scope > .meter-group");
  const anchor = meters.length ? meters[meters.length - 1] : null;
  if (anchor) {
    anchor.after(tracker);
  } else {
    mountParent.appendChild(tracker);
  }
}

/**
 * Append a discreet status pill or golden Critical Success banner onto ChatMessage roll cards.
 * @param {ChatMessage} message
 * @param {HTMLElement} rootEl
 */
export function decorateFumbleChatMessage(message, rootEl) {
  if (!rootEl || !isFumbleRuleEnabled() || !shouldShowChatBadges()) return;
  const info = message?.flags?.[MODULE_ID]?.[CHAT_FLAG];
  if (!info?.triggered) return;

  rootEl.querySelectorAll(".sova-fumble-chat-banner").forEach((el) => el.remove());

  const contentEl = rootEl.querySelector(".message-content") ?? rootEl;
  const banner = document.createElement("div");

  if (info.isOverride) {
    banner.className = "sova-fumble-chat-banner is-crit-override";
    banner.innerHTML = `
      <div class="sova-fumble-chat-title">
        <i class="fa-solid fa-crown" inert></i>
        <span>${foundry.utils.escapeHTML(t("SOVAS_BAGS.FumbleRule.ChatCritOverrideTitle"))}</span>
      </div>
      <div class="sova-fumble-chat-sub">${foundry.utils.escapeHTML(t("SOVAS_BAGS.FumbleRule.ChatCritOverrideDesc", { actor: info.actorName || "" }))}</div>
    `;
    // Visually mark any fumble dice-total pill inside this message so players immediately see the override
    rootEl.querySelectorAll(".dice-total.fumble").forEach((tot) => {
      tot.classList.remove("fumble");
      tot.classList.add("critical", "sova-fumble-promoted-total");
    });
  } else {
    banner.className = `sova-fumble-chat-banner is-stack${info.countAfter === 2 ? " is-primed" : ""}`;
    const primedNote = info.countAfter === 2
      ? ` — <strong>${foundry.utils.escapeHTML(t("SOVAS_BAGS.FumbleRule.ChatPrimed"))}</strong>`
      : "";
    banner.innerHTML = `
      <i class="fa-solid fa-dice-d20" inert></i>
      <span>${foundry.utils.escapeHTML(t("SOVAS_BAGS.FumbleRule.ChatStacked", {
        actor: info.actorName || "",
        count: info.countAfter,
      }))}${primedNote}</span>
    `;
  }

  contentEl.appendChild(banner);
}

export function registerFumbleSettings() {
  game.settings.register(MODULE_ID, "fumbleCritRuleEnabled", {
    name: "SOVAS_BAGS.FumbleRule.EnableName",
    hint: "SOVAS_BAGS.FumbleRule.EnableHint",
    scope: "world",
    config: true,
    type: Boolean,
    default: false,
    onChange: () => {
      for (const app of foundry.applications.instances.values()) {
        if (app.document?.documentName === "Actor") app.render?.();
      }
    },
  });

  game.settings.register(MODULE_ID, "fumbleCritRuleCharactersOnly", {
    name: "SOVAS_BAGS.FumbleRule.CharactersOnlyName",
    hint: "SOVAS_BAGS.FumbleRule.CharactersOnlyHint",
    scope: "world",
    config: true,
    type: Boolean,
    default: true,
    onChange: () => {
      for (const app of foundry.applications.instances.values()) {
        if (app.document?.documentName === "Actor") app.render?.();
      }
    },
  });

  game.settings.register(MODULE_ID, "fumbleCritRuleChatBadges", {
    name: "SOVAS_BAGS.FumbleRule.ChatBadgesName",
    hint: "SOVAS_BAGS.FumbleRule.ChatBadgesHint",
    scope: "world",
    config: true,
    type: Boolean,
    default: true,
  });

  game.settings.register(MODULE_ID, "fumbleCritRuleJojoMode", {
    name: "SOVAS_BAGS.FumbleRule.JojoVfxName",
    hint: "SOVAS_BAGS.FumbleRule.JojoVfxHint",
    scope: "world",
    config: true,
    type: String,
    choices: {
      thirdOnly: "SOVAS_BAGS.FumbleRule.JojoVfxChoices.thirdOnly",
      always: "SOVAS_BAGS.FumbleRule.JojoVfxChoices.always",
      fumblesOnly: "SOVAS_BAGS.FumbleRule.JojoVfxChoices.fumblesOnly",
      off: "SOVAS_BAGS.FumbleRule.JojoVfxChoices.off",
    },
    default: "thirdOnly",
  });
}

export function registerFumbleRule() {
  // 1. Pre-tag the roll's ChatMessage on creation so all clients render the badge immediately
  Hooks.on("preCreateChatMessage", (message, _data, _options, userId) => {
    if (userId !== game.user?.id || !isFumbleRuleEnabled()) return;
    if (!messageShouldCheckFumble(message)) return;

    const actor = resolveMessageActor(message);
    if (!isEligibleActor(actor)) return;

    const outcome = computeNextFumbleOutcome(actor);
    message.updateSource({ [`flags.${MODULE_ID}.${CHAT_FLAG}`]: outcome });
  });

  // 2. Authoritatively commit the updated counter to the Actor (and handle Midi-QOL post-updates)
  const commitFromMessage = async (message) => {
    if (!isFumbleRuleEnabled() || !message?.id) return;
    if (PROCESSED_MESSAGES.has(message.id)) return;
    if (!isAuthoritativeClient(message)) return;

    const actor = resolveMessageActor(message);
    if (!isEligibleActor(actor)) return;

    const existingOutcome = message.flags?.[MODULE_ID]?.[CHAT_FLAG];
    if (existingOutcome?.triggered) {
      PROCESSED_MESSAGES.add(message.id);
      await setFumbleCount(actor, existingOutcome.countAfter);
      if (existingOutcome.isOverride) playCritOverrideFx(actor);
      return;
    }

    // Fallback: workflow updated rolls after ChatMessage creation (e.g. Midi-QOL merge card)
    if (!messageShouldCheckFumble(message)) return;
    PROCESSED_MESSAGES.add(message.id);
    const outcome = computeNextFumbleOutcome(actor);
    await setFumbleCount(actor, outcome.countAfter);
    await message.setFlag(MODULE_ID, CHAT_FLAG, outcome);
    if (outcome.isOverride) playCritOverrideFx(actor);
  };

  // Play JoJo menacing kanjis locally on every connected client once when a flagged message arrives
  const maybePlayClientVfx = (message) => {
    if (!isFumbleRuleEnabled() || !message?.id) return;
    if (PLAYED_VFX_MESSAGES.has(message.id)) return;
    const info = message.flags?.[MODULE_ID]?.[CHAT_FLAG];
    if (!info?.triggered) return;
    PLAYED_VFX_MESSAGES.add(message.id);
    const actor = resolveMessageActor(message);
    const token = resolveMessageToken(message, actor);
    void playJojoMenacingAroundToken(token, info);
  };

  Hooks.on("createChatMessage", (message) => {
    maybePlayClientVfx(message);
    void commitFromMessage(message);
  });

  Hooks.on("updateChatMessage", (message) => {
    maybePlayClientVfx(message);
    void commitFromMessage(message);
  });

  // 3. Render discreet mini tracker on Character/NPC sheets
  Hooks.on("renderBaseActorSheet", onRenderActorSheet);
}
