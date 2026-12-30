import React from 'react';
import { SKILL_GROUPS } from '../../data/portfolio';

const TILE_THEMES = [
  { bg: 'bg-[#eae77b]', text: 'text-[#141518]', badge: 'bg-white text-[#141518]' },
  { bg: 'bg-[#a6d3f5]', text: 'text-[#141518]', badge: 'bg-white text-[#141518]' },
  { bg: 'bg-[#f9b4d0]', text: 'text-[#141518]', badge: 'bg-white text-[#141518]' },
  { bg: 'bg-[#f6f3ec]', text: 'text-[#141518]', badge: 'bg-[#eae77b] text-[#141518]' },
  { bg: 'bg-white', text: 'text-[#141518]', badge: 'bg-[#a6d3f5] text-[#141518]' },
  { bg: 'bg-[#141518]', text: 'text-white', badge: 'bg-[#f04491] text-white' },
];

export const SkillsSection: React.FC = () => {
  return (
    <div className="flex flex-col lg:h-full min-h-0">
      {/* Header Banner */}
      <div className="px-6 sm:px-9 py-4 border-b-[1.5px] border-[#141518] bg-[#f6f3ec] flex flex-wrap items-baseline justify-between gap-3 shrink-0">
        <div className="flex items-baseline gap-4">
          <h2 className="font-poster text-3xl sm:text-4xl uppercase leading-none text-[#141518]">
            WHAT I BUILD WITH
          </h2>
          <span className="font-editorial italic text-xl text-[#141518]/75 hidden sm:inline">
            The stack behind my AI agents, voice pipelines, and backends.
          </span>
        </div>
        <span className="font-annotation text-2xl font-bold text-[#f04491] -rotate-2">
          my daily toolkit!
        </span>
      </div>

      {/* Vibrant 6-Block Color-Blocked Zine Grid */}
      <div className="flex-1 min-h-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {SKILL_GROUPS.map((group, idx) => {
          const theme = TILE_THEMES[idx % TILE_THEMES.length];
          return (
            <div
              key={group.category}
              className={`${theme.bg} ${theme.text} p-6 sm:p-7 border-b-[1.5px] sm:border-r-[1.5px] border-[#141518] flex flex-col justify-between gap-4`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`${theme.badge} border border-[#141518] px-2 py-0.5 font-mono-spec text-[10px] font-bold uppercase tracking-wider`}
                >
                  0{idx + 1}
                </span>
                <span className="font-mono-spec text-[10px] uppercase tracking-[0.14em] opacity-70">
                  {group.items.length} Tools
                </span>
              </div>

              <div className="space-y-2.5">
                <h3 className="font-poster text-2xl sm:text-3xl uppercase leading-none">
                  {group.category}
                </h3>
                <p className="font-editorial italic text-base sm:text-lg leading-snug opacity-85">
                  {group.note}
                </p>
                <p className="font-mono-spec text-xs sm:text-[13px] leading-[1.8] opacity-95 pt-1">
                  {group.items.join('  /  ')}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
