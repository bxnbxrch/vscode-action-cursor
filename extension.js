const vscode = require('vscode');
const fs = require('fs');
const path = require('path');
const os = require('os');

/**
 * GPU-accelerated cursor trails via DOM injection using Custom CSS and JS Loader
 */
function activate(context) {
  const scriptPath = path.join(context.globalStoragePath, 'action-cursor-inject.js');
  
  // Ensure global storage exists
  if (!fs.existsSync(context.globalStoragePath)) {
    fs.mkdirSync(context.globalStoragePath, { recursive: true });
  }

  const generateScript = () => {
    const config = vscode.workspace.getConfiguration('actionCursor');
    const preset = config.get('preset', 'default');
    const trailColor = config.get('trailColor', '');
    const glowColor = config.get('glowColor', '');
    const particleColor = config.get('particleColor', '');
    
    // Read the sophisticated smear cursor implementation and replace placeholders
    let script = `// Neovide Smear Cursor - Injected into VS Code via Custom CSS and JS Loader
// This file runs inside the VS Code renderer process.
;(function () {
  "use strict";
  console.log("✅ [neovide-smear-cursor] Injected script loaded!");

  // ─── Preset system ───────────────────────────────────────────────────────────
  // Only a handful of user-facing settings; everything else is derived from presets.
  const PRESET      = "${preset.replace(/"/g, '\\"')}" || "default";
  const EASING      = "circ";
  const TRAIL_COLOR = "${trailColor.replace(/"/g, '\\"')}" || "";
  const GLOW_COLOR  = "${glowColor.replace(/"/g, '\\"')}" || "";
  const PARTICLE_COLOR = "${particleColor.replace(/"/g, '\\"')}" || "";

  const PRESETS = {
    minimal: {
      animationDuration: 200,
      maxTrailLength: 150,
      tipShrink: 0.9,
      tailShrink: 0.1,
      glowEnabled: false,
      glowRadius: 0,
      blinkEnabled: true,
      blinkInterval: 800,
      blinkDelay: 500,
      particlesEnabled: false,
      particleCount: 0,
      particleSpeedMin: 0,
      particleSpeedMax: 0,
      particleLifetime: 0,
      particleSizeMin: 0,
      particleSizeMax: 0,
      particleDistThreshold: 9999,
      particleGravity: 0,
      particleFriction: 1,
      emitterDistThreshold: 9999,
      emitterDuration: 0,
      emitterRate: 0,
      emitterSpeedMult: 0,
      shakeEnabled: false,
      shakeIntensity: 0,
      shakeDuration: 0,
      dustEnabled: false,
      dustCount: 0,
      dustLifetime: 0,
    },
    subtle: {
      animationDuration: 250,
      maxTrailLength: 200,
      tipShrink: 0.85,
      tailShrink: 0.08,
      glowEnabled: false,
      glowRadius: 0,
      blinkEnabled: true,
      blinkInterval: 800,
      blinkDelay: 500,
      particlesEnabled: true,
      particleCount: 6,
      particleSpeedMin: 40,
      particleSpeedMax: 120,
      particleLifetime: 300,
      particleSizeMin: 1,
      particleSizeMax: 2.5,
      particleDistThreshold: 60,
      particleGravity: 80,
      particleFriction: 0.95,
      emitterDistThreshold: 200,
      emitterDuration: 400,
      emitterRate: 12,
      emitterSpeedMult: 0.4,
      shakeEnabled: false,
      shakeIntensity: 0,
      shakeDuration: 0,
      dustEnabled: true,
      dustCount: 4,
      dustLifetime: 600,
    },
    "default": {
      animationDuration: 300,
      maxTrailLength: 300,
      tipShrink: 0.85,
      tailShrink: 0.05,
      glowEnabled: false,
      glowRadius: 8,
      blinkEnabled: true,
      blinkInterval: 800,
      blinkDelay: 500,
      particlesEnabled: true,
      particleCount: 12,
      particleSpeedMin: 60,
      particleSpeedMax: 220,
      particleLifetime: 400,
      particleSizeMin: 1.5,
      particleSizeMax: 4,
      particleDistThreshold: 50,
      particleGravity: 120,
      particleFriction: 0.96,
      emitterDistThreshold: 150,
      emitterDuration: 800,
      emitterRate: 30,
      emitterSpeedMult: 0.6,
      shakeEnabled: true,
      shakeIntensity: 4,
      shakeDuration: 250,
      dustEnabled: true,
      dustCount: 8,
      dustLifetime: 800,
    },
    dramatic: {
      animationDuration: 350,
      maxTrailLength: 450,
      tipShrink: 0.8,
      tailShrink: 0.03,
      glowEnabled: true,
      glowRadius: 10,
      blinkEnabled: true,
      blinkInterval: 800,
      blinkDelay: 500,
      particlesEnabled: true,
      particleCount: 20,
      particleSpeedMin: 80,
      particleSpeedMax: 300,
      particleLifetime: 600,
      particleSizeMin: 1.5,
      particleSizeMax: 5,
      particleDistThreshold: 35,
      particleGravity: 100,
      particleFriction: 0.97,
      emitterDistThreshold: 100,
      emitterDuration: 1200,
      emitterRate: 45,
      emitterSpeedMult: 0.7,
      shakeEnabled: true,
      shakeIntensity: 8,
      shakeDuration: 350,
      dustEnabled: true,
      dustCount: 14,
      dustLifetime: 1000,
    },
    insane: {
      animationDuration: 400,
      maxTrailLength: 600,
      tipShrink: 0.7,
      tailShrink: 0.02,
      glowEnabled: true,
      glowRadius: 16,
      blinkEnabled: true,
      blinkInterval: 800,
      blinkDelay: 500,
      particlesEnabled: true,
      particleCount: 35,
      particleSpeedMin: 100,
      particleSpeedMax: 450,
      particleLifetime: 800,
      particleSizeMin: 2,
      particleSizeMax: 6,
      particleDistThreshold: 20,
      particleGravity: 80,
      particleFriction: 0.98,
      emitterDistThreshold: 60,
      emitterDuration: 2000,
      emitterRate: 70,
      emitterSpeedMult: 0.9,
      shakeEnabled: true,
      shakeIntensity: 14,
      shakeDuration: 500,
      dustEnabled: true,
      dustCount: 25,
      dustLifetime: 1400,
    },
  };

  const P = PRESETS[PRESET] || PRESETS["default"];

  // Unpack preset into constants
  const ANIMATION_DURATION = P.animationDuration;
  const MAX_TRAIL_LENGTH   = P.maxTrailLength;
  const TIP_SHRINK         = Math.min(Math.max(0, P.tipShrink), 1);
  const TAIL_SHRINK        = Math.min(Math.max(0, P.tailShrink), 1);
  const GLOW_ENABLED       = P.glowEnabled;
  const GLOW_RADIUS        = P.glowRadius;
  const DISABLE_WHEN_SEL   = false;
  const BLINK_ENABLED      = P.blinkEnabled;
  const BLINK_INTERVAL     = P.blinkInterval;
  const BLINK_DELAY        = P.blinkDelay;
  const BLINK_EASING       = "sine";

  const PARTICLES_ENABLED         = P.particlesEnabled;
  const PARTICLE_COUNT            = P.particleCount;
  const PARTICLE_SPEED_MIN        = P.particleSpeedMin;
  const PARTICLE_SPEED_MAX        = P.particleSpeedMax;
  const PARTICLE_LIFETIME         = P.particleLifetime;
  const PARTICLE_SIZE_MIN         = P.particleSizeMin;
  const PARTICLE_SIZE_MAX         = P.particleSizeMax;
  const PARTICLE_DISTANCE_THRESHOLD = P.particleDistThreshold;
  const PARTICLE_GRAVITY          = P.particleGravity;
  const PARTICLE_FRICTION         = P.particleFriction;

  const EMITTER_DISTANCE_THRESHOLD = P.emitterDistThreshold;
  const EMITTER_DURATION           = P.emitterDuration;
  const EMITTER_RATE               = P.emitterRate;
  const EMITTER_SPEED_MULT         = P.emitterSpeedMult;

  const SHAKE_ENABLED   = P.shakeEnabled;
  const SHAKE_INTENSITY = P.shakeIntensity;
  const SHAKE_DURATION  = P.shakeDuration;

  const DUST_ENABLED  = P.dustEnabled;
  const DUST_COUNT    = P.dustCount;
  const DUST_LIFETIME = P.dustLifetime;

  // Global cursor position — persists across VS Code recycling cursor DOM elements
  let globalLastPos = null;
  let globalInitialized = false;

  // ─── Easing functions (in-out variants) ──────────────────────────────────────
  const { pow, sqrt, sin, cos, PI, abs } = Math;
  const c1 = 1.70158;
  const c2 = c1 * 1.525;

  const easingFns = {
    linear: (x) => x,
    quad:   (x) => x < 0.5 ? 2 * x * x : 1 - pow(-2 * x + 2, 2) / 2,
    cubic:  (x) => x < 0.5 ? 4 * x * x * x : 1 - pow(-2 * x + 2, 3) / 2,
    quart:  (x) => x < 0.5 ? 8 * pow(x, 4) : 1 - pow(-2 * x + 2, 4) / 2,
    quint:  (x) => x < 0.5 ? 16 * pow(x, 5) : 1 - pow(-2 * x + 2, 5) / 2,
    sine:   (x) => -(cos(PI * x) - 1) / 2,
    expo:   (x) => x === 0 ? 0 : x === 1 ? 1 : x < 0.5 ? pow(2, 20 * x - 10) / 2 : (2 - pow(2, -20 * x + 10)) / 2,
    circ:   (x) => x < 0.5 ? (1 - sqrt(1 - pow(2 * x, 2))) / 2 : (sqrt(1 - pow(-2 * x + 2, 2)) + 1) / 2,
    back:   (x) => x < 0.5 ? (pow(2 * x, 2) * ((c2 + 1) * 2 * x - c2)) / 2 : (pow(2 * x - 2, 2) * ((c2 + 1) * (x * 2 - 2) + c2) + 2) / 2,
  };

  function ease(t)      { return (easingFns[EASING] || easingFns.circ)(t); }
  function blinkEase(t) { return (easingFns[BLINK_EASING] || easingFns.sine)(t); }

  // ─── Geometry helpers ────────────────────────────────────────────────────────
  function lerp(a, b, t) { return a + (b - a) * t; }

  function dist(a, b) { return sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2); }

  /** Check if two bounding-boxes overlap */
  function overlaps(a, b) {
    return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  }

  /** Is this cursor DOM element actually visible and inside the editor area? */
  function isCursorValid(cursor) {
    const visible = cursor.checkVisibility({ visibilityProperty: true, contentVisibilityAuto: true });
    if (!visible) return false;

    const bbox = cursor.getBoundingClientRect();
    const editor = cursor.closest(".monaco-editor");
    if (!editor) return false;

    const editorBox = editor.getBoundingClientRect();
    if (!overlaps(bbox, editorBox)) return false;

    // Don't draw over the minimap
    const minimap = editor.querySelector(".minimap");
    if (minimap && overlaps(bbox, minimap.getBoundingClientRect())) return false;

    return true;
  }

  // ─── Polygon construction for the smear shape ───────────────────────────────

  /** Sort points in clockwise order around their centroid */
  function orderPoints(points) {
    const cx = points.reduce((s, p) => s + p.x, 0) / points.length;
    const cy = points.reduce((s, p) => s + p.y, 0) / points.length;
    return points.sort((a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx));
  }

  /** Get the two points from \`candidates\` farthest from \`center\` */
  function farthestPair(center, candidates) {
    const sorted = candidates
      .map((p) => ({ p, d: dist(center, p) }))
      .sort((a, b) => b.d - a.d);
    return [sorted[0].p, sorted[1].p];
  }

  /**
   * Build the 4-point polygon connecting the tip rectangle and the tail rectangle.
   */
  function buildSmearPoly(tipRect, tailRect) {
    const tipCenter  = { x: (tipRect[0].x + tipRect[2].x) / 2,  y: (tipRect[0].y + tipRect[2].y) / 2 };
    const tailCenter = { x: (tailRect[0].x + tailRect[2].x) / 2, y: (tailRect[0].y + tailRect[2].y) / 2 };
    const fromTip  = farthestPair(tipCenter, tailRect);
    const fromTail = farthestPair(tailCenter, tipRect);
    return orderPoints([...fromTip, ...fromTail]);
  }

  /** Direction unit vector from a to b */
  function direction(aRect, bRect) {
    const ca = { x: (aRect[0].x + aRect[2].x) / 2, y: (aRect[0].y + aRect[2].y) / 2 };
    const cb = { x: (bRect[0].x + bRect[2].x) / 2, y: (bRect[0].y + bRect[2].y) / 2 };
    const dx = cb.x - ca.x, dy = cb.y - ca.y;
    const len = sqrt(dx * dx + dy * dy);
    return len === 0 ? { x: 0, y: 0 } : { x: dx / len, y: dy / len };
  }

  /** Make a rectangle as 4 corner points, optionally inset */
  function makeRect(x, y, w, h, sx = 0, sy = 0) {
    return [
      { x: x + sx,     y: y + sy },
      { x: x + w - sx, y: y + sy },
      { x: x + w - sx, y: y + h - sy },
      { x: x + sx,     y: y + h - sy },
    ];
  }

  // ─── Particle system with GPU-optimized sprite rendering ───────────────────
  const particles = [];

  const PARTICLE_SHAPES = [
    "spark",      // small angled line — like a spark flying off metal
    "chevron",    // tiny V/arrow — shows direction of impact
    "shard",      // elongated diamond/crystal fragment
    "bolt",       // tiny lightning-bolt zig-zag
    "streak",     // motion-blur dash
    "dot",        // classic tiny circle for fill
  ];

  // Pre-rendered sprite cache for GPU-accelerated particle rendering
  const spriteCache = new Map();
  const SPRITE_SIZE = 32; // Base size for sprite textures

  function randomBetween(a, b) { return a + Math.random() * (b - a); }
  function randomPick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  /** Create optimized sprite texture for a particle shape */
  function createSpriteTexture(shape, color) {
    const key = \`\${shape}-\${color}\`;
    if (spriteCache.has(key)) return spriteCache.get(key);

    const canvas = document.createElement('canvas');
    const size = SPRITE_SIZE;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    
    // Enable GPU acceleration hints
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    
    const cx = size / 2;
    const cy = size / 2;
    const s = size * 0.25; // Scale factor for shapes
    
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(0.5, s * 0.35);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    switch (shape) {
      case "spark": {
        const len = s * 2.5;
        ctx.beginPath();
        ctx.moveTo(cx - len, cy);
        ctx.lineTo(cx + len, cy);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy, s * 0.35, 0, PI * 2);
        ctx.fill();
        break;
      }
      case "chevron": {
        const arm = s * 2;
        ctx.beginPath();
        ctx.moveTo(cx - arm, cy - arm * 0.55);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx - arm, cy + arm * 0.55);
        ctx.stroke();
        break;
      }
      case "shard": {
        const lx = s * 2.2, ly = s * 0.7;
        ctx.beginPath();
        ctx.moveTo(cx - lx, cy);
        ctx.lineTo(cx, cy - ly);
        ctx.lineTo(cx + lx, cy);
        ctx.lineTo(cx, cy + ly);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case "bolt": {
        const u = s * 1.2;
        ctx.beginPath();
        ctx.moveTo(cx - u * 2, cy - u);
        ctx.lineTo(cx - u * 0.3, cy - u * 0.15);
        ctx.lineTo(cx - u * 0.8, cy + u * 0.5);
        ctx.lineTo(cx + u * 1.5, cy - u * 0.3);
        ctx.stroke();
        break;
      }
      case "streak": {
        const half = s * 3;
        ctx.beginPath();
        ctx.moveTo(cx - half, cy);
        ctx.quadraticCurveTo(cx, cy - s * 0.5, cx + half, cy);
        ctx.quadraticCurveTo(cx, cy + s * 0.5, cx - half, cy);
        ctx.fill();
        break;
      }
      case "dot":
      default: {
        ctx.beginPath();
        ctx.arc(cx, cy, s * 0.6, 0, PI * 2);
        ctx.fill();
        break;
      }
    }

    spriteCache.set(key, canvas);
    return canvas;
  }

  /**
   * Spawn a burst of particles at \`origin\`, scattered away from the movement
   * direction so they look like impact debris.
   */
  function spawnParticles(origin, moveDir, color, cursorH) {
    if (!PARTICLES_ENABLED) return;
    const count = PARTICLE_COUNT + Math.floor(Math.random() * 4) - 2;
    for (let i = 0; i < count; i++) {
      const spread = randomBetween(-PI * 0.65, PI * 0.65);
      const baseAngle = Math.atan2(-moveDir.y, -moveDir.x);
      const angle = baseAngle + spread;
      const speed = randomBetween(PARTICLE_SPEED_MIN, PARTICLE_SPEED_MAX);
      const size  = randomBetween(PARTICLE_SIZE_MIN, PARTICLE_SIZE_MAX);
      const life  = PARTICLE_LIFETIME * randomBetween(0.5, 1.0);
      const shape = randomPick(PARTICLE_SHAPES);

      particles.push({
        x: origin.x + randomBetween(-2, 2),
        y: origin.y + randomBetween(-cursorH * 0.3, cursorH * 0.3),
        vx: cos(angle) * speed,
        vy: sin(angle) * speed,
        size,
        life,
        maxLife: life,
        rotation: angle + randomBetween(-0.5, 0.5),
        spin: randomBetween(-8, 8),
        shape,
        color,
        sprite: createSpriteTexture(shape, color), // Pre-create sprite
      });
    }
  }

  /** Advance physics for all living particles */
  function updateParticles(deltaSec) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= deltaSec * 1000;
      if (p.life <= 0) { particles.splice(i, 1); continue; }

      p.vy += PARTICLE_GRAVITY * deltaSec;
      p.vx *= PARTICLE_FRICTION;
      p.vy *= PARTICLE_FRICTION;
      p.x  += p.vx * deltaSec;
      p.y  += p.vy * deltaSec;
      p.rotation += p.spin * deltaSec;
    }
  }

  /** GPU-optimized batch sprite rendering - replaces per-particle shape drawing */
  function drawParticles(ctx) {
    if (particles.length === 0) return;
    
    // Group particles by sprite for batching (reduces texture switches)
    const batches = new Map();
    
    for (const p of particles) {
      const t = p.life / p.maxLife;
      const alpha = t < 0.3 ? t / 0.3 : 1;
      const scale = (0.5 + 0.5 * t) * p.size / (SPRITE_SIZE * 0.25);
      
      const key = p.sprite;
      if (!batches.has(key)) batches.set(key, []);
      batches.get(key).push({ p, alpha, scale });
    }
    
    // Render each batch with minimal context switches
    for (const [sprite, batch] of batches) {
      for (const { p, alpha, scale } of batch) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = alpha;
        
        const size = SPRITE_SIZE * scale;
        ctx.drawImage(sprite, -size/2, -size/2, size, size);
        
        ctx.restore();
      }
    }
  }

  // ─── Impact emitters (sustained particle sources) ───────────────────────────
  const emitters = [];

  function spawnEmitter(origin, moveDir, color, cursorH) {
    if (!PARTICLES_ENABLED) return;
    emitters.push({
      x: origin.x,
      y: origin.y,
      dirX: moveDir.x,
      dirY: moveDir.y,
      color,
      cursorH,
      life: EMITTER_DURATION,
      maxLife: EMITTER_DURATION,
      accumulator: 0,
    });
  }

  function updateEmitters(deltaSec, deltaMs) {
    for (let i = emitters.length - 1; i >= 0; i--) {
      const e = emitters[i];
      e.life -= deltaMs;
      if (e.life <= 0) { emitters.splice(i, 1); continue; }

      const t = e.life / e.maxLife;
      const currentRate = EMITTER_RATE * t * t;
      e.accumulator += currentRate * deltaSec;

      while (e.accumulator >= 1) {
        e.accumulator -= 1;

        const angle = randomBetween(-PI, PI);
        const upBias = -abs(sin(angle)) * 0.5;
        const speed = randomBetween(PARTICLE_SPEED_MIN, PARTICLE_SPEED_MAX) * EMITTER_SPEED_MULT;
        const size  = randomBetween(PARTICLE_SIZE_MIN, PARTICLE_SIZE_MAX) * (0.6 + 0.4 * t);
        const life  = PARTICLE_LIFETIME * randomBetween(0.3, 0.8);

        particles.push({
          x: e.x + randomBetween(-3, 3),
          y: e.y + randomBetween(-e.cursorH * 0.4, e.cursorH * 0.4),
          vx: cos(angle) * speed,
          vy: sin(angle) * speed + upBias * speed,
          size,
          life,
          maxLife: life,
          rotation: angle,
          spin: randomBetween(-10, 10),
          shape: randomPick(PARTICLE_SHAPES),
          color: e.color,
          sprite: createSpriteTexture(randomPick(PARTICLE_SHAPES), e.color),
        });
      }
    }
  }

  // ─── Screen shake system ─────────────────────────────────────────────────────
  let shakeLife = 0;
  let shakeMaxLife = 0;
  let shakeDirX = 0;
  let shakeDirY = 0;

  function triggerScreenShake(moveDir) {
    if (!SHAKE_ENABLED) return;
    shakeLife    = SHAKE_DURATION;
    shakeMaxLife = SHAKE_DURATION;
    shakeDirX = -moveDir.y;
    shakeDirY =  moveDir.x;
  }

  function applyScreenShake(deltaMs) {
    const editor = document.querySelector(".editor-instance");
    if (!editor) return;

    if (shakeLife <= 0) {
      if (editor.style.transform) {
        editor.style.transform = "";
      }
      return;
    }

    shakeLife -= deltaMs;
    const t = Math.max(0, shakeLife / shakeMaxLife);

    const freq  = 35;
    const phase = (1 - t) * freq;
    const amp   = SHAKE_INTENSITY * t * t;
    const dx = shakeDirX * amp * sin(phase);
    const dy = shakeDirY * amp * sin(phase * 1.3);

    editor.style.transform = \`translate(\${dx.toFixed(1)}px, \${dy.toFixed(1)}px)\`;
  }

  // ─── Dust/debris particles (same shapes as impact particles) ────────────────
  const dustParticles = [];

  function spawnDust(origin, moveDir, cursorH, color) {
    if (!DUST_ENABLED) return;
    for (let i = 0; i < DUST_COUNT; i++) {
      const angle = randomBetween(0, PI * 2);
      const speed = randomBetween(8, 35);
      const size  = randomBetween(PARTICLE_SIZE_MIN * 0.6, PARTICLE_SIZE_MAX * 0.7);
      const life  = DUST_LIFETIME * randomBetween(0.5, 1.0);
      const shape = randomPick(PARTICLE_SHAPES);

      dustParticles.push({
        x: origin.x + randomBetween(-cursorH * 0.6, cursorH * 0.6),
        y: origin.y + randomBetween(-cursorH * 0.4, cursorH * 0.4),
        vx: cos(angle) * speed,
        vy: sin(angle) * speed - randomBetween(3, 12),
        size,
        life,
        maxLife: life,
        rotation: angle + randomBetween(-0.5, 0.5),
        spin: randomBetween(-4, 4),
        shape,
        color,
        sprite: createSpriteTexture(shape, color),
      });
    }
  }

  function updateDust(deltaSec) {
    for (let i = dustParticles.length - 1; i >= 0; i--) {
      const d = dustParticles[i];
      d.life -= deltaSec * 1000;
      if (d.life <= 0) { dustParticles.splice(i, 1); continue; }

      d.vx *= 0.97;
      d.vy *= 0.97;
      d.vy += 15 * deltaSec; // very gentle gravity
      d.x  += d.vx * deltaSec;
      d.y  += d.vy * deltaSec;
      d.rotation += d.spin * deltaSec;
    }
  }

  function drawDust(ctx) {
    if (dustParticles.length === 0) return;
    
    // Same GPU-optimized batch rendering for dust
    const batches = new Map();
    
    for (const d of dustParticles) {
      const t = d.life / d.maxLife;
      const alpha = (t < 0.3 ? t / 0.3 : 1) * 0.65;
      const scale = (0.4 + 0.6 * t) * d.size / (SPRITE_SIZE * 0.25);
      
      const key = d.sprite;
      if (!batches.has(key)) batches.set(key, []);
      batches.get(key).push({ d, alpha, scale });
    }
    
    for (const [sprite, batch] of batches) {
      for (const { d, alpha, scale } of batch) {
        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.rotate(d.rotation);
        ctx.globalAlpha = alpha;
        
        const size = SPRITE_SIZE * scale;
        ctx.drawImage(sprite, -size/2, -size/2, size, size);
        
        ctx.restore();
      }
    }
  }


  // ─── Cursor state tracking ──────────────────────────────────────────────────
  const activeCursors = new WeakMap();

  function getEditorScroll(cursorEl) {
    const editor = cursorEl.closest(".monaco-editor");
    if (!editor) return { top: 0, left: 0 };
    const scrollEl = editor.querySelector(".monaco-scrollable-element");
    if (!scrollEl) return { top: 0, left: 0 };
    return { top: scrollEl.scrollTop || 0, left: scrollEl.scrollLeft || 0 };
  }

  function syncCursor(cursorEl) {
    cursorEl.style.backgroundColor = "transparent";

    const cp = cursorEl.getBoundingClientRect();
    let c = activeCursors.get(cursorEl) || {};
    const isNew = !activeCursors.has(cursorEl);

    const scroll = getEditorScroll(cursorEl);
    c.scroll = c.scroll || { ...scroll };
    const scrollDelta = {
      top: scroll.top - c.scroll.top,
      left: scroll.left - c.scroll.left,
    };
    c.scroll = { ...scroll };

    c.pos      = { x: cp.left, y: cp.top };
    c.size     = { x: cursorEl.offsetWidth, y: cursorEl.offsetHeight };

    const wb = document.querySelector("body > .monaco-workbench");
    const style = wb ? getComputedStyle(wb) : null;
    c.bgColor  = (TRAIL_COLOR && TRAIL_COLOR !== "")
      ? TRAIL_COLOR
      : (style ? style.getPropertyValue("--vscode-editorCursor-foreground").trim() : "#FFFFFF");
    c.fgColor  = style ? style.getPropertyValue("--vscode-editorCursor-background").trim() : "#000000";

    c.smear      = c.smear      || { ...c.pos };
    c.src        = c.src        || { ...c.pos };
    c.time       = c.time       ?? 0;
    c.els        = c.els        || [];
    c.blinkDelay = c.blinkDelay ?? 0;
    c.blinkTime  = c.blinkTime  ?? 0;
    c.hasSel     = false;

    if (!c.els.includes(cursorEl)) c.els.push(cursorEl);

    if (!globalInitialized) {
      globalInitialized = true;
      globalLastPos = { ...c.pos };
      c.lastPos = { ...c.pos };
      activeCursors.set(cursorEl, c);
      return;
    }

    if (isNew && globalLastPos) {
      c.lastPos = { ...globalLastPos };
    } else {
      c.lastPos = c.lastPos || { ...c.pos };
    }

    const rawDelta = { x: cp.left - c.lastPos.x, y: cp.top - c.lastPos.y };
    const contentDelta = {
      x: rawDelta.x + scrollDelta.left,
      y: rawDelta.y + scrollDelta.top,
    };
    const cursorMoved = Math.abs(contentDelta.x) > 0.5 || Math.abs(contentDelta.y) > 0.5;

    if (c.lastPos.x !== cp.left || c.lastPos.y !== cp.top) {
      c.blinkDelay = BLINK_DELAY;

      const valid = isCursorValid(cursorEl);

      if (valid && cursorMoved) {
        c.time  = ANIMATION_DURATION;
        c.smear = { ...c.lastPos };
        c.src   = { ...c.lastPos };

        const moveDist = dist(c.lastPos, c.pos);
        if (PARTICLES_ENABLED && moveDist > PARTICLE_DISTANCE_THRESHOLD) {
          const particleColor = (PARTICLE_COLOR && PARTICLE_COLOR !== "") ? PARTICLE_COLOR : c.bgColor;
          const moveDir = {
            x: (c.pos.x - c.lastPos.x) / moveDist,
            y: (c.pos.y - c.lastPos.y) / moveDist,
          };
          const impactPt = {
            x: c.pos.x + c.size.x / 2,
            y: c.pos.y + c.size.y / 2,
          };
          spawnParticles(impactPt, moveDir, particleColor, c.size.y);

          // High-impact effects → sustained emitter + shake + dust debris
          if (moveDist > EMITTER_DISTANCE_THRESHOLD) {
            spawnEmitter(impactPt, moveDir, particleColor, c.size.y);
            triggerScreenShake(moveDir);
            spawnDust(impactPt, moveDir, c.size.y, particleColor);
          }
        }
      } else {
        c.time  = 0;
        c.smear = { ...c.pos };
        c.src   = { ...c.pos };
      }

      c.lastPos = { ...c.pos };
      globalLastPos = { ...c.pos };
    }

    activeCursors.set(cursorEl, c);
  }

  // ─── Smear calculation ──────────────────────────────────────────────────────

  function computeSmear(c, delta) {
    c.time = Math.max(c.time - delta, 0);
    const pct = c.time / ANIMATION_DURATION;

    const w = c.size.x, h = c.size.y;
    const dx = c.src.x - c.pos.x, dy = c.src.y - c.pos.y;
    const distance = Math.max(dist(c.src, c.pos), 1);

    let points = makeRect(c.pos.x, c.pos.y, w, h);

    if (distance > 1) {
      const t = ease(1 - pct);

      const clampedDx = Math.min(MAX_TRAIL_LENGTH, distance) * dx / distance;
      const clampedDy = Math.min(MAX_TRAIL_LENGTH, distance) * dy / distance;

      c.src   = { x: c.pos.x + clampedDx, y: c.pos.y + clampedDy };
      c.smear = { x: lerp(c.src.x, c.pos.x, t), y: lerp(c.src.y, c.pos.y, t) };

      let tip  = makeRect(c.pos.x, c.pos.y, w, h);
      let tail = makeRect(c.smear.x, c.smear.y, w, h);
      const dir = direction(tail, tip);

      const perpX = abs(dir.y);
      const perpY = abs(dir.x);

      const baseTail = 1 - TAIL_SHRINK;
      const tailSX = lerp(w / 2 * baseTail * Math.max(perpX, 0.25), 0, t);
      const tailSY = lerp(h / 2 * baseTail * Math.max(perpY, 0.25), 0, t);

      const baseTip = 1 - TIP_SHRINK;
      const tipSX = lerp(w / 2 * baseTip * Math.max(perpX, 0.08), 0, t);
      const tipSY = lerp(h / 2 * baseTip * Math.max(perpY, 0.08), 0, t);

      tip  = makeRect(c.pos.x, c.pos.y, w, h, tipSX, tipSY);
      tail = makeRect(c.smear.x, c.smear.y, w, h, tailSX, tailSY);
      points = buildSmearPoly(tip, tail);

      if (t >= 1) {
        c.src   = { ...c.pos };
        c.smear = { ...c.pos };
      }
    }

    return points;
  }

  // ─── Rendering ──────────────────────────────────────────────────────────────

  function drawCursor(c, ctx, charContainer, delta, cursorEl) {
    if (DISABLE_WHEN_SEL && c.hasSel) {
      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      charContainer.innerHTML = "";
      return;
    }

    c.blinkDelay -= delta;
    if (c.blinkDelay < 0) {
      c.blinkTime += delta;
    } else {
      c.blinkTime = 0;
    }

    const points = computeSmear(c, delta);

    let opacity = 1.0;
    if (BLINK_ENABLED && c.time === 0) {
      const M = c.blinkTime % BLINK_INTERVAL;
      const t = (2 / BLINK_INTERVAL) * abs(M - BLINK_INTERVAL / 2);
      opacity = blinkEase(t);
    }

    ctx.save();

    if (GLOW_ENABLED) {
      const glowCol = (GLOW_COLOR && GLOW_COLOR !== "")
        ? GLOW_COLOR
        : c.bgColor;
      ctx.shadowColor = glowCol;
      ctx.shadowBlur  = GLOW_RADIUS;
    }

    ctx.fillStyle   = c.bgColor;
    ctx.globalAlpha = opacity;

    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    c.els.forEach((el) => {
      if (!el.parentNode) return;
      if (!el.parentNode.classList.contains("cursor-block-style")) return;

      const clone = el.cloneNode(true);
      clone.style.left     = c.pos.x + "px";
      clone.style.top      = c.pos.y + "px";
      clone.style.position = "fixed";
      clone.style.zIndex   = 2;
      clone.style.color    = c.fgColor;
      clone.style.opacity  = opacity;
      clone.style.backgroundColor = "transparent";
      charContainer.appendChild(clone);

      // Hide the original cursor block so the overlay doesn't double-render.
      el.style.opacity = 0;
      el.style.backgroundColor = "transparent";
      el.style.color = "transparent";
    });
  }

  // ─── DOM element creation with GPU optimization hints ──────────────────────

  function ensureElements(editor) {
    const grid = document.querySelector(".monaco-grid-view");
    if (!grid) return null;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const dpr = window.devicePixelRatio || 1;

    let canvas = grid.querySelector(".neovide-smear-canvas");
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.className       = "neovide-smear-canvas";
      canvas.style.position  = "fixed";
      canvas.style.pointerEvents = "none";
      canvas.style.top       = "0";
      canvas.style.left      = "0";
      canvas.style.zIndex    = "1";
      // GPU acceleration hints
      canvas.style.willChange = "transform";
      canvas.style.transform = "translateZ(0)"; // Force hardware acceleration
      grid.insertBefore(canvas, grid.firstChild);
    }

    canvas.width  = vw * dpr;
    canvas.height = vh * dpr;
    canvas.style.width  = vw + "px";
    canvas.style.height = vh + "px";

    const ctx = canvas.getContext("2d", { 
      alpha: true, 
      desynchronized: true, // Enable GPU optimization
      willReadFrequently: false // Optimize for GPU drawing
    });
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    
    // GPU-friendly rendering hints
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    
    ctx.clearRect(0, 0, vw, vh);

    let charCtr = document.querySelector(".neovide-smear-chars");
    if (!charCtr) {
      charCtr = document.createElement("div");
      charCtr.className       = "neovide-smear-chars";
      charCtr.style.position  = "fixed";
      charCtr.style.pointerEvents = "none";
      charCtr.style.top       = "0";
      charCtr.style.left      = "0";
      charCtr.style.zIndex    = "2";
      charCtr.style.willChange = "transform";
      document.body.appendChild(charCtr);
    }
    charCtr.innerHTML = "";

    return { ctx, charCtr };
  }

  // ─── Memory management for sprite cache ─────────────────────────────────────
  
  function cleanupSpriteCache() {
    // Clean up unused sprites when cache gets too large
    if (spriteCache.size > 50) {
      console.log('[neovide-smear-cursor] Cleaning sprite cache');
      spriteCache.clear();
    }
  }

  // ─── Main animation loop with GPU optimization ─────────────────────────────

  const raf = requestAnimationFrame || ((cb) => setTimeout(cb, 1000 / 60));
  let lastStamp = 0;
  let frameCount = 0; // For periodic cleanup

  function step(stamp) {
    const delta = stamp - lastStamp;
    lastStamp = stamp;
    frameCount++;

    try {
      const editor = document.querySelector(".part.editor");
      if (!editor) { raf(step); return; }

      const els = ensureElements(editor);
      if (!els) { raf(step); return; }

      const { ctx, charCtr } = els;
      const hasSel = document.querySelectorAll(".selected-text").length > 0;
      const cursors = Array.from(editor.getElementsByClassName("cursor"));

      if (cursors.length === 0) { raf(step); return; }

      cursors.forEach((cur) => syncCursor(cur));

      cursors.forEach((cur) => {
        const c = activeCursors.get(cur);
        if (!c) return;

        c.hasSel = hasSel;

        c.els = c.els.filter((el) => el.isConnected);
        if (c.els.length === 0) {
          activeCursors.delete(cur);
          return;
        }

        drawCursor(c, ctx, charCtr, delta, cur);
      });

      // ── Particles, Emitters & Effects ──
      const deltaSec = delta / 1000;
      updateEmitters(deltaSec, delta);
      updateParticles(deltaSec);
      drawParticles(ctx);
      updateDust(deltaSec);
      drawDust(ctx);
      applyScreenShake(delta);
      
      // Periodic cleanup every ~5 seconds at 60fps
      if (frameCount % 300 === 0) {
        cleanupSpriteCache();
      }
    } catch (err) {
      console.warn("[neovide-smear-cursor]", err);
    }

    raf(step);
  }

  raf(step);
})();`;
    
    fs.writeFileSync(scriptPath, script);
    return scriptPath;
  };

  // Cross-platform Custom CSS and JS Loader integration
  const updateCustomCSS = async (enable) => {
    try {
      const config = vscode.workspace.getConfiguration();
      let imports = config.get('vscode_custom_css.imports', []);
      
      // Ensure imports is an array
      if (!Array.isArray(imports)) {
        imports = [];
      }
      
      // Cross-platform file URI - normalize path separators and handle spaces
      const normalizedPath = scriptPath.replace(/\\/g, '/');
      let scriptUri;
      
      if (os.platform() === 'win32') {
        // Windows: file:///C:/path/to/file
        scriptUri = `file:///${normalizedPath}`;
      } else {
        // Unix-like: file:///path/to/file  
        scriptUri = `file://${normalizedPath}`;
      }
      
      // Remove any existing entries for this script (handle old paths)
      imports = imports.filter(uri => !uri.includes('action-cursor-inject.js'));
      
      if (enable) {
        imports.push(scriptUri);
      }
      
      await config.update('vscode_custom_css.imports', imports, vscode.ConfigurationTarget.Global);
      console.log(`[action-cursor] Custom CSS imports updated: ${enable ? 'enabled' : 'disabled'}`);
      
    } catch (error) {
      console.error('[action-cursor] Failed to update Custom CSS imports:', error);
      vscode.window.showErrorMessage(`Failed to update Action Cursor imports: ${error.message}`);
    }
  };

  const enableCmd = vscode.commands.registerCommand('action-cursor.enable', async () => {
    try {
      generateScript();
      await updateCustomCSS(true);
      
      // Check if Custom CSS and JS Loader is installed
      const customCSSExtension = vscode.extensions.getExtension('be5invis.vscode-custom-css');
      
      if (!customCSSExtension) {
        const install = await vscode.window.showWarningMessage(
          'Custom CSS and JS Loader extension is required but not installed.',
          'Install Extension', 'Cancel'
        );
        if (install === 'Install Extension') {
          vscode.env.openExternal(vscode.Uri.parse('https://marketplace.visualstudio.com/items?itemName=be5invis.vscode-custom-css'));
        }
        return;
      }
      
      const action = await vscode.window.showInformationMessage(
        'Action Cursor enabled! Now reload Custom CSS and restart VS Code.',
        'Reload Custom CSS', 'Manual Steps'
      );
      
      if (action === 'Reload Custom CSS') {
        // Try multiple possible command names for Custom CSS Loader
        const commands = [
          'extension.updateCustomCSS',
          'custom-css.enable', 
          'vscode-custom-css.reload',
          'be5invis.vscode-custom-css.reload'
        ];
        
        let commandExecuted = false;
        for (const cmd of commands) {
          try {
            await vscode.commands.executeCommand(cmd);
            commandExecuted = true;
            break;
          } catch (e) {
            // Try next command
          }
        }
        
        if (!commandExecuted) {
          vscode.window.showInformationMessage(
            'Please run "Custom CSS and JS: Reload" from Command Palette and restart VS Code.'
          );
        }
      } else if (action === 'Manual Steps') {
        vscode.window.showInformationMessage(
          'Manual steps: 1) Run "Custom CSS and JS: Reload" 2) Restart VS Code'
        );
      }
    } catch (error) {
      vscode.window.showErrorMessage(`Failed to enable Action Cursor: ${error.message}`);
    }
  });

  const disableCmd = vscode.commands.registerCommand('action-cursor.disable', async () => {
    try {
      await updateCustomCSS(false);
      
      if (fs.existsSync(scriptPath)) {
        fs.unlinkSync(scriptPath);
        console.log('[action-cursor] Script file deleted');
      }
      
      vscode.window.showInformationMessage(
        'Action Cursor disabled. Please reload Custom CSS and restart VS Code.',
        'Got it'
      );
    } catch (error) {
      vscode.window.showErrorMessage(`Failed to disable Action Cursor: ${error.message}`);
    }
  });

  context.subscriptions.push(enableCmd, disableCmd);
  
  // Auto-enable on first activation if script doesn't exist
  if (!fs.existsSync(scriptPath)) {
    // Delay auto-enable to let VS Code fully load
    setTimeout(() => {
      vscode.commands.executeCommand('action-cursor.enable');
    }, 1000);
  }
  
  // Watch for settings changes and regenerate script
  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration(async (event) => {
      if (event.affectsConfiguration('actionCursor')) {
        // Regenerate script with new settings if already enabled
        if (fs.existsSync(scriptPath)) {
          generateScript();
          vscode.window.showInformationMessage(
            'Action Cursor settings updated. Reload Custom CSS to apply changes.',
            'Reload'
          ).then(async (action) => {
            if (action === 'Reload') {
              try {
                await vscode.commands.executeCommand('extension.updateCustomCSS');
              } catch (e) {
                vscode.window.showInformationMessage(
                  'Please run \"Custom CSS and JS: Reload\" manually from Command Palette.'
                );
              }
            }
          });
        }
      }
    })
  );
}

function deactivate() {}

module.exports = { activate, deactivate };
