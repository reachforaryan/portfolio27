import React, { useState } from 'react';
import { PROFILE } from '../../data/portfolio';

export const ContactSection: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 h-full min-h-0">
      {/* Left 7 cols: Butter-Yellow Bold Poster Call-to-Action */}
      <div className="lg:col-span-7 bg-[#eae77b] p-7 sm:p-11 flex flex-col justify-between gap-6 border-b-[1.5px] lg:border-b-0 lg:border-r-[1.5px] border-[#141518]">
        <div className="space-y-4">
          <span className="font-annotation text-3xl font-bold text-[#f04491] inline-block -rotate-2">
            let&apos;s build something!
          </span>
          <h2 className="font-poster text-5xl sm:text-7xl uppercase leading-[0.88] text-[#141518]">
            LET&apos;S SHIP SOMETHING WORTH TALKING ABOUT.
          </h2>
          <p className="font-editorial italic text-2xl text-[#141518]/85 max-w-[38ch] leading-snug">
            {PROFILE.availability} — AI Engineering, Multi-Agent Systems, and Backend roles.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={`mailto:${PROFILE.email}`}
            className="btn-ink-solid px-6 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider"
          >
            Email Aryan →
          </a>
          <a
            href={PROFILE.resumeUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-chrome px-6 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider"
          >
            Resume PDF ↗
          </a>
        </div>
      </div>

      {/* Right 5 cols: Stacked Color-Blocked Direct Channels */}
      <div className="lg:col-span-5 grid grid-rows-3 h-full">
        {/* Sky-Blue Direct Email */}
        <div className="bg-[#a6d3f5] p-6 sm:p-8 border-b-[1.5px] border-[#141518] flex flex-col justify-center gap-2">
          <span className="font-mono-spec text-[10px] font-bold uppercase tracking-[0.14em] text-[#141518]/70">
            Direct Email
          </span>
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono-spec text-sm sm:text-base font-bold text-[#141518] break-all">
              {PROFILE.email}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="btn-chrome px-3.5 py-1.5 text-xs font-bold uppercase cursor-pointer shrink-0"
            >
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
        </div>

        {/* Bubblegum-Pink Phone */}
        <div className="bg-[#f9b4d0] p-6 sm:p-8 border-b-[1.5px] border-[#141518] flex flex-col justify-center gap-1.5">
          <span className="font-mono-spec text-[10px] font-bold uppercase tracking-[0.14em] text-[#141518]/70">
            Phone
          </span>
          <span className="font-poster text-3xl text-[#141518] tabular-nums">
            {PROFILE.phone}
          </span>
        </div>

        {/* Split Black / Cream GitHub & LinkedIn */}
        <div className="grid grid-cols-2 divide-x-[1.5px] divide-[#141518]">
          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="bg-[#141518] text-white hover:bg-[#f04491] p-6 flex flex-col justify-between transition-colors"
          >
            <span className="font-mono-spec text-[10px] uppercase tracking-wider opacity-75">
              Code
            </span>
            <span className="font-poster text-3xl uppercase">GitHub ↗</span>
          </a>
          <a
            href={PROFILE.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            className="bg-[#f6f3ec] text-[#141518] hover:bg-[#eae77b] p-6 flex flex-col justify-between transition-colors"
          >
            <span className="font-mono-spec text-[10px] uppercase tracking-wider opacity-70">
              Network
            </span>
            <span className="font-poster text-3xl uppercase">LinkedIn ↗</span>
          </a>
        </div>
      </div>
    </div>
  );
};
