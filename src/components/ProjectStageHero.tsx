import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import type { ProjectItem } from '../data/portfolio';

interface ProjectStageHeroProps {
  projectId: ProjectItem['id'];
}

/**
 * Crisp, theme-matched Y2K Zine mini-previews (zero AI-generated images).
 * Built strictly in our Golf le Fleur × Y2K zine palette:
 * #F6F3EC · #A6D3F5 · #F9B4D0 · #EAE77B · #F04491 · #141518
 */
export const ProjectStageHero: React.FC<ProjectStageHeroProps> = ({ projectId }) => {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!wrapRef.current) return;
    const tween = gsap.fromTo(
      wrapRef.current,
      { opacity: 0.4, y: 6 },
      { opacity: 1, y: 0, duration: 0.3, ease: 'power3.out' },
    );
    return () => {
      tween.kill();
    };
  }, [projectId]);

  if (projectId === 'voice-ai') {
    return (
      <div
        ref={wrapRef}
        className="w-full h-full rounded-lg border-[1.5px] border-[#141518] shadow-[4px_4px_0px_#141518] bg-[#141518] text-[#f6f3ec] overflow-hidden flex flex-col justify-between p-3.5"
      >
        <div className="flex items-center justify-between font-mono-spec text-[9px] font-bold">
          <span className="inline-flex items-center gap-1.5 text-[#eae77b]">
            <span className="w-2 h-2 rounded-full bg-[#f04491] animate-pulse" />
            BIDIRECTIONAL VOICE
          </span>
          <span className="text-[#a6d3f5]">3 CHANNELS</span>
        </div>

        {/* Bold Zine Color-Blocked Waveform Visual */}
        <div className="my-auto py-2 flex items-center justify-center gap-1.5 h-16">
          {[0.35, 0.85, 0.55, 1, 0.45, 0.9, 0.65, 0.95, 0.4, 0.8, 0.5].map((v, i) => (
            <span
              key={i}
              className={`w-2 rounded-full origin-center ${
                i % 3 === 0
                  ? 'bg-[#f04491] animate-eq-1'
                  : i % 2 === 0
                    ? 'bg-[#eae77b] animate-eq-2'
                    : 'bg-[#a6d3f5] animate-eq-3'
              }`}
              style={{ height: `${Math.round(v * 52)}px` }}
            />
          ))}
        </div>

        <div className="grid grid-cols-3 gap-1.5 font-mono-spec text-[8.5px] font-bold text-center text-[#141518]">
          <span className="bg-[#f9b4d0] py-1 rounded-[3px]">PHONE</span>
          <span className="bg-[#a6d3f5] py-1 rounded-[3px]">BROWSER</span>
          <span className="bg-[#eae77b] py-1 rounded-[3px]">CHAT</span>
        </div>
      </div>
    );
  }

  if (projectId === 'discord-music') {
    return (
      <div
        ref={wrapRef}
        className="w-full h-full rounded-lg border-[1.5px] border-[#141518] shadow-[4px_4px_0px_#141518] bg-[#f6f3ec] text-[#141518] overflow-hidden flex flex-col justify-between p-3.5"
      >
        <div className="flex items-center justify-between font-mono-spec text-[9px] font-bold">
          <span>GEMINI AUDIO DECK</span>
          <span className="bg-[#f04491] text-white px-1.5 py-0.5">0ms OPUS</span>
        </div>

        <div className="my-auto flex items-center justify-center gap-4 py-1">
          {/* Crisp Spinning Zine CD */}
          <div
            className="w-16 h-16 rounded-full border-[1.5px] border-[#141518] shadow-[3px_3px_0px_#141518] flex items-center justify-center animate-cd-spin shrink-0"
            style={{
              background:
                'conic-gradient(from 0deg, #a6d3f5, #ffffff, #f9b4d0, #eae77b, #a6d3f5)',
            }}
          >
            <div className="w-4.5 h-4.5 rounded-full bg-[#141518] border-2 border-[#f6f3ec]" />
          </div>

          {/* Crisp Equalizer */}
          <div className="flex items-end gap-1.5 h-12">
            {[0.5, 1, 0.65, 0.9, 0.4, 0.8].map((v, i) => (
              <span
                key={i}
                className={`w-2 border border-[#141518] origin-bottom ${
                  i % 2 === 0 ? 'bg-[#f9b4d0] animate-eq-1' : 'bg-[#a6d3f5] animate-eq-2'
                }`}
                style={{ height: `${Math.round(v * 42)}px` }}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-1.5 font-mono-spec text-[8.5px] font-bold text-center">
          <span className="bg-[#f9b4d0] border border-[#141518] py-1">YT MUSIC</span>
          <span className="bg-[#eae77b] border border-[#141518] py-1">SPOTIFY</span>
          <span className="bg-[#a6d3f5] border border-[#141518] py-1">APPLE</span>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={wrapRef}
      className="w-full h-full rounded-lg border-[1.5px] border-[#141518] shadow-[4px_4px_0px_#141518] bg-[#f6f3ec] text-[#141518] overflow-hidden flex flex-col justify-between p-3.5"
    >
      <div className="flex items-center justify-between font-mono-spec text-[9px] font-bold">
        <span>9:16 SHORTS ENGINE</span>
        <span className="inline-flex items-center gap-1 text-[#f04491]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#f04491] animate-pulse" />
          AUTO
        </span>
      </div>

      <div className="my-auto grid grid-cols-12 gap-2.5 items-center py-1">
        <div className="col-span-4 aspect-[9/14] bg-[#141518] rounded border border-[#141518] p-1.5 flex flex-col justify-between">
          <span className="w-1.5 h-1.5 rounded-full bg-[#f04491]" />
          <div className="space-y-1">
            <div className="h-1 w-full bg-[#a6d3f5]" />
            <div className="h-1 w-2/3 bg-[#f9b4d0]" />
          </div>
          <div className="bg-[#eae77b] text-[#141518] font-mono-spec text-[6.5px] font-bold text-center py-0.5">
            SUBS
          </div>
        </div>

        <div className="col-span-8 space-y-1 font-mono-spec text-[8.5px] font-bold">
          <div className="bg-white border border-[#141518] px-2 py-1 flex justify-between">
            <span>01 SCRIPT</span>
            <span className="text-[#141518]/60">OPENAI</span>
          </div>
          <div className="bg-[#eae77b] border border-[#141518] px-2 py-1 flex justify-between">
            <span>02 VERIFY</span>
            <span className="text-[#141518]/60">DDG</span>
          </div>
          <div className="bg-[#f9b4d0] border border-[#141518] px-2 py-1 flex justify-between">
            <span>03 VOICE</span>
            <span className="text-[#141518]/60">11LABS</span>
          </div>
          <div className="bg-[#a6d3f5] border border-[#141518] px-2 py-1 flex justify-between">
            <span>04 RENDER</span>
            <span className="text-[#141518]/60">FFMPEG</span>
          </div>
        </div>
      </div>

      <div className="font-mono-spec text-[8.5px] font-bold text-[#141518]/70 flex justify-between">
        <span>SINGLE TOPIC → VIDEO</span>
        <span>LANGGRAPH</span>
      </div>
    </div>
  );
};
