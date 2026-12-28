/**
 * Sova's Bags — Discreet Character Feat Picker (Foundry v14 / dnd5e 6.1+)
 *
 * Adds a compact, discreet button in the Features tab of character sheets.
 * Opens a fast compendium feat browser filtered by the character's level,
 * 2024 feat categories (Origin, General, Fighting Style, Epic Boon, Other),
 * and all accessible compendiums, with 1-click add/remove (and native Advancement flow).
 */

const MODULE_ID = "sovas-bags";

const CATEGORY_ORDER = ["origin", "general", "fightingStyle", "epicBoon", "other"];

let cachedFeatIndex = null;
let cachedFeatPacks = null;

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

function packPriority(pack) {
  const col = String(pack.collection || "").toLowerCase();
  if (col.includes("dnd-players-handbook")) return 100;
  if (col.startsWith("dnd-")) return 80;
  if (col.startsWith("dnd5e.")) return 40;
  return 60;
}

function normalizeFeatCategory(subtype) {
  const raw = String(subtype || "").trim();
  if (raw === "origin" || raw === "general" || raw === "fightingStyle" || raw === "epicBoon") {
    return raw;
  }
  return "other";
}

function inferMinLevel(entry, category, rules) {
  const explicit = Number(entry.system?.prerequisites?.level);
  if (Number.isFinite(explicit) && explicit > 0) return Math.floor(explicit);
  if (category === "epicBoon") return 19;
  if (category === "general" && rules === "2024") return 4;
  return 1;
}

function getCategoryLabel(cat) {
  const map = {
    origin: "SOVAS_BAGS.FeatPicker.CatOrigin",
    general: "SOVAS_BAGS.FeatPicker.CatGeneral",
    fightingStyle: "SOVAS_BAGS.FeatPicker.CatFightingStyle",
    epicBoon: "SOVAS_BAGS.FeatPicker.CatEpicBoon",
    other: "SOVAS_BAGS.FeatPicker.CatOther"
  };
  return t(map[cat] || map.other);
}

/**
 * Scan and index all Feats (`type === "feat"` with `system.type.value === "feat"`)
 * across every accessible Item compendium pack.
 * @param {boolean} forceRefresh
 */
export async function loadAllCompendiumFeats(forceRefresh = false) {
  if (cachedFeatIndex && !forceRefresh) {
    return { feats: cachedFeatIndex, packs: cachedFeatPacks };
  }

  const itemPacks = Array.from(game.packs ?? []).filter(
    (p) => p.documentName === "Item" && (p.visible || game.user?.isGM)
  );

  const fields = [
    "system.type.value",
    "system.type.subtype",
    "system.prerequisites.level",
    "system.prerequisites.repeatable",
    "system.requirements",
    "system.identifier",
    "system.source"
  ];

  const allFeats = [];
  const packsWithFeats = [];

  await Promise.all(itemPacks.map(async (pack) => {
    try {
      const idx = await pack.getIndex({ fields });
      let count = 0;
      const prio = packPriority(pack);
      const packLabel = pack.metadata?.label || pack.title || pack.collection;

      for (const entry of idx) {
        if (entry.type !== "feat") continue;
        // Keep only actual Feats (exclude class/monster/race/background features)
        const featType = String(entry.system?.type?.value || "").toLowerCase();
        if (featType !== "feat") continue;

        count++;
        const category = normalizeFeatCategory(entry.system?.type?.subtype);
        const rules = entry.system?.source?.rules || "";
        const minLevel = inferMinLevel(entry, category, rules);
        const repeatable = Boolean(entry.system?.prerequisites?.repeatable);
        const requirements = String(entry.system?.requirements || "").trim();
        const identifier = String(entry.system?.identifier || "").toLowerCase();
        const slug = slugify(entry.name);

        allFeats.push({
          uuid: entry.uuid || `Compendium.${pack.collection}.Item.${entry._id}`,
          id: entry._id,
          name: entry.name || "Feat",
          img: entry.img || "icons/sundries/books/book-embossed-gold-red.webp",
          category,
          minLevel,
          repeatable,
          requirements,
          identifier,
          slug,
          rules,
          packCollection: pack.collection,
          packLabel,
          priority: prio + (rules === "2024" ? 15 : 0)
        });
      }

      if (count > 0) {
        packsWithFeats.push({ collection: pack.collection, label: packLabel, count });
      }
    } catch (err) {
      console.warn(`Sova's Bags | Feat Picker skipped pack ${pack.collection}:`, err);
    }
  }));

  allFeats.sort((a, b) => {
    const ca = CATEGORY_ORDER.indexOf(a.category);
    const cb = CATEGORY_ORDER.indexOf(b.category);
    if (ca !== cb) return ca - cb;
    return a.name.localeCompare(b.name);
  });
  packsWithFeats.sort((a, b) => a.label.localeCompare(b.label));

  cachedFeatIndex = allFeats;
  cachedFeatPacks = packsWithFeats;
  return { feats: cachedFeatIndex, packs: cachedFeatPacks };
}

function getOwnedFeatMap(actor) {
  const byId = new Map();
  const bySlug = new Map();
  let count = 0;

  for (const item of actor?.items ?? []) {
    if (item.type !== "feat") continue;
    if (String(item.system?.type?.value || "").toLowerCase() !== "feat") continue;
    count++;
    const id = String(item.system?.identifier || "").toLowerCase();
    const slug = slugify(item.name);
    if (id && !byId.has(id)) byId.set(id, item);
    if (slug && !bySlug.has(slug)) bySlug.set(slug, item);
  }

  return {
    find(feat) {
      return (feat.identifier && byId.get(feat.identifier)) || bySlug.get(feat.slug) || null;
    },
    count
  };
}

function getActorLevel(actor) {
  const direct = Number(actor?.system?.details?.level);
  if (Number.isFinite(direct) && direct > 0) return Math.floor(direct);
  const classItems = actor?.classes
    ? Object.values(actor.classes)
    : Array.from(actor?.items ?? []).filter((i) => i.type === "class");
  const sum = classItems.reduce((acc, c) => acc + Math.max(0, Number(c.system?.levels || 0)), 0);
  return Math.max(1, sum);
}

/**
 * Add a feat document to an actor, triggering dnd5e's native AdvancementManager
 * when the feat defines advancements (e.g., +1 ASI, skill/spell choices).
 */
async function addFeatWithAdvancements(actor, doc) {
  const itemData = doc.toObject();
  delete itemData._id;

  const AdvMgr = globalThis.dnd5e?.applications?.advancement?.AdvancementManager;
  if (AdvMgr && typeof AdvMgr.forNewItem === "function") {
    try {
      const manager = AdvMgr.forNewItem(actor, itemData);
      if (manager?.steps?.length) {
        manager.render(true);
        return true;
      }
    } catch (err) {
      console.warn("Sova's Bags | AdvancementManager fallback to direct create:", err);
    }
  }

  await actor.createEmbeddedDocuments("Item", [itemData]);
  return true;
}

const BaseApp = globalThis.foundry?.applications?.api?.ApplicationV2 ?? globalThis.Application ?? class {};

export class SovaFeatPickerApp extends BaseApp {
  constructor(actor, options = {}) {
    super(options);
    this.actor = actor;
    this.pickerState = {
      search: "",
      categoryFilter: "all",
      packFilter: "all",
      onlyAllowedLevel: true,
      deduplicate: true,
      loading: true
    };
    this._feats = [];
    this._packs = [];
  }

  static DEFAULT_OPTIONS = {
    id: "sovas-bags-feat-picker",
    tag: "div",
    classes: ["sova-spell-picker-app", "sova-feat-picker-app"],
    window: {
      title: "SOVAS_BAGS.FeatPicker.WindowTitle",
      icon: "fa-solid fa-medal",
      resizable: true
    },
    position: {
      width: 680,
      height: 640
    }
  };

  get title() {
    return `${t("SOVAS_BAGS.FeatPicker.WindowTitle")} — ${this.actor?.name || ""}`;
  }

  async _renderHTML() {
    if (this.pickerState.loading) {
      const { feats, packs } = await loadAllCompendiumFeats(false);
      this._feats = feats;
      this._packs = packs;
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

  _getFilteredFeats() {
    const actorLevel = getActorLevel(this.actor);
    const q = this.pickerState.search.trim().toLowerCase();

    let list = this._feats.filter((f) => {
      if (this.pickerState.packFilter !== "all" && f.packCollection !== this.pickerState.packFilter) return false;
      // Only enforce automatic level restriction for Epic Boons (Lv 19+)
      if (this.pickerState.onlyAllowedLevel && f.category === "epicBoon" && f.minLevel > actorLevel) return false;
      if (this.pickerState.categoryFilter !== "all" && f.category !== this.pickerState.categoryFilter) return false;
      if (
        q &&
        !f.name.toLowerCase().includes(q) &&
        !f.requirements.toLowerCase().includes(q) &&
        !f.packLabel.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (this.pickerState.deduplicate && this.pickerState.packFilter === "all") {
      const bestByKey = new Map();
      for (const f of list) {
        const key = `${f.category}:${f.slug || f.identifier}`;
        const prev = bestByKey.get(key);
        if (!prev || f.priority > prev.priority) {
          bestByKey.set(key, f);
        }
      }
      list = Array.from(bestByKey.values()).sort((a, b) => {
        const ca = CATEGORY_ORDER.indexOf(a.category);
        const cb = CATEGORY_ORDER.indexOf(b.category);
        if (ca !== cb) return ca - cb;
        return a.name.localeCompare(b.name);
      });
    }

    return { list, actorLevel };
  }

  _populateWrapper(wrapper) {
    const owned = getOwnedFeatMap(this.actor);
    const { list, actorLevel } = this._getFilteredFeats();

    const catPills = [
      { key: "all", label: t("SOVAS_BAGS.FeatPicker.AllCategories") },
      ...CATEGORY_ORDER.map((k) => ({ key: k, label: getCategoryLabel(k) }))
    ];

    const catPillsHtml = catPills.map((c) => {
      const active = this.pickerState.categoryFilter === c.key ? "is-active" : "";
      return `<button type="button" class="sova-sp-lvl-pill ${active}" data-cat="${c.key}">${foundry.utils.escapeHTML(c.label)}</button>`;
    }).join("");

    const packOptionsHtml = `
      <option value="all" ${this.pickerState.packFilter === "all" ? "selected" : ""}>${foundry.utils.escapeHTML(t("SOVAS_BAGS.FeatPicker.AllCompendiums", { count: this._packs.length }))}</option>
      ${this._packs.map((p) => `
        <option value="${foundry.utils.escapeHTML(p.collection)}" ${this.pickerState.packFilter === p.collection ? "selected" : ""}>
          ${foundry.utils.escapeHTML(p.label)} (${p.count})
        </option>
      `).join("")}
    `;

    wrapper.innerHTML = `
      <div class="sova-sp-header">
        <div class="sova-sp-header-left">
          <div class="sova-sp-class-pill">
            <i class="fa-solid fa-medal" inert></i>
            <span>${foundry.utils.escapeHTML(this.actor?.name || "")}</span>
            <span class="sova-sp-max-badge">${foundry.utils.escapeHTML(t("SOVAS_BAGS.FeatPicker.ActorLevelBadge", { level: actorLevel }))}</span>
          </div>
        </div>
        <div class="sova-sp-stats">
          <span class="sova-sp-stat-pill" data-fp-owned-count>${foundry.utils.escapeHTML(t("SOVAS_BAGS.FeatPicker.OnSheetCount", { count: owned.count }))}</span>
          <span class="sova-sp-stat-pill" data-fp-shown-count>${foundry.utils.escapeHTML(t("SOVAS_BAGS.FeatPicker.ShownCount", { count: list.length }))}</span>
          <button type="button" class="sova-sp-refresh-btn" title="${foundry.utils.escapeHTML(t("SOVAS_BAGS.FeatPicker.RefreshTitle"))}">
            <i class="fa-solid fa-rotate" inert></i>
          </button>
        </div>
      </div>

      <div class="sova-sp-controls">
        <input type="search" class="sova-sp-search" value="${foundry.utils.escapeHTML(this.pickerState.search)}" placeholder="${foundry.utils.escapeHTML(t("SOVAS_BAGS.FeatPicker.SearchPlaceholder"))}" />
        <select class="sova-sp-pack-select">${packOptionsHtml}</select>
      </div>

      <div class="sova-sp-levels">${catPillsHtml}</div>

      <div class="sova-sp-toggles">
        <label class="sova-sp-toggle">
          <input type="checkbox" data-toggle="onlyAllowedLevel" ${this.pickerState.onlyAllowedLevel ? "checked" : ""} />
          <span>${foundry.utils.escapeHTML(t("SOVAS_BAGS.FeatPicker.OnlyAllowedLevel", { level: actorLevel }))}</span>
        </label>
        <label class="sova-sp-toggle">
          <input type="checkbox" data-toggle="deduplicate" ${this.pickerState.deduplicate ? "checked" : ""} />
          <span>${foundry.utils.escapeHTML(t("SOVAS_BAGS.FeatPicker.Deduplicate"))}</span>
        </label>
      </div>

      <div class="sova-sp-list"></div>
    `;

    this._renderFeatRows(wrapper.querySelector(".sova-sp-list"), list, owned);
    this._bindEvents(wrapper);
  }

  _renderFeatRows(listEl, list, owned) {
    if (!listEl) return;
    if (!list.length) {
      listEl.innerHTML = `<p class="sova-sp-empty">${foundry.utils.escapeHTML(t("SOVAS_BAGS.FeatPicker.Empty"))}</p>`;
      return;
    }

    const grouped = new Map();
    for (const f of list) {
      if (!grouped.has(f.category)) grouped.set(f.category, []);
      grouped.get(f.category).push(f);
    }

    let html = "";
    for (const cat of CATEGORY_ORDER) {
      const feats = grouped.get(cat);
      if (!feats?.length) continue;

      html += `<div class="sova-sp-group-header">${foundry.utils.escapeHTML(getCategoryLabel(cat))} <span>(${feats.length})</span></div>`;
      for (const f of feats) {
        const existing = owned.find(f);
        const isOwned = Boolean(existing);
        const tags = [];
        if (f.minLevel > 1) {
          tags.push(`<span class="sova-sp-tag is-conc">${foundry.utils.escapeHTML(t("SOVAS_BAGS.FeatPicker.MinLevelTag", { level: f.minLevel }))}</span>`);
        }
        if (f.repeatable) {
          tags.push(`<span class="sova-sp-tag is-ritual">${foundry.utils.escapeHTML(t("SOVAS_BAGS.FeatPicker.RepeatableTag"))}</span>`);
        }
        if (f.requirements) {
          tags.push(`<span class="sova-sp-tag">${foundry.utils.escapeHTML(f.requirements)}</span>`);
        }

        const btnLabel = isOwned && !f.repeatable
          ? `<i class="fa-solid fa-check" inert></i> ${foundry.utils.escapeHTML(t("SOVAS_BAGS.FeatPicker.Added"))}`
          : `<i class="fa-solid fa-plus" inert></i> ${foundry.utils.escapeHTML(t("SOVAS_BAGS.FeatPicker.Add"))}`;

        html += `
          <div class="sova-sp-row ${isOwned ? "is-owned" : ""}" data-uuid="${foundry.utils.escapeHTML(f.uuid)}">
            <img class="sova-sp-icon" src="${foundry.utils.escapeHTML(f.img)}" alt="" loading="lazy" />
            <div class="sova-sp-main">
              <a class="sova-sp-name" data-action="inspect" data-uuid="${foundry.utils.escapeHTML(f.uuid)}" title="${foundry.utils.escapeHTML(t("SOVAS_BAGS.FeatPicker.InspectHint"))}">
                ${foundry.utils.escapeHTML(f.name)}
              </a>
              <div class="sova-sp-meta">
                ${tags.join("")}
                <span class="sova-sp-source">${foundry.utils.escapeHTML(f.packLabel)}</span>
              </div>
            </div>
            <button type="button" class="sova-sp-toggle-btn ${isOwned && !f.repeatable ? "is-owned" : ""}"
              data-action="toggleFeat"
              data-uuid="${foundry.utils.escapeHTML(f.uuid)}"
              data-repeatable="${f.repeatable ? "1" : "0"}"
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
    const owned = getOwnedFeatMap(this.actor);
    const { list } = this._getFilteredFeats();
    this._renderFeatRows(wrapper.querySelector(".sova-sp-list"), list, owned);

    const ownedPill = wrapper.querySelector("[data-fp-owned-count]");
    const shownPill = wrapper.querySelector("[data-fp-shown-count]");
    if (ownedPill) ownedPill.textContent = t("SOVAS_BAGS.FeatPicker.OnSheetCount", { count: owned.count });
    if (shownPill) shownPill.textContent = t("SOVAS_BAGS.FeatPicker.ShownCount", { count: list.length });
  }

  _bindEvents(wrapper) {
    wrapper.querySelector(".sova-sp-search")?.addEventListener("input", (ev) => {
      this.pickerState.search = ev.target.value;
      this._updateListInPlace(wrapper);
    });

    wrapper.querySelector(".sova-sp-pack-select")?.addEventListener("change", (ev) => {
      this.pickerState.packFilter = ev.target.value;
      this._updateListInPlace(wrapper);
    });

    wrapper.querySelectorAll(".sova-sp-lvl-pill[data-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.pickerState.categoryFilter = btn.dataset.cat || "all";
        wrapper.querySelectorAll(".sova-sp-lvl-pill[data-cat]").forEach((b) => b.classList.toggle("is-active", b === btn));
        this._updateListInPlace(wrapper);
      });
    });

    wrapper.querySelectorAll(".sova-sp-toggles input[data-toggle]").forEach((cb) => {
      cb.addEventListener("change", () => {
        this.pickerState[cb.dataset.toggle] = cb.checked;
        this._updateListInPlace(wrapper);
      });
    });

    wrapper.querySelector(".sova-sp-refresh-btn")?.addEventListener("click", async () => {
      const { feats, packs } = await loadAllCompendiumFeats(true);
      this._feats = feats;
      this._packs = packs;
      this._populateWrapper(wrapper);
      ui.notifications?.info(t("SOVAS_BAGS.FeatPicker.Refreshed", { count: feats.length }));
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

      const toggleBtn = ev.target.closest('[data-action="toggleFeat"]');
      if (!toggleBtn || toggleBtn.disabled) return;
      ev.preventDefault();

      if (!this.actor?.isOwner && !game.user?.isGM) {
        ui.notifications?.warn(t("SOVAS_BAGS.FeatPicker.NoPermission"));
        return;
      }

      toggleBtn.disabled = true;
      try {
        const existingId = toggleBtn.dataset.ownedId;
        const isRepeatable = toggleBtn.dataset.repeatable === "1";
        if (existingId && !isRepeatable && this.actor.items.get(existingId)) {
          await this.actor.deleteEmbeddedDocuments("Item", [existingId]);
        } else {
          const doc = await fromUuid(toggleBtn.dataset.uuid).catch(() => null);
          if (!doc) {
            ui.notifications?.warn(t("SOVAS_BAGS.FeatPicker.FeatNotFound"));
            return;
          }
          await addFeatWithAdvancements(this.actor, doc);
        }
        this._updateListInPlace(wrapper);
      } catch (err) {
        console.error("Sova's Bags | Feat Picker toggle failed:", err);
      } finally {
        toggleBtn.disabled = false;
      }
    });
  }
}

export function openFeatPicker(actor) {
  const resolved = actor || canvas.tokens?.controlled?.[0]?.actor || game.user?.character;
  if (!resolved) {
    ui.notifications?.warn(t("SOVAS_BAGS.FeatPicker.NoActor"));
    return null;
  }
  const app = new SovaFeatPickerApp(resolved);
  app.render(true);
  return app;
}

/**
 * Inject a discreet Feat Picker button inside the Features tab of character sheets.
 */
function onRenderCharacterSheet(app, element) {
  const root = element instanceof HTMLElement ? element : element?.[0];
  if (!root) return;

  root.querySelectorAll(".sova-feat-picker-btn").forEach((el) => el.remove());

  const actor = app.document ?? app.actor;
  if (!actor || actor.type !== "character") return;
  if (!actor.isOwner && !game.user?.isGM) return;

  const featuresTab = root.querySelector('section.tab[data-tab="features"], .tab[data-tab="features"]');
  if (!featuresTab) return;

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "sova-spell-picker-btn sova-feat-picker-btn";
  const tip = t("SOVAS_BAGS.FeatPicker.ButtonTooltip");
  btn.dataset.tooltip = tip;
  btn.setAttribute("aria-label", tip);
  btn.innerHTML = `<i class="fa-solid fa-medal" inert></i><span>${foundry.utils.escapeHTML(t("SOVAS_BAGS.FeatPicker.ButtonLabel"))}</span>`;

  btn.addEventListener("click", (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    openFeatPicker(actor);
  });

  const middleBar = featuresTab.querySelector(".inventory-element > .middle, .middle");
  if (middleBar) {
    middleBar.appendChild(btn);
  } else {
    featuresTab.prepend(btn);
  }
}

export function registerFeatPicker() {
  Hooks.on("renderBaseActorSheet", onRenderCharacterSheet);
  Hooks.on("renderCharacterActorSheet", onRenderCharacterSheet);
}
