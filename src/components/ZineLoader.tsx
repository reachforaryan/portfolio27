import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { MarkerStarDoodle } from './MarkerDoodles';

interface ZineLoaderProps {
  stageReady: boolean;
  onComplete: () => void;
}

const ASCII_RAMP = ' .,:;i1tfLCG08@#';
const SAFETY_TIMEOUT_MS = 4500;
const SEGMENTS = 16;

const clamp = (v: number, min: number, max: number) =>
  v < min ? min : v > max ? max : v;

const cleanFontFamily = (raw: string) =>
  raw.replace(/['"]/g, '').trim().toUpperCase();

/**
 * Dynamic Y2K Zine × Procedural ASCII Preloader.
 * Tracks real browser readiness signals (DOM mount, document.fonts live face status,
 * window load, and ProceduralAsciiStage first frame) instead of a hardcoded timer.
 */
export const ZineLoader: React.FC<ZineLoaderProps> = ({
  stageReady,
  onComplete,
}) => {
  const overlayRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const bootStartRef = useRef<number>(performance.now());
  const targetProgressRef = useRef<number>(25);
  const displayProgressRef = useRef<number>(12);
  const exitingRef = useRef<boolean>(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const [displayPct, setDisplayPct] = useState(12);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [statusLine, setStatusLine] = useState('DOM // MOUNTING ZINE');
  const [fontMeta, setFontMeta] = useState('FONTS // PROBING');

  const signalsRef = useRef({
    fontsRatio: 0,
    fontsDone: false,
    windowLoaded: document.readyState === 'complete',
    stageDone: stageReady || window.innerWidth < 1024,
    timedOut: false,
  });

  // Sync stageReady prop (also auto-ready on < lg screens where Zone B is hidden)
  useEffect(() => {
    const isDesktop = window.innerWidth >= 1024;
    if (stageReady || !isDesktop) {
      signalsRef.current.stageDone = true;
    }
  }, [stageReady]);

  // Subscribe to real browser readiness signals: document.fonts + window.load + failsafe
  useEffect(() => {
    const s = signalsRef.current;

    const recomputeTarget = () => {
      const domPart = 25;
      const fontPart = s.fontsDone ? 50 : Math.round(s.fontsRatio * 46);
      const winPart = s.windowLoaded ? 12 : 0;
      const stagePart = s.stageDone ? 13 : 0;

      const allReady = (s.fontsDone && s.windowLoaded && s.stageDone) || s.timedOut;
      targetProgressRef.current = allReady
        ? 100
        : Math.min(96, domPart + fontPart + winPart + stagePart);

      if (allReady) {
        setStatusLine('SIGNAL // LOCKED');
      } else if (!s.fontsDone) {
        setStatusLine('FONTS // STREAMING TYPEFACES');
      } else if (!s.windowLoaded) {
        setStatusLine('ASSETS // FINALIZING DOCUMENT');
      } else if (!s.stageDone) {
        setStatusLine('ASCII // CALIBRATING CANVAS');
      }
    };

    const inspectFonts = (latestFamily?: string) => {
      if (!('fonts' in document)) {
        s.fontsRatio = 1;
        s.fontsDone = true;
        setFontMeta('FONTS // SYSTEM READY');
        recomputeTarget();
        return;
      }

      const faces = Array.from(document.fonts);
      const total = faces.length;
      if (total === 0) {
        s.fontsRatio = 0.5;
        recomputeTarget();
        return;
      }

      let loaded = 0;
      let lastLoadedName = latestFamily ?? '';
      for (const face of faces) {
        if (face.status === 'loaded') {
          loaded += 1;
          if (!lastLoadedName) {
            lastLoadedName = cleanFontFamily(face.family);
          }
        }
      }

      s.fontsRatio = clamp(loaded / total, 0, 1);
      if (lastLoadedName) {
        setFontMeta(`FONTS // ${lastLoadedName} · ${loaded}/${total}`);
      } else {
        setFontMeta(`FONTS // ${loaded}/${total} LOADED`);
      }
      recomputeTarget();
    };

    const onFontLoadingDone = (ev: FontFaceSetLoadEvent) => {
      const latest = ev.fontfaces[ev.fontfaces.length - 1];
      inspectFonts(latest ? cleanFontFamily(latest.family) : undefined);
    };

    const onWindowLoad = () => {
      s.windowLoaded = true;
      recomputeTarget();
    };

    inspectFonts();

    if ('fonts' in document) {
      document.fonts.addEventListener('loadingdone', onFontLoadingDone);
      document.fonts.ready.then(() => {
        s.fontsRatio = 1;
        s.fontsDone = true;
        const total = document.fonts.size;
        setFontMeta(
          total > 0 ? `FONTS // ${total}/${total} VERIFIED` : 'FONTS // VERIFIED',
        );
        recomputeTarget();
      });
    }

    if (document.readyState === 'complete') {
      s.windowLoaded = true;
    } else {
      window.addEventListener('load', onWindowLoad, { once: true });
    }

    const failsafeId = window.setTimeout(() => {
      s.timedOut = true;
      recomputeTarget();
    }, SAFETY_TIMEOUT_MS);

    recomputeTarget();

    return () => {
      window.clearTimeout(failsafeId);
      window.removeEventListener('load', onWindowLoad);
      if ('fonts' in document) {
        document.fonts.removeEventListener('loadingdone', onFontLoadingDone);
      }
    };
  }, []);

  // Re-evaluate target whenever stageReady changes
  useEffect(() => {
    const s = signalsRef.current;
    if (s.fontsDone && s.windowLoaded && s.stageDone) {
      targetProgressRef.current = 100;
      setStatusLine('SIGNAL // LOCKED');
    }
  }, [stageReady]);

  // Smooth rAF progress interpolation + live mini procedural ASCII orb preview
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const COLS = 38;
    const ROWS = 16;
    const offCanvas = document.createElement('canvas');
    offCanvas.width = COLS;
    offCanvas.height = ROWS;
    const offCtx = offCanvas.getContext('2d', { willReadFrequently: true });
    if (!offCtx) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const obs = new ResizeObserver(resize);
    obs.observe(canvas);

    let rafId = 0;
    let lastNow = performance.now();
    let time = 0;
    let lastUiSync = 0;

    const triggerExit = () => {
      if (exitingRef.current) return;
      exitingRef.current = true;

      const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches;

      window.setTimeout(() => {
        if (!overlayRef.current) {
          onCompleteRef.current();
          return;
        }
        if (reducedMotion) {
          gsap.to(overlayRef.current, {
            opacity: 0,
            duration: 0.2,
            ease: 'power2.out',
            onComplete: () => onCompleteRef.current(),
          });
          return;
        }

        const tl = gsap.timeline({
          onComplete: () => onCompleteRef.current(),
        });
        if (cardRef.current) {
          tl.to(cardRef.current, {
            y: -18,
            scale: 0.97,
            duration: 0.24,
            ease: 'power2.in',
          });
        }
        tl.to(
          overlayRef.current,
          {
            yPercent: -100,
            duration: 0.44,
            ease: 'power3.inOut',
          },
          '-=0.14',
        );
      }, 130);
    };

    const tick = () => {
      const now = performance.now();
      const dt = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;
      time += dt * 2.2;

      const target = targetProgressRef.current;
      const cur = displayProgressRef.current;
      const speed = target >= 100 ? 14 : 7.5;
      const next = cur + (target - cur) * (1 - Math.exp(-speed * dt));
      displayProgressRef.current =
        target >= 100 && Math.abs(target - next) < 0.6 ? 100 : next;

      const pct = Math.round(displayProgressRef.current);

      if (now - lastUiSync > 32 || pct === 100) {
        lastUiSync = now;
        setDisplayPct(pct);
        setElapsedMs(Math.round(now - bootStartRef.current));
      }

      if (pct >= 100 && target >= 100 && !exitingRef.current) {
        triggerExit();
      }

      // Draw live progress-reactive procedural ASCII orb
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      const cellW = w / COLS;
      const cellH = h / ROWS;
      const aspect = cellW > 0 ? cellH / cellW : 1.75;
      const pNorm = displayProgressRef.current / 100;

      offCtx.fillStyle = '#0c0d11';
      offCtx.fillRect(0, 0, COLS, ROWS);

      const cx = COLS * 0.5;
      const cy = ROWS * 0.5;
      const baseR = 2.4 + pNorm * 3.8 + Math.sin(time * 2.6) * 0.28;

      offCtx.save();
      offCtx.translate(cx, cy);
      offCtx.scale(aspect, 1);

      const specX = Math.cos(time * 1.4) * baseR * 0.25 - baseR * 0.16;
      const specY = Math.sin(time * 1.2) * baseR * 0.2 - baseR * 0.18;
      const grad = offCtx.createRadialGradient(
        specX,
        specY,
        baseR * 0.12,
        0,
        0,
        baseR * 1.05,
      );
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.4, '#eaf1f9');
      grad.addColorStop(0.7, '#a6d3f5');
      grad.addColorStop(0.9, '#f9b4d0');
      grad.addColorStop(1, '#f04491');

      offCtx.fillStyle = grad;
      offCtx.beginPath();
      offCtx.arc(0, 0, baseR, 0, Math.PI * 2);
      offCtx.fill();

      // Dynamic progress arc sweeping around the orb
      offCtx.strokeStyle = '#eae77b';
      offCtx.lineWidth = 1.2;
      offCtx.beginPath();
      offCtx.arc(
        0,
        0,
        baseR + 1.8,
        -Math.PI * 0.5,
        -Math.PI * 0.5 + Math.PI * 2 * pNorm,
      );
      offCtx.stroke();

      offCtx.restore();

      const img = offCtx.getImageData(0, 0, COLS, ROWS).data;
      ctx.fillStyle = '#141518';
      ctx.fillRect(0, 0, w, h);

      const fontSize = Math.max(7, Math.min(cellW * 1.4, cellH * 1.05));
      ctx.font = `600 ${fontSize.toFixed(1)}px "IBM Plex Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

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

          ctx.fillStyle = `rgb(${r},${g},${b})`;
          ctx.fillText(ch, (x + 0.5) * cellW, (y + 0.5) * cellH);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      obs.disconnect();
    };
  }, []);

  const filledSegments = Math.round((displayPct / 100) * SEGMENTS);

  return (
    <div
      ref={overlayRef}
      role="status"
      aria-live="polite"
      aria-label={`Loading portfolio: ${displayPct}%`}
      className="fixed inset-0 z-[100] graph-paper text-[#141518] flex items-center justify-center p-5 select-none"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 print-grain"
      />

      <div
        ref={cardRef}
        className="relative w-full max-w-[440px] bg-[#f6f3ec] border-[2px] border-[#141518] shadow-[7px_7px_0px_#141518] overflow-hidden"
      >
        {/* Top Zine Color-Block Strip */}
        <div className="px-4 py-2 bg-[#a6d3f5] border-b-[2px] border-[#141518] flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <MarkerStarDoodle className="w-4 h-4 shrink-0" />
            <span className="font-mono-spec text-[10.5px] font-bold uppercase tracking-[0.12em]">
              ARYAN SINGH // BOOT SIGNAL
            </span>
          </div>
          <span className="font-mono-spec text-[10px] font-bold bg-[#eae77b] border border-[#141518] px-1.5 py-0.5 tabular-nums">
            {elapsedMs}ms
          </span>
        </div>

        {/* Live Procedural ASCII Orb Viewport */}
        <div className="p-4 pb-3 space-y-3">
          <div className="h-32 sm:h-36 w-full rounded-lg overflow-hidden border-[2px] border-[#141518] shadow-[4px_4px_0px_#141518] bg-[#141518]">
            <canvas ref={canvasRef} className="block w-full h-full" />
          </div>

          {/* Real-Time Status & Percentage */}
          <div className="flex items-end justify-between gap-3 pt-1">
            <div className="min-w-0">
              <div className="font-annotation text-lg font-bold text-[#f04491] leading-none -rotate-1">
                warming up the zine ✦
              </div>
              <div className="font-mono-spec text-[11px] font-bold uppercase tracking-wider text-[#141518] mt-1 truncate">
                {statusLine}
              </div>
              <div className="font-mono-spec text-[9.5px] font-semibold uppercase tracking-wider text-[#141518]/65 truncate">
                {fontMeta}
              </div>
            </div>

            <div className="font-poster text-4xl leading-none tracking-tight text-[#141518] tabular-nums shrink-0">
              {String(displayPct).padStart(2, '0')}
              <span className="text-[#f04491]">%</span>
            </div>
          </div>

          {/* Segmented Y2K Color-Block Progress Track */}
          <div className="grid grid-cols-16 gap-1 p-1.5 bg-white border-[1.5px] border-[#141518]">
            {Array.from({ length: SEGMENTS }).map((_, i) => {
              const active = i < filledSegments;
              const tone =
                i % 3 === 0
                  ? 'bg-[#f04491]'
                  : i % 3 === 1
                    ? 'bg-[#eae77b]'
                    : 'bg-[#a6d3f5]';
              return (
                <span
                  key={i}
                  className={`h-2.5 border border-[#141518]/30 transition-colors duration-100 ${
                    active ? `${tone} border-[#141518]` : 'bg-[#f6f3ec]'
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* Footer Registration Strip */}
        <div className="px-4 py-1.5 bg-[#f9b4d0] border-t-[1.5px] border-[#141518] flex items-center justify-between font-mono-spec text-[9.5px] font-bold uppercase tracking-wider">
          <span>Y2K ZINE EDITION</span>
          <span>LIVE READINESS</span>
        </div>
      </div>
    </div>
  );
};
