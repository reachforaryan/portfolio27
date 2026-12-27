import React from 'react';
import { CERTIFICATIONS, PROFILE, type SectionId } from '../../data/portfolio';
import { DraggableSticker } from '../ReactBitsKit';

interface AboutSectionProps {
  onNavigate: (section: SectionId) => void;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ onNavigate }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 h-full min-h-0">
      {/* Left 7 cols: Warm Graph Paper Editorial Story */}
      <div className="lg:col-span-7 graph-paper p-6 sm:p-10 flex flex-col justify-between border-b-[1.5px] lg:border-b-0 lg:border-r-[1.5px] border-[#141518] relative">
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-3">
            <span className="font-annotation text-2xl font-bold text-[#f04491] -rotate-2">
              about aryan — the short version
            </span>
            <DraggableSticker
              initialRotate={4}
              className="hidden sm:inline-flex bg-[#eae77b] border-[1.5px] border-[#141518] shadow-[3px_3px_0px_#141518] px-3 py-1 font-mono-spec text-[10px] font-bold uppercase"
            >
              VIT &apos;26 · CGPA {PROFILE.education.cgpa}
            </DraggableSticker>
          </div>

          <h2 className="font-poster text-4xl sm:text-6xl uppercase leading-[0.9] text-[#141518]">
            ENGINEERING RESPONSIVE{' '}
            <span className="relative inline-block">
              <span
                aria-hidden="true"
                className="absolute -inset-x-1.5 bottom-0.5 h-[42%] bg-[#eae77b] -z-10"
              />
              AI SYSTEMS
            </span>{' '}
            THAT SHIP.
          </h2>

          <p className="font-editorial italic text-2xl text-[#141518]/85 leading-snug max-w-[46ch]">
            {PROFILE.statement}
          </p>

          <p className="text-sm sm:text-[15px] text-[#141518]/85 leading-[1.75] max-w-[56ch]">
            {PROFILE.extendedBio}
          </p>
        </div>

        <div className="pt-6 border-t-[1.5px] border-[#141518]/15 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="btn-ink-solid px-5 py-2.5 text-xs font-bold uppercase tracking-wider cursor-pointer"
          >
            Explore Projects →
          </button>
          <button
            type="button"
            onClick={() => onNavigate('experience')}
            className="btn-chrome px-5 py-2.5 text-xs font-bold uppercase tracking-wider cursor-pointer"
          >
            Experience
          </button>
          <button
            type="button"
            onClick={() => onNavigate('skills')}
            className="btn-chrome px-5 py-2.5 text-xs font-bold uppercase tracking-wider cursor-pointer"
          >
            Full Stack
          </button>
          <a
            href={PROFILE.resumeUrl}
            target="_blank"
            rel="noreferrer"
            className="font-mono-spec text-xs font-bold underline underline-offset-4 hover:text-[#f04491] px-2"
          >
            Resume PDF ↗
          </a>
        </div>
      </div>

      {/* Right 5 cols: Stacked Color-Blocked Education, Certifications & Focus */}
      <div className="lg:col-span-5 grid grid-rows-3 h-full">
        {/* Sky-Blue Education Block */}
        <div className="bg-[#a6d3f5] p-6 sm:p-7 border-b-[1.5px] border-[#141518] flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="bg-white border-[1.5px] border-[#141518] px-2.5 py-0.5 font-mono-spec text-[10px] font-bold uppercase shadow-[2px_2px_0px_#141518]">
              Education
            </span>
            <span className="font-mono-spec text-xs font-bold tabular-nums">
              CLASS OF {PROFILE.education.year}
            </span>
          </div>
          <div>
            <h3 className="font-poster text-2xl sm:text-3xl uppercase leading-none text-[#141518]">
              {PROFILE.education.school}
            </h3>
            <p className="text-sm font-medium text-[#141518]/85 mt-1">
              {PROFILE.education.degree} · CGPA {PROFILE.education.cgpa}
            </p>
          </div>
        </div>

        {/* Bubblegum-Pink Certifications Block */}
        <div className="bg-[#f9b4d0] p-6 sm:p-7 border-b-[1.5px] border-[#141518] flex flex-col justify-between">
          <span className="bg-white border-[1.5px] border-[#141518] px-2.5 py-0.5 font-mono-spec text-[10px] font-bold uppercase self-start shadow-[2px_2px_0px_#141518]">
            Certifications
          </span>
          <div className="space-y-2.5">
            {CERTIFICATIONS.map((cert) => (
              <div key={cert.name} className="flex items-baseline justify-between gap-3">
                <span className="text-sm font-bold text-[#141518] leading-snug">
                  {cert.name}
                </span>
                <span className="font-mono-spec text-[10px] text-[#141518]/75 shrink-0">
                  {cert.validity}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Butter-Yellow Focus / Availability Block */}
        <div className="bg-[#eae77b] p-6 sm:p-7 flex flex-col justify-between">
          <span className="font-annotation text-2xl font-bold text-[#f04491]">
            currently open to:
          </span>
          <div className="space-y-1">
            <div className="font-poster text-2xl uppercase leading-none text-[#141518]">
              AI Engineering · Multi-Agent · Backend
            </div>
            <p className="font-mono-spec text-[11px] text-[#141518]/75">
              2× Artificial Intelligence Intern at Beans.AI
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
