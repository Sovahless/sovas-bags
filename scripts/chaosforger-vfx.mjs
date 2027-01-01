/**
 * Sova's Bags — Chaosforger Cinematic Forge VFX & Audio Engine
 *
 * Combines:
 * 1. Sequencer + JB2A Patreon + PSFX Patreon multi-layered canvas choreography (visible to all players)
 * 2. Procedural Web Audio API metallic anvil clangs, Vaal corruption drones, and shatter bursts
 * 3. Full-screen transparent HTML5 Canvas particle physics (sparks, embers, Vaal vortex, shockwaves)
 *    + animated cinematic result banner & workshop window flash/shake
 */

const JB2A = {
  // Runes & Circles
  runeYellow: "modules/jb2a_patreon/Library/Generic/Magic_Signs/AbjurationCircleComplete_02_Regular_Yellow_800x800.webm",
  runeYellowConj: "modules/jb2a_patreon/Library/Generic/Magic_Signs/Conjuration_01_Yellow_Circle_800x800.webm",
  runeRed: "modules/jb2a_patreon/Library/Generic/Magic_Signs/AbjurationCircleComplete_02_Regular_Red_800x800.webm",
  runeDarkRed: "modules/jb2a_patreon/Library/Generic/Magic_Signs/AbjurationCircleComplete_02_Dark_Red_800x800.webm",
  runeDarkRedConj: "modules/jb2a_patreon/Library/Generic/Magic_Signs/ConjurationCircleComplete_02_Dark_Red_800x800.webm",
  runeDarkRedOutro: "modules/jb2a_patreon/Library/Generic/Magic_Signs/AbjurationCircleOutro_02_Dark_Red_800x800.webm",

  // Impacts & Rings
  crackOrange: "modules/jb2a_patreon/Library/Generic/Impact/GroundCrackImpact_01_Regular_Orange_600x600.webm",
  crackDarkRed: "modules/jb2a_patreon/Library/Generic/Impact/GroundCrackImpact_01_Dark_Red_600x600.webm",
  fireRingYellow: "modules/jb2a_patreon/Library/Generic/Fire/FireRing_01_Circle_Yellow_500x500.webm",
  fireRingYellowBig: "modules/jb2a_patreon/Library/Generic/Fire/FireRing_01_Circle_Yellow_900x900.webm",
  fireRingRedBig: "modules/jb2a_patreon/Library/Generic/Fire/FireRing_01_Circle_Red_900.webm",

  // Smites, Explosions & Shatters
  smiteGold: "modules/jb2a_patreon/Library/2nd_Level/Divine_Smite/DivineSmite_01_Regular_YellowWhite_Target_400x400.webm",
  smiteRedCaster: "modules/jb2a_patreon/Library/2nd_Level/Divine_Smite/DivineSmite_01_Regular_Red_Caster_400x400.webm",
  smiteDarkRed: "modules/jb2a_patreon/Library/2nd_Level/Divine_Smite/DivineSmite_01_Dark_Red_Target_400x400.webm",
  expYellow: "modules/jb2a_patreon/Library/Generic/Explosion/Explosion_03_Regular_Yellow_400x400.webm",
  expRed: "modules/jb2a_patreon/Library/Generic/Explosion/Explosion_03_Regular_Red_400x400.webm",
  expDarkRed: "modules/jb2a_patreon/Library/Generic/Explosion/Explosion_04_Dark_Red_400x400.webm",
  expMassiveOrange: "modules/jb2a_patreon/Library/Generic/Explosion/Explosion_05_Regular_Orange_1200x1200.webm",
  fireballOrange: "modules/jb2a_patreon/Library/3rd_Level/Fireball/FireballExplosion_01_Orange_800x800.webm",
  fireballDarkRed: "modules/jb2a_patreon/Library/3rd_Level/Fireball/FireballExplosion_01_Dark_Red_800x800.webm",
  shatterOrange: "modules/jb2a_patreon/Library/2nd_Level/Shatter/Shatter_01_Orange_400x400.webm",
  shatterDarkRed: "modules/jb2a_patreon/Library/2nd_Level/Shatter/Shatter_01_Dark_Red_400x400.webm"
};

const PSFX = {
  castFire: "modules/psfx-patreon/library/casting/fire/cast-fire-01.ogg",
  castFireSide: "modules/psfx-patreon/library/casting/fire-side/cast-fire-side-01.ogg",
  fireImpact: "modules/psfx-patreon/library/impacts/magicaleffects/fire/meleeattack-impacts-magicaleffects-fire-00.ogg",
  fireballExplosion: "modules/psfx-patreon/library/3rd-level-spells/fireball/v1/fireball-explosion-01.ogg",
  smiteCaster: "modules/psfx-patreon/library/class-features/divine-smite/v1/divine-smite-caster-01.ogg",
  smiteTarget: "modules/psfx-patreon/library/class-features/divine-smite/v1/divine-smite-target-01.ogg"
};

let sharedAudioCtx = null;

function getAudioCtx() {
  try {
    const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Ctx) return null;
    if (!sharedAudioCtx) sharedAudioCtx = new Ctx();
    if (sharedAudioCtx.state === "suspended") sharedAudioCtx.resume().catch(() => {});
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

/**
 * Procedural metallic anvil clang & Vaal synth cues via Web Audio API.
 * Plays cleanly even without external audio packs, and layers crisply over PSFX.
 */
function playProceduralForgeSound(preset) {
  const ctx = getAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.32, now);
  master.connect(ctx.destination);

  const strikeAnvil = (startTime, pitchMult = 1.0, vol = 0.7) => {
    // Inharmonic steel partials for a resonant hammer-on-anvil "TING-CLANG!"
    const freqs = [820, 1315, 2140, 3290, 4680];
    const decays = [0.85, 0.65, 0.45, 0.28, 0.16];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(f * pitchMult, startTime);
      osc.frequency.exponentialRampToValueAtTime(f * pitchMult * 0.985, startTime + decays[idx]);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime((vol / (idx + 1.2)), startTime + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + decays[idx]);
      osc.connect(gain);
      gain.connect(master);
      osc.start(startTime);
      osc.stop(startTime + decays[idx] + 0.03);
    });

    // Heavy metallic thud transient
    const thud = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thud.type = "sine";
    thud.frequency.setValueAtTime(175 * pitchMult, startTime);
    thud.frequency.exponentialRampToValueAtTime(42, startTime + 0.14);
    thudGain.gain.setValueAtTime(vol * 0.9, startTime);
    thudGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.16);
    thud.connect(thudGain);
    thudGain.connect(master);
    thud.start(startTime);
    thud.stop(startTime + 0.18);
  };

  const playNoiseBurst = (startTime, duration, filterFreq, q, vol = 0.5) => {
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) data[i] = (Math.random() * 2 - 1);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(filterFreq, startTime);
    filter.Q.setValueAtTime(q, startTime);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, startTime);
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    src.connect(filter);
    filter.connect(g);
    g.connect(master);
    src.start(startTime);
    src.stop(startTime + duration + 0.02);
  };

  const playChord = (startTime, notes, dur, type = "sawtooth", vol = 0.2) => {
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(2200, startTime);
    lp.frequency.exponentialRampToValueAtTime(320, startTime + dur);
    lp.connect(master);
    for (const freq of notes) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);
      g.gain.setValueAtTime(0.0001, startTime);
      g.gain.linearRampToValueAtTime(vol / notes.length, startTime + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);
      osc.connect(g);
      g.connect(lp);
      osc.start(startTime);
      osc.stop(startTime + dur + 0.05);
    }
  };

  if (preset === "hotforge-success" || preset === "scrap-craft") {
    strikeAnvil(now, 1.0, 0.78);
    playNoiseBurst(now + 0.02, 0.28, 3200, 1.2, 0.22); // ember hiss
  } else if (preset === "hotforge-crit") {
    strikeAnvil(now, 0.96, 0.8);
    strikeAnvil(now + 0.16, 1.22, 0.95);
    playChord(now + 0.16, [523.25, 659.25, 783.99, 1046.5], 1.2, "triangle", 0.55);
  } else if (preset === "hotforge-explode") {
    strikeAnvil(now, 0.72, 0.7);
    playNoiseBurst(now + 0.06, 0.9, 260, 0.7, 0.95);
    playNoiseBurst(now + 0.08, 0.55, 1900, 2.5, 0.45);
  } else if (preset === "vaal-implicit") {
    playChord(now, [146.83, 220.0, 293.66], 0.95, "sawtooth", 0.35);
    strikeAnvil(now + 0.18, 1.15, 0.55);
  } else if (preset === "vaal-major") {
    playChord(now, [110.0, 155.56, 220.0, 311.13], 1.15, "sawtooth", 0.45);
    strikeAnvil(now + 0.15, 0.85, 0.7);
  } else if (preset === "vaal-jackpot") {
    playChord(now, [220.0, 329.63, 440.0, 554.37, 659.25], 1.55, "triangle", 0.65);
    strikeAnvil(now + 0.05, 1.1, 0.7);
    strikeAnvil(now + 0.22, 1.35, 0.85);
  } else if (preset === "vaal-brick") {
    playChord(now, [92.5, 98.0, 130.81], 0.9, "sawtooth", 0.5);
    playNoiseBurst(now + 0.08, 0.65, 2800, 1.8, 0.75); // shatter glass/metal
    playNoiseBurst(now + 0.1, 0.85, 180, 0.6, 0.85);   // crumble boom
  }
}

/**
 * Choreographed Sequencer + JB2A Patreon + PSFX Patreon sequence on the token.
 */
function playSequencerForgeVfx(actor, preset) {
  const token = actor?.getActiveTokens?.(true, true)?.[0];
  const center = token?.getCenterPoint?.() || token?.center;

  const isDisaster = preset === "hotforge-explode" || preset === "vaal-brick";
  const isVaal = preset.startsWith("vaal-");
  const isJackpot = preset === "vaal-jackpot" || preset === "hotforge-crit";

  if (center && typeof canvas?.ping === "function") {
    const pingColor = isDisaster ? 0xef4444 : isJackpot ? 0xfacc15 : isVaal ? 0xe11d48 : 0xf97316;
    canvas.ping(center, { color: pingColor, size: isDisaster || isJackpot ? 180 : 120, duration: 1600 });
  }

  if (!token || typeof Sequence === "undefined") return;

  const hasJb2a = Boolean(game.modules?.get("jb2a_patreon")?.active);
  const hasPsfx = Boolean(game.modules?.get("psfx-patreon")?.active);

  try {
    const seq = new Sequence();

    if (preset === "hotforge-success" || preset === "scrap-craft") {
      if (hasPsfx) seq.sound().file(PSFX.castFire).volume(0.45);
      if (hasJb2a) {
        seq.effect().file(JB2A.runeYellow).atLocation(token).scaleToObject(2.1).belowTokens().fadeIn(150).fadeOut(400).opacity(0.85);
        seq.effect().file(JB2A.crackOrange).atLocation(token).scaleToObject(1.8).delay(180).belowTokens();
        seq.effect().file(JB2A.fireRingYellow).atLocation(token).scaleToObject(2.2).delay(180).fadeOut(350);
      }
      if (hasPsfx) seq.sound().file(PSFX.fireImpact).delay(180).volume(0.55);
      seq.canvasPan().delay(180).shake({ duration: 280, strength: 7, rotation: false, fadeOutDuration: 180 });
    } else if (preset === "hotforge-crit") {
      if (hasPsfx) seq.sound().file(PSFX.smiteTarget).volume(0.65);
      if (hasJb2a) {
        seq.effect().file(JB2A.runeYellowConj).atLocation(token).scaleToObject(2.6).belowTokens().fadeIn(120).fadeOut(500);
        seq.effect().file(JB2A.smiteGold).atLocation(token).scaleToObject(2.4).delay(120);
        seq.effect().file(JB2A.fireRingYellowBig).atLocation(token).scaleToObject(2.8).delay(160).fadeOut(450);
        seq.effect().file(JB2A.expYellow).atLocation(token).scaleToObject(2.2).delay(200);
      }
      seq.canvasPan().delay(160).shake({ duration: 480, strength: 13, rotation: true, fadeOutDuration: 260 });
    } else if (preset === "hotforge-explode") {
      if (hasPsfx) seq.sound().file(PSFX.fireballExplosion).volume(0.75);
      if (hasJb2a) {
        seq.effect().file(JB2A.crackOrange).atLocation(token).scaleToObject(2.8).belowTokens();
        seq.effect().file(JB2A.fireballOrange).atLocation(token).scaleToObject(3.6).delay(80);
        seq.effect().file(JB2A.expMassiveOrange).atLocation(token).scaleToObject(3.2).delay(140);
        seq.effect().file(JB2A.shatterOrange).atLocation(token).scaleToObject(2.4).delay(120);
      }
      seq.canvasPan().delay(80).shake({ duration: 700, strength: 22, rotation: true, fadeOutDuration: 350 });
    } else if (preset === "vaal-implicit") {
      if (hasPsfx) seq.sound().file(PSFX.castFireSide).volume(0.5);
      if (hasJb2a) {
        seq.effect().file(JB2A.runeRed).atLocation(token).scaleToObject(2.2).belowTokens().fadeIn(150).fadeOut(450);
        seq.effect().file(JB2A.smiteRedCaster).atLocation(token).scaleToObject(2.0).delay(150);
      }
      seq.canvasPan().delay(150).shake({ duration: 300, strength: 8, rotation: false, fadeOutDuration: 180 });
    } else if (preset === "vaal-major") {
      if (hasPsfx) seq.sound().file(PSFX.fireImpact).volume(0.65);
      if (hasJb2a) {
        seq.effect().file(JB2A.runeDarkRed).atLocation(token).scaleToObject(2.5).belowTokens().fadeIn(120).fadeOut(500);
        seq.effect().file(JB2A.crackDarkRed).atLocation(token).scaleToObject(2.3).delay(140).belowTokens();
        seq.effect().file(JB2A.smiteDarkRed).atLocation(token).scaleToObject(2.3).delay(160);
      }
      seq.canvasPan().delay(160).shake({ duration: 460, strength: 14, rotation: true, fadeOutDuration: 260 });
    } else if (preset === "vaal-jackpot") {
      if (hasPsfx) {
        seq.sound().file(PSFX.smiteCaster).volume(0.6);
        seq.sound().file(PSFX.smiteTarget).delay(180).volume(0.75);
      }
      if (hasJb2a) {
        seq.effect().file(JB2A.runeDarkRedConj).atLocation(token).scaleToObject(2.8).belowTokens().fadeIn(120).fadeOut(600);
        seq.effect().file(JB2A.fireRingRedBig).atLocation(token).scaleToObject(3.0).delay(150).fadeOut(500);
        seq.effect().file(JB2A.smiteGold).atLocation(token).scaleToObject(2.6).delay(180);
        seq.effect().file(JB2A.expRed).atLocation(token).scaleToObject(2.4).delay(220);
      }
      seq.canvasPan().delay(180).shake({ duration: 580, strength: 17, rotation: true, fadeOutDuration: 320 });
    } else if (preset === "vaal-brick") {
      if (hasPsfx) seq.sound().file(PSFX.fireballExplosion).volume(0.75);
      if (hasJb2a) {
        seq.effect().file(JB2A.runeDarkRedOutro).atLocation(token).scaleToObject(2.4).belowTokens();
        seq.effect().file(JB2A.shatterDarkRed).atLocation(token).scaleToObject(2.6).delay(100);
        seq.effect().file(JB2A.fireballDarkRed).atLocation(token).scaleToObject(3.2).delay(120);
        seq.effect().file(JB2A.expDarkRed).atLocation(token).scaleToObject(2.5).delay(160);
      }
      seq.canvasPan().delay(100).shake({ duration: 760, strength: 24, rotation: true, fadeOutDuration: 380 });
    }

    seq.play();
  } catch (err) {
    console.warn("Sova's Bags | Chaosforger Sequencer VFX error:", err);
  }
}

const OVERLAY_PALETTES = {
  "hotforge-success": {
    colors: ["#fff7ed", "#fde047", "#fb923c", "#f97316", "#ea580c"],
    ring: "rgba(251, 146, 60, 0.9)",
    accent: "#fb923c",
    count: 85,
    mode: "sparks",
    themeClass: "theme-forge",
    defaultTitle: "🔥 FORGE À CHAUD",
    shakeWindow: "light"
  },
  "scrap-craft": {
    colors: ["#f8fafc", "#fde047", "#fb923c", "#94a3b8"],
    ring: "rgba(249, 115, 22, 0.8)",
    accent: "#fb923c",
    count: 55,
    mode: "sparks",
    themeClass: "theme-forge",
    defaultTitle: "🔧 BRICOLAGE DE SURVIE",
    shakeWindow: "light"
  },
  "hotforge-crit": {
    colors: ["#ffffff", "#fef08a", "#facc15", "#f59e0b", "#fb923c"],
    ring: "rgba(250, 204, 21, 0.95)",
    accent: "#facc15",
    count: 145,
    mode: "burst",
    themeClass: "theme-crit",
    defaultTitle: "🌟 20 NATUREL — DOUBLE AFFIXE !",
    shakeWindow: "heavy"
  },
  "hotforge-explode": {
    colors: ["#fff7ed", "#facc15", "#f97316", "#ef4444", "#7f1d1d", "#27272a"],
    ring: "rgba(239, 68, 68, 0.95)",
    accent: "#ef4444",
    count: 170,
    mode: "explode",
    themeClass: "theme-disaster",
    defaultTitle: "💥 EXPLOSION DE FORGE !",
    shakeWindow: "violent"
  },
  "vaal-implicit": {
    colors: ["#ffe4e6", "#fb7185", "#e11d48", "#a855f7"],
    ring: "rgba(225, 29, 72, 0.9)",
    accent: "#fb7185",
    count: 90,
    mode: "vortex",
    themeClass: "theme-vaal",
    defaultTitle: "💎 IMPLICITE DE VAAL",
    shakeWindow: "light"
  },
  "vaal-major": {
    colors: ["#fecdd3", "#f43f5e", "#be123c", "#9333ea", "#4c0519"],
    ring: "rgba(190, 18, 60, 0.95)",
    accent: "#f43f5e",
    count: 120,
    mode: "vortex",
    themeClass: "theme-vaal",
    defaultTitle: "🩸 CORRUPTION MAJEURE",
    shakeWindow: "heavy"
  },
  "vaal-jackpot": {
    colors: ["#ffffff", "#fef08a", "#facc15", "#f43f5e", "#e11d48", "#c084fc"],
    ring: "rgba(250, 204, 21, 0.95)",
    accent: "#facc15",
    count: 185,
    mode: "burst",
    themeClass: "theme-jackpot",
    defaultTitle: "🏆 JACKPOT DE VAAL !",
    shakeWindow: "heavy"
  },
  "vaal-brick": {
    colors: ["#ef4444", "#991b1b", "#450a0a", "#3f3f46", "#18181b", "#71717a"],
    ring: "rgba(185, 28, 28, 0.95)",
    accent: "#ef4444",
    count: 165,
    mode: "shatter",
    themeClass: "theme-disaster",
    defaultTitle: "💀 BRICK — RÉDUIT EN CENDRES",
    shakeWindow: "violent"
  }
};

let activeOverlayCleanup = null;

/**
 * Full-screen transparent HTML5 Canvas particle & shockwave animation + dramatic forge stamp.
 */
function playScreenForgeOverlay(preset, { title, subtitle } = {}) {
  const cfg = OVERLAY_PALETTES[preset] || OVERLAY_PALETTES["hotforge-success"];
  if (typeof document === "undefined") return;

  // Clean up any previous overlay immediately
  if (typeof activeOverlayCleanup === "function") {
    activeOverlayCleanup();
    activeOverlayCleanup = null;
  }

  // Shake & flash the Chaosforge workshop window if open
  const workshopEl = document.querySelector(".sova-chaosforge-app");
  if (workshopEl) {
    workshopEl.classList.remove("sova-cf-shake-light", "sova-cf-shake-heavy", "sova-cf-shake-violent", "sova-cf-flash-forge", "sova-cf-flash-vaal", "sova-cf-flash-disaster");
    void workshopEl.offsetWidth;
    workshopEl.classList.add(`sova-cf-shake-${cfg.shakeWindow}`);
    const flashCls = cfg.themeClass === "theme-disaster"
      ? "sova-cf-flash-disaster"
      : cfg.themeClass === "theme-vaal" || cfg.themeClass === "theme-jackpot"
        ? "sova-cf-flash-vaal"
        : "sova-cf-flash-forge";
    workshopEl.classList.add(flashCls);
    setTimeout(() => {
      workshopEl.classList.remove(`sova-cf-shake-${cfg.shakeWindow}`, flashCls);
    }, 850);
  }

  const root = document.createElement("div");
  root.id = "sova-cf-vfx-overlay";
  root.className = `sova-cf-vfx-overlay ${cfg.themeClass}`;

  const canvasEl = document.createElement("canvas");
  canvasEl.className = "sova-cf-vfx-canvas";
  root.appendChild(canvasEl);

  const banner = document.createElement("div");
  banner.className = "sova-cf-vfx-banner";
  const esc = foundry.utils.escapeHTML;
  banner.innerHTML = `
    <div class="sova-cf-vfx-title">${esc(title || cfg.defaultTitle)}</div>
    ${subtitle ? `<div class="sova-cf-vfx-sub">${esc(subtitle)}</div>` : ""}
  `;
  root.appendChild(banner);

  document.body.appendChild(root);

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvasEl.width = Math.floor(w * dpr);
  canvasEl.height = Math.floor(h * dpr);
  const ctx = canvasEl.getContext("2d");
  if (ctx) ctx.scale(dpr, dpr);

  // Origin: center of workshop window if visible, otherwise center of screen
  let ox = w * 0.5;
  let oy = h * 0.5;
  if (workshopEl) {
    const rect = workshopEl.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      ox = rect.left + rect.width * 0.5;
      oy = rect.top + rect.height * 0.5;
    }
  }

  const particles = [];
  for (let i = 0; i < cfg.count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const isVortex = cfg.mode === "vortex";
    const speed = cfg.mode === "explode" || cfg.mode === "shatter"
      ? 4 + Math.random() * 17
      : cfg.mode === "burst"
        ? 3.5 + Math.random() * 14
        : 2.5 + Math.random() * 11;
    const dist = isVortex ? 70 + Math.random() * 160 : Math.random() * 18;
    particles.push({
      x: ox + Math.cos(angle) * dist,
      y: oy + Math.sin(angle) * dist,
      vx: isVortex ? -Math.cos(angle) * 2.5 - Math.sin(angle) * 5.5 : Math.cos(angle) * speed,
      vy: isVortex ? -Math.sin(angle) * 2.5 + Math.cos(angle) * 5.5 : Math.sin(angle) * speed - (cfg.mode === "sparks" ? 3.5 : 0),
      size: cfg.mode === "shatter" ? 3 + Math.random() * 7 : 2 + Math.random() * 4.5,
      color: cfg.colors[Math.floor(Math.random() * cfg.colors.length)],
      life: 1.0,
      decay: 0.011 + Math.random() * 0.016,
      gravity: cfg.mode === "vortex" ? 0.02 : cfg.mode === "shatter" ? 0.34 : 0.24,
      drag: cfg.mode === "vortex" ? 0.985 : 0.965,
      shard: cfg.mode === "shatter" || (cfg.mode === "explode" && Math.random() < 0.4),
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.28
    });
  }

  const rings = [
    { r: 16, maxR: Math.max(w, h) * 0.38, alpha: 0.95, width: 7, speed: 18 },
    ...(cfg.mode === "burst" || cfg.mode === "explode"
      ? [{ r: 6, maxR: Math.max(w, h) * 0.48, alpha: 0.75, width: 4, speed: 12 }]
      : [])
  ];

  let rafId = null;
  const startTs = performance.now();
  const totalMs = 1950;

  const tick = (now) => {
    const elapsed = now - startTs;
    if (!ctx || elapsed >= totalMs) {
      cleanup();
      return;
    }

    ctx.clearRect(0, 0, w, h);

    // Expanding shockwave rings
    for (const ring of rings) {
      ring.r += ring.speed;
      ring.speed *= 0.94;
      ring.alpha *= 0.92;
      if (ring.alpha > 0.02) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(ox, oy, ring.r, 0, Math.PI * 2);
        ctx.strokeStyle = cfg.ring;
        ctx.globalAlpha = Math.max(0, ring.alpha);
        ctx.lineWidth = Math.max(1, ring.width * ring.alpha);
        ctx.shadowColor = cfg.accent;
        ctx.shadowBlur = 18;
        ctx.stroke();
        ctx.restore();
      }
    }

    // Physics particles
    for (const p of particles) {
      if (p.life <= 0) continue;
      const px = p.x;
      const py = p.y;
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vrot;
      p.life -= p.decay;
      if (p.life <= 0) continue;

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
      if (p.shard) {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size * 0.6, -p.size * 0.35, p.size * 1.2, p.size * 0.7);
      } else {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size * p.life;
        ctx.lineCap = "round";
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    rafId = requestAnimationFrame(tick);
  };

  const cleanup = () => {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
    root.remove();
    if (activeOverlayCleanup === cleanup) activeOverlayCleanup = null;
  };

  activeOverlayCleanup = cleanup;
  rafId = requestAnimationFrame(tick);
}

/**
 * Play the full Chaosforger cinematic VFX + Audio + Overlay combo for a given forge outcome.
 * @param {Actor} actor
 * @param {"hotforge-success"|"hotforge-crit"|"hotforge-explode"|"vaal-implicit"|"vaal-major"|"vaal-jackpot"|"vaal-brick"|"scrap-craft"} preset
 * @param {{ title?: string, subtitle?: string }} [meta]
 */
export function playChaosForgeVfx(actor, preset, meta = {}) {
  try {
    playProceduralForgeSound(preset);
    playSequencerForgeVfx(actor, preset);
    playScreenForgeOverlay(preset, meta);
  } catch (err) {
    console.warn("Sova's Bags | playChaosForgeVfx error:", err);
  }
}
