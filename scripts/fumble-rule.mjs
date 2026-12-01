/**
 * Sova's Bags — Homebrew "3rd Critical Failure = Critical Success" Rule & Discreet Tracker
 */

export const MODULE_ID = "sovas-bags";
export const FUMBLE_FLAG = "fumbleCount";
export const CHAT_FLAG = "fumbleRule";
export const CRIT_OVERRIDE_SOUND = `modules/${MODULE_ID}/assets/daga-kotowaru.ogg`;

const PROCESSED_MESSAGES = new Set();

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
 * Play Daga Kotowaru sound + golden highlight on the speaker's active token
 * when the 3rd critical failure transforms into a Critical Success.
 * @param {Actor} actor
 */
function playCritOverrideFx(actor) {
  try {
    const audioCls = foundry?.audio?.AudioHelper ?? globalThis.AudioHelper;
    audioCls?.play?.({ src: CRIT_OVERRIDE_SOUND, volume: 0.85, loop: false, channel: "interface" }, true);
  } catch {
    // Non-critical audio fallback
  }
  try {
    const token = actor?.getActiveTokens?.(true, true)?.[0];
    const center = token?.getCenterPoint?.() || token?.center;
    if (center && typeof canvas?.ping === "function") {
      canvas.ping(center, { color: 0xfacc15, size: 130, duration: 1800 });
    }
  } catch {
    // Non-critical visual enhancement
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

  Hooks.on("createChatMessage", (message) => {
    void commitFromMessage(message);
  });

  Hooks.on("updateChatMessage", (message) => {
    void commitFromMessage(message);
  });

  // 3. Render discreet mini tracker on Character/NPC sheets
  Hooks.on("renderBaseActorSheet", onRenderActorSheet);
}
