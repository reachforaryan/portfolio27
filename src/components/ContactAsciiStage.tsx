import React, { useEffect, useRef } from 'react';

export type ContactAsciiState = 'idle' | 'sending' | 'sent' | 'error';

interface ContactAsciiStageProps {
  state: ContactAsciiState;
  typingPulse?: number;
}

const ASCII_RAMP = ' .,:;i1tfLCG08@#';
const MORPH_GLYPHS = '*+~=:;/%#@';
const MORPH_DURATION_MS = 960;
const REDUCED_MORPH_DURATION_MS = 240;
const MORPH_COLLAPSE_END = 0.37;
const MORPH_HOLD_END = 0.55;

const clamp = (v: number, min: number, max: number) =>
  v < min ? min : v > max ? max : v;

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/**
 * Real-Time Procedural Cartoon-to-ASCII Renderer for the Contact Mail Relay.
 * Shares the same liquid spatial warp & breathing orb morph transition as ProceduralAsciiStage.
 * - idle: Floating shaded zine envelope with cursor-tracking catchlights & typing flap reaction.
 * - sending: Launching paper-plane rocket with streaming zine speed lines & radio arcs.
 * - sent: Celebratory stamped seal + bold checkmark + orbiting star/confetti bursts.
 * - error: Pulsing signal warning diamond with static glitch waves.
 */
export const ContactAsciiStage: React.FC<ContactAsciiStageProps> = ({
  state,
  typingPulse = 0,
}) => {
  const displayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const morphRef = useRef<{
    fromState: ContactAsciiState;
    toState: ContactAsciiState;
    startTime: number;
    duration: number;
    active: boolean;
    swirlDir: 1 | -1;
    frozenFrom: Uint8ClampedArray | null;
  }>({
    fromState: state,
    toState: state,
    startTime: 0,
    duration: MORPH_DURATION_MS,
    active: false,
    swirlDir: 1,
    frozenFrom: null,
  });
  const lastBlendedRef = useRef<Uint8ClampedArray | null>(null);
  const pointerRef = useRef({ nx: 0, ny: 0, sx: 0, sy: 0 });
  const burstUntilRef = useRef(0);
  const typingEnergyRef = useRef(0);

  // Boost typing energy slightly whenever user types in the form
  useEffect(() => {
    if (typingPulse > 0) {
      typingEnergyRef.current = Math.min(1, typingEnergyRef.current + 0.45);
    }
  }, [typingPulse]);

  // Trigger liquid orb morph whenever state changes
  useEffect(() => {
    const m = morphRef.current;
    if (state === m.toState) return;

    const now = performance.now();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = reducedMotion ? REDUCED_MORPH_DURATION_MS : MORPH_DURATION_MS;
    const rawP = m.active ? clamp((now - m.startTime) / m.duration, 0, 1) : 1;

    if (state === 'sent') {
      burstUntilRef.current = now + 2600;
    }

    if (m.active && rawP < 0.98) {
      if (!reducedMotion && rawP <= MORPH_HOLD_END) {
        m.toState = state;
        m.active = true;
        return;
      }

      if (!reducedMotion && rawP > MORPH_HOLD_END) {
        const bloomU = clamp(
          (rawP - MORPH_HOLD_END) / (1 - MORPH_HOLD_END),
          0,
          1,
        );
        const startRawP = (1 - bloomU) * MORPH_COLLAPSE_END;
        m.frozenFrom = lastBlendedRef.current
          ? new Uint8ClampedArray(lastBlendedRef.current)
          : null;
        m.fromState = m.toState;
        m.toState = state;
        m.swirlDir = m.swirlDir === 1 ? -1 : 1;
        m.duration = duration;
        m.startTime = now - startRawP * duration;
        m.active = true;
        return;
      }

      m.frozenFrom = lastBlendedRef.current
        ? new Uint8ClampedArray(lastBlendedRef.current)
        : null;
      m.fromState = m.toState;
      m.toState = state;
      m.swirlDir = m.swirlDir === 1 ? -1 : 1;
      m.duration = duration;
      m.startTime = now;
      m.active = true;
    } else {
      m.frozenFrom = null;
      m.fromState = m.toState;
      m.toState = state;
      m.swirlDir = m.swirlDir === 1 ? -1 : 1;
      m.duration = duration;
      m.startTime = now;
      m.active = true;
    }
  }, [state]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointerRef.current.nx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerRef.current.ny = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useEffect(() => {
    const outCanvas = displayCanvasRef.current;
    if (!outCanvas) return;
    const outCtx = outCanvas.getContext('2d');
    if (!outCtx) return;

    const COLS = 62;
    const ROWS = 28;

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

    const drawSceneFrame = (
      ctx: CanvasRenderingContext2D,
      curState: ContactAsciiState,
      t: number,
      burstBoost: number,
    ) => {
      const p = pointerRef.current;
      const typing = typingEnergyRef.current;

      ctx.fillStyle = '#0c0d11';
      ctx.fillRect(0, 0, COLS, ROWS);

      const cx = COLS * 0.5;
      const cy = ROWS * 0.52;

      // =====================================================================
      // IDLE: Floating Shaded Zine Envelope with Expressive Stamp & Flap
      // =====================================================================
      if (curState === 'idle') {
        const bob = Math.sin(t * 2.0) * 1.1;
        const tilt = p.sx * 0.09 + Math.sin(t * 1.3) * 0.03;
        const ex = cx + p.sx * 2.4;
        const ey = cy + bob + p.sy * 1.2;

        // Ambient orbiting zine sparkles
        for (let i = 0; i < 4; i++) {
          const a = t * 1.1 + (i * Math.PI) / 2;
          const ox = ex + Math.cos(a) * 23;
          const oy = ey + Math.sin(a) * 10.5;
          ctx.fillStyle = i % 2 === 0 ? '#eae77b' : '#f04491';
          ctx.beginPath();
          ctx.arc(ox, oy, 1.15 + typing * 0.45, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.save();
        ctx.translate(ex, ey);
        ctx.rotate(tilt);

        const w = 30;
        const h = 16;

        // Envelope body with smooth radial shading
        const bodyGrad = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
        bodyGrad.addColorStop(0, '#ffffff');
        bodyGrad.addColorStop(0.55, '#eaf1f9');
        bodyGrad.addColorStop(1, '#a6d3f5');
        ctx.fillStyle = bodyGrad;
        ctx.beginPath();
        ctx.roundRect(-w / 2, -h / 2, w, h, 2.2);
        ctx.fill();

        // Envelope inner fold lines
        ctx.strokeStyle = '#1b2230';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-w / 2 + 1, h / 2 - 1);
        ctx.lineTo(-2, 0.5);
        ctx.moveTo(w / 2 - 1, h / 2 - 1);
        ctx.lineTo(2, 0.5);
        ctx.stroke();

        // Top flap — lifts slightly when user is typing!
        const flapTipY = 2.4 - typing * 4.2 + Math.sin(t * 2.4) * 0.5;
        ctx.fillStyle = '#f9b4d0';
        ctx.beginPath();
        ctx.moveTo(-w / 2 + 0.8, -h / 2 + 0.6);
        ctx.lineTo(w / 2 - 0.8, -h / 2 + 0.6);
        ctx.lineTo(0, flapTipY);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#141518';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Hot-pink wax seal dot at flap center (pulses with typing)
        ctx.fillStyle = typing > 0.25 ? '#eae77b' : '#f04491';
        ctx.beginPath();
        ctx.arc(0, flapTipY - 0.8, 2.3 + typing * 0.7, 0, Math.PI * 2);
        ctx.fill();

        // Corner postage stamp highlight
        ctx.fillStyle = '#eae77b';
        ctx.fillRect(w / 2 - 6.2, -h / 2 + 1.8, 4.2, 3.6);

        ctx.restore();
        return;
      }

      // =====================================================================
      // SENDING: Launching Paper Plane Rocket + Streaming Signal Waves
      // =====================================================================
      if (curState === 'sending') {
        // Expanding transmission arcs on the right
        for (let i = 0; i < 3; i++) {
          const phase = (t * 1.45 + i * 0.33) % 1;
          const r = 6 + phase * 22;
          ctx.strokeStyle = i % 2 === 0 ? '#a6d3f5' : '#f04491';
          ctx.lineWidth = 2.0 * (1 - phase * 0.55);
          ctx.beginPath();
          ctx.arc(cx + 6, cy - 2, r, -0.7, 0.7);
          ctx.stroke();
        }

        // Fast-moving diagonal speed streaks behind the plane
        for (let s = 0; s < 5; s++) {
          const phase = (t * 2.8 + s * 0.21) % 1;
          const sx = cx - 4 - phase * 26;
          const sy = cy + 2 + phase * 11 + (s - 2) * 3.2;
          const len = 5 + (1 - phase) * 6;
          ctx.strokeStyle = s % 2 === 0 ? '#eae77b' : '#f9b4d0';
          ctx.lineWidth = 1.8;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx - len, sy + len * 0.38);
          ctx.stroke();
        }

        // Shaded cartoon paper plane pitching upward-right
        const jitterX = Math.sin(t * 16) * 0.8;
        const jitterY = Math.cos(t * 14) * 1.1;
        ctx.save();
        ctx.translate(cx + 2 + jitterX, cy - 1 + jitterY);
        ctx.rotate(-0.26);

        // Upper wing (bright white -> sky)
        const wingGrad = ctx.createLinearGradient(-13, -7, 14, 4);
        wingGrad.addColorStop(0, '#a6d3f5');
        wingGrad.addColorStop(0.55, '#ffffff');
        wingGrad.addColorStop(1, '#eae77b');
        ctx.fillStyle = wingGrad;
        ctx.beginPath();
        ctx.moveTo(15, 0);
        ctx.lineTo(-13, -9);
        ctx.lineTo(-8, 0);
        ctx.closePath();
        ctx.fill();

        // Lower wing (bubblegum -> hot pink shadow)
        ctx.fillStyle = '#f9b4d0';
        ctx.beginPath();
        ctx.moveTo(15, 0);
        ctx.lineTo(-8, 0);
        ctx.lineTo(-11, 8.5);
        ctx.closePath();
        ctx.fill();

        // Center crease
        ctx.strokeStyle = '#f04491';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(14, 0);
        ctx.lineTo(-9, 0.5);
        ctx.stroke();

        ctx.restore();
        return;
      }

      // =====================================================================
      // SENT: Celebratory Acknowledgment Stamp Seal + Checkmark + Star Bursts
      // =====================================================================
      if (curState === 'sent') {
        const pulse = 1 + Math.sin(t * 3.2) * 0.045 + burstBoost * 0.08;

        // Expanding celebratory halo rings
        for (let rIdx = 0; rIdx < 2; rIdx++) {
          const ringPhase = (t * 0.7 + rIdx * 0.5) % 1;
          const ringR = 11 + ringPhase * 17;
          ctx.strokeStyle = rIdx === 0 ? '#a6d3f5' : '#f9b4d0';
          ctx.lineWidth = 1.8 * (1 - ringPhase * 0.7);
          ctx.beginPath();
          ctx.ellipse(cx, cy, ringR * 1.35, ringR * 0.82, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Orbiting celebratory confetti & star pops
        const sparkCount = 8;
        for (let i = 0; i < sparkCount; i++) {
          const angle = (i * Math.PI * 2) / sparkCount + t * 0.85;
          const dist = 16.5 + Math.sin(t * 3.4 + i * 1.7) * 2.5 + burstBoost * 3.5;
          const sx = cx + Math.cos(angle) * dist * 1.35;
          const sy = cy + Math.sin(angle) * dist * 0.72;
          ctx.fillStyle =
            i % 3 === 0 ? '#eae77b' : i % 3 === 1 ? '#f04491' : '#a6d3f5';
          ctx.beginPath();
          ctx.arc(sx, sy, 1.55 + (i % 2) * 0.45, 0, Math.PI * 2);
          ctx.fill();
        }

        // Scalloped zine wax seal / badge in center
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(pulse, pulse);

        const sealGrad = ctx.createRadialGradient(-3, -3, 1.5, 0, 0, 12);
        sealGrad.addColorStop(0, '#ffffff');
        sealGrad.addColorStop(0.45, '#eae77b');
        sealGrad.addColorStop(0.85, '#f9b4d0');
        sealGrad.addColorStop(1, '#f04491');
        ctx.fillStyle = sealGrad;

        // Scalloped star-seal outline
        const spikes = 12;
        ctx.beginPath();
        for (let i = 0; i < spikes * 2; i++) {
          const a = (i * Math.PI) / spikes + t * 0.35;
          const rad = i % 2 === 0 ? 11.4 : 9.4;
          const px = Math.cos(a) * rad * 1.18;
          const py = Math.sin(a) * rad * 0.88;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();

        // Inner dark contrast circle so the checkmark reads super crisply in ASCII
        ctx.fillStyle = '#0c0d11';
        ctx.beginPath();
        ctx.ellipse(0, 0, 8.2, 6.2, 0, 0, Math.PI * 2);
        ctx.fill();

        // Bold bright checkmark
        ctx.strokeStyle = '#eae77b';
        ctx.lineWidth = 2.8;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(-4.6, 0.3);
        ctx.lineTo(-1.1, 3.2);
        ctx.lineTo(5.0, -3.2);
        ctx.stroke();

        ctx.restore();
        return;
      }

      // =====================================================================
      // ERROR: Pulsing Warning Diamond + Glitch Signal Bars
      // =====================================================================
      const shake = Math.sin(t * 22) * 0.9;
      ctx.save();
      ctx.translate(cx + shake, cy);

      const errGrad = ctx.createRadialGradient(-2, -3, 1, 0, 0, 12);
      errGrad.addColorStop(0, '#ffffff');
      errGrad.addColorStop(0.5, '#f9b4d0');
      errGrad.addColorStop(1, '#f04491');
      ctx.fillStyle = errGrad;
      ctx.beginPath();
      ctx.moveTo(0, -10.5);
      ctx.lineTo(13.5, 0);
      ctx.lineTo(0, 10.5);
      ctx.lineTo(-13.5, 0);
      ctx.closePath();
      ctx.fill();

      // Exclamation mark cutout
      ctx.fillStyle = '#0c0d11';
      ctx.fillRect(-1.4, -5.8, 2.8, 6.6);
      ctx.beginPath();
      ctx.arc(0, 3.8, 1.7, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // Side glitch waves
      for (let i = 0; i < 3; i++) {
        const yOff = (i - 1) * 5.2;
        const wBar = 4 + Math.abs(Math.sin(t * 9 + i * 2.1)) * 5;
        ctx.fillStyle = i === 1 ? '#eae77b' : '#f04491';
        ctx.fillRect(cx - 23, cy + yOff, wBar, 1.6);
        ctx.fillRect(cx + 23 - wBar, cy + yOff, wBar, 1.6);
      }
    };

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
      const baseR = 6.6 * orbScale;
      const squash = Math.sin(pulsePhase * Math.PI * 2) * 0.05;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(aspect, 1);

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

      const orbitR = baseR + 2.1;
      const orbitA = t * 3.4 * swirlDir;
      ctx.fillStyle = '#eae77b';
      ctx.beginPath();
      ctx.arc(Math.cos(orbitA) * orbitR, Math.sin(orbitA) * orbitR, 1.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f04491';
      ctx.beginPath();
      ctx.arc(
        Math.cos(orbitA + Math.PI) * orbitR,
        Math.sin(orbitA + Math.PI) * orbitR,
        1.1,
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

      const frameScale = dt * 60;
      const p = pointerRef.current;
      const k = 1 - Math.pow(1 - 0.1, frameScale);
      p.sx += (p.nx - p.sx) * k;
      p.sy += (p.ny - p.sy) * k;
      typingEnergyRef.current *= Math.pow(0.93, frameScale);

      const burstBoost =
        now < burstUntilRef.current
          ? clamp((burstUntilRef.current - now) / 2600, 0, 1)
          : 0;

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

      drawSceneFrame(toCtx, m.toState, time, burstBoost);
      const toImg = toCtx.getImageData(0, 0, COLS, ROWS).data;

      let fromImg: Uint8ClampedArray | null = null;
      if (isMorphing) {
        if (m.frozenFrom) {
          fromImg = m.frozenFrom;
        } else {
          drawSceneFrame(fromCtx, m.fromState, time, burstBoost);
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
              r = orbImg[bi];
              g = orbImg[bi + 1];
              b = orbImg[bi + 2];
              if (normDist > 0.16 && normDist < 0.38) {
                crest = Math.sin(phaseU * Math.PI) * 0.34;
              }
            } else {
              const waveOffset = normDist * 0.28;
              const cellU = clamp(phaseU * 1.28 - waveOffset, 0, 1);
              const s = easeInOutCubic(cellU);
              crest = Math.sin(s * Math.PI);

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

      rafId = requestAnimationFrame(renderAscii);
    };

    rafId = requestAnimationFrame(renderAscii);
    return () => {
      cancelAnimationFrame(rafId);
      obs.disconnect();
    };
  }, []);

  const handleClick = () => {
    if (state === 'sent') {
      burstUntilRef.current = performance.now() + 1400;
    } else if (state === 'idle') {
      typingEnergyRef.current = 1;
    }
  };

  return (
    <div
      onClick={handleClick}
      title={
        state === 'sent'
          ? 'Transmission confirmed — click to pulse!'
          : 'Live procedural ASCII mail relay'
      }
      className="w-full h-full p-3 sm:p-3.5 flex items-center justify-center cursor-pointer"
    >
      <div className="w-full h-full rounded-xl overflow-hidden border-[2px] border-[#141518] shadow-[5px_5px_0px_#141518] bg-[#141518]">
        <canvas
          ref={displayCanvasRef}
          aria-label={
            state === 'sent'
              ? 'ASCII animation confirming your message was sent'
              : state === 'sending'
                ? 'ASCII animation showing your message transmitting'
                : state === 'error'
                  ? 'ASCII animation indicating a transmission error'
                  : 'Interactive ASCII mail envelope animation'
          }
          className="block w-full h-full"
        />
      </div>
    </div>
  );
};
