import React, { useEffect, useRef } from 'react';
import type { ProjectItem } from '../data/portfolio';
import { playBoop, playMorph } from '../utils/zineAudio';

export type AsciiMode = 'idle' | ProjectItem['id'];
export type EyeMood = 'normal' | 'cool' | 'starry' | 'happy';

interface ProceduralAsciiStageProps {
  mode: AsciiMode;
  mood?: EyeMood;
  boopTrigger?: number;
  onResetIdle?: () => void;
  onOpenProject?: () => void;
  onBoop?: () => void;
  onReady?: () => void;
}

const ASCII_RAMP = ' .,:;i1tfLCG08@#';
const MORPH_GLYPHS = '*+~=:;/%#@';
const MORPH_DURATION_MS = 1020;
const REDUCED_MORPH_DURATION_MS = 260;
const MORPH_COLLAPSE_END = 0.37;
const MORPH_HOLD_END = 0.55;

const BLINK_CLOSE_MS = 115;
const BLINK_HOLD_MS = 65;
const BLINK_OPEN_MS = 180;
const BLINK_MIN_INTERVAL_MS = 2600;
const BLINK_MAX_INTERVAL_MS = 5200;
const DOUBLE_BLINK_GAP_MS = 175;
const DOUBLE_BLINK_CHANCE = 0.18;

const clamp = (v: number, min: number, max: number) =>
  v < min ? min : v > max ? max : v;

const easeInQuad = (t: number) => t * t;

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/**
 * Real-Time Procedural Cartoon-to-ASCII Renderer with liquid spatial warp & glyph morph transitions.
 * - idle: ONLY two huge, super-expressive googly eyes (independent jiggle physics,
 *         cursor tracking, speed-reactive widen, blinking, and happy boop squint).
 * - projects: Live shaded procedural cartoons for Voice AI, Discord Music, and Multiagent YouTube.
 */
export const ProceduralAsciiStage: React.FC<ProceduralAsciiStageProps> = ({
  mode,
  mood = 'normal',
  boopTrigger = 0,
  onResetIdle,
  onOpenProject,
  onBoop,
  onReady,
}) => {
  const displayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const onReadyRef = useRef(onReady);
  const hasSignaledReadyRef = useRef(false);
  onReadyRef.current = onReady;
  const moodRef = useRef<EyeMood>(mood);
  moodRef.current = mood;
  const dizzyUntilRef = useRef(0);
  const whipEnergyRef = useRef(0);
  const morphRef = useRef<{
    fromMode: AsciiMode;
    toMode: AsciiMode;
    startTime: number;
    duration: number;
    active: boolean;
    swirlDir: 1 | -1;
    frozenFrom: Uint8ClampedArray | null;
  }>({
    fromMode: mode,
    toMode: mode,
    startTime: 0,
    duration: MORPH_DURATION_MS,
    active: false,
    swirlDir: 1,
    frozenFrom: null,
  });
  const lastBlendedRef = useRef<Uint8ClampedArray | null>(null);
  const pointerRef = useRef({
    nx: 0,
    ny: 0,
    // Independent spring states for left & right googly pupils!
    lx: 0,
    ly: 0,
    rx: 0,
    ry: 0,
    speed: 0,
    lastX: 0,
    lastY: 0,
  });
  const boopUntilRef = useRef(0);
  const blinkRef = useRef<{
    phase: 'open' | 'closing' | 'hold' | 'opening';
    phaseStart: number;
    nextBlinkAt: number;
    doubleBlinkPending: boolean;
  }>({
    phase: 'open',
    phaseStart: 0,
    nextBlinkAt: 0,
    doubleBlinkPending: false,
  });

  useEffect(() => {
    if (boopTrigger > 0) {
      boopUntilRef.current = performance.now() + 1050;
      playBoop();
    }
  }, [boopTrigger]);

  useEffect(() => {
    const m = morphRef.current;
    if (mode === m.toMode) return;
    playMorph();

    const now = performance.now();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = reducedMotion ? REDUCED_MORPH_DURATION_MS : MORPH_DURATION_MS;
    const rawP = m.active ? clamp((now - m.startTime) / m.duration, 0, 1) : 1;

    if (m.active && rawP < 0.98) {
      if (!reducedMotion && rawP <= MORPH_HOLD_END) {
        // Still collapsing into or resting inside the orb: just retarget what it opens into!
        m.toMode = mode;
        m.active = true;
        return;
      }

      if (!reducedMotion && rawP > MORPH_HOLD_END) {
        // Already blooming open: freeze current frame and smoothly pull back into the orb
        const bloomU = clamp(
          (rawP - MORPH_HOLD_END) / (1 - MORPH_HOLD_END),
          0,
          1,
        );
        const startRawP = (1 - bloomU) * MORPH_COLLAPSE_END;
        m.frozenFrom = lastBlendedRef.current
          ? new Uint8ClampedArray(lastBlendedRef.current)
          : null;
        m.fromMode = m.toMode;
        m.toMode = mode;
        m.swirlDir = m.swirlDir === 1 ? -1 : 1;
        m.duration = duration;
        m.startTime = now - startRawP * duration;
        m.active = true;
        return;
      }

      // Reduced-motion mid-transition interruption
      m.frozenFrom = lastBlendedRef.current
        ? new Uint8ClampedArray(lastBlendedRef.current)
        : null;
      m.fromMode = m.toMode;
      m.toMode = mode;
      m.swirlDir = m.swirlDir === 1 ? -1 : 1;
      m.duration = duration;
      m.startTime = now;
      m.active = true;
    } else {
      m.frozenFrom = null;
      m.fromMode = m.toMode;
      m.toMode = mode;
      m.swirlDir = m.swirlDir === 1 ? -1 : 1;
      m.duration = duration;
      m.startTime = now;
      m.active = true;
    }
  }, [mode]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const p = pointerRef.current;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      const vel = Math.hypot(nx - p.lastX, ny - p.lastY);
      p.speed = Math.min(1, p.speed + vel * 2.2);
      if (vel > 0.14) {
        whipEnergyRef.current = Math.min(2.6, whipEnergyRef.current + vel * 1.4);
        if (whipEnergyRef.current > 2.25) {
          dizzyUntilRef.current = performance.now() + 1650;
          whipEnergyRef.current = 0;
        }
      }
      p.lastX = nx;
      p.lastY = ny;
      p.nx = nx;
      p.ny = ny;
    };
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useEffect(() => {
    const outCanvas = displayCanvasRef.current;
    if (!outCanvas) return;
    const outCtx = outCanvas.getContext('2d');
    if (!outCtx) return;

    const COLS = 66;
    const ROWS = 34;
    const toCanvas = document.createElement('canvas');
    toCanvas.width = COLS;
    toCanvas.height = ROWS;
    const toCtx = toCanvas.getContext('2d', { willReadFrequently: true });
    if (!toCtx) return;

    const fromCanvas = document.createElement('canvas');
    fromCanvas.width = COLS;
    fromCanvas.height = ROWS;
    const fromCtx = fromCanvas.getContext('2d', { willReadFrequently: true });
    if (!fromCtx) return;

    const orbCanvas = document.createElement('canvas');
    orbCanvas.width = COLS;
    orbCanvas.height = ROWS;
    const orbCtx = orbCanvas.getContext('2d', { willReadFrequently: true });
    if (!orbCtx) return;

    const blendedBuf = new Uint8ClampedArray(COLS * ROWS * 4);
    lastBlendedRef.current = blendedBuf;

    let rafId = 0;
    let time = 0;
    let lastFrameNow = performance.now();

    const resize = () => {
      const rect = outCanvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      outCanvas.width = Math.max(1, Math.floor(rect.width * dpr));
      outCanvas.height = Math.max(1, Math.floor(rect.height * dpr));
      outCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const obs = new ResizeObserver(resize);
    obs.observe(outCanvas);

    const updatePointerPhysics = (dt: number) => {
      const p = pointerRef.current;
      const frameScale = dt * 60;
      const kLeft = 1 - Math.pow(1 - 0.14, frameScale);
      const kRight = 1 - Math.pow(1 - 0.085, frameScale);
      // Slightly different spring speeds for playful googly-eye lag
      p.lx += (p.nx - p.lx) * kLeft;
      p.ly += (p.ny - p.ly) * kLeft;
      p.rx += (p.nx - p.rx) * kRight;
      p.ry += (p.ny - p.ry) * kRight;
      p.speed *= Math.pow(0.92, frameScale);
      whipEnergyRef.current *= Math.pow(0.95, frameScale);
    };

    const getBlinkAmount = (now: number, isBooped: boolean): number => {
      const b = blinkRef.current;
      if (b.nextBlinkAt === 0) {
        b.nextBlinkAt = now + 1800 + Math.random() * 1400;
      }

      if (isBooped) {
        b.phase = 'open';
        b.doubleBlinkPending = false;
        b.nextBlinkAt = Math.max(b.nextBlinkAt, now + 1200);
        return 0;
      }

      if (b.phase === 'open') {
        if (now >= b.nextBlinkAt) {
          b.phase = 'closing';
          b.phaseStart = now;
        }
        return 0;
      }

      if (b.phase === 'closing') {
        const u = clamp((now - b.phaseStart) / BLINK_CLOSE_MS, 0, 1);
        if (u >= 1) {
          b.phase = 'hold';
          b.phaseStart = now;
          return 1;
        }
        return easeInQuad(u);
      }

      if (b.phase === 'hold') {
        if (now - b.phaseStart >= BLINK_HOLD_MS) {
          b.phase = 'opening';
          b.phaseStart = now;
        }
        return 1;
      }

      const u = clamp((now - b.phaseStart) / BLINK_OPEN_MS, 0, 1);
      if (u >= 1) {
        b.phase = 'open';
        if (b.doubleBlinkPending) {
          b.doubleBlinkPending = false;
          b.nextBlinkAt = now + DOUBLE_BLINK_GAP_MS;
        } else {
          b.doubleBlinkPending = Math.random() < DOUBLE_BLINK_CHANCE;
          b.nextBlinkAt =
            now +
            BLINK_MIN_INTERVAL_MS +
            Math.random() * (BLINK_MAX_INTERVAL_MS - BLINK_MIN_INTERVAL_MS);
        }
        return 0;
      }
      return 1 - easeOutCubic(u);
    };

    const drawCartoonFrame = (
      ctx: CanvasRenderingContext2D,
      curMode: AsciiMode,
      t: number,
      blinkAmount: number,
      isBooped: boolean,
    ) => {
      const p = pointerRef.current;

      ctx.fillStyle = '#0c0d11';
      ctx.fillRect(0, 0, COLS, ROWS);

      const cx = COLS * 0.5;
      const cy = ROWS * 0.52;

      // =====================================================================
      // IDLE: HUGE EXPRESSIVE GOOGLY EYES ONLY (All Emotion via Eyes!)
      // =====================================================================
      if (curMode === 'idle') {
        // Subtle emotion: widen when cursor whips fast, gentle bounce when idle
        const curMood = moodRef.current;
        const isDizzy = !isBooped && curMood === 'normal' && performance.now() < dizzyUntilRef.current;
        const isHappy = isBooped || curMood === 'happy';
        const surprise = Math.min(1, p.speed * 1.4);
        const bob = Math.sin(t * 2.1) * 0.8;
        const openness = 1 - blinkAmount;

        const eyes = [
          { x: cx - 14, y: cy + bob, px: p.lx, py: p.ly, rScale: 1.04 },
          { x: cx + 14, y: cy + bob, px: p.rx, py: p.ry, rScale: 0.96 }, // slight googly asymmetry!
        ];

        eyes.forEach((eye, idx) => {
          const rx = (10.5 + surprise * 1.3) * eye.rScale;
          const ry = (11.2 + surprise * 1.5) * eye.rScale;

          if (isHappy) {
            // Happy big squinting ^ ^ arcs + twinkling pink stars
            ctx.strokeStyle = '#eae77b';
            ctx.lineWidth = 3.2;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.arc(eye.x, eye.y + 3, 8.5, Math.PI * 1.15, Math.PI * 1.85);
            ctx.stroke();

            // Sparkle pops beside eyes
            ctx.fillStyle = '#f04491';
            const spY = eye.y - 9 + Math.sin(t * 10 + idx) * 1.8;
            ctx.beginPath();
            ctx.arc(eye.x + (idx === 0 ? -9 : 9), spY, 2.2, 0, Math.PI * 2);
            ctx.fill();
            return;
          }

          if (isDizzy) {
            // Dizzy spinning spirals when cursor is whipped fast!
            ctx.strokeStyle = idx === 0 ? '#f04491' : '#eae77b';
            ctx.lineWidth = 2.2;
            ctx.lineCap = 'round';
            ctx.beginPath();
            for (let a = 0; a < Math.PI * 4.2; a += 0.25) {
              const rad = a * 0.72;
              const angle = a + t * (idx === 0 ? 7 : -7);
              const sx = eye.x + Math.cos(angle) * rad;
              const sy = eye.y + Math.sin(angle) * rad;
              if (a === 0) ctx.moveTo(sx, sy);
              else ctx.lineTo(sx, sy);
            }
            ctx.stroke();
            return;
          }

          const lidCenterY = eye.y + blinkAmount * 2.2;

          if (openness > 0.12) {
            const apertureRy = Math.max(0.8, ry * openness);

            ctx.save();
            ctx.beginPath();
            ctx.ellipse(eye.x, lidCenterY, rx + 0.5, apertureRy, 0, 0, Math.PI * 2);
            ctx.clip();

            // Sclera (bright white shaded eyeball)
            const scleraGrad = ctx.createRadialGradient(
              eye.x - 3,
              eye.y - 4,
              1.5,
              eye.x,
              eye.y,
              rx,
            );
            scleraGrad.addColorStop(0, '#ffffff');
            scleraGrad.addColorStop(0.75, '#eaf1f9');
            scleraGrad.addColorStop(1, '#a6d3f5');
            ctx.fillStyle = scleraGrad;
            ctx.beginPath();
            ctx.ellipse(eye.x, eye.y, rx, ry, 0, 0, Math.PI * 2);
            ctx.fill();

            // Googly iris + dark pupil tracking cursor with slight independent wobble
            const wobbleX = Math.sin(t * 6 + idx * 2.1) * surprise * 1.2;
            const wobbleY = Math.cos(t * 5.5 + idx * 1.7) * surprise * 1.2;
            const pupilX = eye.x + eye.px * 4.4 + wobbleX;
            const pupilY = eye.y + eye.py * 4.2 + wobbleY;

            if (curMood === 'starry') {
              // Starry eyes when hovering Contact / Copy Email!
              ctx.save();
              ctx.translate(pupilX, pupilY);
              ctx.rotate(t * 1.4 * (idx === 0 ? 1 : -1));
              ctx.fillStyle = '#f04491';
              ctx.beginPath();
              for (let s = 0; s < 8; s++) {
                const a = (s * Math.PI) / 4;
                const rad = s % 2 === 0 ? 5.8 : 2.1;
                const px = Math.cos(a) * rad;
                const py = Math.sin(a) * rad;
                if (s === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              }
              ctx.closePath();
              ctx.fill();
              ctx.fillStyle = '#eae77b';
              ctx.beginPath();
              ctx.arc(0, 0, 2.0, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            } else {
              // Subtle pink iris rim on fast motion, deep ink pupil
              ctx.fillStyle = surprise > 0.35 ? '#f04491' : '#1b2230';
              ctx.beginPath();
              ctx.arc(pupilX, pupilY, 5.1 - surprise * 0.6, 0, Math.PI * 2);
              ctx.fill();

              ctx.fillStyle = '#090a0d';
              ctx.beginPath();
              ctx.arc(pupilX, pupilY, 3.6 - surprise * 0.5, 0, Math.PI * 2);
              ctx.fill();

              // Big cartoon white catchlights
              ctx.fillStyle = '#ffffff';
              ctx.beginPath();
              ctx.arc(pupilX - 1.7, pupilY - 1.9, 1.8, 0, Math.PI * 2);
              ctx.fill();
              ctx.beginPath();
              ctx.arc(pupilX + 1.5, pupilY + 1.4, 0.9, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();

            // Smooth descending upper eyelid contour during close/open
            if (blinkAmount > 0.06) {
              const topY = lidCenterY - apertureRy;
              ctx.strokeStyle = '#eaf1f9';
              ctx.lineWidth = 2.0 + blinkAmount * 0.7;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(eye.x - rx + 1, lidCenterY);
              ctx.quadraticCurveTo(
                eye.x,
                topY - (1 - blinkAmount) * 1.5 + blinkAmount * 2.5,
                eye.x + rx - 1,
                lidCenterY,
              );
              ctx.stroke();
            }
          } else {
            // Crisp closed eyelids at peak of blink
            ctx.strokeStyle = '#eaf1f9';
            ctx.lineWidth = 2.6;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(eye.x - rx + 1, lidCenterY);
            ctx.quadraticCurveTo(eye.x, lidCenterY + 3.2, eye.x + rx - 1, lidCenterY);
            ctx.stroke();
          }

          // Expressive floating eyebrows (tilt curiously with cursor Y, gently dip on blink)
          ctx.strokeStyle = '#eae77b';
          ctx.lineWidth = 2;
          ctx.lineCap = 'round';
          const browLift = -ry - 2.6 - surprise * 1.8 + eye.py * 1.2 + blinkAmount * 2.0;
          const tilt = (idx === 0 ? -1 : 1) * (eye.px * 1.4);
          ctx.beginPath();
          ctx.moveTo(eye.x - 6, eye.y + browLift - tilt);
          ctx.quadraticCurveTo(eye.x, eye.y + browLift - 1.5, eye.x + 6, eye.y + browLift + tilt);
          ctx.stroke();
        });

        // Y2K ASCII Pixel Shades overlay when mood === 'cool' (hovering Resume / GitHub!)
        if (curMood === 'cool' && !isHappy) {
          const sy = cy + bob - 4.5;
          // Dark tinted lenses with bright neon frames
          ctx.fillStyle = '#1b2230';
          ctx.fillRect(cx - 25, sy, 21, 9.5);
          ctx.fillRect(cx + 4, sy, 21, 9.5);
          // Frame bridge & arms
          ctx.strokeStyle = '#f04491';
          ctx.lineWidth = 2.2;
          ctx.strokeRect(cx - 25, sy, 21, 9.5);
          ctx.strokeRect(cx + 4, sy, 21, 9.5);
          ctx.beginPath();
          ctx.moveTo(cx - 4, sy + 2.5);
          ctx.lineTo(cx + 4, sy + 2.5);
          ctx.stroke();
          // Animated diagonal butter-yellow glints
          const glintShift = Math.sin(t * 2.6) * 2.2;
          ctx.strokeStyle = '#eae77b';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(cx - 21 + glintShift, sy + 7.5);
          ctx.lineTo(cx - 15 + glintShift, sy + 1.5);
          ctx.moveTo(cx + 8 + glintShift, sy + 7.5);
          ctx.lineTo(cx + 14 + glintShift, sy + 1.5);
          ctx.stroke();
        }
        return;
      }

      // =====================================================================
      // 01: VOICE AI — Shaded Bouncing Cartoon Microphone + Expanding Waves
      // =====================================================================
      if (curMode === 'voice-ai') {
        for (let i = 0; i < 3; i++) {
          const phase = (t * 0.9 + i * 0.33) % 1;
          const r = 6 + phase * 24;
          ctx.strokeStyle = i % 2 === 0 ? '#f04491' : '#a6d3f5';
          ctx.lineWidth = 2.2 * (1 - phase * 0.6);
          ctx.beginPath();
          ctx.arc(cx, cy - 2, r, -0.75, 0.75);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(cx, cy - 2, r, Math.PI - 0.75, Math.PI + 0.75);
          ctx.stroke();
        }

        const bounce = Math.sin(t * 5) * 1.2;
        const micGrad = ctx.createLinearGradient(cx - 7, cy - 12, cx + 7, cy + 4);
        micGrad.addColorStop(0, '#ffffff');
        micGrad.addColorStop(0.5, '#a6d3f5');
        micGrad.addColorStop(1, '#5888bf');
        ctx.fillStyle = micGrad;
        ctx.beginPath();
        ctx.roundRect(cx - 6.5, cy - 12 + bounce, 13, 15, 6.5);
        ctx.fill();

        ctx.fillStyle = '#f04491';
        ctx.fillRect(cx - 4.5, cy - 8 + bounce, 9, 1.5);
        ctx.fillRect(cx - 4.5, cy - 4.5 + bounce, 9, 1.5);

        ctx.strokeStyle = '#eae77b';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(cx, cy - 2 + bounce, 9.5, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx, cy + 7.5 + bounce);
        ctx.lineTo(cx, cy + 12.5);
        ctx.moveTo(cx - 7, cy + 12.5);
        ctx.lineTo(cx + 7, cy + 12.5);
        ctx.stroke();
        return;
      }

      // =====================================================================
      // 02: DISCORD MUSIC — Shaded Spinning Vinyl/CD + Equalizer Bars
      // =====================================================================
      if (curMode === 'discord-music') {
        const discX = cx - 5;
        const discY = cy;
        const discR = 13.5;

        ctx.save();
        ctx.translate(discX, discY);
        ctx.rotate(t * 2.2);

        const grad = ctx.createLinearGradient(-discR, -discR, discR, discR);
        grad.addColorStop(0, '#a6d3f5');
        grad.addColorStop(0.35, '#ffffff');
        grad.addColorStop(0.65, '#f9b4d0');
        grad.addColorStop(1, '#eae77b');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, discR, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#141518';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(0, 0, 9.5, 0, Math.PI * 1.4);
        ctx.stroke();

        ctx.fillStyle = '#f04491';
        ctx.beginPath();
        ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0c0d11';
        ctx.beginPath();
        ctx.arc(0, 0, 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        for (let b = 0; b < 4; b++) {
          const bh = 4 + Math.abs(Math.sin(t * 4.2 + b * 0.9)) * 15;
          ctx.fillStyle = b % 2 === 0 ? '#eae77b' : '#f04491';
          ctx.fillRect(cx + 13 + b * 4, cy + 11 - bh, 2.8, bh);
        }
        return;
      }

      // =====================================================================
      // 03: MULTIAGENT YOUTUBE — Shaded Cartoon Twin-Reel Camera
      // =====================================================================
      const camX = cx - 2;
      const camY = cy + 3;

      [-6.5, 6.5].forEach((rx, idx) => {
        ctx.save();
        ctx.translate(camX + rx, camY - 11.5);
        ctx.rotate(t * (idx === 0 ? 3.2 : 2.6));
        ctx.fillStyle = idx === 0 ? '#eae77b' : '#f9b4d0';
        ctx.beginPath();
        ctx.arc(0, 0, 6.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0c0d11';
        for (let k = 0; k < 3; k++) {
          const a = (k * Math.PI * 2) / 3;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * 3.1, Math.sin(a) * 3.1, 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      const bodyGrad = ctx.createLinearGradient(camX - 12, camY - 5, camX + 12, camY + 8);
      bodyGrad.addColorStop(0, '#ffffff');
      bodyGrad.addColorStop(1, '#a6d3f5');
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.roundRect(camX - 12, camY - 5, 22, 13, 3);
      ctx.fill();

      ctx.fillStyle = '#eae77b';
      ctx.beginPath();
      ctx.moveTo(camX + 10, camY - 2);
      ctx.lineTo(camX + 18, camY - 6);
      ctx.lineTo(camX + 18, camY + 8);
      ctx.lineTo(camX + 10, camY + 4);
      ctx.closePath();
      ctx.fill();

      if (Math.sin(t * 5) > -0.2) {
        ctx.fillStyle = '#f04491';
        ctx.beginPath();
        ctx.arc(camX - 7, camY - 1, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    /**
     * Draws the intermediate shaded ASCII orb/ball used as the shared idle seed
     * when transitioning between the googly eyes and project animations.
     */
    const drawOrbFrame = (
      ctx: CanvasRenderingContext2D,
      t: number,
      aspect: number,
      orbScale: number,
      pulsePhase: number,
      swirlDir: 1 | -1,
    ) => {
      ctx.fillStyle = '#0c0d11';
      ctx.fillRect(0, 0, COLS, ROWS);

      const cx = COLS * 0.5;
      const cy = ROWS * 0.5;
      const baseR = 7.4 * orbScale;
      const squash = Math.sin(pulsePhase * Math.PI * 2) * 0.05;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(aspect, 1);

      // Subtle orbiting specular highlight for 3D spherical ASCII shading
      const specAngle = t * 2.4 * swirlDir;
      const specX = Math.cos(specAngle) * baseR * 0.24 - baseR * 0.18;
      const specY = Math.sin(specAngle) * baseR * 0.2 - baseR * 0.22;

      const orbGrad = ctx.createRadialGradient(
        specX,
        specY,
        baseR * 0.12,
        0,
        0,
        baseR * 1.05,
      );
      orbGrad.addColorStop(0, '#ffffff');
      orbGrad.addColorStop(0.36, '#eaf1f9');
      orbGrad.addColorStop(0.66, '#a6d3f5');
      orbGrad.addColorStop(0.86, '#f9b4d0');
      orbGrad.addColorStop(1, '#f04491');

      ctx.fillStyle = orbGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, baseR * (1 + squash), baseR * (1 - squash), 0, 0, Math.PI * 2);
      ctx.fill();

      // Subtle Y2K orbital sparks around the transition ball
      const orbitR = baseR + 2.3;
      const orbitA = t * 3.4 * swirlDir;
      ctx.fillStyle = '#eae77b';
      ctx.beginPath();
      ctx.arc(Math.cos(orbitA) * orbitR, Math.sin(orbitA) * orbitR, 1.35, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f04491';
      ctx.beginPath();
      ctx.arc(
        Math.cos(orbitA + Math.PI) * orbitR,
        Math.sin(orbitA + Math.PI) * orbitR,
        1.15,
        0,
        Math.PI * 2,
      );
      ctx.fill();

      ctx.restore();
    };

    const renderAscii = () => {
      const now = performance.now();
      const dt = Math.min((now - lastFrameNow) / 1000, 0.05);
      lastFrameNow = now;
      time += dt * 1.9;
      updatePointerPhysics(dt);

      const isBooped = now < boopUntilRef.current;
      const blinkAmount = getBlinkAmount(now, isBooped);

      const m = morphRef.current;
      let isMorphing = false;
      let rawP = 1;

      if (m.active) {
        rawP = clamp((now - m.startTime) / m.duration, 0, 1);
        if (rawP >= 1) {
          m.active = false;
          m.frozenFrom = null;
        } else {
          isMorphing = true;
        }
      }

      drawCartoonFrame(toCtx, m.toMode, time, blinkAmount, isBooped);
      const toImg = toCtx.getImageData(0, 0, COLS, ROWS).data;

      let fromImg: Uint8ClampedArray | null = null;
      if (isMorphing) {
        if (m.frozenFrom) {
          fromImg = m.frozenFrom;
        } else {
          drawCartoonFrame(fromCtx, m.fromMode, time, blinkAmount, isBooped);
          fromImg = fromCtx.getImageData(0, 0, COLS, ROWS).data;
        }
      }

      const rect = outCanvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;

      outCtx.fillStyle = '#141518';
      outCtx.fillRect(0, 0, w, h);

      const cellW = w / COLS;
      const cellH = h / ROWS;
      const fontSize = Math.max(7, Math.min(cellW * 1.45, cellH * 1.05));

      outCtx.font = `600 ${fontSize.toFixed(1)}px "IBM Plex Mono", monospace`;
      outCtx.textAlign = 'center';
      outCtx.textBaseline = 'middle';

      if (!isMorphing || !fromImg) {
        blendedBuf.set(toImg);

        for (let y = 0; y < ROWS; y++) {
          for (let x = 0; x < COLS; x++) {
            const i = (y * COLS + x) * 4;
            const r = toImg[i];
            const g = toImg[i + 1];
            const b = toImg[i + 2];

            const luma = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
            if (luma < 0.08) continue;

            const charIdx = Math.min(
              ASCII_RAMP.length - 1,
              Math.floor(luma * ASCII_RAMP.length),
            );
            const ch = ASCII_RAMP[charIdx];
            if (ch === ' ') continue;

            outCtx.fillStyle = `rgb(${r},${g},${b})`;
            outCtx.fillText(ch, (x + 0.5) * cellW, (y + 0.5) * cellH);
          }
        }
      } else {
        const reducedMotion = m.duration <= REDUCED_MORPH_DURATION_MS + 20;
        const cx = COLS * 0.5;
        const cy = ROWS * 0.5;
        const aspect = cellW > 0 ? cellH / cellW : 1.8;
        const maxDist = Math.hypot(cx, cy * aspect);
        const swirlDir = m.swirlDir;
        const timeStep = Math.floor(time * 24);

        // Compute orb scale & phase for the 3-stage transition (collapse -> orb hold -> bloom)
        let phase: 'collapse' | 'hold' | 'bloom' = 'collapse';
        let phaseU = 0;
        let orbScale = 1;
        let pulsePhase = 0;

        if (!reducedMotion) {
          if (rawP < MORPH_COLLAPSE_END) {
            phase = 'collapse';
            phaseU = clamp(rawP / MORPH_COLLAPSE_END, 0, 1);
            orbScale = 0.55 + 0.45 * easeOutCubic(phaseU);
            pulsePhase = 0;
          } else if (rawP < MORPH_HOLD_END) {
            phase = 'hold';
            phaseU = clamp(
              (rawP - MORPH_COLLAPSE_END) / (MORPH_HOLD_END - MORPH_COLLAPSE_END),
              0,
              1,
            );
            orbScale = 1.0 + Math.sin(phaseU * Math.PI) * 0.08;
            pulsePhase = phaseU;
          } else {
            phase = 'bloom';
            phaseU = clamp(
              (rawP - MORPH_HOLD_END) / (1 - MORPH_HOLD_END),
              0,
              1,
            );
            orbScale = 1.0 + easeOutCubic(phaseU) * 0.65;
            pulsePhase = 1;
          }
          drawOrbFrame(orbCtx, time, aspect, orbScale, pulsePhase, swirlDir);
        }

        const orbImg = !reducedMotion
          ? orbCtx.getImageData(0, 0, COLS, ROWS).data
          : null;

        for (let y = 0; y < ROWS; y++) {
          const dy = (y - cy) * aspect;
          for (let x = 0; x < COLS; x++) {
            const dx = x - cx;
            const dist = Math.hypot(dx, dy);
            const normDist = dist / maxDist;
            const bi = (y * COLS + x) * 4;

            let r = 12;
            let g = 13;
            let b = 17;
            let crest = 0;

            if (reducedMotion || !orbImg) {
              const s = easeInOutCubic(rawP);
              const invS = 1 - s;
              r = Math.round(fromImg[bi] * invS + toImg[bi] * s);
              g = Math.round(fromImg[bi + 1] * invS + toImg[bi + 1] * s);
              b = Math.round(fromImg[bi + 2] * invS + toImg[bi + 2] * s);
            } else if (phase === 'collapse') {
              // Phase 1: Outgoing scene pulls radially inward into the shaded orb
              const waveOffset = (1 - normDist) * 0.24;
              const cellU = clamp(phaseU * 1.24 - waveOffset, 0, 1);
              const s = easeInOutCubic(cellU);
              crest = Math.sin(s * Math.PI);

              const twistOut = swirlDir * s * 0.65 * (1 - normDist * 0.3);
              const cosOut = Math.cos(twistOut);
              const sinOut = Math.sin(twistOut);
              const sampleScale = 1 + s * 0.95;
              const fx = Math.round(cx + (dx * cosOut - dy * sinOut) * sampleScale);
              const fy = Math.round(
                cy + ((dx * sinOut + dy * cosOut) * sampleScale) / aspect,
              );

              let rFrom = 12;
              let gFrom = 13;
              let bFrom = 17;
              if (fx >= 0 && fx < COLS && fy >= 0 && fy < ROWS) {
                const fi = (fy * COLS + fx) * 4;
                rFrom = fromImg[fi];
                gFrom = fromImg[fi + 1];
                bFrom = fromImg[fi + 2];
              }

              const invS = 1 - s;
              r = Math.round(rFrom * invS + orbImg[bi] * s);
              g = Math.round(gFrom * invS + orbImg[bi + 1] * s);
              b = Math.round(bFrom * invS + orbImg[bi + 2] * s);
            } else if (phase === 'hold') {
              // Phase 2: Breathing orb hold beat at center
              r = orbImg[bi];
              g = orbImg[bi + 1];
              b = orbImg[bi + 2];
              if (normDist > 0.16 && normDist < 0.38) {
                crest = Math.sin(phaseU * Math.PI) * 0.34;
              }
            } else {
              // Phase 3: Orb expands & opens radially into the target animation
              const waveOffset = normDist * 0.28;
              const cellU = clamp(phaseU * 1.28 - waveOffset, 0, 1);
              const s = easeInOutCubic(cellU);
              crest = Math.sin(s * Math.PI);

              // Orb parts outward as it fades
              const orbSampleScale = 1 / (1 + s * 0.55);
              const ox = Math.round(cx + dx * orbSampleScale);
              const oy = Math.round(cy + (dy * orbSampleScale) / aspect);
              let rOrb = 12;
              let gOrb = 13;
              let bOrb = 17;
              if (ox >= 0 && ox < COLS && oy >= 0 && oy < ROWS) {
                const oi = (oy * COLS + ox) * 4;
                rOrb = orbImg[oi];
                gOrb = orbImg[oi + 1];
                bOrb = orbImg[oi + 2];
              }

              // Incoming scene blooms from inside the orb to full crisp size
              const invS = 1 - s;
              const twistIn = -swirlDir * invS * 0.55 * (1 - normDist * 0.3);
              const cosIn = Math.cos(twistIn);
              const sinIn = Math.sin(twistIn);
              const inSampleScale = 1 + invS * 0.75;
              const tx = Math.round(cx + (dx * cosIn - dy * sinIn) * inSampleScale);
              const ty = Math.round(
                cy + ((dx * sinIn + dy * cosIn) * inSampleScale) / aspect,
              );
              let rTo = 12;
              let gTo = 13;
              let bTo = 17;
              if (tx >= 0 && tx < COLS && ty >= 0 && ty < ROWS) {
                const ti = (ty * COLS + tx) * 4;
                rTo = toImg[ti];
                gTo = toImg[ti + 1];
                bTo = toImg[ti + 2];
              }

              r = Math.round(rOrb * invS + rTo * s);
              g = Math.round(gOrb * invS + gTo * s);
              b = Math.round(bOrb * invS + bTo * s);
            }

            blendedBuf[bi] = r;
            blendedBuf[bi + 1] = g;
            blendedBuf[bi + 2] = b;
            blendedBuf[bi + 3] = 255;

            const luma = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
            if (luma < 0.08) continue;

            let ch: string;
            let jitterX = 0;
            if (!reducedMotion && crest > 0.38) {
              const glyphIdx = Math.abs((x * 7 + y * 13 + timeStep) % MORPH_GLYPHS.length);
              ch = MORPH_GLYPHS[glyphIdx];
              // Subtle zine accent flash at the morph crest (#f04491 / #eae77b)
              const tint = (crest - 0.38) * 0.36;
              const useYellow = (x + y) % 2 === 0;
              const tr = useYellow ? 234 : 240;
              const tg = useYellow ? 231 : 68;
              const tb = useYellow ? 123 : 145;
              r = Math.round(r + (tr - r) * tint);
              g = Math.round(g + (tg - g) * tint);
              b = Math.round(b + (tb - b) * tint);
              jitterX = Math.sin(y * 0.8 + time * 14) * crest * 1.1;
            } else {
              const charIdx = Math.min(
                ASCII_RAMP.length - 1,
                Math.floor(luma * ASCII_RAMP.length),
              );
              ch = ASCII_RAMP[charIdx];
            }

            if (ch === ' ') continue;

            outCtx.fillStyle = `rgb(${r},${g},${b})`;
            outCtx.fillText(ch, (x + 0.5) * cellW + jitterX, (y + 0.5) * cellH);
          }
        }
      }

      if (!hasSignaledReadyRef.current) {
        hasSignaledReadyRef.current = true;
        onReadyRef.current?.();
      }

      rafId = requestAnimationFrame(renderAscii);
    };

    rafId = requestAnimationFrame(renderAscii);
    return () => {
      cancelAnimationFrame(rafId);
      obs.disconnect();
    };
  }, []);

  const handleClick = () => {
    if (mode === 'idle') {
      boopUntilRef.current = performance.now() + 950;
      playBoop();
      onBoop?.();
    } else if (onOpenProject) {
      onOpenProject();
    } else {
      onResetIdle?.();
    }
  };

  return (
    <div
      onClick={handleClick}
      title={
        mode === 'idle'
          ? 'Click to boop — or whip your cursor fast!'
          : 'Click to open this project case study'
      }
      className="w-full h-full px-3.5 sm:px-4 py-2.5 flex items-center justify-center cursor-pointer"
    >
      <div className="w-full h-full rounded-xl overflow-hidden border-[2px] border-[#141518] shadow-[5px_5px_0px_#141518] bg-[#141518]">
        <canvas ref={displayCanvasRef} className="block w-full h-full" />
      </div>
    </div>
  );
};
