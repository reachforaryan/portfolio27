import React, { useState } from 'react';
import { PROJECTS } from '../../data/portfolio';
import { MarkerArrowCurved } from '../MarkerDoodles';
import { ProjectShowcaseStage } from '../ProjectShowcaseStage';
import { DecryptedText } from '../ReactBitsKit';

interface ProjectsSectionProps {
  initialProjectId?: string;
}

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({ initialProjectId }) => {
  const [selectedId, setSelectedId] = useState(initialProjectId ?? PROJECTS[0].id);
  const current = PROJECTS.find((p) => p.id === selectedId) ?? PROJECTS[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 lg:h-full min-h-0">
      {/* Left 4 cols: Compact 3-Tab Strip on Mobile, Numbered Switcher on Desktop */}
      <div className="lg:col-span-4 bg-[#f9b4d0] border-b-[1.5px] lg:border-b-0 lg:border-r-[1.5px] border-[#141518] flex flex-col">
        <div className="px-4 sm:px-6 py-2.5 sm:py-3.5 border-b-[1.5px] border-[#141518] flex items-center justify-between select-none">
          <span className="font-mono-spec text-[10.5px] font-bold uppercase tracking-[0.14em]">
            Projects · 0{PROJECTS.length} Builds
          </span>
          <span className="font-annotation text-lg font-bold text-[#141518]">
            pick one!
          </span>
        </div>

        <div className="grid grid-cols-3 divide-x-[1.5px] divide-[#141518] lg:flex lg:flex-1 lg:flex-col lg:divide-x-0 lg:divide-y-[1.5px]">
          {PROJECTS.map((project, idx) => {
            const isSelected = project.id === current.id;
            return (
              <button
                key={project.id}
                type="button"
                onClick={() => setSelectedId(project.id)}
                className={`p-3 sm:p-4 lg:p-6 lg:flex-1 text-left flex flex-col justify-between transition-colors cursor-pointer min-w-0 ${
                  isSelected
                    ? 'bg-[#141518] text-white'
                    : 'bg-[#f9b4d0] text-[#141518] hover:bg-[#f5a0c3]'
                }`}
              >
                <div className="flex items-center justify-between w-full gap-1">
                  <span
                    className={`font-poster text-base sm:text-xl lg:text-2xl leading-none px-1.5 sm:px-2 py-0.5 border border-[#141518] tabular-nums ${
                      isSelected ? 'bg-[#eae77b] text-[#141518]' : 'bg-white text-[#141518]'
                    }`}
                  >
                    0{idx + 1}
                  </span>
                  <span className="hidden sm:inline font-mono-spec text-[10px] uppercase tracking-wider opacity-75">
                    {project.year}
                  </span>
                </div>

                <div className="mt-2 lg:mt-3 min-w-0">
                  <div className="font-poster text-sm sm:text-xl lg:text-2xl uppercase leading-tight truncate lg:whitespace-normal">
                    {project.title}
                  </div>
                  <div
                    className={`hidden lg:block font-mono-spec text-[10px] mt-1.5 ${
                      isSelected ? 'text-[#a6d3f5]' : 'text-[#141518]/75'
                    }`}
                  >
                    {project.metric}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right 8 cols: Top Sky-Blue Interactive Showcase + Bottom Case Study Breakdown */}
      <div className="lg:col-span-8 flex flex-col lg:h-full min-h-0">
        {/* Sky-Blue Full-Stage Interactive Project Preview */}
        <div className="bg-[#a6d3f5] border-b-[1.5px] border-[#141518] lg:flex-1 lg:min-h-[270px] px-3.5 sm:px-6 pt-3 pb-4 sm:pb-5 flex flex-col justify-between gap-2.5 relative">
          <div className="flex items-start justify-between gap-2 select-none pointer-events-none">
            <div className="bg-white border-[1.5px] border-[#141518] px-2.5 py-0.5 font-mono-spec text-[9.5px] sm:text-[10px] font-bold uppercase tracking-wider shadow-[2px_2px_0px_#141518] truncate">
              PREVIEW // {current.category}
            </div>
            <div className="hidden sm:flex items-start gap-1 shrink-0">
              <span className="font-annotation text-lg font-bold text-[#141518] -rotate-2 leading-none">
                try clicking around!
              </span>
              <MarkerArrowCurved className="w-7 h-5 mt-1 -scale-x-100" />
            </div>
          </div>

          <div className="lg:flex-1 min-h-0 w-full">
            <ProjectShowcaseStage projectId={current.id} />
          </div>
        </div>

        {/* Bottom Warm Paper Case Study Deep Dive */}
        <div className="graph-paper p-5 sm:p-7 flex flex-col justify-between gap-4 shrink-0">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <h2 className="font-poster text-3xl sm:text-4xl uppercase leading-none text-[#141518]">
                {current.title}
              </h2>
              <p className="font-editorial italic text-lg sm:text-xl text-[#141518]/85 mt-1">
                {current.tagline}
              </p>
            </div>

            <a
              href={current.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-ink-solid px-5 py-2.5 text-xs font-bold uppercase tracking-wider shrink-0"
            >
              Open Repo ↗
            </a>
          </div>

          {/* 3-Part Case Breakdown: Problem → How I Built It → Result */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-white border-[1.5px] border-[#141518] shadow-[3px_3px_0px_#141518] p-3.5 flex flex-col gap-1.5">
              <span className="font-mono-spec text-[10px] font-bold uppercase tracking-[0.12em] text-[#f04491]">
                The Problem
              </span>
              <p className="text-xs sm:text-[13px] text-[#141518]/90 leading-[1.55]">
                {current.problem}
              </p>
            </div>

            <div className="bg-white border-[1.5px] border-[#141518] shadow-[3px_3px_0px_#141518] p-3.5 flex flex-col gap-1.5">
              <span className="font-mono-spec text-[10px] font-bold uppercase tracking-[0.12em] text-[#141518]">
                How I Built It
              </span>
              <p className="text-xs sm:text-[13px] text-[#141518]/90 leading-[1.55]">
                {current.approach}
              </p>
            </div>

            <div className="bg-[#eae77b] border-[1.5px] border-[#141518] shadow-[3px_3px_0px_#141518] p-3.5 flex flex-col gap-1.5">
              <span className="font-mono-spec text-[10px] font-bold uppercase tracking-[0.12em] text-[#141518]">
                What It Does
              </span>
              <p className="text-xs sm:text-[13px] text-[#141518] font-medium leading-[1.55]">
                {current.outcome}
              </p>
            </div>
          </div>

          <div className="pt-3 border-t-[1.5px] border-[#141518]/15 flex flex-wrap items-center justify-between gap-3">
            <div className="bg-[#eae77b] border border-[#141518] px-3 py-1 font-mono-spec text-[11px] font-bold text-[#141518]">
              <DecryptedText text={current.stack.join('  /  ')} />
            </div>
            <span className="font-annotation text-xl font-bold text-[#f04491]">
              {current.metric}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
