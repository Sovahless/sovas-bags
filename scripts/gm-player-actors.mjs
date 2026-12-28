/**
 * Sova's Bags — GM Player Characters ("Personnages du MJ")
 *
 * Allows the GM to flag one or more actors as their own player characters in module settings.
 * Marked actors report `hasPlayerOwner = true` (on Actor, TokenDocument, and Combatant),
 * `combatant.isNPC = false`, and populate `combatant.players` with the GM user(s),
 * so third-party modules that target player characters automatically detect the GM's character(s).
 */

const MODULE_ID = "sovas-bags";
const SETTING_KEY = "gmPlayerActorIds";
const SYNC_USER_CHAR_KEY = "gmPlayerSyncUserCharacter";

let cachedGmActorIds = new Set();
let patchesInstalled = false;

function t(key, data = null) {
  if (!game?.i18n) return key;
  return data ? game.i18n.format(key, data) : game.i18n.localize(key);
}

function refreshCache() {
  try {
    const raw = game?.settings?.get(MODULE_ID, SETTING_KEY);
    cachedGmActorIds = new Set(Array.isArray(raw) ? raw.filter((id) => typeof id === "string" && id.length > 0) : []);
  } catch {
    cachedGmActorIds = new Set();
  }
}

/**
 * Return the list of Actor IDs currently flagged as GM Player Characters.
 * @returns {string[]}
 */
export function getGmPlayerActorIds() {
  return Array.from(cachedGmActorIds);
}

/**
 * Return the resolved Actor documents currently flagged as GM Player Characters.
 * @returns {Actor[]}
 */
export function getGmPlayerActors() {
  if (!game?.actors) return [];
  const result = [];
  for (const id of cachedGmActorIds) {
    const actor = game.actors.get(id);
    if (actor) result.push(actor);
  }
  return result;
}

/**
 * Check whether an Actor, TokenDocument, Token, or Combatant belongs to a GM Player Character.
 * O(1) lookup via cached Set so it is safe inside frequently-read getters.
 * @param {object|string|null} target
 * @returns {boolean}
 */
export function isGmPlayerActor(target) {
  if (!target || cachedGmActorIds.size === 0) return false;
  if (typeof target === "string") return cachedGmActorIds.has(target);

  // Actor document (world actor or synthetic token actor)
  if (target.documentName === "Actor") {
    const id = target.id || target._id;
    if (id && cachedGmActorIds.has(id)) return true;
    const baseId = target.token?.actorId ?? target.parent?.actorId;
    return Boolean(baseId && cachedGmActorIds.has(baseId));
  }

  // TokenDocument or Combatant
  if (target.actorId && cachedGmActorIds.has(target.actorId)) return true;
  const actorId = target.actor?.id ?? target.document?.actorId;
  return Boolean(actorId && cachedGmActorIds.has(actorId));
}

/**
 * Programmatically update the GM Player Character IDs list.
 * @param {string[]} ids
 * @returns {Promise<string[]>}
 */
export async function setGmPlayerActorIds(ids) {
  const clean = Array.from(new Set((Array.isArray(ids) ? ids : []).filter((id) => typeof id === "string" && id.length > 0)));
  await game.settings.set(MODULE_ID, SETTING_KEY, clean);
  return clean;
}

function getInheritedDescriptor(proto, prop) {
  let current = proto;
  while (current) {
    const desc = Object.getOwnPropertyDescriptor(current, prop);
    if (desc) return desc;
    current = Object.getPrototypeOf(current);
  }
  return null;
}

function wrapGetterFallback(cls, prop, wrapperFn) {
  if (!cls?.prototype) return;
  const desc = getInheritedDescriptor(cls.prototype, prop);
  if (!desc?.get) return;
  const origGet = desc.get;
  Object.defineProperty(cls.prototype, prop, {
    configurable: true,
    enumerable: Boolean(desc.enumerable),
    get() {
      return wrapperFn.call(this, () => origGet.call(this));
    }
  });
}

function installPrototypePatches() {
  if (patchesInstalled) return;
  patchesInstalled = true;

  const useLibWrapper = Boolean(
    game?.modules?.get("lib-wrapper")?.active &&
    typeof globalThis.libWrapper?.register === "function"
  );

  const hasPlayerOwnerWrapper = function (wrapped) {
    return Boolean(wrapped()) || isGmPlayerActor(this);
  };

  const combatantPlayersWrapper = function (wrapped) {
    const players = wrapped();
    if (Array.isArray(players) && players.length > 0) return players;
    if (!isGmPlayerActor(this)) return players;
    const gms = Array.from(game?.users ?? []).filter((u) => u?.isGM);
    return gms.length ? gms : players;
  };

  const targets = [
    { path: "Actor.prototype.hasPlayerOwner", cls: globalThis.Actor, prop: "hasPlayerOwner", fn: hasPlayerOwnerWrapper },
    { path: "TokenDocument.prototype.hasPlayerOwner", cls: globalThis.TokenDocument, prop: "hasPlayerOwner", fn: hasPlayerOwnerWrapper },
    { path: "Combatant.prototype.hasPlayerOwner", cls: globalThis.Combatant, prop: "hasPlayerOwner", fn: hasPlayerOwnerWrapper },
    { path: "Combatant.prototype.players", cls: globalThis.Combatant, prop: "players", fn: combatantPlayersWrapper }
  ];

  for (const target of targets) {
    try {
      if (useLibWrapper) {
        globalThis.libWrapper.register(MODULE_ID, target.path, target.fn, "WRAPPER");
      } else {
        wrapGetterFallback(target.cls, target.prop, target.fn);
      }
    } catch (err) {
      console.warn(`Sova's Bags | Could not wrap ${target.path}, using fallback:`, err);
      try {
        wrapGetterFallback(target.cls, target.prop, target.fn);
      } catch (fallbackErr) {
        console.warn(`Sova's Bags | Fallback wrap failed for ${target.path}:`, fallbackErr);
      }
    }
  }
}

function refreshAffectedUi() {
  try {
    ui.combat?.render?.();
    ui.actors?.render?.();
    ui.players?.render?.();
  } catch {
    // Non-critical UI refresh
  }
  Hooks.callAll("sovasBags.gmPlayerActorsChanged", getGmPlayerActorIds());
}

/**
 * ApplicationV2 Settings Menu allowing the GM to pick which world actors count as their own PCs.
 */
const BaseApp = globalThis.foundry?.applications?.api?.ApplicationV2 ?? globalThis.Application ?? class {};

export class GmPlayerActorsConfig extends BaseApp {
  static DEFAULT_OPTIONS = {
    id: "sovas-bags-gm-player-actors",
    tag: "form",
    classes: ["sova-gm-actors-app"],
    window: {
      title: "SOVAS_BAGS.GmPlayerActors.MenuTitle",
      icon: "fa-solid fa-user-shield",
      resizable: true
    },
    position: {
      width: 520,
      height: "auto"
    },
    form: {
      handler: GmPlayerActorsConfig.#onSubmit,
      submitOnChange: false,
      closeOnSubmit: true
    }
  };

  async _renderHTML() {
    refreshCache();
    const selected = new Set(cachedGmActorIds);
    const currentMainId = game.user?.character?.id ?? null;
    const actors = Array.from(game.actors ?? []).sort((a, b) => (a.name || "").localeCompare(b.name || ""));

    const characters = actors.filter((a) => a.type === "character");
    const others = actors.filter((a) => a.type !== "character");

    const buildRow = (actor) => {
      const isSelected = selected.has(actor.id);
      const checked = isSelected ? "checked" : "";
      const isMain = isSelected && currentMainId === actor.id;
      const nonGmOwners = Array.from(game.users ?? []).filter(
        (u) => !u.isGM && actor.testUserPermission?.(u, "OWNER")
      );
      const badgeHtml = nonGmOwners.length
        ? `<span class="sova-gma-badge is-player">${foundry.utils.escapeHTML(t("SOVAS_BAGS.GmPlayerActors.AlreadyPlayerOwned"))}</span>`
        : "";
      const img = foundry.utils.escapeHTML(actor.img || "icons/svg/mystery-man.svg");
      const name = foundry.utils.escapeHTML(actor.name || actor.id);
      const idEsc = foundry.utils.escapeHTML(actor.id);
      const typeLabel = foundry.utils.escapeHTML(actor.type || "");
      const mainTip = foundry.utils.escapeHTML(t("SOVAS_BAGS.GmPlayerActors.MainPcHint"));
      return `
        <div class="sova-gma-row" data-search="${name.toLowerCase()} ${typeLabel.toLowerCase()}">
          <label class="sova-gma-actor-toggle">
            <input type="checkbox" name="actorIds" value="${idEsc}" ${checked} />
            <img class="sova-gma-avatar" src="${img}" alt="" />
            <span class="sova-gma-name">${name}</span>
            ${badgeHtml}
          </label>
          <label class="sova-gma-main-toggle ${isSelected ? "" : "is-hidden"} ${isMain ? "is-active" : ""}" title="${mainTip}">
            <input type="checkbox" name="mainActorId" value="${idEsc}" ${isMain ? "checked" : ""} />
            <i class="fa-solid fa-crown" inert></i>
            <span>${foundry.utils.escapeHTML(t("SOVAS_BAGS.GmPlayerActors.MainPcLabel"))}</span>
          </label>
        </div>
      `;
    };

    const charRows = characters.length
      ? characters.map(buildRow).join("")
      : `<p class="sova-gma-empty">${foundry.utils.escapeHTML(t("SOVAS_BAGS.GmPlayerActors.NoCharacters"))}</p>`;

    const otherSection = others.length
      ? `
        <details class="sova-gma-details" ${others.some((a) => selected.has(a.id)) ? "open" : ""}>
          <summary>${foundry.utils.escapeHTML(t("SOVAS_BAGS.GmPlayerActors.OtherActorsSection", { count: others.length }))}</summary>
          <div class="sova-gma-list">${others.map(buildRow).join("")}</div>
        </details>
      `
      : "";

    const wrapper = document.createElement("div");
    wrapper.className = "sova-gma-body";
    wrapper.innerHTML = `
      <p class="sova-gma-hint">${foundry.utils.escapeHTML(t("SOVAS_BAGS.GmPlayerActors.MenuDesc"))}</p>
      <div class="sova-gma-toolbar">
        <input type="search" class="sova-gma-search" placeholder="${foundry.utils.escapeHTML(t("SOVAS_BAGS.GmPlayerActors.SearchPlaceholder"))}" />
        <button type="button" class="sova-gma-clear-btn">
          <i class="fa-solid fa-eraser"></i> ${foundry.utils.escapeHTML(t("SOVAS_BAGS.GmPlayerActors.ClearAll"))}
        </button>
      </div>
      <div class="sova-gma-scroll">
        <div class="sova-gma-section-title">${foundry.utils.escapeHTML(t("SOVAS_BAGS.GmPlayerActors.CharactersSection", { count: characters.length }))}</div>
        <div class="sova-gma-list">${charRows}</div>
        ${otherSection}
      </div>
      <footer class="sova-gma-footer">
        <button type="submit" class="sova-gma-save-btn">
          <i class="fa-solid fa-floppy-disk"></i> ${foundry.utils.escapeHTML(t("SOVAS_BAGS.GmPlayerActors.Save"))}
        </button>
      </footer>
    `;

    const searchInput = wrapper.querySelector(".sova-gma-search");
    searchInput?.addEventListener("input", () => {
      const q = searchInput.value.trim().toLowerCase();
      wrapper.querySelectorAll(".sova-gma-row").forEach((row) => {
        const hay = row.dataset.search || "";
        row.style.display = !q || hay.includes(q) ? "" : "none";
      });
    });

    // Show/hide per-actor "Main PC" checkbox when selecting/deselecting an actor
    wrapper.querySelectorAll('input[name="actorIds"]').forEach((actorCb) => {
      actorCb.addEventListener("change", () => {
        const row = actorCb.closest(".sova-gma-row");
        const mainToggle = row?.querySelector(".sova-gma-main-toggle");
        const mainCb = mainToggle?.querySelector('input[name="mainActorId"]');
        if (!mainToggle || !mainCb) return;
        mainToggle.classList.toggle("is-hidden", !actorCb.checked);
        if (!actorCb.checked) {
          mainCb.checked = false;
          mainToggle.classList.remove("is-active");
        }
      });
    });

    // Enforce single Main PC selection (checking one unchecks any other, unchecking clears Main PC)
    wrapper.querySelectorAll('input[name="mainActorId"]').forEach((mainCb) => {
      mainCb.addEventListener("change", () => {
        wrapper.querySelectorAll('input[name="mainActorId"]').forEach((other) => {
          if (other !== mainCb && mainCb.checked) {
            other.checked = false;
          }
          other.closest(".sova-gma-main-toggle")?.classList.toggle("is-active", other.checked);
        });
      });
    });

    const clearBtn = wrapper.querySelector(".sova-gma-clear-btn");
    clearBtn?.addEventListener("click", () => {
      wrapper.querySelectorAll('input[name="actorIds"]').forEach((cb) => {
        cb.checked = false;
      });
      wrapper.querySelectorAll('input[name="mainActorId"]').forEach((cb) => {
        cb.checked = false;
        const toggle = cb.closest(".sova-gma-main-toggle");
        toggle?.classList.add("is-hidden");
        toggle?.classList.remove("is-active");
      });
    });

    return wrapper;
  }

  _replaceHTML(result, content) {
    content.replaceChildren(result);
  }

  static async #onSubmit(_event, form) {
    const checkedIds = Array.from(form.querySelectorAll('input[name="actorIds"]:checked')).map((el) => el.value);
    const checkedSet = new Set(checkedIds);
    const rawMain = form.querySelector('input[name="mainActorId"]:checked')?.value || null;
    const targetMainId = rawMain && checkedSet.has(rawMain) ? rawMain : null;

    await setGmPlayerActorIds(checkedIds);

    if (game.user?.isGM) {
      if ((game.user.character?.id ?? null) !== targetMainId) {
        await game.user.update({ character: targetMainId }).catch(() => {});
      }
    }

    ui.notifications?.info(
      t("SOVAS_BAGS.GmPlayerActors.SavedNotification", { count: checkedIds.length })
    );
  }
}

export function openGmPlayerActorsConfig() {
  if (!game.user?.isGM) {
    ui.notifications?.warn(t("SOVAS_BAGS.GmPlayerActors.GmOnly"));
    return null;
  }
  const app = new GmPlayerActorsConfig();
  app.render(true);
  return app;
}

export function registerGmPlayerActorsSettings() {
  game.settings.register(MODULE_ID, SETTING_KEY, {
    name: "SOVAS_BAGS.GmPlayerActors.SettingName",
    hint: "SOVAS_BAGS.GmPlayerActors.SettingHint",
    scope: "world",
    config: false,
    type: Array,
    default: [],
    onChange: () => {
      refreshCache();
      refreshAffectedUi();
    }
  });

  game.settings.register(MODULE_ID, SYNC_USER_CHAR_KEY, {
    name: "SOVAS_BAGS.GmPlayerActors.SyncUserCharLabel",
    scope: "world",
    config: false,
    type: Boolean,
    default: true
  });

  game.settings.registerMenu(MODULE_ID, "gmPlayerActorsMenu", {
    name: "SOVAS_BAGS.GmPlayerActors.MenuName",
    label: "SOVAS_BAGS.GmPlayerActors.MenuButton",
    hint: "SOVAS_BAGS.GmPlayerActors.MenuHint",
    icon: "fa-solid fa-user-shield",
    type: GmPlayerActorsConfig,
    restricted: true
  });

  refreshCache();
}

export function registerGmPlayerActorsRuntime() {
  refreshCache();
  installPrototypePatches();
}
