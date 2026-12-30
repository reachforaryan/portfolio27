import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { NAV_ITEMS, PROFILE, PROJECTS, type SectionId } from './data/portfolio';
import { MarkerArrowCurved, MarkerStarDoodle } from './components/MarkerDoodles';
import { ProjectStageHero } from './components/ProjectStageHero';
import { ProceduralAsciiStage, type AsciiMode } from './components/ProceduralAsciiStage';
import { ZineLoader } from './components/ZineLoader';
import { SignalCursor } from './components/SignalCursor';
import { DecryptedText, TextPressure, TiltedCard } from './components/ReactBitsKit';
import { AboutSection } from './components/sections/AboutSection';
import { ProjectsSection } from './components/sections/ProjectsSection';
import { ExperienceSection } from './components/sections/ExperienceSection';
import { SkillsSection } from './components/sections/SkillsSection';
import { ContactSection } from './components/sections/ContactSection';

type ViewId = 'home' | SectionId;

export const App: React.FC = () => {
  const [activeView, setActiveView] = useState<ViewId>('home');
  const [activeIdx, setActiveIdx] = useState(0);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [cursorLabel, setCursorLabel] = useState<string | null>(null);
  const [asciiReady, setAsciiReady] = useState(false);
  const [loaderDone, setLoaderDone] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const viewWrapRef = useRef<HTMLDivElement>(null);

  const activeProject = PROJECTS[activeIdx] ?? PROJECTS[0];
  const asciiMode: AsciiMode =
    hoveredIdx !== null ? PROJECTS[hoveredIdx].id : 'idle';

  const cycleProject = (delta: number) => {
    const next = (activeIdx + delta + PROJECTS.length) % PROJECTS.length;
    setActiveIdx(next);
    setHoveredIdx(next);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeView !== 'home') {
        setActiveView('home');
      } else if (activeView === 'home' && e.key === 'ArrowRight') {
        cycleProject(1);
      } else if (activeView === 'home' && e.key === 'ArrowLeft') {
        cycleProject(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeView, activeIdx]);

  // Smooth GSAP in-place view transition
  useEffect(() => {
    if (!viewWrapRef.current) return;
    const tween = gsap.fromTo(
      viewWrapRef.current,
      { opacity: 0, y: 8 },
      { opacity: 1, y: 0, duration: 0.32, ease: 'power3.out' },
    );
    return () => {
      tween.kill();
    };
  }, [activeView]);

  return (
    <div
      ref={stageRef}
      className="relative h-[100dvh] w-full overflow-hidden graph-paper text-[#141518] flex flex-col select-none"
    >
      {/* Subtle zine print grain */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 print-grain" />

      {/* Dynamic Y2K Zine Boot Loader (driven by real font, document & ASCII readiness) */}
      {!loaderDone && (
        <ZineLoader
          stageReady={asciiReady}
          onComplete={() => setLoaderDone(true)}
        />
      )}

      {/* Custom GSAP Magnetic Cursor */}
      <SignalCursor label={cursorLabel} />

      {/* ====================================================================
          TOP EDITORIAL ZINE HEADER (1-Click In-Place Navigation)
         ==================================================================== */}
      <header className="relative z-30 w-full px-4 sm:px-7 py-2.5 flex flex-wrap items-center justify-between gap-3 border-b-[1.5px] border-[#141518] bg-[#f6f3ec] shrink-0">
        <button
          type="button"
          onClick={() => setActiveView('home')}
          onMouseEnter={() => setCursorLabel('HOME')}
          onMouseLeave={() => setCursorLabel(null)}
          className="flex items-center gap-1.5 cursor-pointer group"
        >
          <span className="font-poster text-xl tracking-[0.02em] text-[#141518] group-hover:text-[#f04491] transition-colors">
            ARYAN SINGH
          </span>
          <span className="text-[#f04491] font-bold text-lg leading-none">*</span>
        </button>

        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-1 sm:gap-2 overflow-x-auto py-0.5"
        >
          <button
            type="button"
            onClick={() => setActiveView('home')}
            className={`px-3 py-1 text-xs font-bold uppercase tracking-[0.06em] transition-colors cursor-pointer whitespace-nowrap border ${
              activeView === 'home'
                ? 'bg-[#eae77b] text-[#141518] border-[#141518]'
                : 'border-transparent text-[#141518]/70 hover:text-[#141518] hover:bg-[#141518]/5'
            }`}
          >
            Index
          </button>

          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveView(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`px-3 py-1 text-xs font-bold uppercase tracking-[0.06em] transition-colors cursor-pointer whitespace-nowrap border ${
                  isActive
                    ? 'bg-[#f9b4d0] text-[#141518] border-[#141518]'
                    : 'border-transparent text-[#141518]/70 hover:text-[#141518] hover:bg-[#141518]/5'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-4 text-xs font-semibold text-[#141518]">
          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="hover:text-[#f04491] transition-colors"
          >
            GitHub
          </a>
          <a
            href={PROFILE.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            className="hover:text-[#f04491] transition-colors"
          >
            LinkedIn
          </a>
          <a
            href={PROFILE.resumeUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-chrome px-3 py-1 text-xs font-bold uppercase tracking-wider"
          >
            Resume PDF ↗
          </a>
        </div>
      </header>

      {/* ====================================================================
          MAIN FULL-VIEWPORT COLOR-BLOCKED ZINE STAGE (100dvh, Zero Scroll)
         ==================================================================== */}
      <main className="relative z-10 flex-1 min-h-0 w-full overflow-hidden">
        <div ref={viewWrapRef} className="w-full h-full min-h-0 flex flex-col">
          {activeView === 'home' ? (
            <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-12">
              {/* ZONE A (Top-Left, 7 cols × 7 rows): Warm Graph Paper + Full-Width Wide Syne Display */}
              <section className="lg:col-span-7 lg:row-span-7 relative p-5 sm:p-8 flex flex-col justify-between border-b-[1.5px] lg:border-r-[1.5px] border-[#141518] overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5 -rotate-1">
                    <MarkerStarDoodle className="w-5 h-5" />
                    <span className="font-annotation text-xl sm:text-2xl font-bold text-[#f04491] leading-none">
                      welcome to my little corner of the web ✦
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="hidden sm:inline-flex items-center gap-1.5 bg-[#eae77b] border-[1.5px] border-[#141518] shadow-[3px_3px_0px_#141518] px-3 py-1 text-[10.5px] font-mono-spec font-bold uppercase tracking-wider">
                      <span>★</span>
                      <span>Open to Opportunities</span>
                    </span>
                    <span className="hidden xl:inline-flex items-center gap-1.5 bg-[#a6d3f5] border-[1.5px] border-[#141518] shadow-[3px_3px_0px_#141518] px-2.5 py-1 text-[10.5px] font-mono-spec font-bold uppercase">
                      VIT &apos;26
                    </span>
                  </div>
                </div>

                {/* Full-Width Wide Syne 800 Monumental Name (Zero Dead Space!) */}
                <div className="relative my-auto py-1 w-full">
                  <h1 className="m-0 leading-none w-full">
                    <span className="block w-full">
                      <TextPressure
                        text={PROFILE.firstName}
                        accentShadow="#f04491"
                        className="font-syne text-[clamp(3.6rem,8.4vw,7.4rem)] font-extrabold uppercase leading-[0.86] tracking-[-0.04em] text-[#141518]"
                      />
                    </span>
                    <span className="flex justify-end w-full mt-1">
                      <span className="relative inline-block">
                        <span
                          aria-hidden="true"
                          className="absolute -inset-x-3 bottom-1 h-[44%] bg-[#eae77b] -rotate-1 -z-10"
                        />
                        <TextPressure
                          text={PROFILE.lastName}
                          accentShadow="#a6d3f5"
                          className="font-syne text-[clamp(3.6rem,8.4vw,7.4rem)] font-extrabold uppercase leading-[0.86] tracking-[-0.04em] text-[#141518]"
                        />
                      </span>
                    </span>
                  </h1>
                </div>

                <div className="flex flex-wrap items-end justify-between gap-4">
                  <p className="font-editorial italic text-xl sm:text-[26px] leading-[1.15] text-[#141518] max-w-[38ch]">
                    {PROFILE.statement}
                  </p>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setActiveView('projects')}
                      className="btn-ink-solid px-4 py-2 text-xs font-bold uppercase tracking-wider cursor-pointer"
                    >
                      All Projects →
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveView('contact')}
                      className="btn-chrome px-4 py-2 text-xs font-bold uppercase tracking-wider cursor-pointer"
                    >
                      Contact
                    </button>
                  </div>
                </div>
              </section>

              {/* ZONE B (Top-Right, 5 cols × 7 rows): Sky-Blue Block + Procedural ASCII Stage */}
              <section className="hidden lg:flex lg:col-span-5 lg:row-span-7 relative bg-[#a6d3f5] border-b-[1.5px] border-[#141518] flex-col justify-between overflow-hidden">
                <div className="relative z-20 px-4 pt-3 flex items-start justify-between pointer-events-none">
                  <div className="bg-white border-[1.5px] border-[#141518] px-2.5 py-0.5 font-mono-spec text-[10px] font-bold uppercase tracking-wider shadow-[2px_2px_0px_#141518]">
                    {asciiMode === 'idle'
                      ? 'ASCII // GOOGLY EYES'
                      : `ASCII // ${PROJECTS[hoveredIdx ?? 0].title}`}
                  </div>
                  <div className="flex items-start gap-1">
                    <span className="font-annotation text-lg font-bold text-[#141518] -rotate-2 leading-none">
                      {asciiMode === 'idle' ? 'boop me!' : 'live signal!'}
                    </span>
                    <MarkerArrowCurved className="w-8 h-6 mt-1 -scale-x-100" />
                  </div>
                </div>

                {/* Procedural ASCII Engine (Cute eye-tracking face on idle, project animation on hover/swap!) */}
                <div className="flex-1 min-h-0 flex items-center justify-center">
                  <ProceduralAsciiStage
                    mode={asciiMode}
                    onResetIdle={() => setHoveredIdx(null)}
                    onReady={() => setAsciiReady(true)}
                  />
                </div>

                <div className="relative z-20 px-4 pb-2.5 flex items-center justify-between font-mono-spec text-[10px] font-semibold text-[#141518]/80 pointer-events-none">
                  <span>
                    {asciiMode === 'idle'
                      ? 'EYES FOLLOW CURSOR'
                      : 'PROCEDURAL ASCII STREAM'}
                  </span>
                  <span>2× BEANS.AI</span>
                </div>
              </section>

              {/* ZONE C (Bottom-Left, 4 cols × 5 rows): Bubblegum Pink Project Index */}
              <section
                onMouseLeave={() => {
                  setHoveredIdx(null);
                  setCursorLabel(null);
                }}
                className="lg:col-span-4 lg:row-span-5 bg-[#f9b4d0] border-b-[1.5px] lg:border-b-0 lg:border-r-[1.5px] border-[#141518] flex flex-col justify-between overflow-hidden"
              >
                <div className="px-4 py-2 border-b-[1.5px] border-[#141518] flex items-center justify-between">
                  <span className="font-mono-spec text-[10px] font-bold uppercase tracking-[0.12em] text-[#141518]">
                    Projects — Hover to Morph
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => cycleProject(-1)}
                      aria-label="Previous project"
                      className="w-5 h-5 bg-white border border-[#141518] text-[11px] font-bold flex items-center justify-center hover:bg-[#eae77b] cursor-pointer"
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      onClick={() => cycleProject(1)}
                      aria-label="Next project"
                      className="w-5 h-5 bg-white border border-[#141518] text-[11px] font-bold flex items-center justify-center hover:bg-[#eae77b] cursor-pointer"
                    >
                      →
                    </button>
                  </div>
                </div>

                <div className="flex-1 flex flex-col divide-y-[1.5px] divide-[#141518]">
                  {PROJECTS.map((project, idx) => {
                    const isSelected = idx === activeIdx;
                    return (
                      <button
                        key={project.id}
                        type="button"
                        onMouseEnter={() => {
                          setActiveIdx(idx);
                          setHoveredIdx(idx);
                          setCursorLabel('ASCII');
                        }}
                        onClick={() => {
                          setActiveIdx(idx);
                          setActiveView('projects');
                        }}
                        className={`flex-1 px-4 py-2 text-left flex items-center justify-between gap-2.5 transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#141518] text-white'
                            : 'bg-[#f9b4d0] text-[#141518] hover:bg-[#f5a0c3]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`font-poster text-lg leading-none px-1.5 py-0.5 border border-[#141518] tabular-nums ${
                              isSelected
                                ? 'bg-[#eae77b] text-[#141518]'
                                : 'bg-white text-[#141518]'
                            }`}
                          >
                            0{idx + 1}
                          </span>
                          <div className="min-w-0">
                            <div className="font-display text-sm font-bold truncate">
                              {project.title}
                            </div>
                            <div
                              className={`font-mono-spec text-[9px] truncate ${
                                isSelected ? 'text-[#a6d3f5]' : 'text-[#141518]/70'
                              }`}
                            >
                              {project.metric}
                            </div>
                          </div>
                        </div>

                        <span className="font-mono-spec text-[11px] font-bold shrink-0">
                          ↗
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* ZONE D (Bottom-Right, 8 cols × 5 rows): Butter-Yellow Block — Project Preview + Details Side-by-Side! */}
              <section className="hidden lg:grid lg:col-span-8 lg:row-span-5 bg-[#eae77b] grid-cols-12 overflow-hidden">
                {/* Left 5 cols of Zone D: Flush Editorial Project Preview (Zero Awkward Margin) */}
                <div className="col-span-5 border-r-[1.5px] border-[#141518]/25 p-3.5 flex items-center justify-center overflow-hidden">
                  <TiltedCard
                    onClick={() => setActiveView('projects')}
                    onMouseEnter={() => setCursorLabel('INSPECT')}
                    onMouseLeave={() => setCursorLabel(null)}
                    className="w-full h-full cursor-pointer"
                  >
                    <ProjectStageHero projectId={activeProject.id} />
                  </TiltedCard>
                </div>

                {/* Right 7 cols of Zone D: Rich Project Details */}
                <div className="col-span-7 p-4 xl:p-5 flex flex-col justify-between overflow-hidden">
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h2 className="font-poster text-2xl xl:text-[26px] uppercase leading-none text-[#141518]">
                        {activeProject.title}
                      </h2>
                      <span className="font-mono-spec text-[10px] font-bold text-[#141518]/65 shrink-0">
                        {activeProject.year}
                      </span>
                    </div>
                    <p className="font-editorial italic text-base xl:text-lg text-[#141518]/85 mt-0.5 leading-snug">
                      {activeProject.tagline}
                    </p>
                  </div>

                  <ul className="space-y-1.5 my-auto py-1.5">
                    {activeProject.highlights.map((bullet) => (
                      <li
                        key={bullet}
                        className="text-[11.5px] xl:text-xs text-[#141518] leading-snug pl-3.5 relative before:content-['◆'] before:absolute before:left-0 before:top-[0.15em] before:text-[8px] before:text-[#f04491]"
                      >
                        {bullet}
                      </li>
                    ))}
                  </ul>

                  <div className="pt-2 border-t-[1.5px] border-[#141518]/20 flex flex-wrap items-center justify-between gap-2">
                    <div className="font-mono-spec text-[10px] font-semibold text-[#141518] truncate max-w-[60%]">
                      <DecryptedText text={activeProject.stack.join(' / ')} />
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveView('projects')}
                        className="btn-ink-solid px-3 py-1 text-[11px] font-bold uppercase tracking-wider cursor-pointer"
                      >
                        Full Case ↗
                      </button>
                      <a
                        href={activeProject.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-chrome px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider"
                      >
                        GitHub
                      </a>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          ) : (
            /* FULL-BLEED COLOR-BLOCKED INNER TABS */
            <div className="flex-1 min-h-0 w-full h-full overflow-y-auto lg:overflow-hidden">
              {activeView === 'about' && (
                <AboutSection onNavigate={(s) => setActiveView(s)} />
              )}
              {activeView === 'projects' && (
                <ProjectsSection
                  key={activeProject.id}
                  initialProjectId={activeProject.id}
                />
              )}
              {activeView === 'experience' && <ExperienceSection />}
              {activeView === 'skills' && <SkillsSection />}
              {activeView === 'contact' && <ContactSection />}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
