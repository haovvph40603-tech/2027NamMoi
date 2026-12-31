(() => {
  "use strict";

  const CFG = Object.assign({
    targetDate: "2027-01-01T00:00:00+07:00",
    countdownLabel: "ĐẾM NGƯỢC GIAO THỪA 2027",
    newYearTitle: "Chúc mừng năm mới 2027",
    newYearSubtitle: "Chúc một năm mới bình an, rực rỡ và mọi điều như ý.",
    signature: "",
    autoShow: true,
    autoShowIntervalMs: 1150,
    finaleDurationMs: 26000,
    enableWaterReflection: true,
    portraitAutoShow: true,
    portraitIntervalMs: 24000,
    portraitHoldSeconds: 5.5,
    portraitColor: "#ffd984",
    maxParticlesMobile: 850,
    maxParticlesDesktop: 1650,
    bgmDefaultOn: true,
    sfxDefaultOn: true,
    hudAutoHideMs: 4200
  }, window.APP_CONFIG || {});

  // ---------- DOM ----------
  const canvas = document.getElementById("skyCanvas");
  const ctx = canvas.getContext("2d", { alpha: false });
  const reflectCanvas = document.createElement("canvas");
  const rctx = reflectCanvas.getContext("2d");

  const centerOverlay = document.getElementById("centerOverlay");
  const countdownView = document.getElementById("countdownView");
  const finalCountdownView = document.getElementById("finalCountdownView");
  const finalNumberEl = document.getElementById("finalNumber");
  const newYearView = document.getElementById("newYearView");
  const daysEl = document.getElementById("days");
  const hoursEl = document.getElementById("hours");
  const minutesEl = document.getElementById("minutes");
  const secondsEl = document.getElementById("seconds");
  const countdownLabelEl = document.getElementById("countdownLabel");
  const nyTitleEl = document.getElementById("nyTitle");
  const nySubtitleEl = document.getElementById("nySubtitle");
  const nySignatureEl = document.getElementById("nySignature");
  const tapHint = document.querySelector(".tap-hint");

  const topBar = document.getElementById("topBar");
  const btnAudio = document.getElementById("btnAudio");
  const audioIcon = document.getElementById("audioIcon");
  const btnSnap = document.getElementById("btnSnap");
  const btnMenu = document.getElementById("btnMenu");
  const btnCloseDrawer = document.getElementById("btnCloseDrawer");
  const drawer = document.getElementById("drawer");
  const typeGrid = document.getElementById("typeGrid");
  const toastEl = document.getElementById("toast");

  const chkAutoShow = document.getElementById("chkAutoShow");
  const chkSfx = document.getElementById("chkSfx");
  const chkBgm = document.getElementById("chkBgm");
  const chkWater = document.getElementById("chkWater");
  const chkShowText = document.getElementById("chkShowText");

  const btnPreviewFinal = document.getElementById("btnPreviewFinal");
  const btnSalvo = document.getElementById("btnSalvo");
  const btnResetTimer = document.getElementById("btnResetTimer");

  const portraitInput = document.getElementById("portraitInput");
  const portraitStatus = document.getElementById("portraitStatus");
  const portraitListEl = document.getElementById("portraitList");
  const btnFirePortrait = document.getElementById("btnFirePortrait");
  const btnExportPortraits = document.getElementById("btnExportPortraits");
  const btnClearPortraits = document.getElementById("btnClearPortraits");
  const edgeSensitivity = document.getElementById("edgeSensitivity");
  const edgeVal = document.getElementById("edgeVal");

  // Apply config text
  countdownLabelEl.textContent = CFG.countdownLabel;
  nyTitleEl.textContent = CFG.newYearTitle;
  nySubtitleEl.textContent = CFG.newYearSubtitle;
  if (CFG.signature && CFG.signature.trim()) {
    nySignatureEl.textContent = CFG.signature.trim();
    nySignatureEl.classList.remove("hidden");
  }

  // ---------- 16 FIREWORK TYPES ----------
  const FIREWORK_TYPES = [
    { id: "cuc_vang",     name: "1. Cúc vàng" },
    { id: "mau_don",      name: "2. Mẫu đơn" },
    { id: "vuong_mien",   name: "3. Vương miện" },
    { id: "lieu_ru",      name: "4. Liễu rủ" },
    { id: "co_vang",      name: "5. Cọ vàng" },
    { id: "hoa_tach",     name: "6. Hoa tách" },
    { id: "sao_tho",      name: "7. Vành Sao Thổ" },
    { id: "tim_doi",      name: "8. Tim đôi" },
    { id: "nhap_nhay",    name: "9. Nhấp nháy" },
    { id: "chuyen_mau",   name: "10. Chuyển màu" },
    { id: "trung_rong",   name: "11. Trứng rồng" },
    { id: "thac_do",      name: "12. Thác đổ" },
    { id: "ong_vo_ve",    name: "13. Ong vò vẽ" },
    { id: "lien_hoan",    name: "14. Liên hoàn" },
    { id: "quat_5_tia",   name: "15. Quạt 5 tia" },
    { id: "hoa_sen",      name: "16. Hoa sen" }
  ];

  const PALETTES = [
    ["#ffe28a", "#ffb84d", "#fff6d6"],
    ["#ff758f", "#ffb3c6", "#ffe5ec"],
    ["#7bdff2", "#b2f7ef", "#eff7f6"],
    ["#cdb4db", "#ffafcc", "#bde0fe"],
    ["#ffd166", "#ef476f", "#fff1c1"],
    ["#9ef01a", "#ccff33", "#eaff9c"],
    ["#ff9f1c", "#ffbf69", "#ffffff"],
    ["#72efdd", "#5390d9", "#e0fbfc"]
  ];

  // ---------- STATE ----------
  let W = window.innerWidth;
  let H = window.innerHeight;
  let DPR = 1;
  let HORIZON_Y = H * 0.76;
  const isMobile = () => window.innerWidth < 768 || /iPhone|iPad|Android/i.test(navigator.userAgent);
  const maxParticles = () => isMobile() ? CFG.maxParticlesMobile : CFG.maxParticlesDesktop;

  const targetMs = new Date(CFG.targetDate).getTime();
  let previewTargetMs = null;
  let mode = "countdown"; // "countdown" | "final10" | "newyear"
  let lastFinalSec = -1;
  let finaleEndAt = 0;

  let autoShow = CFG.autoShow;
  let waterEnabled = CFG.enableWaterReflection;
  let sfxEnabled = CFG.sfxDefaultOn;
  let bgmEnabled = CFG.bgmDefaultOn;
  let audioUnlocked = false;
  let masterMuted = false;

  const stars = [];
  const rockets = [];
  const particles = [];
  const flashGlows = [];
  const portraitShows = []; // active portrait firework animations
  function normalizePortraits(list) {
    if (!Array.isArray(list)) return [];
    return list.slice(0, 8).map((p, idx) => {
      if (!p || !Array.isArray(p.strokes)) return null;
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      const strokes = p.strokes.map((st) => {
        if (!Array.isArray(st) || !st.length) return [];
        const pts = [];
        if (typeof st[0] === "number") {
          for (let i = 0; i + 1 < st.length; i += 2) {
            const x = Number(st[i]), y = Number(st[i + 1]);
            if (Number.isFinite(x) && Number.isFinite(y)) pts.push([x, y]);
          }
        } else {
          for (let i = 0; i < st.length; i++) {
            const pt = st[i];
            if (Array.isArray(pt) && pt.length >= 2) {
              const x = Number(pt[0]), y = Number(pt[1]);
              if (Number.isFinite(x) && Number.isFinite(y)) pts.push([x, y]);
            }
          }
        }
        if (pts.length >= 2) {
          for (let i = 0; i < pts.length; i++) {
            if (pts[i][0] < minX) minX = pts[i][0];
            if (pts[i][0] > maxX) maxX = pts[i][0];
            if (pts[i][1] < minY) minY = pts[i][1];
            if (pts[i][1] > maxY) maxY = pts[i][1];
          }
          return pts;
        }
        return [];
      }).filter((st) => st.length >= 2);
      if (!strokes.length || !Number.isFinite(minX)) return null;
      const bw = Math.max(0.05, maxX - minX);
      const bh = Math.max(0.05, maxY - minY);
      return {
        id: p.id || `portrait_${idx + 1}`,
        name: p.name || `Chân dung ${idx + 1}`,
        aspect: Number.isFinite(p.aspect) && p.aspect > 0 ? p.aspect : Number((bw / bh).toFixed(3)),
        bounds: { minX, maxX, minY, maxY, cx: (minX + maxX) * 0.5, cy: (minY + maxY) * 0.5, w: bw, h: bh },
        strokes
      };
    }).filter(Boolean);
  }

  let portraits = normalizePortraits(window.PORTRAITS_DATA);
  const pendingShowTimers = [];
  function scheduleShowTimer(fn, ms) {
    const id = setTimeout(() => {
      const i = pendingShowTimers.indexOf(id);
      if (i !== -1) pendingShowTimers.splice(i, 1);
      fn();
    }, ms);
    pendingShowTimers.push(id);
    return id;
  }
  function clearShowTimers() {
    while (pendingShowTimers.length) clearTimeout(pendingShowTimers.pop());
  }
  let loadedImages = []; // keep original Image objects so user can re-extract with slider
  let portraitCursor = 0;

  let lastLaunchTime = 0;
  let lastPortraitTime = performance.now() + 8000;
  let hudIdleTimer = null;
  let toastTimer = null;
  let lastFrameTime = performance.now();
  let wavePhase = 0;

  // ---------- UTILS ----------
  const rand = (a, b) => a + Math.random() * (b - a);
  const randInt = (a, b) => Math.floor(rand(a, b + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const pad2 = (n) => String(Math.max(0, Math.floor(n))).padStart(2, "0");

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add("hidden"), 2300);
  }

  function resetHudIdle() {
    topBar.classList.remove("idle");
    clearTimeout(hudIdleTimer);
    if (!drawer.classList.contains("hidden")) return;
    hudIdleTimer = setTimeout(() => topBar.classList.add("idle"), CFG.hudAutoHideMs);
  }

  function hexToRgb(hex) {
    const h = hex.replace("#", "");
    const num = parseInt(h, 16);
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }

  // ---------- WEB AUDIO ENGINE (SFX + AULD LANG SYNE) ----------
  const AudioEngine = (() => {
    let ac = null;
    let outNode = null;
    let noiseBuffer = null;
    let bgmTimer = null;
    let noteIndex = 0;

    // Auld Lang Syne melody (MIDI notes, beats)
    const AULD = [
      [60, 1], [65, 1.5], [65, 0.5], [65, 1], [69, 1],
      [67, 1.5], [65, 0.5], [67, 1], [69, 0.5], [67, 0.5],
      [65, 1.5], [65, 0.5], [69, 1], [72, 1], [74, 3],
      [74, 1], [72, 1.5], [69, 0.5], [69, 1], [65, 1],
      [67, 1.5], [65, 0.5], [67, 1], [69, 0.5], [67, 0.5],
      [65, 1.5], [62, 0.5], [62, 1], [60, 1], [65, 3],
      [0, 1],
      [74, 1], [72, 1.5], [69, 0.5], [69, 1], [65, 1],
      [67, 1.5], [65, 0.5], [67, 1], [74, 1],
      [72, 1.5], [69, 0.5], [69, 1], [72, 1], [74, 3],
      [74, 1], [77, 1.5], [72, 0.5], [69, 1], [65, 1],
      [67, 1.5], [65, 0.5], [67, 1], [69, 0.5], [67, 0.5],
      [65, 1.5], [62, 0.5], [62, 1], [60, 1], [65, 3],
      [0, 2]
    ];

    const midiToFreq = (m) => 440 * Math.pow(2, (m - 69) / 12);

    function ensure() {
      if (!ac) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ac = new AC();
        // Gentle master limiter so salvos do not clip iPhone speakers
        const masterGain = ac.createGain();
        masterGain.gain.value = 0.88;
        if (ac.createDynamicsCompressor) {
          const comp = ac.createDynamicsCompressor();
          comp.threshold.value = -14;
          comp.knee.value = 18;
          comp.ratio.value = 6;
          comp.attack.value = 0.004;
          comp.release.value = 0.18;
          comp.connect(masterGain);
          masterGain.connect(ac.destination);
          outNode = comp;
        } else {
          masterGain.connect(ac.destination);
          outNode = masterGain;
        }
        // create 1.5s white noise buffer
        const len = Math.floor(ac.sampleRate * 1.5);
        noiseBuffer = ac.createBuffer(1, len, ac.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      }
      if (ac.state !== "running") ac.resume().catch(() => {});
      return ac;
    }

    function unlock() {
      const wasUnlocked = audioUnlocked;
      const ctxA = ensure();
      if (!ctxA) return;
      audioUnlocked = true;
      updateAudioIcon();
      if (!wasUnlocked || bgmTimer === null) {
        syncBgmLoop();
      }
      tapHint && tapHint.classList.add("faded");
    }

    function launchWhoosh() {
      if (!audioUnlocked || masterMuted || !sfxEnabled || !ac) return;
      const now = ac.currentTime;
      const src = ac.createBufferSource();
      src.buffer = noiseBuffer;
      const bp = ac.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(520, now);
      bp.frequency.exponentialRampToValueAtTime(1450, now + 0.36);
      bp.Q.value = 3.2;
      const gain = ac.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.032, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
      src.connect(bp); bp.connect(gain); gain.connect(outNode);
      src.start(now); src.stop(now + 0.44);
    }

    function boom(intensity = 0.7) {
      if (!audioUnlocked || masterMuted || !sfxEnabled || !ac) return;
      const now = ac.currentTime;
      const vol = Math.min(0.28, 0.09 + intensity * 0.14);

      // Sub thump
      const osc = ac.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(rand(88, 125), now);
      osc.frequency.exponentialRampToValueAtTime(28, now + 0.28);
      const og = ac.createGain();
      og.gain.setValueAtTime(vol * 0.7, now);
      og.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
      osc.connect(og); og.connect(outNode);
      osc.start(now); osc.stop(now + 0.38);

      // Air burst
      const src = ac.createBufferSource();
      src.buffer = noiseBuffer;
      const lp = ac.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(rand(1100, 1900), now);
      lp.frequency.exponentialRampToValueAtTime(180, now + 0.65);
      const ng = ac.createGain();
      ng.gain.setValueAtTime(vol, now);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + rand(0.45, 0.75));
      src.connect(lp); lp.connect(ng); ng.connect(outNode);
      src.start(now); src.stop(now + 0.8);
    }

    function crackle(count = 4) {
      if (!audioUnlocked || masterMuted || !sfxEnabled || !ac) return;
      const now = ac.currentTime;
      for (let i = 0; i < count; i++) {
        const t = now + rand(0.04, 0.55);
        const src = ac.createBufferSource();
        src.buffer = noiseBuffer;
        const hp = ac.createBiquadFilter();
        hp.type = "highpass";
        hp.frequency.value = rand(2200, 4200);
        const g = ac.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(rand(0.025, 0.055), t + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t + rand(0.03, 0.075));
        src.connect(hp); hp.connect(g); g.connect(outNode);
        src.start(t); src.stop(t + 0.085);
      }
    }

    function chimeTick(pitch = 660) {
      if (!audioUnlocked || masterMuted || !ac) return;
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(pitch, now);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.09, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
      osc.connect(g); g.connect(outNode);
      osc.start(now); osc.stop(now + 0.27);
    }

    function playBgmNote() {
      bgmTimer = null;
      if (!audioUnlocked || masterMuted || !bgmEnabled || !ac || document.hidden) return;
      const [midi, beats] = AULD[noteIndex % AULD.length];
      noteIndex = (noteIndex + 1) % AULD.length;
      const beatMs = 460;
      const dur = beats * beatMs / 1000;

      if (midi > 0) {
        const now = ac.currentTime;
        const freq = midiToFreq(midi);
        const o1 = ac.createOscillator();
        const o2 = ac.createOscillator();
        o1.type = "sine";
        o2.type = "triangle";
        o1.frequency.setValueAtTime(freq, now);
        o2.frequency.setValueAtTime(freq * 2, now);

        const g = ac.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.042, now + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.45, dur * 1.15));

        const g2 = ac.createGain();
        g2.gain.value = 0.22;

        o1.connect(g);
        o2.connect(g2); g2.connect(g);
        g.connect(outNode);
        o1.start(now); o2.start(now);
        o1.stop(now + Math.max(0.5, dur * 1.2));
        o2.stop(now + Math.max(0.5, dur * 1.2));
      }

      bgmTimer = setTimeout(playBgmNote, beats * beatMs);
    }

    function syncBgmLoop(forceRestart = false) {
      if (!audioUnlocked || masterMuted || !bgmEnabled || document.hidden) {
        if (bgmTimer !== null) {
          clearTimeout(bgmTimer);
          bgmTimer = null;
        }
        return;
      }
      if (forceRestart && bgmTimer !== null) {
        clearTimeout(bgmTimer);
        bgmTimer = null;
      }
      if (bgmTimer === null) {
        bgmTimer = setTimeout(playBgmNote, 260);
      }
    }

    function resumeFromVisibility() {
      if (audioUnlocked && ac && ac.state !== "running") {
        ac.resume().catch(() => {});
      }
      syncBgmLoop();
    }

    return { unlock, launchWhoosh, boom, crackle, chimeTick, syncBgmLoop, resumeFromVisibility };
  })();

  function updateAudioIcon() {
    if (!audioUnlocked || masterMuted || (!sfxEnabled && !bgmEnabled)) {
      audioIcon.textContent = "🔇";
    } else {
      audioIcon.textContent = "🔊";
    }
  }

  // ---------- RESIZE & STARS ----------
  function resize() {
    W = Math.max(1, window.innerWidth || 1);
    H = Math.max(1, window.innerHeight || 1);
    DPR = Math.min(window.devicePixelRatio || 1, isMobile() ? 1.75 : 2);
    HORIZON_Y = Math.max(60, Math.round(H * 0.76));

    canvas.width = Math.max(1, Math.round(W * DPR));
    canvas.height = Math.max(1, Math.round(H * DPR));
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";

    // Reflection buffer (half-res vertical strip for fast ripple rendering on iOS)
    reflectCanvas.width = Math.max(1, Math.round(W * 0.6));
    reflectCanvas.height = Math.max(1, Math.round((H - HORIZON_Y) * 0.6));

    // Regenerate stars
    stars.length = 0;
    const count = isMobile() ? 85 : 150;
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * W,
        y: Math.random() * (HORIZON_Y - 12),
        r: rand(0.45, 1.55),
        phase: Math.random() * Math.PI * 2,
        speed: rand(0.8, 2.4),
        alpha: rand(0.28, 0.88)
      });
    }
  }

  window.addEventListener("resize", resize);
  resize();

  // ---------- PARTICLE & ROCKET HELPERS ----------
  function addParticle(p) {
    if (particles.length >= maxParticles()) {
      particles.shift();
    }
    p.trail = p.trailLen ? [] : null;
    p.maxLife = p.life;
    p.phase = Math.random() * Math.PI * 2;
    particles.push(p);
  }

  function addGlow(x, y, color, radius = 160, alpha = 0.22) {
    flashGlows.push({ x, y, color, radius, alpha, life: 0.45, maxLife: 0.45 });
  }

  function spawnRocket(opts = {}) {
    const type = opts.type || pick(FIREWORK_TYPES).id;
    if (type === "quat_5_tia" && !opts.singleFan) {
      // Launch synchronized 5-shell fan volley
      const basePal = pick(PALETTES);
      const baseY = opts.ty != null
        ? Math.min(HORIZON_Y * 0.44, Math.max(HORIZON_Y * 0.16, opts.ty))
        : HORIZON_Y * rand(0.22, 0.34);
      for (let i = 0; i < 5; i++) {
        const frac = (i - 2) / 2; // -1 .. 1
        const tx = W * 0.5 + frac * Math.min(W * 0.34, 280);
        const ty = baseY + Math.abs(frac) * 26;
        spawnRocket({
          sx: W * 0.5 + frac * 34,
          tx,
          ty,
          travelTime: 0.88,
          type: "mau_don",
          palette: basePal,
          singleFan: true,
          power: 0.84
        });
      }
      return;
    }

    const sx = opts.sx ?? rand(W * 0.14, W * 0.86);
    const tx = opts.tx ?? sx + rand(-70, 70);
    const ty = opts.ty ?? rand(HORIZON_Y * 0.16, HORIZON_Y * 0.54);
    const sy = HORIZON_Y + 4;
    const travelTime = opts.travelTime ?? rand(0.72, 1.05);
    const gravity = 280;
    const vx = (tx - sx) / travelTime;
    const vy = (ty - sy - 0.5 * gravity * travelTime * travelTime) / travelTime;

    rockets.push({
      x: sx,
      y: sy,
      vx,
      vy,
      gravity,
      t: 0,
      flight: travelTime,
      type,
      palette: opts.palette || pick(PALETTES),
      power: opts.power || rand(0.85, 1.15),
      trail: [],
      stage: opts.stage || 0
    });
    AudioEngine.launchWhoosh();
  }

  // ---------- 16 BURST PHYSICS IMPLEMENTATIONS ----------
  function burst(x, y, type, pal, power = 1, stage = 0) {
    const scale = Math.min(W, H) / 760 * power;
    const mainColor = pal[0];
    const secColor = pal[1] || pal[0];
    const sparkColor = pal[2] || "#ffffff";
    const mobile = isMobile();

    const radial = (count, speedMin, speedMax, lifeMin, lifeMax, extra = {}) => {
      for (let i = 0; i < count; i++) {
        const a = extra.even ? (i / count) * Math.PI * 2 + rand(-0.04, 0.04) : Math.random() * Math.PI * 2;
        const spd = rand(speedMin, speedMax) * scale;
        addParticle({
          x, y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          drag: extra.drag ?? 0.968,
          gravity: extra.gravity ?? 72,
          life: rand(lifeMin, lifeMax),
          color: extra.colorFn ? extra.colorFn(i, a) : (i % 3 === 0 ? sparkColor : mainColor),
          color2: extra.color2 || null,
          size: rand(extra.sizeMin ?? 1.5, extra.sizeMax ?? 2.6),
          trailLen: extra.trailLen ?? 6,
          flicker: extra.flicker || false,
          strobe: extra.strobe || false,
          crackle: extra.crackle || false,
          crossette: extra.crossette || false,
          swirl: extra.swirl || 0
        });
      }
    };

    switch (type) {
      case "cuc_vang": // Chrysanthemum: dense symmetric radial stems with long gold tails
        AudioEngine.boom(0.85 * power);
        addGlow(x, y, mainColor, 190 * scale, 0.25);
        radial(mobile ? 76 : 112, 110, 210, 1.35, 1.85, {
          even: true, drag: 0.962, gravity: 66, trailLen: 10, sizeMin: 1.5, sizeMax: 2.4,
          colorFn: (i) => i % 4 === 0 ? "#ffffff" : mainColor
        });
        radial(mobile ? 26 : 38, 45, 95, 0.95, 1.35, {
          drag: 0.955, gravity: 55, trailLen: 6, colorFn: () => secColor
        });
        break;

      case "mau_don": // Peony: crisp round burst, vibrant colors, shorter trails
        AudioEngine.boom(0.68 * power);
        addGlow(x, y, mainColor, 155 * scale, 0.2);
        radial(mobile ? 64 : 92, 95, 195, 1.0, 1.45, {
          drag: 0.965, gravity: 62, trailLen: 4, sizeMin: 1.8, sizeMax: 3.0,
          colorFn: (i) => i % 2 === 0 ? mainColor : secColor
        });
        break;

      case "vuong_mien": // Brocade Crown: heavy glittering drooping gold tips
        AudioEngine.boom(0.92 * power);
        addGlow(x, y, "#ffd77a", 210 * scale, 0.27);
        radial(mobile ? 72 : 108, 120, 225, 1.75, 2.55, {
          even: true, drag: 0.952, gravity: 88, trailLen: 11, sizeMin: 1.6, sizeMax: 2.5,
          flicker: true, colorFn: () => pick(["#ffe399", "#ffbf47", "#fff7d9"])
        });
        break;

      case "lieu_ru": // Willow: ultra long weeping silver/gold ribbons
        AudioEngine.boom(0.75 * power);
        addGlow(x, y, "#ffe4ad", 180 * scale, 0.22);
        radial(mobile ? 56 : 82, 70, 165, 2.2, 3.1, {
          even: true, drag: 0.946, gravity: 68, trailLen: 14, sizeMin: 1.3, sizeMax: 2.0,
          colorFn: () => pick(["#ffe29a", "#f5c469", "#fff9e8"])
        });
        break;

      case "co_vang": // Golden Palm: thick rising/fanning fronds
        AudioEngine.boom(0.95 * power);
        addGlow(x, y, "#ffca63", 200 * scale, 0.25);
        for (let b = 0; b < 9; b++) {
          const a = (b / 9) * Math.PI * 2 + rand(-0.18, 0.18);
          for (let j = 0; j < 7; j++) {
            const spd = rand(120, 235) * scale * (0.65 + j * 0.08);
            addParticle({
              x, y,
              vx: Math.cos(a + rand(-0.08, 0.08)) * spd,
              vy: Math.sin(a + rand(-0.08, 0.08)) * spd - 16,
              drag: 0.954, gravity: 98, life: rand(1.4, 2.1),
              color: j % 2 === 0 ? "#ffd97d" : "#fff1c2",
              size: rand(2.2, 3.4), trailLen: 12, flicker: true
            });
          }
        }
        break;

      case "hoa_tach": // Crossette: shells split into 4 crossing sub-stars
        AudioEngine.boom(0.72 * power);
        addGlow(x, y, mainColor, 150 * scale, 0.2);
        radial(mobile ? 12 : 16, 150, 195, 0.52, 0.68, {
          even: true, drag: 0.978, gravity: 55, trailLen: 8, sizeMin: 2.6, sizeMax: 3.3,
          crossette: true, colorFn: () => mainColor
        });
        break;

      case "sao_tho": { // Saturn: core sphere + tilted orbital ring
        AudioEngine.boom(0.8 * power);
        addGlow(x, y, secColor, 175 * scale, 0.24);
        radial(mobile ? 42 : 60, 40, 118, 1.15, 1.55, {
          drag: 0.96, gravity: 54, trailLen: 5, colorFn: () => mainColor
        });
        const tilt = rand(-0.45, 0.45);
        const ringCount = mobile ? 44 : 64;
        for (let i = 0; i < ringCount; i++) {
          const a = (i / ringCount) * Math.PI * 2;
          const rx = Math.cos(a) * 205 * scale;
          const ry = Math.sin(a) * 58 * scale;
          const vx = rx * Math.cos(tilt) - ry * Math.sin(tilt);
          const vy = rx * Math.sin(tilt) + ry * Math.cos(tilt);
          addParticle({
            x, y, vx, vy,
            drag: 0.962, gravity: 38, life: rand(1.3, 1.65),
            color: i % 3 === 0 ? "#ffffff" : secColor,
            size: 2.1, trailLen: 6
          });
        }
        break;
      }

      case "tim_doi": { // Double Heart: outer + inner parametric hearts
        AudioEngine.boom(0.76 * power);
        addGlow(x, y, "#ff8fab", 185 * scale, 0.24);
        const layers = [
          { count: mobile ? 46 : 64, s: 10.5 * scale, col: "#ff6f91" },
          { count: mobile ? 30 : 42, s: 6.2 * scale,  col: "#ffe0a3" }
        ];
        for (const layer of layers) {
          for (let i = 0; i < layer.count; i++) {
            const t = (i / layer.count) * Math.PI * 2;
            const hx = 16 * Math.pow(Math.sin(t), 3);
            const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
            addParticle({
              x, y,
              vx: hx * layer.s,
              vy: hy * layer.s,
              drag: 0.958, gravity: 34, life: rand(1.45, 1.9),
              color: i % 4 === 0 ? "#ffdce5" : layer.col,
              size: rand(1.9, 2.7), trailLen: 6, flicker: true
            });
          }
        }
        break;
      }

      case "nhap_nhay": // Strobe / Glitter
        AudioEngine.boom(0.72 * power);
        addGlow(x, y, "#ffffff", 160 * scale, 0.2);
        radial(mobile ? 68 : 96, 85, 205, 1.6, 2.45, {
          drag: 0.96, gravity: 55, trailLen: 3, sizeMin: 1.8, sizeMax: 2.8,
          strobe: true, colorFn: (i) => i % 2 === 0 ? "#fff6d6" : secColor
        });
        break;

      case "chuyen_mau": // Color-changing bloom tips
        AudioEngine.boom(0.78 * power);
        addGlow(x, y, mainColor, 170 * scale, 0.22);
        radial(mobile ? 68 : 100, 105, 210, 1.4, 1.9, {
          even: true, drag: 0.964, gravity: 60, trailLen: 7,
          colorFn: () => mainColor,
          color2: secColor === mainColor ? "#7bdff2" : secColor
        });
        break;

      case "trung_rong": // Dragon Eggs / Crackling
        AudioEngine.boom(0.7 * power);
        AudioEngine.crackle(6);
        addGlow(x, y, "#ffdf9e", 175 * scale, 0.23);
        radial(mobile ? 28 : 42, 95, 195, 0.72, 1.15, {
          drag: 0.965, gravity: 64, trailLen: 7, sizeMin: 2.2, sizeMax: 3.1,
          crackle: true, colorFn: () => "#ffe2a1"
        });
        break;

      case "thac_do": // Waterfall / Horsetail curtain
        AudioEngine.boom(0.62 * power);
        addGlow(x, y, "#ffd788", 180 * scale, 0.2);
        for (let i = 0; i < (mobile ? 56 : 82); i++) {
          const ox = rand(-78, 78) * scale;
          addParticle({
            x: x + ox, y: y + rand(-10, 14),
            vx: rand(-22, 22),
            vy: rand(-25, 35),
            drag: 0.985, gravity: rand(65, 105),
            life: rand(2.2, 3.2),
            color: pick(["#ffe399", "#ffbe55", "#fff7dc"]),
            size: rand(1.4, 2.2), trailLen: 12, flicker: true
          });
        }
        break;

      case "ong_vo_ve": // Tourbillon / Bees spiraling crazily
        AudioEngine.boom(0.66 * power);
        AudioEngine.crackle(3);
        addGlow(x, y, secColor, 150 * scale, 0.18);
        radial(mobile ? 32 : 48, 85, 180, 1.35, 1.85, {
          drag: 0.97, gravity: 24, trailLen: 9, sizeMin: 1.9, sizeMax: 2.7,
          swirl: rand(9, 15), colorFn: () => pick(["#fff4c4", "#ffd166", secColor])
        });
        break;

      case "lien_hoan": // Multi-break 3 concentric bursts
        AudioEngine.boom(0.88 * power);
        addGlow(x, y, mainColor, 190 * scale, 0.24);
        radial(mobile ? 54 : 78, 125, 200, 1.15, 1.55, {
          even: true, drag: 0.962, gravity: 58, trailLen: 6, colorFn: () => mainColor
        });
        if (stage < 2) {
          scheduleShowTimer(() => {
            if (!document.hidden) burst(x + rand(-28, 28), y + rand(-22, 22), "lien_hoan", pick(PALETTES), power * 0.78, stage + 1);
          }, 260);
        }
        break;

      case "hoa_sen": // Lotus: curved layered petal rings
        AudioEngine.boom(0.82 * power);
        addGlow(x, y, "#ff99b8", 185 * scale, 0.24);
        for (let ring = 0; ring < 2; ring++) {
          const petals = ring === 0 ? 8 : 12;
          const total = petals * (mobile ? 4 : 6);
          for (let i = 0; i < total; i++) {
            const a = (i / total) * Math.PI * 2;
            const lobe = Math.abs(Math.cos(a * petals * 0.5));
            const spd = (ring === 0 ? 68 + 86 * lobe : 125 + 102 * lobe) * scale;
            addParticle({
              x, y,
              vx: Math.cos(a) * spd,
              vy: Math.sin(a) * spd * 0.88,
              drag: 0.962, gravity: 48, life: rand(1.4, 1.9),
              color: ring === 0 ? "#ffe599" : (lobe > 0.7 ? "#fff0f5" : "#ff7aa2"),
              size: rand(1.8, 2.7), trailLen: 7, flicker: lobe > 0.8
            });
          }
        }
        break;

      default:
        AudioEngine.boom(0.7);
        radial(mobile ? 56 : 84, 90, 190, 1.1, 1.5, { trailLen: 6 });
        break;
    }
  }

  // ---------- PORTRAIT FIREWORK (BILATERAL-LIKE + CANNY EDGE -> POLYLINES) ----------
  function extractPortraitStrokes(img, threshold = 48) {
    const maxDim = 200;
    const ratio = img.width / Math.max(1, img.height);
    const w = ratio >= 1 ? maxDim : Math.max(40, Math.round(maxDim * ratio));
    const h = ratio >= 1 ? Math.max(40, Math.round(maxDim / ratio)) : maxDim;

    const tmp = document.createElement("canvas");
    tmp.width = w; tmp.height = h;
    const tctx = tmp.getContext("2d", { willReadFrequently: true });
    tctx.drawImage(img, 0, 0, w, h);
    const raw = tctx.getImageData(0, 0, w, h).data;

    // 1. Grayscale
    const gray = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) {
      const k = i * 4;
      gray[i] = 0.299 * raw[k] + 0.587 * raw[k + 1] + 0.114 * raw[k + 2];
    }

    // 2. Fast edge-preserving bilateral filter (5x5 stride 2 neighborhood -> smooth skin, keep facial edges sharp)
    const smooth = new Float32Array(w * h);
    const sigmaRange = 28;
    const invRange = -0.5 / (sigmaRange * sigmaRange);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const c = gray[y * w + x];
        let sum = 0, wsum = 0;
        for (let dy = -2; dy <= 2; dy++) {
          const ny = Math.min(h - 1, Math.max(0, y + dy));
          for (let dx = -2; dx <= 2; dx++) {
            const nx = Math.min(w - 1, Math.max(0, x + dx));
            const v = gray[ny * w + nx];
            const d = v - c;
            const wt = Math.exp(d * d * invRange) * (dx * dx + dy * dy <= 2 ? 1.0 : 0.45);
            sum += v * wt;
            wsum += wt;
          }
        }
        smooth[y * w + x] = sum / wsum;
      }
    }

    // 3. Sobel gradient magnitude + direction
    const mag = new Float32Array(w * h);
    const dir = new Float32Array(w * h);
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        const gx = -smooth[i - w - 1] + smooth[i - w + 1]
                   - 2 * smooth[i - 1] + 2 * smooth[i + 1]
                   - smooth[i + w - 1] + smooth[i + w + 1];
        const gy = -smooth[i - w - 1] - 2 * smooth[i - w] - smooth[i - w + 1]
                   + smooth[i + w - 1] + 2 * smooth[i + w] + smooth[i + w + 1];
        mag[i] = Math.hypot(gx, gy);
        dir[i] = Math.atan2(gy, gx);
      }
    }

    // 4. Non-maximum suppression (thin crisp 1px lines)
    const nms = new Float32Array(w * h);
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        let angle = dir[i] * (180 / Math.PI);
        if (angle < 0) angle += 180;
        let q = 0, r = 0;
        if ((angle < 22.5) || (angle >= 157.5)) { q = mag[i + 1]; r = mag[i - 1]; }
        else if (angle < 67.5) { q = mag[i + w - 1]; r = mag[i - w + 1]; }
        else if (angle < 112.5) { q = mag[i + w]; r = mag[i - w]; }
        else { q = mag[i - w - 1]; r = mag[i + w + 1]; }
        nms[i] = (mag[i] >= q && mag[i] >= r) ? mag[i] : 0;
      }
    }

    // 5. Dual threshold hysteresis (Canny)
    const high = threshold * 1.45;
    const low = high * 0.42;
    const edge = new Uint8Array(w * h);
    const stack = [];
    for (let i = 0; i < w * h; i++) {
      if (nms[i] >= high) { edge[i] = 2; stack.push(i); }
      else if (nms[i] >= low) edge[i] = 1;
    }
    while (stack.length) {
      const idx = stack.pop();
      const x = idx % w, y = (idx / w) | 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          const nx = x + dx, ny = y + dy;
          if (nx < 1 || ny < 1 || nx >= w - 1 || ny >= h - 1) continue;
          const ni = ny * w + nx;
          if (edge[ni] === 1) { edge[ni] = 2; stack.push(ni); }
        }
      }
    }

    // 6. Trace connected polylines & filter short noise flecks
    const visited = new Uint8Array(w * h);
    const strokes = [];
    const dirs = [[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]];
    const maxDimNorm = Math.max(w, h) * 0.5;
    const cx = w * 0.5, cy = h * 0.5;

    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const start = y * w + x;
        if (edge[start] !== 2 || visited[start]) continue;
        const pts = [];
        let cur = start;
        while (cur !== -1) {
          visited[cur] = 1;
          const px = cur % w, py = (cur / w) | 0;
          pts.push([px, py]);
          let next = -1;
          for (const [dx, dy] of dirs) {
            const nx = px + dx, ny = py + dy;
            if (nx < 1 || ny < 1 || nx >= w - 1 || ny >= h - 1) continue;
            const ni = ny * w + nx;
            if (edge[ni] === 2 && !visited[ni]) { next = ni; break; }
          }
          cur = next;
        }
        if (pts.length >= 7) {
          // Downsample slightly for silky rendering & small JSON size
          const simplified = [];
          for (let i = 0; i < pts.length; i += 2) {
            simplified.push([
              Number(((pts[i][0] - cx) / maxDimNorm).toFixed(3)),
              Number(((pts[i][1] - cy) / maxDimNorm).toFixed(3))
            ]);
          }
          if (pts.length % 2 === 0) {
            const last = pts[pts.length - 1];
            simplified.push([
              Number(((last[0] - cx) / maxDimNorm).toFixed(3)),
              Number(((last[1] - cy) / maxDimNorm).toFixed(3))
            ]);
          }
          strokes.push(simplified);
        }
      }
    }

    // Keep strongest/longest lines up to reasonable cap so sky looks refined, never messy
    strokes.sort((a, b) => b.length - a.length);
    return {
      aspect: Number(ratio.toFixed(3)),
      strokes: strokes.slice(0, 260)
    };
  }

  function computePortraitPlacement(p) {
    const mobile = isMobile();
    const b = p.bounds || { minX: -1, maxX: 1, minY: -1, maxY: 1, cx: 0, cy: 0, w: 2, h: 2 };
    let topSafe = mobile ? 72 : 52;
    const textVisible = !centerOverlay.classList.contains("text-hidden");
    if (textVisible) {
      if (mode === "newyear" && !newYearView.classList.contains("hidden")) {
        const r = newYearView.getBoundingClientRect();
        topSafe = Math.max(topSafe, (r.bottom > 0 ? r.bottom : (mobile ? 210 : 178)) + 20);
      } else if (mode === "countdown" && !countdownView.classList.contains("hidden")) {
        const r = countdownView.getBoundingClientRect();
        topSafe = Math.max(topSafe, (r.bottom > 0 ? r.bottom : (mobile ? 270 : 280)) + 16);
      } else if (mode === "final10" && !finalCountdownView.classList.contains("hidden")) {
        const r = finalCountdownView.getBoundingClientRect();
        topSafe = Math.max(topSafe, (r.bottom > 0 ? r.bottom : 240) + 12);
      }
    }
    const bottomSafe = HORIZON_Y - 16;
    const availH = Math.max(90, bottomSafe - topSafe);
    const availW = W * (mobile ? 0.86 : 0.62);
    const maxScaleH = availH / Math.max(0.4, b.h);
    const maxScaleW = availW / Math.max(0.4, b.w);
    const size = Math.min(maxScaleW, maxScaleH, mobile ? 195 : 215);
    const cyCenter = topSafe + availH * 0.50;
    // Offset so the portrait's visual bounding box centers perfectly at (W*0.5, cyCenter)
    const ox = W * 0.5 - b.cx * size;
    const oy = cyCenter - b.cy * size;
    return { cx: ox, cy: oy, visualCy: cyCenter, size, radius: Math.max(b.w, b.h) * 0.5 * size };
  }

  function buildEvenEmbers(strokes, targetCount) {
    const segs = [];
    let totalLen = 0;
    for (let i = 0; i < strokes.length; i++) {
      const pts = strokes[i];
      for (let k = 1; k < pts.length; k++) {
        const len = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
        if (len > 0.001) {
          segs.push({ x0: pts[k - 1][0], y0: pts[k - 1][1], x1: pts[k][0], y1: pts[k][1], cum0: totalLen, len, strokeIdx: i });
          totalLen += len;
        }
      }
    }
    if (!segs.length || totalLen <= 0.001) return [];
    const n = Math.min(targetCount, Math.max(40, Math.round(totalLen * 6.5)));
    const step = totalLen / n;
    const embers = [];
    let sIdx = 0;
    for (let j = 0; j < n; j++) {
      const d = (j + 0.5) * step;
      while (sIdx < segs.length - 1 && segs[sIdx].cum0 + segs[sIdx].len < d) sIdx++;
      const s = segs[sIdx];
      const u = Math.max(0, Math.min(1, (d - s.cum0) / s.len));
      embers.push({
        x: s.x0 + (s.x1 - s.x0) * u,
        y: s.y0 + (s.y1 - s.y0) * u,
        phase: Math.random() * Math.PI * 2,
        r: rand(0.85, 1.45)
      });
    }
    return embers;
  }

  function launchPortrait(idx) {
    if (!portraits.length) {
      showToast("Chưa có ảnh chân dung — mở menu ☰ để tải ảnh.");
      return;
    }
    const safeIdx = ((idx % portraits.length) + portraits.length) % portraits.length;
    const p = portraits[safeIdx];
    if (!p || !Array.isArray(p.strokes) || !p.strokes.length) return;
    AudioEngine.launchWhoosh();
    showToast(`Chân dung: ${p.name} (${safeIdx + 1}/${portraits.length})`);
    scheduleShowTimer(() => {
      AudioEngine.boom(0.62);
      const place = computePortraitPlacement(p);
      // Sparse outer framing halo well clear of the face contour
      const ringN = isMobile() ? 30 : 44;
      for (let i = 0; i < ringN; i++) {
        const a = (i / ringN) * Math.PI * 2 + rand(-0.04, 0.04);
        const sp = place.radius * rand(1.18, 1.48);
        addParticle({
          x: W * 0.5 + Math.cos(a) * place.radius * 0.25,
          y: place.visualCy + Math.sin(a) * place.radius * 0.25,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          gravity: 42,
          drag: 0.942,
          life: rand(0.95, 1.45),
          color: i % 2 === 0 ? "#ffe8b5" : "#ffbf5e",
          size: rand(1.1, 1.7),
          trailLen: 3,
          flicker: true
        });
      }
      const emberCap = isMobile() ? 95 : 130;
      portraitShows.push({
        data: p,
        cx: place.cx,
        cy: place.cy,
        size: place.size,
        age: 0,
        duration: CFG.portraitHoldSeconds,
        embers: buildEvenEmbers(p.strokes, emberCap)
      });
      // Soft ambient golden glow behind portrait
      addGlow(W * 0.5, place.visualCy, "#ffd884", place.radius * 1.05, 0.08);
    }, 340);
  }

  function updatePortraitUI() {
    const n = portraits.length;
    const totalStrokes = portraits.reduce((s, p) => s + (p.strokes?.length || 0), 0);
    portraitStatus.textContent = n
      ? `Sẵn sàng ${n} chân dung (${totalStrokes} nét mảnh).`
      : "Chưa có ảnh nào.";
    if (portraitListEl) {
      portraitListEl.innerHTML = "";
      portraits.forEach((p, idx) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "portrait-chip";
        chip.textContent = `${idx + 1}. ${p.name}`;
        chip.addEventListener("click", () => {
          AudioEngine.unlock();
          portraitCursor = (idx + 1) % portraits.length;
          launchPortrait(idx);
          if (isMobile()) drawer.classList.add("hidden");
        });
        portraitListEl.appendChild(chip);
      });
    }
    btnFirePortrait.disabled = n === 0;
    btnExportPortraits.disabled = n === 0;
    btnClearPortraits.disabled = n === 0;
  }

  function rebuildPortraitsFromImages() {
    if (!loadedImages.length) return;
    const thr = Number(edgeSensitivity.value);
    const raw = loadedImages.slice(0, 8).map((item) => {
      const res = extractPortraitStrokes(item.img, thr);
      return { name: item.name, aspect: res.aspect, strokes: res.strokes };
    });
    portraits = normalizePortraits(raw);
    updatePortraitUI();
  }

  portraitInput.addEventListener("change", (e) => {
    const allFiles = Array.from(e.target.files || []);
    if (!allFiles.length) return;
    if (allFiles.length > 8) showToast("Chỉ lấy tối đa 8 ảnh chân dung đầu tiên.");
    const files = allFiles.slice(0, 8);
    loadedImages = [];
    let pending = files.length;
    files.forEach((file) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        loadedImages.push({ name: file.name.replace(/\.[^.]+$/, ""), img });
        URL.revokeObjectURL(url);
        if (--pending === 0) {
          rebuildPortraitsFromImages();
          showToast(`Đã xử lý ${loadedImages.length} ảnh chân dung.`);
          portraitCursor = 0;
          launchPortrait(0);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        if (--pending === 0) rebuildPortraitsFromImages();
      };
      img.src = url;
    });
    portraitInput.value = "";
  });

  edgeSensitivity.addEventListener("input", () => {
    edgeVal.textContent = edgeSensitivity.value;
    if (loadedImages.length) rebuildPortraitsFromImages();
  });

  btnFirePortrait.addEventListener("click", () => {
    AudioEngine.unlock();
    launchPortrait(portraitCursor++);
    if (isMobile()) drawer.classList.add("hidden");
  });

  btnExportPortraits.addEventListener("click", () => {
    const payload =
      "/* Tự tạo bởi công cụ Pháo hoa chân dung 2027 */\n" +
      "window.PORTRAITS_DATA = " + JSON.stringify(portraits.map(({id, name, aspect, strokes}) => ({id, name, aspect, strokes}))) + ";\n";
    const blob = new Blob([payload], { type: "application/javascript;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "portraits_data.js";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    showToast("Đã tải portraits_data.js — chép đè vào repo GitHub Pages.");
  });

  btnClearPortraits.addEventListener("click", () => {
    loadedImages = [];
    portraits = [];
    portraitShows.length = 0;
    updatePortraitUI();
    showToast("Đã xóa danh sách chân dung.");
  });

  // ---------- COUNTDOWN & MODES ----------
  function triggerSalvo(count = 5) {
    const basePal = pick(PALETTES);
    for (let i = 0; i < count; i++) {
      scheduleShowTimer(() => {
        spawnRocket({
          sx: rand(W * 0.12, W * 0.88),
          ty: rand(HORIZON_Y * 0.14, HORIZON_Y * 0.44),
          type: pick(FIREWORK_TYPES).id,
          palette: i % 2 === 0 ? basePal : pick(PALETTES),
          power: rand(0.92, 1.18)
        });
      }, i * 190);
    }
  }

  function enterNewYearMode() {
    mode = "newyear";
    centerOverlay.classList.add("mode-newyear");
    countdownView.classList.add("hidden");
    finalCountdownView.classList.add("hidden");
    newYearView.classList.remove("hidden");
    finaleEndAt = performance.now() + CFG.finaleDurationMs;
    triggerSalvo(6);
    scheduleShowTimer(() => triggerSalvo(5), 1400);
    if (portraits.length) {
      scheduleShowTimer(() => launchPortrait(portraitCursor++), 4800);
      lastPortraitTime = performance.now() + CFG.portraitIntervalMs;
    }
    AudioEngine.chimeTick(784);
  }

  function updateClock(nowMs) {
    const activeTarget = previewTargetMs ?? targetMs;
    const diff = activeTarget - nowMs;

    if (diff <= 0) {
      if (mode !== "newyear") enterNewYearMode();
      return;
    }

    const totalSec = Math.ceil(diff / 1000);
    if (totalSec <= 10) {
      if (mode !== "final10") {
        mode = "final10";
        centerOverlay.classList.remove("mode-newyear");
        countdownView.classList.add("hidden");
        newYearView.classList.add("hidden");
        finalCountdownView.classList.remove("hidden");
      }
      if (totalSec !== lastFinalSec) {
        lastFinalSec = totalSec;
        finalNumberEl.textContent = String(totalSec);
        finalNumberEl.classList.remove("pulse");
        void finalNumberEl.offsetWidth;
        finalNumberEl.classList.add("pulse");
        AudioEngine.chimeTick(totalSec <= 3 ? 880 : 520);
        // Dramatic single launch on each tick
        spawnRocket({
          sx: rand(W * 0.25, W * 0.75),
          ty: rand(HORIZON_Y * 0.2, HORIZON_Y * 0.45),
          type: totalSec <= 3 ? "vuong_mien" : "cuc_vang",
          power: totalSec <= 3 ? 1.1 : 0.82
        });
      }
      return;
    }

    if (mode !== "countdown") {
      mode = "countdown";
      centerOverlay.classList.remove("mode-newyear");
      countdownView.classList.remove("hidden");
      finalCountdownView.classList.add("hidden");
      newYearView.classList.add("hidden");
    }

    const sec = Math.floor(diff / 1000);
    const d = Math.floor(sec / 86400);
    const h = Math.floor((sec % 86400) / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    daysEl.textContent = pad2(d);
    hoursEl.textContent = pad2(h);
    minutesEl.textContent = pad2(m);
    secondsEl.textContent = pad2(s);
  }

  // ---------- RENDER ----------
  function drawSkyAndStars(tSec) {
    // Deep night gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, HORIZON_Y);
    skyGrad.addColorStop(0, "#02040a");
    skyGrad.addColorStop(0.58, "#050b1a");
    skyGrad.addColorStop(1, "#0d1730");
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, HORIZON_Y);

    // Subtle trail tint on active fireworks handled by soft flash glows instead of dirty opaque bleed
    for (let i = 0; i < stars.length; i++) {
      const st = stars[i];
      const tw = 0.55 + 0.45 * Math.sin(tSec * st.speed + st.phase);
      ctx.fillStyle = `rgba(255,248,230,${(st.alpha * tw).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant horizon mountain ridge silhouette
    ctx.fillStyle = "#040812";
    ctx.beginPath();
    ctx.moveTo(0, HORIZON_Y);
    ctx.quadraticCurveTo(W * 0.14, HORIZON_Y - 26, W * 0.28, HORIZON_Y - 10);
    ctx.quadraticCurveTo(W * 0.46, HORIZON_Y - 34, W * 0.64, HORIZON_Y - 12);
    ctx.quadraticCurveTo(W * 0.82, HORIZON_Y - 30, W, HORIZON_Y - 8);
    ctx.lineTo(W, HORIZON_Y);
    ctx.closePath();
    ctx.fill();
  }

  function drawGlows(dt) {
    ctx.globalCompositeOperation = "lighter";
    for (let i = flashGlows.length - 1; i >= 0; i--) {
      const g = flashGlows[i];
      g.life -= dt;
      if (g.life <= 0) { flashGlows.splice(i, 1); continue; }
      const k = g.life / g.maxLife;
      const [r, gr, b] = hexToRgb(g.color);
      const grad = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, g.radius);
      grad.addColorStop(0, `rgba(${r},${gr},${b},${(g.alpha * k * k).toFixed(3)})`);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(g.x, g.y, g.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
  }

  function updateAndDrawRockets(dt) {
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.t += dt;
      r.vy += r.gravity * dt;
      r.x += r.vx * dt;
      r.y += r.vy * dt;

      r.trail.push([r.x, r.y]);
      if (r.trail.length > 10) r.trail.shift();

      // Tail
      if (r.trail.length > 1) {
        ctx.beginPath();
        ctx.moveTo(r.trail[0][0], r.trail[0][1]);
        for (let k = 1; k < r.trail.length; k++) ctx.lineTo(r.trail[k][0], r.trail[k][1]);
        ctx.strokeStyle = "rgba(255, 226, 150, 0.55)";
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
      ctx.fillStyle = "#fff6d6";
      ctx.beginPath();
      ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
      ctx.fill();

      if (r.t >= r.flight) {
        burst(r.x, r.y, r.type, r.palette, r.power, r.stage);
        rockets.splice(i, 1);
      }
    }
  }

  function updateAndDrawParticles(dt, tSec) {
    ctx.globalCompositeOperation = "lighter";
    const dragPow = dt * 60;
    const spawnQueue = [];
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        if (p.crossette) {
          AudioEngine.crackle(2);
          for (let k = 0; k < 4; k++) {
            const a = k * (Math.PI * 0.5) + Math.PI * 0.25 + rand(-0.2, 0.2);
            spawnQueue.push({
              x: p.x, y: p.y,
              vx: Math.cos(a) * rand(80, 115),
              vy: Math.sin(a) * rand(80, 115),
              drag: 0.962, gravity: 58, life: rand(0.65, 0.9),
              color: "#fff2cc", size: 1.9, trailLen: 6
            });
          }
        } else if (p.crackle) {
          for (let k = 0; k < 5; k++) {
            const a = Math.random() * Math.PI * 2;
            spawnQueue.push({
              x: p.x, y: p.y,
              vx: Math.cos(a) * rand(35, 95),
              vy: Math.sin(a) * rand(35, 95),
              drag: 0.92, gravity: 80, life: rand(0.18, 0.34),
              color: "#ffffff", size: 1.5, trailLen: 0, strobe: true
            });
          }
        }
        particles.splice(i, 1);
        continue;
      }

      const d = Math.pow(p.drag, dragPow);
      p.vx *= d;
      p.vy *= d;
      if (p.swirl) {
        const ang = p.swirl * dt;
        const c = Math.cos(ang), s = Math.sin(ang);
        const nvx = p.vx * c - p.vy * s;
        const nvy = p.vx * s + p.vy * c;
        p.vx = nvx; p.vy = nvy;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      if (p.trail) {
        p.trail.push([p.x, p.y]);
        if (p.trail.length > p.trailLen) p.trail.shift();
      }

      const frac = p.life / p.maxLife;
      let alpha = Math.pow(frac, 0.85);
      if (p.strobe && Math.sin(tSec * 42 + p.phase) < -0.1) alpha *= 0.15;
      else if (p.flicker && Math.random() < 0.16) alpha *= 0.4;

      const drawColor = (p.color2 && frac < 0.52) ? p.color2 : p.color;
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

      if (p.trail && p.trail.length > 1) {
        ctx.beginPath();
        ctx.moveTo(p.trail[0][0], p.trail[0][1]);
        for (let k = 1; k < p.trail.length; k++) ctx.lineTo(p.trail[k][0], p.trail[k][1]);
        ctx.strokeStyle = drawColor;
        ctx.lineWidth = Math.max(0.8, p.size * 0.8);
        ctx.stroke();
      }

      ctx.fillStyle = drawColor;
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(0.7, p.size * (0.65 + 0.35 * frac)), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    for (let j = 0; j < spawnQueue.length; j++) addParticle(spawnQueue[j]);
  }

  // Render portrait fireworks strictly with source-over to preserve delicate lines on Safari iOS
  function updateAndDrawPortraits(dt) {
    ctx.globalCompositeOperation = "source-over";
    for (let sIdx = portraitShows.length - 1; sIdx >= 0; sIdx--) {
      const sh = portraitShows[sIdx];
      sh.age += dt;
      if (sh.age >= sh.duration) {
        portraitShows.splice(sIdx, 1);
        continue;
      }

      const drawIn = Math.min(1, sh.age / 1.05);
      const fadeOut = sh.age > sh.duration - 1.45 ? Math.max(0, (sh.duration - sh.age) / 1.45) : 1;
      const driftY = sh.age * 1.4; // subtle float, stays well clear of text
      const alpha = fadeOut * 0.9;
      const [cr, cg, cb] = hexToRgb(CFG.portraitColor);

      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // Soft warm outer contour halo (source-over keeps eyes & mouth razor clean)
      ctx.strokeStyle = `rgba(${cr},${cg},${cb},${(alpha * 0.30).toFixed(3)})`;
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      const strokes = sh.data.strokes;
      for (let i = 0; i < strokes.length; i++) {
        const pts = strokes[i];
        if (pts.length < 2) continue;
        const maxSeg = pts.length - 1;
        const prog = maxSeg * drawIn;
        const fullSeg = Math.floor(prog);
        const frac = prog - fullSeg;
        ctx.moveTo(sh.cx + pts[0][0] * sh.size, sh.cy + pts[0][1] * sh.size - driftY);
        for (let k = 1; k <= Math.min(fullSeg, maxSeg); k++) {
          ctx.lineTo(sh.cx + pts[k][0] * sh.size, sh.cy + pts[k][1] * sh.size - driftY);
        }
        if (fullSeg < maxSeg && frac > 0.01) {
          const p0 = pts[fullSeg];
          const p1 = pts[fullSeg + 1];
          const lx = p0[0] + (p1[0] - p0[0]) * frac;
          const ly = p0[1] + (p1[1] - p0[1]) * frac;
          ctx.lineTo(sh.cx + lx * sh.size, sh.cy + ly * sh.size - driftY);
        }
      }
      ctx.stroke();

      // Razor-thin pale-gold core line
      ctx.strokeStyle = `rgba(255,244,210,${(alpha * 0.94).toFixed(3)})`;
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // Sparse evenly-spaced shimmer embers along outline (~95 mobile / ~130 desktop, zero eye crowding)
      const embers = sh.embers || [];
      if (embers.length) {
        const emberReveal = Math.min(1, sh.age / 1.15);
        const visibleN = Math.floor(embers.length * emberReveal);
        for (let e = 0; e < visibleN; e++) {
          const em = embers[e];
          const tw = 0.45 + 0.55 * Math.sin(sh.age * 5.2 + em.phase);
          if (tw < 0.22) continue;
          ctx.fillStyle = `rgba(255,240,195,${(alpha * tw * 0.72).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(sh.cx + em.x * sh.size, sh.cy + em.y * sh.size - driftY, em.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    }
  }

  function drawWater(dt) {
    const waterH = H - HORIZON_Y;
    if (waterH <= 2) return;

    // Base deep lake gradient
    const wGrad = ctx.createLinearGradient(0, HORIZON_Y, 0, H);
    wGrad.addColorStop(0, "#091224");
    wGrad.addColorStop(0.5, "#050b17");
    wGrad.addColorStop(1, "#02050c");
    ctx.fillStyle = wGrad;
    ctx.fillRect(0, HORIZON_Y, W, waterH);

    if (waterEnabled) {
      wavePhase += dt * 2.1;
      // Copy inverted sky region into small reflectCanvas
      const rw = reflectCanvas.width;
      const rh = reflectCanvas.height;
      rctx.save();
      rctx.clearRect(0, 0, rw, rh);
      rctx.translate(0, rh);
      rctx.scale(1, -1);
      // Sample sky from top to horizon into flipped buffer (integer-clamped for Safari iOS)
      const srcMaxH = Math.min(canvas.height, Math.floor(HORIZON_Y * DPR));
      const srcY = Math.max(0, Math.min(canvas.height - 1, Math.floor(srcMaxH - Math.min(srcMaxH, waterH * 1.9 * DPR))));
      const srcH = Math.max(1, Math.min(canvas.height - srcY, srcMaxH - srcY));
      if (canvas.width >= 1 && canvas.height >= 1 && rw >= 1 && rh >= 1 && srcH >= 1) {
        rctx.drawImage(canvas, 0, srcY, canvas.width, srcH, 0, 0, rw, rh);
      }
      rctx.restore();

      // Draw rippled horizontal bands (integer source rect & edge bleed to prevent side seams)
      ctx.save();
      ctx.globalAlpha = 0.42;
      const bands = isMobile() ? 22 : 34;
      const bandH = waterH / bands;
      const srcBandH = rh / bands;
      for (let b = 0; b < bands; b++) {
        const sy = Math.min(rh - 1, Math.floor(b * srcBandH));
        const sh = Math.max(1, Math.min(rh - sy, Math.ceil(srcBandH)));
        const y = HORIZON_Y + b * bandH;
        const amp = 1.6 + (b / bands) * 5.2;
        const shift = Math.sin(wavePhase + b * 0.58) * amp;
        ctx.drawImage(
          reflectCanvas,
          0, sy, rw, sh,
          shift - 8, y, W + 16, bandH + 0.8
        );
      }
      ctx.restore();

      // Subtle horizon shimmer line
      ctx.strokeStyle = "rgba(255, 226, 156, 0.14)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, HORIZON_Y + 0.5);
      ctx.lineTo(W, HORIZON_Y + 0.5);
      ctx.stroke();
    }
  }

  // ---------- MAIN LOOP ----------
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
    lastFrameTime = now;
    const tSec = now / 1000;

    updateClock(Date.now());

    // Auto firework scheduling
    if (autoShow && !document.hidden) {
      const inFinale = mode === "newyear" && now < finaleEndAt;
      const portraitActive = portraitShows.length > 0;
      const interval = portraitActive
        ? Math.max(CFG.autoShowIntervalMs * 1.45, 1600)
        : (inFinale ? 460 : (mode === "newyear" ? CFG.autoShowIntervalMs * 0.88 : CFG.autoShowIntervalMs * 1.15));
      if (now - lastLaunchTime >= interval && rockets.length < (portraitActive ? 2 : (inFinale ? 7 : 4))) {
        lastLaunchTime = now;
        if (portraitActive) {
          const leftSide = Math.random() < 0.5;
          const sx = leftSide ? rand(W * 0.06, W * 0.19) : rand(W * 0.81, W * 0.94);
          spawnRocket({
            sx,
            tx: sx + rand(-18, 18),
            ty: rand(HORIZON_Y * 0.18, HORIZON_Y * 0.44),
            type: pick(["cuc_vang", "mau_don", "lieu_ru", "nhap_nhay", "sao_tho"]),
            power: 0.72
          });
        } else {
          spawnRocket();
        }
      }
      // Auto portrait scheduling
      if (CFG.portraitAutoShow && portraits.length && mode === "newyear" && now >= lastPortraitTime && portraitShows.length === 0) {
        lastPortraitTime = now + CFG.portraitIntervalMs;
        launchPortrait(portraitCursor++);
      }
    }

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    drawSkyAndStars(tSec);
    drawGlows(dt);
    updateAndDrawRockets(dt);
    updateAndDrawParticles(dt, tSec);
    updateAndDrawPortraits(dt);
    drawWater(dt);

    requestAnimationFrame(frame);
  }

  // ---------- UI INTERACTIONS ----------
  // Populate 16 firework buttons
  FIREWORK_TYPES.forEach((ft) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "type-btn";
    btn.textContent = ft.name;
    btn.addEventListener("click", () => {
      AudioEngine.unlock();
      spawnRocket({
        sx: ft.id === "quat_5_tia" ? W * 0.5 : rand(W * 0.25, W * 0.75),
        tx: rand(W * 0.28, W * 0.72),
        ty: rand(HORIZON_Y * 0.2, HORIZON_Y * 0.42),
        type: ft.id,
        power: 1.08
      });
      if (isMobile()) drawer.classList.add("hidden");
    });
    typeGrid.appendChild(btn);
  });

  // Tap sky to fire & unlock audio
  canvas.addEventListener("pointerdown", (e) => {
    if (!drawer.classList.contains("hidden")) {
      drawer.classList.add("hidden");
      resetHudIdle();
      return;
    }
    AudioEngine.unlock();
    resetHudIdle();
    const rect = canvas.getBoundingClientRect();
    const tx = e.clientX - rect.left;
    const ty = Math.min(HORIZON_Y - 24, Math.max(40, e.clientY - rect.top));
    spawnRocket({ sx: tx + rand(-40, 40), tx, ty, power: rand(0.95, 1.18) });
  });

  btnAudio.addEventListener("click", () => {
    const isSilent = !audioUnlocked || masterMuted || (!sfxEnabled && !bgmEnabled);
    if (isSilent) {
      masterMuted = false;
      if (!sfxEnabled && !bgmEnabled) {
        sfxEnabled = true;
        bgmEnabled = true;
        chkSfx.checked = true;
        chkBgm.checked = true;
      }
      AudioEngine.unlock();
      AudioEngine.syncBgmLoop();
      showToast("Đã bật âm thanh & nhạc Auld Lang Syne");
    } else {
      masterMuted = true;
      updateAudioIcon();
      AudioEngine.syncBgmLoop();
      showToast("Đã tắt âm thanh");
    }
    resetHudIdle();
  });

  btnMenu.addEventListener("click", () => {
    AudioEngine.unlock();
    drawer.classList.toggle("hidden");
    topBar.classList.remove("idle");
  });

  btnCloseDrawer.addEventListener("click", () => {
    drawer.classList.add("hidden");
    resetHudIdle();
  });

  btnSnap.addEventListener("click", () => {
    const out = document.createElement("canvas");
    out.width = canvas.width;
    out.height = canvas.height;
    const octx = out.getContext("2d");
    octx.drawImage(canvas, 0, 0);

    if (!centerOverlay.classList.contains("text-hidden")) {
      octx.save();
      octx.setTransform(DPR, 0, 0, DPR, 0, 0);
      octx.textAlign = "center";
      octx.shadowColor = "rgba(0, 0, 0, 0.72)";
      octx.shadowBlur = 14;
      if (mode === "newyear") {
        octx.fillStyle = "rgba(255, 232, 168, 0.94)";
        octx.font = "200 42px -apple-system, sans-serif";
        octx.fillText("2027", W * 0.5, 68);
        octx.fillStyle = "rgba(255, 248, 234, 0.94)";
        octx.font = "400 18px -apple-system, sans-serif";
        octx.fillText(CFG.newYearTitle, W * 0.5, 96);
        if (CFG.signature && CFG.signature.trim()) {
          octx.fillStyle = "rgba(255, 224, 154, 0.9)";
          octx.font = "italic 14px -apple-system, sans-serif";
          octx.fillText(CFG.signature.trim(), W * 0.5, 118);
        }
      } else if (mode === "final10") {
        octx.fillStyle = "rgba(255, 247, 226, 0.95)";
        octx.font = "200 84px -apple-system, sans-serif";
        octx.fillText(finalNumberEl.textContent || "", W * 0.5, 128);
      } else {
        octx.fillStyle = "rgba(255, 224, 154, 0.92)";
        octx.font = "500 13px -apple-system, sans-serif";
        octx.fillText(CFG.countdownLabel, W * 0.5, 62);
        octx.fillStyle = "rgba(255, 250, 240, 0.95)";
        octx.font = "300 32px -apple-system, sans-serif";
        const clockText = `${daysEl.textContent} : ${hoursEl.textContent} : ${minutesEl.textContent} : ${secondsEl.textContent}`;
        octx.fillText(clockText, W * 0.5, 102);
      }
      octx.restore();
    }

    const triggerDownload = (url) => {
      const a = document.createElement("a");
      a.download = "PhaoHoa2027.png";
      a.href = url;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showToast("Đã lưu ảnh pháo hoa.");
    };

    if (out.toBlob) {
      out.toBlob((blob) => {
        if (!blob) {
          showToast("Không xuất được ảnh.");
          return;
        }
        const fileName = "PhaoHoa2027.png";
        if (isMobile() && navigator.share && navigator.canShare) {
          try {
            const file = new File([blob], fileName, { type: "image/png" });
            if (navigator.canShare({ files: [file] })) {
              navigator.share({ files: [file], title: CFG.newYearTitle }).catch(() => {});
              return;
            }
          } catch (_) { /* fallback */ }
        }
        const url = URL.createObjectURL(blob);
        triggerDownload(url);
        setTimeout(() => URL.revokeObjectURL(url), 2500);
      }, "image/png");
    } else {
      triggerDownload(out.toDataURL("image/png"));
    }
  });

  chkAutoShow.checked = autoShow;
  chkSfx.checked = sfxEnabled;
  chkBgm.checked = bgmEnabled;
  chkWater.checked = waterEnabled;

  chkAutoShow.addEventListener("change", () => { autoShow = chkAutoShow.checked; });
  chkSfx.addEventListener("change", () => {
    sfxEnabled = chkSfx.checked;
    updateAudioIcon();
  });
  chkBgm.addEventListener("change", () => {
    bgmEnabled = chkBgm.checked;
    updateAudioIcon();
    AudioEngine.syncBgmLoop();
  });
  chkWater.addEventListener("change", () => { waterEnabled = chkWater.checked; });
  chkShowText.addEventListener("change", () => {
    centerOverlay.classList.toggle("text-hidden", !chkShowText.checked);
  });

  btnPreviewFinal.addEventListener("click", () => {
    AudioEngine.unlock();
    clearShowTimers();
    portraitShows.length = 0;
    previewTargetMs = Date.now() + 10000;
    lastFinalSec = -1;
    mode = "final10";
    centerOverlay.classList.remove("mode-newyear");
    countdownView.classList.add("hidden");
    newYearView.classList.add("hidden");
    finalCountdownView.classList.remove("hidden");
    updateClock(Date.now());
    drawer.classList.add("hidden");
    showToast("Bắt đầu đếm thử 10 giây tới giao thừa...");
  });

  btnSalvo.addEventListener("click", () => {
    AudioEngine.unlock();
    triggerSalvo(6);
    if (isMobile()) drawer.classList.add("hidden");
  });

  btnResetTimer.addEventListener("click", () => {
    clearShowTimers();
    portraitShows.length = 0;
    previewTargetMs = null;
    lastFinalSec = -1;
    if (Date.now() >= targetMs) {
      mode = "newyear";
      centerOverlay.classList.add("mode-newyear");
      countdownView.classList.add("hidden");
      finalCountdownView.classList.add("hidden");
      newYearView.classList.remove("hidden");
      finaleEndAt = 0;
      lastPortraitTime = performance.now() + CFG.portraitIntervalMs;
      showToast("Đã quay về giờ thực (đã qua 01/01/2027).");
    } else {
      mode = "countdown";
      centerOverlay.classList.remove("mode-newyear");
      countdownView.classList.remove("hidden");
      finalCountdownView.classList.add("hidden");
      newYearView.classList.add("hidden");
      lastPortraitTime = performance.now() + 8000;
      updateClock(Date.now());
      showToast("Đã quay về giờ thực 01/01/2027.");
    }
  });

  window.addEventListener("pointermove", resetHudIdle, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      lastFrameTime = performance.now();
      AudioEngine.resumeFromVisibility();
    } else {
      AudioEngine.syncBgmLoop();
    }
  });

  // Init
  updatePortraitUI();
  updateAudioIcon();
  resetHudIdle();
  // Fire 2 gentle opening shells so sky looks alive immediately
  scheduleShowTimer(() => spawnRocket({ type: "vuong_mien", power: 0.92 }), 350);
  scheduleShowTimer(() => spawnRocket({ type: "hoa_sen", power: 0.95 }), 950);
  requestAnimationFrame(frame);
})();
