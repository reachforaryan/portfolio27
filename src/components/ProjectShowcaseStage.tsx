import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import type { ProjectItem } from '../data/portfolio';

interface ProjectShowcaseStageProps {
  projectId: ProjectItem['id'];
}

/* ============================================================================
   01: VOICE AI CUSTOMER AGENT — Interactive Live Call Console & Canvas Waveform
   ============================================================================ */

const VOICE_SCENARIOS = [
  {
    channel: 'PHONE CALL',
    tag: 'Twilio Media Streams',
    caller: '"Hey, where is my order #4821?"',
    tool: 'lookup_order("4821")',
    reply: '"It’s out for delivery and scheduled to arrive by 4:30 PM today."',
    latency: '310ms',
  },
  {
    channel: 'BROWSER VOICE',
    tag: 'FastAPI WebSockets',
    caller: '"Can I still return a jacket after 20 days?"',
    tool: 'check_policy("returns")',
    reply: '"Yes — unopened items have a 30-day window. Want me to start a return?"',
    latency: '280ms',
  },
  {
    channel: 'TEXT CHAT',
    tag: 'LangGraph MemorySaver',
    caller: '"Actually, have a human call me back at 6 PM."',
    tool: 'schedule_callback("18:00")',
    reply: '"Booked! A support specialist will call you at 6:00 PM with your full chat context."',
    latency: '190ms',
  },
] as const;

const VoiceAiShowcase: React.FC = () => {
  const [idx, setIdx] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hoverEnergyRef = useRef(0.35);

  const active = VOICE_SCENARIOS[idx];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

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
    let t = 0;
    let last = performance.now();

    const draw = () => {
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      t += dt * 3.2;

      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      const midY = h * 0.5;
      const energy = hoverEnergyRef.current;

      ctx.fillStyle = '#0e1015';
      ctx.fillRect(0, 0, w, h);

      // Subtle center baseline
      ctx.strokeStyle = 'rgba(246, 243, 236, 0.12)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(w, midY);
      ctx.stroke();

      // 3 layered zine waveforms (Sky, Butter Yellow, Hot Pink)
      const waves = [
        { color: '#a6d3f5', freq: 0.022, speed: 1.1, amp: h * 0.24 * (0.65 + energy * 0.55), width: 2 },
        { color: '#eae77b', freq: 0.034, speed: -1.5, amp: h * 0.2 * (0.6 + energy * 0.5), width: 2 },
        { color: '#f04491', freq: 0.048, speed: 2.0, amp: h * 0.16 * (0.55 + energy * 0.65), width: 2.4 },
      ];

      waves.forEach((wave, wIdx) => {
        ctx.strokeStyle = wave.color;
        ctx.lineWidth = wave.width;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 3) {
          const normX = x / Math.max(1, w);
          const env = Math.sin(normX * Math.PI); // taper neatly at edges
          const y =
            midY +
            Math.sin(x * wave.freq + t * wave.speed + idx * 1.4 + wIdx) *
              Math.cos(x * 0.013 - t * 0.7) *
              wave.amp *
              env;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      obs.disconnect();
    };
  }, [idx]);

  return (
    <div
      onMouseEnter={() => {
        hoverEnergyRef.current = 0.95;
      }}
      onMouseLeave={() => {
        hoverEnergyRef.current = 0.35;
      }}
      className="w-full h-full rounded-xl border-[2px] border-[#141518] shadow-[6px_6px_0px_#141518] bg-[#141518] text-[#f6f3ec] overflow-hidden flex flex-col"
    >
      {/* Top Channel Switcher Bar */}
      <div className="px-3.5 py-2 border-b border-white/15 flex flex-wrap items-center justify-between gap-2 bg-[#0e1015]">
        <div className="flex items-center gap-1.5">
          {VOICE_SCENARIOS.map((sc, i) => {
            const selected = i === idx;
            return (
              <button
                key={sc.channel}
                type="button"
                onClick={() => setIdx(i)}
                className={`px-2.5 py-1 font-mono-spec text-[9.5px] font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
                  selected
                    ? 'bg-[#eae77b] text-[#141518] border-[#141518]'
                    : 'bg-white/5 text-[#f6f3ec]/75 border-white/15 hover:bg-white/15 hover:text-white'
                }`}
              >
                {sc.channel}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 font-mono-spec text-[9.5px] font-bold">
          <span className="inline-flex items-center gap-1.5 text-[#f04491]">
            <span className="w-2 h-2 rounded-full bg-[#f04491] animate-pulse" />
            LIVE
          </span>
          <span className="text-[#a6d3f5] tabular-nums">{active.latency}</span>
        </div>
      </div>

      {/* Main Split: Live Waveform Left + Tool-Call Conversation Right */}
      <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12">
        {/* Live Audio Waveform */}
        <div className="md:col-span-5 border-b md:border-b-0 md:border-r border-white/15 flex flex-col justify-between bg-[#0e1015] min-h-[110px]">
          <div className="flex-1 min-h-0 relative">
            <canvas ref={canvasRef} className="block w-full h-full" />
          </div>
          <div className="px-3.5 py-2 border-t border-white/10 flex items-center justify-between font-mono-spec text-[9px] text-[#f6f3ec]/70">
            <span>{active.tag}</span>
            <span className="text-[#eae77b]">WHISPER + TTS</span>
          </div>
        </div>

        {/* Live Agent Turn & Tool Call */}
        <div className="md:col-span-7 p-3.5 sm:p-4 flex flex-col justify-between gap-2.5 bg-[#141518]">
          <div className="space-y-2">
            <div className="flex items-start gap-2">
              <span className="bg-[#f9b4d0] text-[#141518] font-mono-spec text-[8.5px] font-bold px-1.5 py-0.5 shrink-0 mt-0.5">
                USER
              </span>
              <p className="text-xs sm:text-[13px] text-[#f6f3ec] leading-snug">
                {active.caller}
              </p>
            </div>

            <div className="inline-flex items-center gap-1.5 bg-[#eae77b] text-[#141518] border border-[#141518] px-2.5 py-1 font-mono-spec text-[10px] font-bold">
              <span className="text-[#f04491]">⚡</span>
              <span>{active.tool}</span>
            </div>

            <div className="flex items-start gap-2">
              <span className="bg-[#a6d3f5] text-[#141518] font-mono-spec text-[8.5px] font-bold px-1.5 py-0.5 shrink-0 mt-0.5">
                AGENT
              </span>
              <p className="text-xs sm:text-[13px] text-[#f6f3ec]/90 leading-snug">
                {active.reply}
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-white/10 flex items-center justify-between">
            <span className="font-mono-spec text-[9px] text-[#f6f3ec]/55 uppercase">
              Click tabs to test each channel
            </span>
            <button
              type="button"
              onClick={() => setIdx((n) => (n + 1) % VOICE_SCENARIOS.length)}
              className="font-mono-spec text-[10px] font-bold text-[#eae77b] hover:text-[#f04491] cursor-pointer transition-colors"
            >
              Next Turn ↻
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   02: DISCORD MUSIC AGENT — Interactive Vinyl Deck + Natural-Language Queue
   ============================================================================ */

const MUSIC_TRACKS = [
  {
    prompt: '"play something chill for late-night coding"',
    title: 'Nujabes — Feather',
    platform: 'YT MUSIC',
    tone: 'bg-[#f9b4d0]',
    duration: '2:55',
    codec: 'OPUS 48kHz · 0ms TRANSCODE',
  },
  {
    prompt: '"queue up a bright indie track next"',
    title: 'Tame Impala — Borderline',
    platform: 'SPOTIFY',
    tone: 'bg-[#eae77b]',
    duration: '3:57',
    codec: 'PREFETCHED · GAPLESS',
  },
  {
    prompt: '"switch to upbeat synthwave"',
    title: 'Daft Punk — Voyager',
    platform: 'APPLE MUSIC',
    tone: 'bg-[#a6d3f5]',
    duration: '3:47',
    codec: 'DIRECT WEBM PASSTHROUGH',
  },
] as const;

const DiscordMusicShowcase: React.FC = () => {
  const [trackIdx, setTrackIdx] = useState(0);
  const [playing, setPlaying] = useState(true);

  const track = MUSIC_TRACKS[trackIdx];

  return (
    <div className="w-full h-full rounded-xl border-[2px] border-[#141518] shadow-[6px_6px_0px_#141518] bg-[#f6f3ec] text-[#141518] overflow-hidden grid grid-cols-1 md:grid-cols-12">
      {/* Left 5 cols: Spinning Holographic Zine Disc + Controls */}
      <div className="md:col-span-5 bg-[#141518] text-[#f6f3ec] p-4 flex flex-col justify-between items-center border-b md:border-b-0 md:border-r-[2px] border-[#141518]">
        <div className="w-full flex items-center justify-between font-mono-spec text-[9px] font-bold">
          <span className="text-[#eae77b]">GEMINI AUDIO DECK</span>
          <span className="bg-[#f04491] text-white px-1.5 py-0.5">
            {playing ? 'PLAYING' : 'PAUSED'}
          </span>
        </div>

        {/* Big Interactive Spinning CD + Tonearm */}
        <div className="relative my-2 flex items-center justify-center">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause disc' : 'Play disc'}
            className={`w-28 h-28 sm:w-32 sm:h-32 rounded-full border-[2px] border-[#f6f3ec] shadow-[0_0_0_2px_#141518,4px_4px_0px_#f04491] flex items-center justify-center cursor-pointer transition-transform hover:scale-105 ${
              playing ? 'animate-cd-spin' : ''
            }`}
            style={{
              background:
                'conic-gradient(from 15deg, #a6d3f5, #ffffff, #f9b4d0, #eae77b, #a6d3f5)',
            }}
          >
            <div className="w-11 h-11 rounded-full bg-[#141518] border-[2px] border-[#f6f3ec] flex items-center justify-center">
              <div className="w-3.5 h-3.5 rounded-full bg-[#f04491]" />
            </div>
          </button>

          {/* Animated EQ bars beside disc */}
          <div className="ml-4 flex items-end gap-1.5 h-16">
            {[0.45, 0.95, 0.65, 1, 0.5, 0.85].map((v, i) => (
              <span
                key={i}
                className={`w-2 border border-[#141518] origin-bottom ${
                  i % 3 === 0
                    ? 'bg-[#f04491]'
                    : i % 2 === 0
                      ? 'bg-[#eae77b]'
                      : 'bg-[#a6d3f5]'
                } ${
                  playing
                    ? i % 3 === 0
                      ? 'animate-eq-1'
                      : i % 2 === 0
                        ? 'animate-eq-2'
                        : 'animate-eq-3'
                    : ''
                }`}
                style={{ height: `${Math.round(v * (playing ? 56 : 16))}px` }}
              />
            ))}
          </div>
        </div>

        <div className="w-full flex items-center justify-between gap-2 font-mono-spec text-[9px]">
          <span className="text-[#a6d3f5] truncate">{track.codec}</span>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="bg-[#eae77b] text-[#141518] px-2 py-0.5 font-bold cursor-pointer hover:bg-[#f9b4d0] transition-colors shrink-0"
          >
            {playing ? '❚❚ PAUSE' : '▶ PLAY'}
          </button>
        </div>
      </div>

      {/* Right 7 cols: Natural-Language Discord Prompt + Interactive Queue */}
      <div className="md:col-span-7 p-4 flex flex-col justify-between gap-2.5 graph-paper">
        <div className="bg-white border-[1.5px] border-[#141518] shadow-[3px_3px_0px_#141518] p-2.5 space-y-1">
          <div className="flex items-center justify-between font-mono-spec text-[9px] font-bold">
            <span className="text-[#f04491]">@music-bot</span>
            <span className="text-[#141518]/60">PLAIN-ENGLISH REQUEST</span>
          </div>
          <p className="font-editorial italic text-base sm:text-lg text-[#141518] leading-snug">
            {track.prompt}
          </p>
        </div>

        {/* Clickable Queue Rows */}
        <div className="space-y-1.5">
          {MUSIC_TRACKS.map((item, i) => {
            const active = i === trackIdx;
            return (
              <button
                key={item.title}
                type="button"
                onClick={() => {
                  setTrackIdx(i);
                  setPlaying(true);
                }}
                className={`w-full px-3 py-2 border-[1.5px] border-[#141518] flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#141518] text-white shadow-[3px_3px_0px_#f04491]'
                    : 'bg-white text-[#141518] hover:bg-[#eae77b]'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`${item.tone} text-[#141518] border border-[#141518] px-1.5 py-0.5 font-mono-spec text-[8.5px] font-bold shrink-0`}
                  >
                    {item.platform}
                  </span>
                  <span className="text-xs font-bold truncate">{item.title}</span>
                </div>
                <span className="font-mono-spec text-[10px] opacity-75 tabular-nums shrink-0">
                  {item.duration}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   03: MULTIAGENT YOUTUBE — Interactive 4-Agent Pipeline + Live 9:16 Preview
   ============================================================================ */

const PIPELINE_STEPS = [
  {
    num: '01',
    name: 'Script & Hook',
    tool: 'OpenAI',
    tone: 'bg-white',
    badge: 'DRAFTING HOOK',
    previewTitle: 'Why AI Agents Forget',
    previewLine: '"Give an LLM a loop without memory, and it repeats itself in 3 turns."',
    caption: 'SCRIPT · 48 SEC PACING',
  },
  {
    num: '02',
    name: 'Fact-Check',
    tool: 'DuckDuckGo',
    tone: 'bg-[#eae77b]',
    badge: 'VERIFIED ✓',
    previewTitle: 'Claim Check Passed',
    previewLine: '✓ Checked 2 claims against live web docs before recording voiceover.',
    caption: '0 HALLUCINATIONS FLAGGED',
  },
  {
    num: '03',
    name: 'Voice & Subs',
    tool: '11Labs + Whisper',
    tone: 'bg-[#f9b4d0]',
    badge: 'SYNCING AUDIO',
    previewTitle: 'WHY AGENTS NEED',
    previewLine: 'Word-level timestamps aligned locally with Whisper for punchy captions.',
    caption: 'VOICEOVER + CAPTIONS',
  },
  {
    num: '04',
    name: 'Final Render',
    tool: 'MoviePy + FFmpeg',
    tone: 'bg-[#a6d3f5]',
    badge: 'EXPORT READY',
    previewTitle: 'short_final.mp4',
    previewLine: '1080×1920 vertical cut with scenes, subtitles, thumbnail & SEO tags.',
    caption: 'READY TO UPLOAD',
  },
] as const;

const MultiagentYoutubeShowcase: React.FC = () => {
  const [stepIdx, setStepIdx] = useState(0);
  const step = PIPELINE_STEPS[stepIdx];

  return (
    <div className="w-full h-full rounded-xl border-[2px] border-[#141518] shadow-[6px_6px_0px_#141518] bg-[#f6f3ec] text-[#141518] overflow-hidden grid grid-cols-1 md:grid-cols-12">
      {/* Left 7 cols: Interactive 4-Agent LangGraph Flow */}
      <div className="md:col-span-7 p-4 flex flex-col justify-between gap-2.5 border-b md:border-b-0 md:border-r-[2px] border-[#141518] graph-paper">
        <div className="flex items-center justify-between font-mono-spec text-[9.5px] font-bold">
          <span>TOPIC → FULL SHORT PIPELINE</span>
          <span className="bg-[#eae77b] border border-[#141518] px-1.5 py-0.5">
            CLICK A STAGE
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 my-auto">
          {PIPELINE_STEPS.map((item, i) => {
            const active = i === stepIdx;
            return (
              <button
                key={item.num}
                type="button"
                onClick={() => setStepIdx(i)}
                className={`p-2.5 border-[1.5px] border-[#141518] text-left flex flex-col justify-between gap-1.5 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#141518] text-white shadow-[3px_3px_0px_#f04491] -translate-y-0.5'
                    : `${item.tone} text-[#141518] hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_#141518]`
                }`}
              >
                <div className="flex items-center justify-between font-mono-spec text-[9px] font-bold">
                  <span
                    className={`px-1.5 py-0.5 border border-[#141518] ${
                      active ? 'bg-[#eae77b] text-[#141518]' : 'bg-white text-[#141518]'
                    }`}
                  >
                    {item.num}
                  </span>
                  <span className={active ? 'text-[#a6d3f5]' : 'text-[#141518]/65'}>
                    {item.tool}
                  </span>
                </div>
                <div className="font-poster text-lg uppercase leading-none">
                  {item.name}
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between font-mono-spec text-[9.5px] font-bold text-[#141518]/70">
          <span>LANGGRAPH ORCHESTRATION</span>
          <button
            type="button"
            onClick={() => setStepIdx((n) => (n + 1) % PIPELINE_STEPS.length)}
            className="text-[#f04491] hover:underline cursor-pointer"
          >
            Step Forward →
          </button>
        </div>
      </div>

      {/* Right 5 cols: Live 9:16 Vertical Short Frame */}
      <div className="md:col-span-5 bg-[#141518] text-[#f6f3ec] p-4 flex items-center justify-center">
        <div className="w-full max-w-[205px] h-full min-h-[185px] rounded-lg border-[1.5px] border-[#f6f3ec]/30 bg-[#0e1015] p-3 flex flex-col justify-between shadow-[4px_4px_0px_#f04491]">
          <div className="flex items-center justify-between font-mono-spec text-[8.5px] font-bold">
            <span className="inline-flex items-center gap-1 text-[#eae77b]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#f04491] animate-pulse" />
              9:16
            </span>
            <span className="bg-[#f04491] text-white px-1.5 py-0.5">
              {step.badge}
            </span>
          </div>

          <div className="my-auto py-2 space-y-1.5 text-center">
            <div className="font-poster text-xl uppercase leading-tight text-[#eae77b]">
              {step.previewTitle}
            </div>
            <p className="text-[11px] text-[#f6f3ec]/85 leading-snug">
              {step.previewLine}
            </p>
          </div>

          <div className="space-y-1.5">
            {/* Progress bar tied to active pipeline stage */}
            <div className="w-full h-1.5 bg-white/15 overflow-hidden">
              <div
                className="h-full bg-[#a6d3f5] transition-all duration-300"
                style={{ width: `${((stepIdx + 1) / PIPELINE_STEPS.length) * 100}%` }}
              />
            </div>
            <div className="font-mono-spec text-[8px] font-bold text-[#a6d3f5] text-center">
              {step.caption}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   WRAPPER WITH SMOOTH PROJECT SWITCH TRANSITION
   ============================================================================ */

export const ProjectShowcaseStage: React.FC<ProjectShowcaseStageProps> = ({
  projectId,
}) => {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!wrapRef.current) return;
    const tween = gsap.fromTo(
      wrapRef.current,
      { opacity: 0.35, y: 8 },
      { opacity: 1, y: 0, duration: 0.3, ease: 'power3.out' },
    );
    return () => {
      tween.kill();
    };
  }, [projectId]);

  return (
    <div ref={wrapRef} className="w-full h-full">
      {projectId === 'voice-ai' && <VoiceAiShowcase />}
      {projectId === 'discord-music' && <DiscordMusicShowcase />}
      {projectId === 'multiagent-youtube' && <MultiagentYoutubeShowcase />}
    </div>
  );
};
