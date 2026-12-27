import React, { useEffect, useRef } from 'react';
import type { ProjectItem } from '../data/portfolio';

export type AsciiMode = 'idle' | ProjectItem['id'];

interface ProceduralAsciiStageProps {
  mode: AsciiMode;
}

const ASCII_RAMP = ' .,:;i1tfLCG08@#';

/**
 * Real-Time Procedural Cartoon-to-ASCII Renderer.
 * - idle: ONLY two huge, super-expressive googly eyes (independent jiggle physics,
 *         cursor tracking, speed-reactive widen, blinking, and happy boop squint).
 * - projects: Live shaded procedural cartoons for Voice AI, Discord Music, and Multiagent YouTube.
 */
export const ProceduralAsciiStage: React.FC<ProceduralAsciiStageProps> = ({ mode }) => {
  const displayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const modeRef = useRef<AsciiMode>(mode);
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

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const p = pointerRef.current;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      const vel = Math.hypot(nx - p.lastX, ny - p.lastY);
      p.speed = Math.min(1, p.speed + vel * 2.2);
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
    const offCanvas = document.createElement('canvas');
    offCanvas.width = COLS;
    offCanvas.height = ROWS;
    const ctx = offCanvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    let rafId = 0;
    let time = 0;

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

    const drawCartoonFrame = (t: number) => {
      const curMode = modeRef.current;
      const p = pointerRef.current;

      // Slightly different spring speeds for playful googly-eye lag
      p.lx += (p.nx - p.lx) * 0.14;
      p.ly += (p.ny - p.ly) * 0.14;
      p.rx += (p.nx - p.rx) * 0.085;
      p.ry += (p.ny - p.ry) * 0.085;
      p.speed *= 0.92;

      const isBooped = performance.now() < boopUntilRef.current;

      ctx.fillStyle = '#0c0d11';
      ctx.fillRect(0, 0, COLS, ROWS);

      const cx = COLS * 0.5;
      const cy = ROWS * 0.52;

      // =====================================================================
      // IDLE: HUGE EXPRESSIVE GOOGLY EYES ONLY (All Emotion via Eyes!)
      // =====================================================================
      if (curMode === 'idle') {
        const blinkCycle = t % 4.6;
        const isBlinking =
          (blinkCycle > 4.42 && blinkCycle < 4.54) ||
          (blinkCycle > 2.15 && blinkCycle < 2.23);

        // Subtle emotion: widen when cursor whips fast, gentle bounce when idle
        const surprise = Math.min(1, p.speed * 1.4);
        const bob = Math.sin(t * 2.1) * 0.8;

        const eyes = [
          { x: cx - 14, y: cy + bob, px: p.lx, py: p.ly, rScale: 1.04 },
          { x: cx + 14, y: cy + bob, px: p.rx, py: p.ry, rScale: 0.96 }, // slight googly asymmetry!
        ];

        eyes.forEach((eye, idx) => {
          const rx = (10.5 + surprise * 1.3) * eye.rScale;
          const ry = (11.2 + surprise * 1.5) * eye.rScale;

          if (isBooped) {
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

          if (isBlinking) {
            // Crisp closed eyelids
            ctx.strokeStyle = '#eaf1f9';
            ctx.lineWidth = 2.6;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(eye.x - rx + 1, eye.y);
            ctx.quadraticCurveTo(eye.x, eye.y + 3.5, eye.x + rx - 1, eye.y);
            ctx.stroke();
            return;
          }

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

          // Expressive floating eyebrows (tilt curiously with cursor Y)
          ctx.strokeStyle = '#eae77b';
          ctx.lineWidth = 2;
          ctx.lineCap = 'round';
          const browLift = -ry - 2.6 - surprise * 1.8 + eye.py * 1.2;
          const tilt = (idx === 0 ? -1 : 1) * (eye.px * 1.4);
          ctx.beginPath();
          ctx.moveTo(eye.x - 6, eye.y + browLift - tilt);
          ctx.quadraticCurveTo(eye.x, eye.y + browLift - 1.5, eye.x + 6, eye.y + browLift + tilt);
          ctx.stroke();
        });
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

    const renderAscii = () => {
      time += 0.032;
      drawCartoonFrame(time);

      const rect = outCanvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;

      outCtx.fillStyle = '#141518';
      outCtx.fillRect(0, 0, w, h);

      const img = ctx.getImageData(0, 0, COLS, ROWS).data;
      const cellW = w / COLS;
      const cellH = h / ROWS;
      const fontSize = Math.max(7, Math.min(cellW * 1.45, cellH * 1.05));

      outCtx.font = `600 ${fontSize.toFixed(1)}px "IBM Plex Mono", monospace`;
      outCtx.textAlign = 'center';
      outCtx.textBaseline = 'middle';

      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          const i = (y * COLS + x) * 4;
          const r = img[i];
          const g = img[i + 1];
          const b = img[i + 2];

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

      rafId = requestAnimationFrame(renderAscii);
    };

    rafId = requestAnimationFrame(renderAscii);
    return () => {
      cancelAnimationFrame(rafId);
      obs.disconnect();
    };
  }, []);

  const handleBoop = () => {
    if (mode !== 'idle') return;
    boopUntilRef.current = performance.now() + 950;
  };

  return (
    <div
      onClick={handleBoop}
      title={mode === 'idle' ? 'Click to make them squint!' : undefined}
      className={`w-full h-full p-3.5 sm:p-4 flex items-center justify-center ${
        mode === 'idle' ? 'cursor-pointer' : 'cursor-default'
      }`}
    >
      <div className="w-full h-full rounded-xl overflow-hidden border-[2px] border-[#141518] shadow-[5px_5px_0px_#141518] bg-[#141518]">
        <canvas ref={displayCanvasRef} className="block w-full h-full" />
      </div>
    </div>
  );
};
