import React, { useState } from 'react';
import { PROJECTS } from '../../data/portfolio';
import { ProjectStageHero } from '../ProjectStageHero';
import { DecryptedText } from '../ReactBitsKit';

interface ProjectsSectionProps {
  initialProjectId?: string;
}

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({ initialProjectId }) => {
  const [selectedId, setSelectedId] = useState(initialProjectId ?? PROJECTS[0].id);
  const current = PROJECTS.find((p) => p.id === selectedId) ?? PROJECTS[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 h-full min-h-0">
      {/* Left 4 cols: Bubblegum-Pink Numbered Switcher */}
      <div className="lg:col-span-4 bg-[#f9b4d0] border-b-[1.5px] lg:border-b-0 lg:border-r-[1.5px] border-[#141518] flex flex-col">
        <div className="px-6 py-3.5 border-b-[1.5px] border-[#141518] flex items-center justify-between">
          <span className="font-mono-spec text-[10.5px] font-bold uppercase tracking-[0.14em]">
            Projects · 0{PROJECTS.length} Builds
          </span>
          <span className="font-annotation text-lg font-bold text-[#141518]">
            pick one!
          </span>
        </div>

        <div className="flex-1 flex flex-col divide-y-[1.5px] divide-[#141518]">
          {PROJECTS.map((project, idx) => {
            const isSelected = project.id === current.id;
            return (
              <button
                key={project.id}
                type="button"
                onClick={() => setSelectedId(project.id)}
                className={`flex-1 p-6 text-left flex flex-col justify-between transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#141518] text-white'
                    : 'bg-[#f9b4d0] text-[#141518] hover:bg-[#f5a0c3]'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span
                    className={`font-poster text-2xl leading-none px-2 py-0.5 border border-[#141518] tabular-nums ${
                      isSelected ? 'bg-[#eae77b] text-[#141518]' : 'bg-white text-[#141518]'
                    }`}
                  >
                    0{idx + 1}
                  </span>
                  <span className="font-mono-spec text-[10px] uppercase tracking-wider opacity-75">
                    {project.year}
                  </span>
                </div>

                <div className="mt-3">
                  <div className="font-poster text-2xl uppercase leading-none">
                    {project.title}
                  </div>
                  <div
                    className={`font-mono-spec text-[10px] mt-1.5 ${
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

      {/* Right 8 cols: Top Sky-Blue Interactive Visual + Bottom Butter-Yellow & Paper Specs */}
      <div className="lg:col-span-8 flex flex-col h-full min-h-0">
        {/* Sky-Blue Clean Framed Editorial Artwork Stage (Zero Glare Overlay) */}
        <div className="bg-[#a6d3f5] border-b-[1.5px] border-[#141518] flex-1 min-h-[260px] p-5 sm:p-6 flex items-center justify-center relative overflow-hidden">
          <div className="w-full max-w-[540px] h-full max-h-[300px]">
            <ProjectStageHero projectId={current.id} />
          </div>
        </div>

        {/* Bottom Warm Paper & Butter-Yellow Deep Dive */}
        <div className="graph-paper p-6 sm:p-7 flex flex-col justify-between gap-4 shrink-0">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <h2 className="font-poster text-3xl sm:text-4xl uppercase leading-none text-[#141518]">
                {current.title}
              </h2>
              <p className="font-editorial italic text-xl text-[#141518]/80 mt-1">
                {current.tagline}
              </p>
            </div>

            <a
              href={current.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-ink-solid px-5 py-2.5 text-xs font-bold uppercase tracking-wider shrink-0"
            >
              View on GitHub ↗
            </a>
          </div>

          <ul className="space-y-2.5">
            {current.highlights.map((bullet) => (
              <li
                key={bullet}
                className="text-sm text-[#141518]/90 leading-[1.6] pl-4 relative before:content-['◆'] before:absolute before:left-0 before:top-[0.15em] before:text-[9px] before:text-[#f04491]"
              >
                {bullet}
              </li>
            ))}
          </ul>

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
