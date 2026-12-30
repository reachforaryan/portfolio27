import React from 'react';
import { CERTIFICATIONS, EXPERIENCES, PROFILE } from '../../data/portfolio';

export const ExperienceSection: React.FC = () => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 lg:h-full min-h-0">
      {/* Left 8 cols: Beans.AI Internships on Warm Graph Paper */}
      <div className="lg:col-span-8 graph-paper flex flex-col divide-y-[1.5px] divide-[#141518] border-b-[1.5px] lg:border-b-0 lg:border-r-[1.5px] border-[#141518]">
        {EXPERIENCES.map((exp, idx) => (
          <article key={exp.id} className="flex-1 p-6 sm:p-8 flex flex-col justify-between gap-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-3">
                  <span
                    className={`font-poster text-xl px-2 py-0.5 border-[1.5px] border-[#141518] ${
                      idx === 0 ? 'bg-[#eae77b]' : 'bg-[#a6d3f5]'
                    }`}
                  >
                    0{idx + 1}
                  </span>
                  <h2 className="font-poster text-3xl sm:text-4xl uppercase leading-none text-[#141518]">
                    {exp.company}
                  </h2>
                </div>
                <p className="font-editorial italic text-2xl text-[#f04491] mt-1">
                  {exp.role}
                </p>
              </div>

              <span className="bg-white border-[1.5px] border-[#141518] shadow-[3px_3px_0px_#141518] px-3 py-1 font-mono-spec text-xs font-bold tabular-nums">
                {exp.period}
              </span>
            </div>

            <ul className="space-y-2.5">
              {exp.highlights.map((bullet) => (
                <li
                  key={bullet}
                  className="text-sm text-[#141518]/90 leading-[1.65] pl-4 relative before:content-['◆'] before:absolute before:left-0 before:top-[0.15em] before:text-[9px] before:text-[#141518]"
                >
                  {bullet}
                </li>
              ))}
            </ul>

            <div className="font-mono-spec text-[11px] font-semibold text-[#141518]/75 pt-1">
              {exp.tags.join('  /  ')}
            </div>
          </article>
        ))}
      </div>

      {/* Right 4 cols: Sky-Blue Education + Pink Certifications */}
      <div className="lg:col-span-4 flex flex-col h-full">
        <div className="bg-[#a6d3f5] p-6 sm:p-8 border-b-[1.5px] border-[#141518] space-y-3">
          <span className="font-annotation text-2xl font-bold text-[#141518]">
            education
          </span>
          <h3 className="font-poster text-2xl sm:text-3xl uppercase leading-none text-[#141518]">
            {PROFILE.education.school}
          </h3>
          <p className="text-sm font-medium text-[#141518]/85">{PROFILE.education.degree}</p>
          <div className="pt-2 flex items-center justify-between font-mono-spec text-xs font-bold tabular-nums">
            <span>CLASS OF {PROFILE.education.year}</span>
            <span className="bg-[#eae77b] border border-[#141518] px-2 py-0.5">
              CGPA {PROFILE.education.cgpa}
            </span>
          </div>
        </div>

        <div className="flex-1 bg-[#f9b4d0] p-6 sm:p-8 flex flex-col justify-between gap-4">
          <span className="font-annotation text-2xl font-bold text-[#141518]">
            certifications
          </span>
          <div className="space-y-3">
            {CERTIFICATIONS.map((cert) => (
              <div
                key={cert.name}
                className="bg-white border-[1.5px] border-[#141518] shadow-[3px_3px_0px_#141518] p-3.5"
              >
                <div className="text-sm font-bold text-[#141518] leading-snug">
                  {cert.name}
                </div>
                <div className="font-mono-spec text-[10.5px] text-[#141518]/65 mt-1">
                  {cert.validity}
                </div>
              </div>
            ))}
          </div>
          <a
            href={PROFILE.resumeUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-ink-solid px-4 py-2.5 text-center text-xs font-bold uppercase tracking-wider"
          >
            Download Resume PDF ↗
          </a>
        </div>
      </div>
    </div>
  );
};
