/**
 * Sova's Bags — Pixélomancien 8-Bit Arcade VFX & Chiptune Audio Engine
 *
 * Combines:
 * 1. Procedural 8-Bit / 16-Bit Chiptune Web Audio API synthesizer (zero external audio dependencies)
 * 2. Full-screen HTML5 Canvas square voxel particle physics (rarity-coded pixel rain, fusion shockwave, BSOD scanline glitch)
 * 3. Retro Arcade Gacha Reveal Banner displaying the summoned pixel monster's crisp portrait
 * 4. Optional Sequencer + JB2A Patreon + TokenMagic canvas token choreography
 */

const JB2A = {
  portalBlue: "modules/jb2a_patreon/Library/Generic/Portals/Portal_Bright_Blue_H_400x400.webm",
  portalPurple: "modules/jb2a_patreon/Library/Generic/Portals/Portal_Bright_Purple_H_400x400.webm",
  portalYellow: "modules/jb2a_patreon/Library/Generic/Portals/Portal_Bright_Yellow_H_400x400.webm",
  burstBlue: "modules/jb2a_patreon/Library/Generic/Particles/ParticleBurstRune01_01_Regular_BluePurple_600x600.webm",
  burstYellow: "modules/jb2a_patreon/Library/Generic/Particles/ParticleBurstCircle01_01_Regular_Yellow_600x600.webm",
  lightningExplosion: "modules/jb2a_patreon/Library/Generic/Explosion/Explosion_03_Regular_Blue_400x400.webm",
  redExplosion: "modules/jb2a_patreon/Library/Generic/Explosion/Explosion_04_Dark_Red_400x400.webm"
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
 * Procedural 8-bit chiptune synthesizer using square / triangle / noise oscillators.
 */
function playPixelChiptune(preset) {
  const ctx = getAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.22, now);
  master.connect(ctx.destination);

  const note = (freq, start, dur, type = "square", vol = 0.45, slideTo = null) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(vol, start + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  };

  const noise = (start, dur, freq, vol = 0.5) => {
    const count = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, count, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < count; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = "bandpass";
    filt.frequency.setValueAtTime(freq, start);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, start);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    src.connect(filt);
    filt.connect(g);
    g.connect(master);
    src.start(start);
    src.stop(start + dur + 0.02);
  };

  if (preset === "gacha-common") {
    note(523.25, now, 0.09, "square", 0.35);
    note(659.25, now + 0.08, 0.14, "square", 0.4);
  } else if (preset === "gacha-rare") {
    [440, 554.37, 659.25, 880].forEach((f, i) => note(f, now + i * 0.065, 0.14, "square", 0.4));
  } else if (preset === "gacha-epic") {
    [392, 493.88, 587.33, 783.99, 987.77].forEach((f, i) => note(f, now + i * 0.06, 0.18, "square", 0.42));
    note(196, now, 0.45, "triangle", 0.5);
  } else if (preset === "gacha-legendary" || preset === "admin-mode") {
    // Classic 8-bit jackpot fanfare!
    const melody = [
      [523.25, 0.00, 0.10],
      [659.25, 0.09, 0.10],
      [783.99, 0.18, 0.10],
      [1046.5, 0.27, 0.16],
      [783.99, 0.42, 0.10],
      [1046.5, 0.52, 0.42]
    ];
    for (const [f, t, d] of melody) {
      note(f, now + t, d, "square", 0.45);
      note(f * 0.5, now + t, d, "triangle", 0.45);
    }
  } else if (preset === "fusion-upgrade") {
    note(261.63, now, 0.28, "sawtooth", 0.35, 783.99);
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => note(f, now + 0.24 + i * 0.055, 0.22, "square", 0.4));
  } else if (preset === "glitch-ok") {
    note(740, now, 0.06, "sawtooth", 0.4, 1180);
    note(920, now + 0.06, 0.09, "square", 0.38, 620);
    note(1240, now + 0.14, 0.14, "square", 0.35);
  } else if (preset === "glitch-godroll") {
    [587.33, 739.99, 880, 1174.66, 1479.98].forEach((f, i) => note(f, now + i * 0.055, 0.22, "square", 0.45));
  } else if (preset === "glitch-bsod") {
    // Authentic corrupted crash buzz + pixel shatter explosion!
    note(180, now, 0.22, "sawtooth", 0.65, 55);
    note(165, now + 0.04, 0.24, "square", 0.55, 42);
    noise(now + 0.1, 0.55, 420, 0.85);
    noise(now + 0.12, 0.35, 2200, 0.55);
  } else if (preset === "swap-matrix") {
    note(980, now, 0.12, "square", 0.35, 320);
    note(320, now + 0.1, 0.12, "square", 0.35, 1180);
  }
}

const PRESET_STYLE = {
  "gacha-common": { color: "#4ade80", hex: 0x4ade80, accent: "#86efac", count: 38, duration: 1500, shake: false },
  "gacha-rare": { color: "#38bdf8", hex: 0x38bdf8, accent: "#7dd3fc", count: 55, duration: 1800, shake: false },
  "gacha-epic": { color: "#c084fc", hex: 0xc084fc, accent: "#f0abfc", count: 78, duration: 2200, shake: false },
  "gacha-legendary": { color: "#facc15", hex: 0xfacc15, accent: "#fef08a", count: 120, duration: 2800, shake: true },
  "fusion-upgrade": { color: "#fbbf24", hex: 0xfbbf24, accent: "#fde68a", count: 90, duration: 2300, shake: false },
  "glitch-ok": { color: "#22d3ee", hex: 0x22d3ee, accent: "#a855f7", count: 50, duration: 1600, shake: false },
  "glitch-godroll": { color: "#f472b6", hex: 0xf472b6, accent: "#fde047", count: 100, duration: 2400, shake: true },
  "glitch-bsod": { color: "#ef4444", hex: 0xef4444, accent: "#2563eb", count: 115, duration: 2400, shake: true },
  "swap-matrix": { color: "#06b6d4", hex: 0x06b6d4, accent: "#67e8f9", count: 48, duration: 1300, shake: false },
  "admin-mode": { color: "#facc15", hex: 0xfacc15, accent: "#22d3ee", count: 130, duration: 2800, shake: true }
};

async function checkSrc(path) {
  if (!path) return false;
  const fn = foundry?.utils?.srcExists ?? globalThis.srcExists;
  return typeof fn === "function" ? fn(path).catch(() => false) : true;
}

async function playCanvasPixelFx(tokenOrPos, preset) {
  const st = PRESET_STYLE[preset] || PRESET_STYLE["gacha-common"];
  const token = tokenOrPos?.object ?? (tokenOrPos?.center || tokenOrPos?.getCenterPoint ? tokenOrPos : null);
  const center = token ? (token.getCenterPoint?.() || token.center) : (tokenOrPos?.x != null ? tokenOrPos : null);

  if (center && typeof canvas?.ping === "function") {
    canvas.ping(center, { color: st.hex, size: preset === "gacha-legendary" || preset === "glitch-bsod" ? 185 : 125, duration: 1500 });
  }

  if (token && typeof TokenMagic !== "undefined" && typeof TokenMagic.addUpdateFilters === "function") {
    try {
      const filterId = "sovaPixelGlowFx";
      await TokenMagic.addUpdateFilters(token, [{
        filterType: "glow",
        filterId,
        outerStrength: 5,
        innerStrength: 1.5,
        color: st.hex,
        quality: 0.5,
        padding: 12
      }]);
      setTimeout(() => {
        TokenMagic.deleteFilters(token, filterId)?.catch?.(() => {});
      }, 2200);
    } catch (_) {}
  }

  if (center && typeof Sequence !== "undefined" && game.modules?.get("jb2a_patreon")?.active) {
    try {
      const seq = new Sequence();
      let has = false;
      const fxFile =
        preset === "glitch-bsod" ? JB2A.redExplosion :
        preset === "gacha-legendary" || preset === "fusion-upgrade" || preset === "admin-mode" ? JB2A.portalYellow :
        preset === "gacha-epic" ? JB2A.portalPurple :
        preset === "glitch-ok" ? JB2A.lightningExplosion :
        JB2A.portalBlue;
      if (await checkSrc(fxFile)) {
        seq.effect().file(fxFile).atLocation(center).scale(0.95).fadeIn(100).fadeOut(280);
        has = true;
      }
      if (st.shake) {
        seq.canvasPan().shake({ duration: 420, strength: 10, rotation: false, fadeOutDuration: 220 });
      }
      if (has) await seq.play();
    } catch (_) {}
  }
}

/**
 * Full-screen pixel-voxel particle burst + retro arcade banner with monster portrait.
 */
function playVoxelOverlay(preset, { title = "", subtitle = "", portrait = "", rarity = "" } = {}) {
  const st = PRESET_STYLE[preset] || PRESET_STYLE["gacha-common"];
  const isBsod = preset === "glitch-bsod";
  const isLegend = preset === "gacha-legendary" || preset === "admin-mode" || preset === "glitch-godroll";

  // 1. Canvas voxel burst
  const cvs = document.createElement("canvas");
  cvs.className = "sova-pix-vfx-canvas";
  cvs.width = window.innerWidth;
  cvs.height = window.innerHeight;
  document.body.appendChild(cvs);
  const ctx = cvs.getContext("2d");

  const cx = cvs.width * 0.5;
  const cy = cvs.height * 0.42;
  const palette = isLegend
    ? ["#facc15", "#22d3ee", "#f472b6", "#a855f7", "#4ade80", "#ffffff"]
    : isBsod
      ? ["#ef4444", "#2563eb", "#ffffff", "#38bdf8"]
      : [st.color, st.accent, "#ffffff"];

  const voxels = Array.from({ length: st.count }, () => {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2.5 + Math.random() * (isLegend || isBsod ? 13 : 8.5);
    return {
      x: cx + (Math.random() - 0.5) * 80,
      y: cy + (Math.random() - 0.5) * 50,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (isLegend ? 3 : 1.5),
      size: 6 + Math.floor(Math.random() * 4) * 3,
      color: palette[Math.floor(Math.random() * palette.length)],
      life: 1.0,
      decay: 0.012 + Math.random() * 0.016
    };
  });

  const t0 = performance.now();
  const maxDur = st.duration;
  const step = (now) => {
    const elapsed = now - t0;
    ctx.clearRect(0, 0, cvs.width, cvs.height);

    // BSOD horizontal glitch scanlines
    if (isBsod && elapsed < 650) {
      ctx.fillStyle = "rgba(37, 99, 235, 0.16)";
      ctx.fillRect(0, 0, cvs.width, cvs.height);
      for (let i = 0; i < 9; i++) {
        const y = Math.random() * cvs.height;
        const h = 4 + Math.random() * 18;
        ctx.fillStyle = i % 2 === 0 ? "rgba(239, 68, 68, 0.35)" : "rgba(56, 189, 248, 0.3)";
        ctx.fillRect(0, y, cvs.width, h);
      }
    }

    for (const v of voxels) {
      if (v.life <= 0) continue;
      v.x += v.vx;
      v.y += v.vy;
      v.vy += 0.22;
      v.vx *= 0.985;
      v.life -= v.decay;
      if (v.life > 0) {
        ctx.globalAlpha = Math.max(0, v.life);
        ctx.fillStyle = v.color;
        ctx.fillRect(Math.round(v.x), Math.round(v.y), v.size, v.size);
      }
    }
    ctx.globalAlpha = 1;

    if (elapsed < maxDur) {
      requestAnimationFrame(step);
    } else {
      cvs.remove();
    }
  };
  requestAnimationFrame(step);

  // 2. Retro Arcade Reveal Banner
  if (title) {
    document.querySelectorAll(".sova-pix-banner").forEach((el) => el.remove());
    const esc = foundry.utils.escapeHTML;
    const banner = document.createElement("div");
    banner.className = `sova-pix-banner is-${rarity || preset}`;
    banner.style.setProperty("--pix-accent", st.color);
    banner.innerHTML = `
      ${portrait ? `<img class="sova-pix-banner-img" src="${esc(portrait)}" alt="" />` : ""}
      <div class="sova-pix-banner-body">
        <div class="sova-pix-banner-title">${esc(title)}</div>
        ${subtitle ? `<div class="sova-pix-banner-sub">${esc(subtitle)}</div>` : ""}
      </div>
    `;
    document.body.appendChild(banner);
    setTimeout(() => {
      banner.classList.add("is-out");
      setTimeout(() => banner.remove(), 380);
    }, Math.max(1700, st.duration - 250));
  }
}

/**
 * Play full audiovisual Pixelmancer VFX sequence (audio + voxel overlay + canvas token ping/Sequencer).
 */
export function playPixelmancerVfx(target, preset, meta = {}) {
  try {
    playPixelChiptune(preset);
  } catch (_) {}
  try {
    playVoxelOverlay(preset, meta);
  } catch (_) {}
  try {
    void playCanvasPixelFx(target, preset);
  } catch (_) {}
}
