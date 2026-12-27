import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

interface SignalCursorProps {
  label: string | null;
}

export const SignalCursor: React.FC<SignalCursorProps> = ({ label }) => {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Only enable custom cursor on fine-pointer desktop devices
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!ring || !dot) return;

    const xRing = gsap.quickTo(ring, 'x', { duration: 0.32, ease: 'power3.out' });
    const yRing = gsap.quickTo(ring, 'y', { duration: 0.32, ease: 'power3.out' });
    const xDot = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power2.out' });
    const yDot = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power2.out' });

    const onMove = (e: PointerEvent) => {
      ring.style.opacity = '1';
      dot.style.opacity = '1';
      xRing(e.clientX);
      yRing(e.clientY);
      xDot(e.clientX);
      yDot(e.clientY);
    };

    const onLeave = () => {
      ring.style.opacity = '0';
      dot.style.opacity = '0';
    };

    window.addEventListener('pointermove', onMove);
    document.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 left-0 z-[60] -translate-x-1/2 -translate-y-1/2 opacity-0 hidden md:flex items-center justify-center transition-[width,height,background-color,border-color] duration-200 ${
          label
            ? 'w-20 h-7 rounded-full bg-[#10131b] border border-[#f04491] text-white shadow-[0_6px_18px_rgba(240,68,145,0.28)]'
            : 'w-8 h-8 rounded-full border border-[#10131b]/35 bg-white/15 backdrop-blur-[2px]'
        }`}
      >
        {label && (
          <span className="font-mono-spec text-[9px] uppercase tracking-[0.14em] font-medium">
            {label}
          </span>
        )}
      </div>

      <div
        ref={dotRef}
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 left-0 z-[61] -translate-x-1/2 -translate-y-1/2 opacity-0 hidden md:block w-1.5 h-1.5 rounded-full bg-[#f04491] transition-opacity duration-150 ${
          label ? '!opacity-0' : ''
        }`}
      />
    </>
  );
};
