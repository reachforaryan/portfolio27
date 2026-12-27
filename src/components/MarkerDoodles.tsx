import React from 'react';

/**
 * Signature #F04491 hand-drawn pink marker graphic language.
 * Organic felt-tip strokes interacting directly with typography, nav, and project cutouts.
 */

export const MarkerCircle: React.FC<{ className?: string }> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 260 110" fill="none" className={className} aria-hidden="true">
    <path
      className="marker-stroke"
      d="M28 58 C18 24, 88 8, 158 14 C224 19, 252 44, 242 74 C232 100, 152 104, 84 96 C26 89, 10 66, 36 42 C56 24, 118 16, 172 20"
      stroke="#f04491"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const MarkerNavLoop: React.FC<{ className?: string }> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 110 42" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 24 C8 9, 44 4, 72 6 C98 8, 106 18, 100 29 C94 38, 56 39, 28 36 C10 34, 6 24, 18 15"
      stroke="#f04491"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
  </svg>
);

export const MarkerUnderline: React.FC<{ className?: string }> = ({ className = 'w-48 h-4' }) => (
  <svg viewBox="0 0 220 22" fill="none" className={className} aria-hidden="true">
    <path
      className="marker-stroke"
      d="M4 14 C48 6, 98 18, 146 9 C176 4, 200 12, 216 8"
      stroke="#f04491"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    <path
      className="marker-stroke"
      d="M14 19 C64 13, 124 20, 196 14"
      stroke="#f04491"
      strokeWidth="1.6"
      strokeLinecap="round"
      opacity="0.7"
    />
  </svg>
);

export const MarkerArrowCurved: React.FC<{ className?: string }> = ({ className = 'w-20 h-14' }) => (
  <svg viewBox="0 0 110 72" fill="none" className={className} aria-hidden="true">
    <path
      className="marker-stroke"
      d="M8 12 C34 8, 66 22, 92 54"
      stroke="#f04491"
      strokeWidth="2.6"
      strokeLinecap="round"
    />
    <path
      className="marker-stroke"
      d="M74 52 L94 56 L92 36"
      stroke="#f04491"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const MarkerArrowUpLeft: React.FC<{ className?: string }> = ({ className = 'w-12 h-9' }) => (
  <svg viewBox="0 0 64 48" fill="none" className={className} aria-hidden="true">
    <path
      className="marker-stroke"
      d="M54 40 C38 36, 22 26, 12 10"
      stroke="#f04491"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <path
      className="marker-stroke"
      d="M8 22 L11 8 L24 14"
      stroke="#f04491"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const MarkerStarDoodle: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
    <path
      className="marker-stroke"
      d="M18 3 L20.5 14.5 L32 16 L21 20 L23 32 L16.5 22 L5 25 L13.5 17 L8 7 L17 13.5 Z"
      stroke="#f04491"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const Ps2ButtonStrip: React.FC<{ className?: string }> = ({ className = 'h-3' }) => (
  <svg viewBox="0 0 88 18" fill="none" className={className} aria-hidden="true">
    <path d="M9 3L15.5 14.5H2.5L9 3Z" stroke="#10131b" strokeWidth="1.5" opacity="0.7" />
    <circle cx="32" cy="9" r="5.5" stroke="#f04491" strokeWidth="1.6" />
    <path d="M50 4L60 14M60 4L50 14" stroke="#10131b" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
    <rect x="72" y="3.5" width="10.5" height="10.5" stroke="#10131b" strokeWidth="1.5" opacity="0.7" />
  </svg>
);
