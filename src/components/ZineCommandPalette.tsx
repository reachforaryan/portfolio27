import React, { useEffect, useMemo, useRef, useState } from 'react';
import { NAV_ITEMS, PROFILE, PROJECTS, type SectionId } from '../data/portfolio';
import { playClick } from '../utils/zineAudio';

export type PaletteViewId = 'home' | SectionId;

interface CommandItem {
  id: string;
  group: 'Navigate' | 'Projects' | 'Quick Actions';
  label: string;
  hint: string;
  keywords: string;
  action: () => void;
}

interface ZineCommandPaletteProps {
  open: boolean;
  sfxOn: boolean;
  onClose: () => void;
  onNavigate: (view: PaletteViewId) => void;
  onOpenProject: (idx: number) => void;
  onCopyEmail: () => void;
  onCopyPhone: () => void;
  onToggleSfx: () => void;
  onBoopEyes: () => void;
}

export const ZineCommandPalette: React.FC<ZineCommandPaletteProps> = ({
  open,
  sfxOn,
  onClose,
  onNavigate,
  onOpenProject,
  onCopyEmail,
  onCopyPhone,
  onToggleSfx,
  onBoopEyes,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const items = useMemo<CommandItem[]>(() => {
    const navCommands: CommandItem[] = [
      {
        id: 'nav-home',
        group: 'Navigate',
        label: 'Go to Index (Home)',
        hint: 'HOME',
        keywords: 'home index start main eyes',
        action: () => onNavigate('home'),
      },
      ...NAV_ITEMS.map((item) => ({
        id: `nav-${item.id}`,
        group: 'Navigate' as const,
        label: `Go to ${item.label}`,
        hint: `#${item.id.toUpperCase()}`,
        keywords: `${item.label} ${item.id} section tab`,
        action: () => onNavigate(item.id),
      })),
    ];

    const projectCommands: CommandItem[] = PROJECTS.flatMap((project, idx) => [
      {
        id: `proj-case-${project.id}`,
        group: 'Projects' as const,
        label: `${project.title} — Case Study`,
        hint: project.year,
        keywords: `${project.title} ${project.stack.join(' ')} case study`,
        action: () => onOpenProject(idx),
      },
      {
        id: `proj-repo-${project.id}`,
        group: 'Projects' as const,
        label: `${project.title} — GitHub Repo`,
        hint: 'GITHUB ↗',
        keywords: `${project.title} github repo code source`,
        action: () => window.open(project.githubUrl, '_blank', 'noopener,noreferrer'),
      },
    ]);

    const quickCommands: CommandItem[] = [
      {
        id: 'act-email',
        group: 'Quick Actions',
        label: `Copy Email (${PROFILE.email})`,
        hint: 'CLIPBOARD',
        keywords: 'copy email mail contact reachforaryan',
        action: onCopyEmail,
      },
      {
        id: 'act-resume',
        group: 'Quick Actions',
        label: 'Open Resume PDF',
        hint: 'PDF ↗',
        keywords: 'resume cv pdf download aryan',
        action: () => window.open(PROFILE.resumeUrl, '_blank', 'noopener,noreferrer'),
      },
      {
        id: 'act-phone',
        group: 'Quick Actions',
        label: `Copy Phone (${PROFILE.phone})`,
        hint: 'CLIPBOARD',
        keywords: 'copy phone number call mobile',
        action: onCopyPhone,
      },
      {
        id: 'act-sfx',
        group: 'Quick Actions',
        label: sfxOn ? 'Turn Sound Effects Off' : 'Turn Sound Effects On',
        hint: sfxOn ? 'SFX: ON' : 'SFX: OFF',
        keywords: 'sound audio sfx mute unmute synth',
        action: onToggleSfx,
      },
      {
        id: 'act-boop',
        group: 'Quick Actions',
        label: 'Boop the Googly Eyes',
        hint: 'EASTER EGG',
        keywords: 'boop eyes ascii squint fun easter egg',
        action: onBoopEyes,
      },
    ];

    return [...quickCommands, ...navCommands, ...projectCommands];
  }, [
    onBoopEyes,
    onCopyEmail,
    onCopyPhone,
    onNavigate,
    onOpenProject,
    onToggleSfx,
    sfxOn,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q),
    );
  }, [items, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIdx(0);
      window.setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIdx((i) => (filtered.length > 0 ? (i + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIdx((i) =>
          filtered.length > 0 ? (i - 1 + filtered.length) % filtered.length : 0,
        );
      } else if (e.key === 'Enter' && filtered[selectedIdx]) {
        e.preventDefault();
        playClick();
        filtered[selectedIdx].action();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [filtered, onClose, open, selectedIdx]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick command menu"
      onClick={onClose}
      className="fixed inset-0 z-[90] bg-[#141518]/55 backdrop-blur-[2px] flex items-start justify-center p-4 sm:p-6 pt-[12vh]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[560px] bg-[#f6f3ec] border-[2px] border-[#141518] shadow-[8px_8px_0px_#141518] overflow-hidden"
      >
        {/* Top Zine Search Bar */}
        <div className="bg-[#eae77b] border-b-[2px] border-[#141518] px-4 py-3 flex items-center gap-3">
          <span className="bg-[#141518] text-white font-mono-spec text-[10px] font-bold px-2 py-0.5 shrink-0">
            ⌘K
          </span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a section, open a repo, copy email..."
            className="select-text w-full bg-transparent text-sm sm:text-base font-semibold text-[#141518] placeholder:text-[#141518]/50 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="bg-white border border-[#141518] px-2 py-0.5 font-mono-spec text-[10px] font-bold uppercase cursor-pointer hover:bg-[#f9b4d0] shrink-0"
          >
            ESC
          </button>
        </div>

        {/* Filtered Action List */}
        <div className="max-h-[52vh] overflow-y-auto divide-y divide-[#141518]/15">
          {filtered.length === 0 ? (
            <div className="px-5 py-8 text-center">
              <p className="font-editorial italic text-lg text-[#141518]/75">
                No matching commands for &ldquo;{query}&rdquo;.
              </p>
            </div>
          ) : (
            filtered.map((item, idx) => {
              const active = idx === selectedIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedIdx(idx)}
                  onClick={() => {
                    playClick();
                    item.action();
                    onClose();
                  }}
                  className={`w-full px-4 py-2.5 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#141518] text-white'
                      : 'bg-[#f6f3ec] text-[#141518] hover:bg-[#a6d3f5]/45'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`font-mono-spec text-[9px] font-bold uppercase px-1.5 py-0.5 border border-[#141518] shrink-0 ${
                        active
                          ? 'bg-[#eae77b] text-[#141518]'
                          : item.group === 'Quick Actions'
                            ? 'bg-[#f9b4d0] text-[#141518]'
                            : item.group === 'Projects'
                              ? 'bg-[#a6d3f5] text-[#141518]'
                              : 'bg-white text-[#141518]'
                      }`}
                    >
                      {item.group}
                    </span>
                    <span className="text-sm font-semibold truncate">{item.label}</span>
                  </div>

                  <span
                    className={`font-mono-spec text-[10px] font-bold shrink-0 ${
                      active ? 'text-[#a6d3f5]' : 'text-[#141518]/60'
                    }`}
                  >
                    {item.hint}
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Footer Hints */}
        <div className="px-4 py-2 bg-[#f9b4d0] border-t-[1.5px] border-[#141518] flex items-center justify-between font-mono-spec text-[10px] font-bold uppercase text-[#141518]">
          <span>↑↓ NAVIGATE · ↵ RUN</span>
          <span>{filtered.length} ACTIONS</span>
        </div>
      </div>
    </div>
  );
};
