(() => {
  "use strict";

  const STORAGE_KEY = "laser_mirror_grid_v1";

  // Directions: 0 = UP, 1 = RIGHT, 2 = DOWN, 3 = LEFT
  const DIR = {
    UP: 0,
    RIGHT: 1,
    DOWN: 2,
    LEFT: 3,
  };

  const DIR_DELTA = [
    { dr: -1, dc: 0 },
    { dr: 0, dc: 1 },
    { dr: 1, dc: 0 },
    { dr: 0, dc: -1 },
  ];

  // Piece definitions for the component tray
  const PIECE_META = {
    mirror: {
      name: "45° Mirror",
      desc: "Reflects beam 90° on silver face",
      rotations: 4,
    },
    splitter: {
      name: "Beam Splitter",
      desc: "Passes 50% straight and reflects 50%",
      rotations: 2,
    },
    blocker: {
      name: "Beam Blocker",
      desc: "Absorbs incoming laser beams",
      rotations: 1,
    },
  };

  // Eight handcrafted puzzles with verified optical solutions
  const LEVELS = [
    {
      id: 1,
      title: "First Reflection",
      size: 7,
      parMoves: 6,
      maxTwoStarMoves: 10,
      tip: "Place a 45° mirror in the beam path and click it to rotate its silver face clockwise.",
      emitter: { r: 1, c: 0, dir: DIR.RIGHT },
      sensors: [{ r: 5, c: 5 }],
      walls: [
        { r: 1, c: 3 },
        { r: 2, c: 4 },
        { r: 4, c: 4 },
      ],
      hazards: [],
      inventory: { mirror: 2 },
    },
    {
      id: 2,
      title: "The Zig-Zag",
      size: 7,
      parMoves: 7,
      maxTwoStarMoves: 12,
      tip: "Beams pass straight through target sensors, letting you hit inline sensors along a single path.",
      emitter: { r: 6, c: 1, dir: DIR.UP },
      sensors: [
        { r: 4, c: 2 },
        { r: 0, c: 5 },
      ],
      walls: [
        { r: 3, c: 1 },
        { r: 2, c: 4 },
        { r: 4, c: 4 },
        { r: 1, c: 2 },
      ],
      hazards: [],
      inventory: { mirror: 3 },
    },
    {
      id: 3,
      title: "Dual Prism",
      size: 7,
      parMoves: 3,
      maxTwoStarMoves: 7,
      tip: "Beam splitters transmit half the laser straight ahead and reflect the other half at 90 degrees.",
      emitter: { r: 3, c: 0, dir: DIR.RIGHT },
      sensors: [
        { r: 6, c: 2 },
        { r: 0, c: 3 },
        { r: 3, c: 6 },
      ],
      walls: [
        { r: 1, c: 4 },
        { r: 5, c: 4 },
      ],
      hazards: [],
      inventory: { splitter: 2 },
    },
    {
      id: 4,
      title: "Crossfire Hall",
      size: 8,
      parMoves: 5,
      maxTwoStarMoves: 9,
      tip: "Combine two splitters with a mirror to cover three separate corners from one emitter.",
      emitter: { r: 0, c: 2, dir: DIR.DOWN },
      sensors: [
        { r: 1, c: 7 },
        { r: 6, c: 6 },
        { r: 6, c: 0 },
      ],
      walls: [
        { r: 4, c: 1 },
        { r: 3, c: 5 },
        { r: 5, c: 5 },
        { r: 7, c: 2 },
      ],
      hazards: [],
      inventory: { mirror: 1, splitter: 2 },
    },
    {
      id: 5,
      title: "Mirror Maze",
      size: 8,
      parMoves: 13,
      maxTwoStarMoves: 19,
      tip: "Thread a single beam around every barrier to light all three sensors in sequence.",
      emitter: { r: 7, c: 0, dir: DIR.UP },
      sensors: [
        { r: 2, c: 2 },
        { r: 4, c: 6 },
        { r: 7, c: 7 },
      ],
      walls: [
        { r: 1, c: 0 },
        { r: 3, c: 2 },
        { r: 4, c: 2 },
        { r: 3, c: 3 },
        { r: 2, c: 5 },
        { r: 5, c: 4 },
        { r: 6, c: 6 },
        { r: 0, c: 3 },
        { r: 3, c: 7 },
      ],
      hazards: [],
      inventory: { mirror: 4 },
    },
    {
      id: 6,
      title: "Cascade Quartet",
      size: 8,
      parMoves: 6,
      maxTwoStarMoves: 11,
      tip: "Chain beam splitters along the central axis to branch beams into upper and lower quadrants.",
      emitter: { r: 3, c: 0, dir: DIR.RIGHT },
      sensors: [
        { r: 0, c: 2 },
        { r: 7, c: 3 },
        { r: 6, c: 5 },
        { r: 1, c: 6 },
      ],
      walls: [
        { r: 1, c: 3 },
        { r: 5, c: 2 },
        { r: 3, c: 7 },
        { r: 5, c: 6 },
      ],
      hazards: [],
      inventory: { splitter: 3, mirror: 1 },
    },
    {
      id: 7,
      title: "Thermal Fuse",
      size: 8,
      parMoves: 5,
      maxTwoStarMoves: 10,
      tip: "Beams pass through sensors. Place the Beam Blocker behind the upper sensor to shield the thermal fuse.",
      emitter: { r: 4, c: 0, dir: DIR.RIGHT },
      sensors: [
        { r: 2, c: 3 },
        { r: 6, c: 5 },
        { r: 1, c: 6 },
      ],
      walls: [
        { r: 2, c: 5 },
        { r: 5, c: 3 },
        { r: 7, c: 6 },
      ],
      hazards: [{ r: 0, c: 3 }],
      inventory: { splitter: 2, mirror: 1, blocker: 1 },
    },
    {
      id: 8,
      title: "Grand Interferometer",
      size: 8,
      parMoves: 11,
      maxTwoStarMoves: 18,
      tip: "Intersecting laser beams pass through one another without interference. Protect both fuses to solve.",
      emitter: { r: 0, c: 0, dir: DIR.RIGHT },
      sensors: [
        { r: 5, c: 4 },
        { r: 2, c: 6 },
        { r: 4, c: 2 },
        { r: 7, c: 1 },
      ],
      walls: [
        { r: 2, c: 1 },
        { r: 3, c: 3 },
        { r: 5, c: 2 },
        { r: 5, c: 6 },
        { r: 1, c: 5 },
        { r: 7, c: 0 },
      ],
      hazards: [
        { r: 0, c: 7 },
        { r: 7, c: 4 },
      ],
      inventory: { splitter: 1, mirror: 3, blocker: 1 },
    },
  ];

  // State
  let progress = loadProgress();
  let currentLevelIndex = Math.min(
    Math.max(0, progress.currentLevel || 0),
    LEVELS.length - 1
  );
  let placedPieces = new Map(); // key: "r,c" -> { type, rot, visualDeg }
  let selectedTool = "mirror";
  let removeMode = false;
  let movesUsed = 0;
  let lastRayResult = null;
  let levelSolvedLock = false;
  let pulseOffset = 0;
  let animFrameId = null;

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  // DOM References
  const gridCellsEl = document.getElementById("grid-cells");
  const beamCanvas = document.getElementById("beam-canvas");
  const boardStage = document.getElementById("board-stage");
  const boardFrame = document.getElementById("board-frame");
  const levelTitleEl = document.getElementById("level-title");
  const levelMetaEl = document.getElementById("level-meta");
  const sensorCountEl = document.getElementById("sensor-count");
  const moveCountEl = document.getElementById("move-count");
  const levelTipEl = document.getElementById("level-tip");
  const overallStarsEl = document.getElementById("overall-stars");
  const pieceTrayEl = document.getElementById("piece-tray");
  const solvedBannerEl = document.getElementById("solved-banner");
  const solvedSummaryEl = document.getElementById("solved-summary");
  const solvedStarsEl = document.getElementById("solved-stars");
  const hazardBannerEl = document.getElementById("hazard-banner");

  const removeModeBtn = document.getElementById("remove-mode-btn");
  const resetBoardBtn = document.getElementById("reset-board-btn");
  const clearBoardBtn = document.getElementById("clear-board-btn");
  const nextLevelBtn = document.getElementById("next-level-btn");
  const replayLevelBtn = document.getElementById("replay-level-btn");
  const prevLevelBtn = document.getElementById("prev-level-btn");
  const skipLevelBtn = document.getElementById("skip-level-btn");
  const browseLevelsBtn = document.getElementById("browse-levels-btn");
  const openLevelsBtn = document.getElementById("open-levels-btn");
  const openGuideBtn = document.getElementById("open-guide-btn");
  const toggleSoundBtn = document.getElementById("toggle-sound-btn");

  const levelsModal = document.getElementById("levels-modal");
  const levelsGridEl = document.getElementById("levels-grid");
  const levelsModalSummaryEl = document.getElementById("levels-modal-summary");
  const guideModal = document.getElementById("guide-modal");
  const resetProgressBtn = document.getElementById("reset-progress-btn");
  const confirmResetWrap = document.getElementById("confirm-reset-wrap");
  const confirmResetBtn = document.getElementById("confirm-reset-btn");
  const cancelResetBtn = document.getElementById("cancel-reset-btn");

  // Synthesized Audio Feedback
  let audioCtx = null;

  function getAudioContext() {
    if (!progress.soundEnabled) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        audioCtx = new Ctx();
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration, type = "sine", gainPeak = 0.06, delay = 0) {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playSound(kind, count = 1) {
    if (!progress.soundEnabled) return;
    if (kind === "place") {
      playTone(420, 0.08, "triangle", 0.05);
    } else if (kind === "rotate") {
      playTone(580, 0.06, "sine", 0.045);
    } else if (kind === "remove") {
      playTone(260, 0.08, "sine", 0.04);
    } else if (kind === "sensor") {
      playTone(620 + count * 90, 0.14, "sine", 0.05);
    } else if (kind === "hazard") {
      playTone(170, 0.2, "sawtooth", 0.04);
    } else if (kind === "solve") {
      playTone(523.25, 0.16, "triangle", 0.06, 0);
      playTone(659.25, 0.16, "triangle", 0.06, 0.08);
      playTone(783.99, 0.28, "triangle", 0.07, 0.16);
    }
  }

  // Persistence
  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          completed: parsed.completed || {},
          currentLevel:
            typeof parsed.currentLevel === "number" ? parsed.currentLevel : 0,
          soundEnabled:
            typeof parsed.soundEnabled === "boolean"
              ? parsed.soundEnabled
              : true,
        };
      }
    } catch {
      // Ignore storage read errors
    }
    return { completed: {}, currentLevel: 0, soundEnabled: true };
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage write errors
    }
  }

  // Helpers
  function cellKey(r, c) {
    return `${r},${c}`;
  }

  function getLevel() {
    return LEVELS[currentLevelIndex];
  }

  function getFixedCellType(level, r, c) {
    if (level.emitter.r === r && level.emitter.c === c) return "emitter";
    if (level.walls.some((w) => w.r === r && w.c === c)) return "wall";
    if (level.sensors.some((s) => s.r === r && s.c === c)) return "sensor";
    if (level.hazards.some((h) => h.r === r && h.c === c)) return "hazard";
    return null;
  }

  function getRemainingInventory(level) {
    const remaining = { ...level.inventory };
    for (const piece of placedPieces.values()) {
      if (typeof remaining[piece.type] === "number") {
        remaining[piece.type] = Math.max(0, remaining[piece.type] - 1);
      }
    }
    return remaining;
  }

  function calculateStars(level, moves) {
    if (moves <= level.parMoves) return 3;
    if (moves <= level.maxTwoStarMoves) return 2;
    return 1;
  }

  function formatStarsHtml(count) {
    let html = "";
    for (let i = 1; i <= 3; i += 1) {
      html += `<span class="${i <= count ? "star-filled" : "star-empty"}">★</span>`;
    }
    return html;
  }

  function formatTotalStars() {
    let total = 0;
    for (const lvl of LEVELS) {
      const record = progress.completed[lvl.id];
      if (record && record.stars) {
        total += record.stars;
      }
    }
    return `${total} / ${LEVELS.length * 3} ★`;
  }

  // Raycasting Physics Engine
  function reflectMirror(dir, rot) {
    // rot 0: '/' facing top-left  -> DOWN->LEFT, RIGHT->UP
    // rot 1: '\' facing top-right -> DOWN->RIGHT, LEFT->UP
    // rot 2: '/' facing bot-right -> UP->RIGHT, LEFT->DOWN
    // rot 3: '\' facing bot-left  -> UP->LEFT, RIGHT->DOWN
    if (rot === 0) {
      if (dir === DIR.DOWN) return DIR.LEFT;
      if (dir === DIR.RIGHT) return DIR.UP;
      return null;
    }
    if (rot === 1) {
      if (dir === DIR.DOWN) return DIR.RIGHT;
      if (dir === DIR.LEFT) return DIR.UP;
      return null;
    }
    if (rot === 2) {
      if (dir === DIR.UP) return DIR.RIGHT;
      if (dir === DIR.LEFT) return DIR.DOWN;
      return null;
    }
    if (rot === 3) {
      if (dir === DIR.UP) return DIR.LEFT;
      if (dir === DIR.RIGHT) return DIR.DOWN;
      return null;
    }
    return null;
  }

  function reflectSplitter(dir, rot) {
    // rot 0: '/' double-sided half-silvered -> straight + 90deg bounce
    // rot 1: '\' double-sided half-silvered -> straight + 90deg bounce
    if (rot === 0) {
      if (dir === DIR.UP) return DIR.RIGHT;
      if (dir === DIR.RIGHT) return DIR.UP;
      if (dir === DIR.DOWN) return DIR.LEFT;
      if (dir === DIR.LEFT) return DIR.DOWN;
    } else {
      if (dir === DIR.UP) return DIR.LEFT;
      if (dir === DIR.LEFT) return DIR.UP;
      if (dir === DIR.DOWN) return DIR.RIGHT;
      if (dir === DIR.RIGHT) return DIR.DOWN;
    }
    return null;
  }

  function traceLaser(level) {
    const size = level.size;
    const segments = [];
    const hitSensors = new Set();
    const hitHazards = new Set();
    const impactPoints = [];
    const visited = new Set();

    // Queue holds beams exiting center of (r, c) moving toward dir
    const queue = [
      { r: level.emitter.r, c: level.emitter.c, dir: level.emitter.dir },
    ];

    while (queue.length > 0) {
      const beam = queue.shift();
      const stateKey = `${beam.r},${beam.c},${beam.dir}`;
      if (visited.has(stateKey)) continue;
      visited.add(stateKey);

      const { dr, dc } = DIR_DELTA[beam.dir];
      let r = beam.r;
      let c = beam.c;
      const startR = r;
      const startC = c;

      while (true) {
        const nr = r + dr;
        const nc = c + dc;

        // Check grid boundary
        if (nr < 0 || nr >= size || nc < 0 || nc >= size) {
          segments.push({
            r1: startR,
            c1: startC,
            r2: r + dr * 0.5,
            c2: c + dc * 0.5,
            dir: beam.dir,
          });
          break;
        }

        r = nr;
        c = nc;

        const fixed = getFixedCellType(level, r, c);
        if (fixed === "wall" || fixed === "emitter") {
          // Stop at the front edge of the wall/emitter block
          segments.push({
            r1: startR,
            c1: startC,
            r2: r - dr * 0.42,
            c2: c - dc * 0.42,
            dir: beam.dir,
          });
          impactPoints.push({ r: r - dr * 0.42, c: c - dc * 0.42, kind: "wall" });
          break;
        }

        if (fixed === "sensor") {
          hitSensors.add(cellKey(r, c));
          // Sensors pass beams straight through
          continue;
        }

        if (fixed === "hazard") {
          hitHazards.add(cellKey(r, c));
          segments.push({
            r1: startR,
            c1: startC,
            r2: r,
            c2: c,
            dir: beam.dir,
          });
          impactPoints.push({ r, c, kind: "hazard" });
          break;
        }

        const placed = placedPieces.get(cellKey(r, c));
        if (placed) {
          segments.push({
            r1: startR,
            c1: startC,
            r2: r,
            c2: c,
            dir: beam.dir,
          });

          if (placed.type === "mirror") {
            const nextDir = reflectMirror(beam.dir, placed.rot);
            if (nextDir !== null) {
              impactPoints.push({ r, c, kind: "reflect" });
              queue.push({ r, c, dir: nextDir });
            } else {
              impactPoints.push({ r, c, kind: "wall" });
            }
          } else if (placed.type === "splitter") {
            const reflectedDir = reflectSplitter(beam.dir, placed.rot);
            impactPoints.push({ r, c, kind: "reflect" });
            queue.push({ r, c, dir: beam.dir });
            if (reflectedDir !== null) {
              queue.push({ r, c, dir: reflectedDir });
            }
          } else if (placed.type === "blocker") {
            impactPoints.push({ r, c, kind: "wall" });
          }
          break;
        }
      }
    }

    const solved =
      hitSensors.size === level.sensors.length && hitHazards.size === 0;

    return {
      segments,
      hitSensors,
      hitHazards,
      impactPoints,
      solved,
    };
  }

  // SVG Artwork Generators
  function getPieceSvg(type, active = false) {
    if (type === "mirror") {
      // Base orientation (rot=0): '/' with reflective silver edge facing top-left
      // and dark bracket backing on bottom-right
      return `
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <polygon points="52,16 16,52 24,56 56,24" fill="#334155" stroke="#475569" stroke-width="1.5" />
          <line x1="12" y1="50" x2="50" y2="12" stroke="#e2e8f0" stroke-width="5" stroke-linecap="round" />
          <line x1="12" y1="50" x2="50" y2="12" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" opacity="0.7" />
        </svg>
      `;
    }

    if (type === "splitter") {
      // Base orientation (rot=0): '/' half-silvered optical prism
      return `
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <rect x="14" y="14" width="36" height="36" rx="4" fill="rgba(56, 189, 248, 0.1)" stroke="rgba(148, 163, 184, 0.35)" stroke-width="1.5" />
          <line x1="14" y1="50" x2="50" y2="14" stroke="#7dd3fc" stroke-width="3.5" stroke-dasharray="4 3" stroke-linecap="round" />
          <circle cx="32" cy="32" r="3" fill="#e0f2fe" />
        </svg>
      `;
    }

    if (type === "blocker") {
      return `
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <rect x="13" y="13" width="38" height="38" rx="6" fill="#1e293b" stroke="#64748b" stroke-width="2.5" />
          <line x1="22" y1="22" x2="42" y2="42" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round" />
          <line x1="42" y1="22" x2="22" y2="42" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round" />
        </svg>
      `;
    }

    if (type === "emitter") {
      // Base orientation (DIR.UP = 0), rotated via CSS transform
      return `
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <rect x="14" y="18" width="36" height="34" rx="6" fill="#1e293b" stroke="#94a3b8" stroke-width="2" />
          <rect x="24" y="8" width="16" height="12" rx="2" fill="#475569" stroke="#cbd5e1" stroke-width="1.5" />
          <circle cx="32" cy="35" r="7" fill="#ff2e55" />
          <circle cx="32" cy="35" r="3" fill="#fff1f2" />
        </svg>
      `;
    }

    if (type === "sensor") {
      const ringColor = active ? "#10b981" : "#64748b";
      const coreColor = active ? "#6ee7b7" : "#334155";
      return `
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="19" stroke="${ringColor}" stroke-width="2.5" fill="rgba(15, 23, 42, 0.55)" />
          <circle cx="32" cy="32" r="10" stroke="${ringColor}" stroke-width="1.5" stroke-dasharray="3 3" />
          <circle cx="32" cy="32" r="5" fill="${coreColor}" />
        </svg>
      `;
    }

    if (type === "wall") {
      return `
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <rect x="6" y="6" width="52" height="52" rx="5" fill="#1e293b" stroke="#334155" stroke-width="2" />
          <path d="M16 48L48 16M16 32L32 16M32 48L48 32" stroke="#334155" stroke-width="2" stroke-linecap="round" />
        </svg>
      `;
    }

    if (type === "hazard") {
      const stroke = active ? "#ef4444" : "#f59e0b";
      const fill = active ? "rgba(239, 68, 68, 0.22)" : "rgba(245, 158, 11, 0.12)";
      return `
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <polygon points="32,10 54,50 10,50" fill="${fill}" stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round" />
          <line x1="32" y1="25" x2="32" y2="37" stroke="${stroke}" stroke-width="3" stroke-linecap="round" />
          <circle cx="32" cy="43" r="2" fill="${stroke}" />
        </svg>
      `;
    }

    return "";
  }

  // Canvas Beam Renderer
  function resizeCanvas() {
    const rect = boardStage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));
    if (beamCanvas.width !== width || beamCanvas.height !== height) {
      beamCanvas.width = width;
      beamCanvas.height = height;
    }
  }

  function drawBeams() {
    if (!lastRayResult) return;
    resizeCanvas();

    const ctx = beamCanvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = beamCanvas.width;
    const height = beamCanvas.height;
    ctx.clearRect(0, 0, width, height);

    const level = getLevel();
    const cellW = width / level.size;
    const cellH = height / level.size;

    const toX = (c) => (c + 0.5) * cellW;
    const toY = (r) => (r + 0.5) * cellH;

    // Outer optical glow pass
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "rgba(255, 46, 85, 0.28)";
    ctx.lineWidth = Math.max(8, cellW * 0.16);
    for (const seg of lastRayResult.segments) {
      ctx.beginPath();
      ctx.moveTo(toX(seg.c1), toY(seg.r1));
      ctx.lineTo(toX(seg.c2), toY(seg.r2));
      ctx.stroke();
    }
    ctx.restore();

    // Primary crimson laser pass
    ctx.save();
    ctx.lineCap = "round";
    ctx.strokeStyle = "#ff2e55";
    ctx.lineWidth = Math.max(3, cellW * 0.065);
    for (const seg of lastRayResult.segments) {
      ctx.beginPath();
      ctx.moveTo(toX(seg.c1), toY(seg.r1));
      ctx.lineTo(toX(seg.c2), toY(seg.r2));
      ctx.stroke();
    }
    ctx.restore();

    // White-hot inner filament with subtle directional photon pulse
    ctx.save();
    ctx.lineCap = "round";
    ctx.strokeStyle = "#fff1f2";
    ctx.lineWidth = Math.max(1.4, cellW * 0.025);
    if (!prefersReducedMotion) {
      ctx.setLineDash([cellW * 0.16, cellW * 0.22]);
      ctx.lineDashOffset = -pulseOffset * dpr;
    }
    for (const seg of lastRayResult.segments) {
      ctx.beginPath();
      ctx.moveTo(toX(seg.c1), toY(seg.r1));
      ctx.lineTo(toX(seg.c2), toY(seg.r2));
      ctx.stroke();
    }
    ctx.restore();

    // Impact sparks at reflection and termination points
    ctx.save();
    for (const pt of lastRayResult.impactPoints) {
      const px = toX(pt.c);
      const py = toY(pt.r);
      const radius = pt.kind === "reflect" ? cellW * 0.08 : cellW * 0.065;
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, Math.PI * 2);
      ctx.fillStyle =
        pt.kind === "hazard"
          ? "rgba(239, 68, 68, 0.85)"
          : pt.kind === "reflect"
            ? "rgba(255, 241, 242, 0.9)"
            : "rgba(255, 46, 85, 0.75)";
      ctx.fill();
    }
    ctx.restore();
  }

  function startAnimationLoop() {
    if (prefersReducedMotion) {
      drawBeams();
      return;
    }
    if (animFrameId !== null) return;

    const tick = () => {
      pulseOffset = (pulseOffset + 0.55) % 1000;
      drawBeams();
      animFrameId = window.requestAnimationFrame(tick);
    };
    animFrameId = window.requestAnimationFrame(tick);
  }

  // UI Rendering
  function ensureValidSelectedTool(level) {
    const availableTypes = Object.keys(level.inventory).filter(
      (t) => level.inventory[t] > 0
    );
    if (!availableTypes.includes(selectedTool)) {
      selectedTool = availableTypes[0] || "mirror";
    }
  }

  function renderGrid() {
    const level = getLevel();
    gridCellsEl.style.gridTemplateColumns = `repeat(${level.size}, 1fr)`;
    gridCellsEl.style.gridTemplateRows = `repeat(${level.size}, 1fr)`;
    gridCellsEl.innerHTML = "";

    for (let r = 0; r < level.size; r += 1) {
      for (let c = 0; c < level.size; c += 1) {
        const key = cellKey(r, c);
        const fixed = getFixedCellType(level, r, c);
        const placed = placedPieces.get(key);

        const cellBtn = document.createElement("button");
        cellBtn.type = "button";
        cellBtn.className = "grid-cell";
        cellBtn.dataset.row = String(r);
        cellBtn.dataset.col = String(c);

        if (fixed) {
          cellBtn.classList.add("is-fixed");
          cellBtn.disabled = true;

          const layer = document.createElement("div");
          layer.className = "cell-piece-layer";

          if (fixed === "emitter") {
            layer.innerHTML = getPieceSvg("emitter");
            layer.style.transform = `rotate(${level.emitter.dir * 90}deg)`;
            cellBtn.setAttribute(
              "aria-label",
              `Row ${r + 1} Column ${c + 1}, Laser emitter`
            );
          } else if (fixed === "wall") {
            cellBtn.classList.add("is-wall");
            layer.innerHTML = getPieceSvg("wall");
            cellBtn.setAttribute(
              "aria-label",
              `Row ${r + 1} Column ${c + 1}, Wall blocker`
            );
          } else if (fixed === "sensor") {
            const isLit = lastRayResult && lastRayResult.hitSensors.has(key);
            if (isLit) cellBtn.classList.add("is-lit-sensor");
            layer.innerHTML = getPieceSvg("sensor", isLit);
            cellBtn.setAttribute(
              "aria-label",
              `Row ${r + 1} Column ${c + 1}, Target sensor ${isLit ? "active" : "inactive"}`
            );
          } else if (fixed === "hazard") {
            const isTripped =
              lastRayResult && lastRayResult.hitHazards.has(key);
            if (isTripped) cellBtn.classList.add("is-tripped-hazard");
            layer.innerHTML = getPieceSvg("hazard", isTripped);
            cellBtn.setAttribute(
              "aria-label",
              `Row ${r + 1} Column ${c + 1}, Thermal fuse ${isTripped ? "tripped" : "safe"}`
            );
          }

          cellBtn.appendChild(layer);
        } else {
          cellBtn.classList.add("is-interactive");
          if (removeMode && placed) {
            cellBtn.classList.add("is-remove-hover");
          }

          if (placed) {
            const layer = document.createElement("div");
            layer.className = "cell-piece-layer";
            layer.innerHTML = getPieceSvg(placed.type);
            layer.style.transform = `rotate(${placed.visualDeg}deg)`;
            cellBtn.appendChild(layer);
            cellBtn.setAttribute(
              "aria-label",
              `Row ${r + 1} Column ${c + 1}, ${PIECE_META[placed.type].name}, click to rotate or right-click to remove`
            );
          } else {
            cellBtn.setAttribute(
              "aria-label",
              `Row ${r + 1} Column ${c + 1}, Empty cell`
            );
          }

          cellBtn.addEventListener("click", () => handleCellClick(r, c));
          cellBtn.addEventListener("contextmenu", (e) => {
            e.preventDefault();
            handleCellRemove(r, c);
          });
        }

        gridCellsEl.appendChild(cellBtn);
      }
    }
  }

  function renderTray() {
    const level = getLevel();
    ensureValidSelectedTool(level);
    const remaining = getRemainingInventory(level);

    pieceTrayEl.innerHTML = "";

    for (const type of Object.keys(level.inventory)) {
      const total = level.inventory[type];
      if (!total || total <= 0) continue;

      const rem = remaining[type] || 0;
      const meta = PIECE_META[type];
      const isSelected = !removeMode && selectedTool === type;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `tray-item${rem === 0 ? " is-depleted" : ""}`;
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", isSelected ? "true" : "false");

      btn.innerHTML = `
        <div class="tray-icon">${getPieceSvg(type)}</div>
        <div class="tray-info">
          <div class="tray-name">${meta.name}</div>
          <div class="tray-desc">${meta.desc}</div>
        </div>
        <div class="tray-count tabular-nums">×${rem}</div>
      `;

      btn.addEventListener("click", () => {
        selectedTool = type;
        setRemoveMode(false);
        renderTray();
      });

      pieceTrayEl.appendChild(btn);
    }
  }

  function renderHud() {
    const level = getLevel();
    const record = progress.completed[level.id];
    const bestText = record
      ? `Best: ${"★".repeat(record.stars)}${"☆".repeat(3 - record.stars)} (${record.bestMoves} moves)`
      : "Best: Unsolved";

    levelTitleEl.textContent = `${String(level.id).padStart(2, "0")}. ${level.title}`;
    levelMetaEl.textContent = `${level.size}×${level.size} Grid · Par ${level.parMoves} moves · ${bestText}`;
    levelTipEl.textContent = level.tip;
    overallStarsEl.textContent = formatTotalStars();

    const lit = lastRayResult ? lastRayResult.hitSensors.size : 0;
    const totalSensors = level.sensors.length;
    sensorCountEl.textContent = `${lit} / ${totalSensors}`;
    sensorCountEl.classList.toggle("is-complete", lit === totalSensors);

    moveCountEl.textContent = String(movesUsed);

    prevLevelBtn.disabled = currentLevelIndex === 0;
    skipLevelBtn.disabled = currentLevelIndex === LEVELS.length - 1;
    nextLevelBtn.textContent =
      currentLevelIndex === LEVELS.length - 1 ? "Play Again" : "Next Level";

    // Banners & frame outline
    const isSolved = lastRayResult && lastRayResult.solved;
    const isHazard = lastRayResult && lastRayResult.hitHazards.size > 0;

    boardFrame.classList.toggle("is-solved", Boolean(isSolved));
    boardFrame.classList.toggle("is-hazard", Boolean(isHazard));

    hazardBannerEl.hidden = !isHazard;

    if (isSolved) {
      const stars = calculateStars(level, movesUsed);
      solvedSummaryEl.textContent = `Completed in ${movesUsed} move${movesUsed === 1 ? "" : "s"} · Par ${level.parMoves}`;
      solvedStarsEl.innerHTML = formatStarsHtml(stars);
      solvedBannerEl.hidden = false;
    } else {
      solvedBannerEl.hidden = true;
    }
  }

  function updateSimulation(soundContext = "none") {
    const level = getLevel();
    const prevLit = lastRayResult ? lastRayResult.hitSensors.size : 0;
    const prevHazard = lastRayResult ? lastRayResult.hitHazards.size : 0;

    lastRayResult = traceLaser(level);

    renderGrid();
    renderTray();
    renderHud();
    drawBeams();

    const nowLit = lastRayResult.hitSensors.size;
    const nowHazard = lastRayResult.hitHazards.size;

    if (nowHazard > prevHazard) {
      playSound("hazard");
    } else if (lastRayResult.solved && !levelSolvedLock) {
      levelSolvedLock = true;
      const earnedStars = calculateStars(level, movesUsed);
      const existing = progress.completed[level.id];
      progress.completed[level.id] = {
        stars: existing ? Math.max(existing.stars, earnedStars) : earnedStars,
        bestMoves: existing
          ? Math.min(existing.bestMoves, movesUsed)
          : movesUsed,
      };
      saveProgress();
      renderHud();
      playSound("solve");
    } else {
      if (!lastRayResult.solved) {
        levelSolvedLock = false;
      }
      if (nowLit > prevLit) {
        playSound("sensor", nowLit);
      } else if (soundContext !== "none") {
        playSound(soundContext);
      }
    }
  }

  // Interaction Handlers
  function setRemoveMode(active) {
    removeMode = active;
    removeModeBtn.setAttribute("aria-pressed", active ? "true" : "false");
    removeModeBtn.textContent = active
      ? "Remove Mode: On"
      : "Remove Mode: Off";
  }

  function handleCellClick(r, c) {
    const level = getLevel();
    const key = cellKey(r, c);
    const existing = placedPieces.get(key);

    if (removeMode) {
      if (existing) {
        handleCellRemove(r, c);
      }
      return;
    }

    if (existing) {
      const maxRot = PIECE_META[existing.type].rotations;
      if (maxRot > 1) {
        existing.rot = (existing.rot + 1) % maxRot;
        existing.visualDeg += 90;
        movesUsed += 1;
        updateSimulation("rotate");
      }
      return;
    }

    // Place selected piece if inventory remains
    const remaining = getRemainingInventory(level);
    if ((remaining[selectedTool] || 0) <= 0) {
      // Auto-switch to another available tool if current is depleted
      const nextTool = Object.keys(remaining).find((t) => remaining[t] > 0);
      if (!nextTool) return;
      selectedTool = nextTool;
    }

    placedPieces.set(key, {
      type: selectedTool,
      rot: 0,
      visualDeg: 0,
    });
    movesUsed += 1;
    updateSimulation("place");
  }

  function handleCellRemove(r, c) {
    const key = cellKey(r, c);
    if (!placedPieces.has(key)) return;
    placedPieces.delete(key);
    updateSimulation("remove");
  }

  function loadLevel(index) {
    currentLevelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    progress.currentLevel = currentLevelIndex;
    saveProgress();

    placedPieces = new Map();
    movesUsed = 0;
    levelSolvedLock = false;
    setRemoveMode(false);

    const level = getLevel();
    ensureValidSelectedTool(level);
    lastRayResult = null;
    updateSimulation("none");
  }

  function clearCurrentBoard() {
    if (placedPieces.size === 0 && movesUsed === 0) return;
    placedPieces = new Map();
    movesUsed = 0;
    levelSolvedLock = false;
    setRemoveMode(false);
    lastRayResult = null;
    updateSimulation("remove");
  }

  // Modals
  function renderLevelsModal() {
    let solvedCount = 0;
    levelsGridEl.innerHTML = "";

    LEVELS.forEach((lvl, idx) => {
      const record = progress.completed[lvl.id];
      if (record) solvedCount += 1;

      const card = document.createElement("button");
      card.type = "button";
      card.className = `level-card${idx === currentLevelIndex ? " is-current" : ""}`;

      const piecesSummary = Object.keys(lvl.inventory)
        .filter((k) => lvl.inventory[k] > 0)
        .map((k) => `${lvl.inventory[k]} ${PIECE_META[k].name.replace("45° ", "")}`)
        .join(" · ");

      const starsHtml = record
        ? formatStarsHtml(record.stars)
        : `<span class="star-empty">★★★</span>`;

      card.innerHTML = `
        <div>
          <div class="level-card-title">${String(lvl.id).padStart(2, "0")}. ${lvl.title}</div>
          <div class="level-card-meta">${lvl.size}×${lvl.size} · ${piecesSummary}</div>
        </div>
        <div class="level-card-stars">${starsHtml}</div>
      `;

      card.addEventListener("click", () => {
        closeModal(levelsModal);
        loadLevel(idx);
      });

      levelsGridEl.appendChild(card);
    });

    levelsModalSummaryEl.textContent = `${solvedCount} of ${LEVELS.length} levels solved · ${formatTotalStars()}`;
  }

  function openModal(modal) {
    if (modal === levelsModal) {
      confirmResetWrap.hidden = true;
      resetProgressBtn.hidden = false;
      renderLevelsModal();
    }
    modal.hidden = false;
  }

  function closeModal(modal) {
    modal.hidden = true;
  }

  function populateGuideIcons() {
    document.getElementById("guide-icon-mirror").innerHTML =
      getPieceSvg("mirror");
    document.getElementById("guide-icon-splitter").innerHTML =
      getPieceSvg("splitter");
    document.getElementById("guide-icon-blocker").innerHTML =
      getPieceSvg("blocker");
    document.getElementById("guide-icon-sensor").innerHTML = getPieceSvg(
      "sensor",
      true
    );
  }

  function updateSoundButton() {
    toggleSoundBtn.textContent = progress.soundEnabled
      ? "Sound: On"
      : "Sound: Off";
    toggleSoundBtn.setAttribute(
      "aria-pressed",
      progress.soundEnabled ? "true" : "false"
    );
  }

  // Event Bindings
  removeModeBtn.addEventListener("click", () => {
    setRemoveMode(!removeMode);
    renderGrid();
    renderTray();
  });

  resetBoardBtn.addEventListener("click", clearCurrentBoard);
  clearBoardBtn.addEventListener("click", clearCurrentBoard);
  replayLevelBtn.addEventListener("click", clearCurrentBoard);

  nextLevelBtn.addEventListener("click", () => {
    if (currentLevelIndex < LEVELS.length - 1) {
      loadLevel(currentLevelIndex + 1);
    } else {
      loadLevel(0);
    }
  });

  prevLevelBtn.addEventListener("click", () => {
    if (currentLevelIndex > 0) loadLevel(currentLevelIndex - 1);
  });

  skipLevelBtn.addEventListener("click", () => {
    if (currentLevelIndex < LEVELS.length - 1) loadLevel(currentLevelIndex + 1);
  });

  openLevelsBtn.addEventListener("click", () => openModal(levelsModal));
  browseLevelsBtn.addEventListener("click", () => openModal(levelsModal));
  openGuideBtn.addEventListener("click", () => openModal(guideModal));

  toggleSoundBtn.addEventListener("click", () => {
    progress.soundEnabled = !progress.soundEnabled;
    saveProgress();
    updateSoundButton();
    if (progress.soundEnabled) playSound("rotate");
  });

  resetProgressBtn.addEventListener("click", () => {
    resetProgressBtn.hidden = true;
    confirmResetWrap.hidden = false;
  });

  cancelResetBtn.addEventListener("click", () => {
    confirmResetWrap.hidden = true;
    resetProgressBtn.hidden = false;
  });

  confirmResetBtn.addEventListener("click", () => {
    progress.completed = {};
    progress.currentLevel = 0;
    saveProgress();
    confirmResetWrap.hidden = true;
    resetProgressBtn.hidden = false;
    loadLevel(0);
    renderLevelsModal();
  });

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-close-modal");
      const target = document.getElementById(id);
      if (target) closeModal(target);
    });
  });

  [levelsModal, guideModal].forEach((modal) => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal(modal);
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal(levelsModal);
      closeModal(guideModal);
      return;
    }

    if (!levelsModal.hidden || !guideModal.hidden) return;
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) {
      return;
    }

    const key = e.key.toLowerCase();
    if (key === "r") {
      clearCurrentBoard();
    } else if (key === "x" || key === "backspace" || key === "delete") {
      setRemoveMode(!removeMode);
      renderGrid();
      renderTray();
    } else if (key === "1" || key === "2" || key === "3") {
      const level = getLevel();
      const types = Object.keys(level.inventory).filter(
        (t) => level.inventory[t] > 0
      );
      const picked = types[Number(key) - 1];
      if (picked) {
        selectedTool = picked;
        setRemoveMode(false);
        renderGrid();
        renderTray();
      }
    }
  });

  if (typeof ResizeObserver !== "undefined") {
    const ro = new ResizeObserver(() => drawBeams());
    ro.observe(boardStage);
  } else {
    window.addEventListener("resize", drawBeams);
  }

  // Initialize
  populateGuideIcons();
  updateSoundButton();
  loadLevel(currentLevelIndex);
  startAnimationLoop();
})();
