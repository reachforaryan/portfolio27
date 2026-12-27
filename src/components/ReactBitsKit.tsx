import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

/**
 * React Bits–inspired TextPressure:
 * Each letter dynamically stretches, scales, and shifts with editorial offset shadow
 * based on Gaussian proximity to the user's pointer.
 */
interface TextPressureProps {
  text: string;
  className?: string;
  accentShadow?: string;
}

export const TextPressure: React.FC<TextPressureProps> = ({
  text,
  className = '',
  accentShadow = '#f04491',
}) => {
  const containerRef = useRef<HTMLSpanElement>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const onMove = (e: PointerEvent) => {
      const radius = 190;
      charRefs.current.forEach((el) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
        const proximity = Math.max(0, 1 - dist / radius);
        const eased = proximity * proximity;

        gsap.to(el, {
          scaleY: 1 + eased * 0.22,
          scaleX: 1 - eased * 0.06,
          y: -eased * 8,
          textShadow:
            eased > 0.12
              ? `${(eased * 5).toFixed(1)}px ${(eased * 5).toFixed(1)}px 0px ${accentShadow}`
              : '0px 0px 0px transparent',
          duration: 0.25,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      });
    };

    const onLeave = () => {
      charRefs.current.forEach((el) => {
        if (!el) return;
        gsap.to(el, {
          scaleY: 1,
          scaleX: 1,
          y: 0,
          textShadow: '0px 0px 0px transparent',
          duration: 0.45,
          ease: 'elastic.out(1, 0.55)',
          overwrite: 'auto',
        });
      });
    };

    window.addEventListener('pointermove', onMove);
    document.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [accentShadow]);

  return (
    <span ref={containerRef} className={`inline-flex ${className}`}>
      {text.split('').map((ch, idx) => (
        <span
          key={`${ch}-${idx}`}
          ref={(el) => {
            charRefs.current[idx] = el;
          }}
          className="inline-block origin-bottom will-change-transform"
        >
          {ch === ' ' ? '\u00A0' : ch}
        </span>
      ))}
    </span>
  );
};

/**
 * React Bits–inspired TiltedCard (Clean, Zero Washed-Out Glare Overlay):
 * Crisp 3D perspective tilt responding to pointer position.
 */
interface TiltedCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

export const TiltedCard: React.FC<TiltedCardProps> = ({
  children,
  className = '',
  onClick,
  onMouseEnter,
  onMouseLeave,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rotateY = (x - 0.5) * 10;
    const rotateX = (0.5 - y) * 8;

    gsap.to(el, {
      rotateX,
      rotateY,
      scale: 1.015,
      transformPerspective: 900,
      duration: 0.3,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  const handleLeave = () => {
    if (cardRef.current) {
      gsap.to(cardRef.current, {
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        duration: 0.48,
        ease: 'elastic.out(1, 0.6)',
      });
    }
    onMouseLeave?.();
  };

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onPointerMove={handleMove}
      onMouseEnter={onMouseEnter}
      onPointerLeave={handleLeave}
      className={`relative will-change-transform ${className}`}
      style={{ transformStyle: 'preserve-3d' }}
    >
      {children}
    </div>
  );
};

/**
 * React Bits–inspired DraggableSticker:
 * Tactile Y2K cutout sticker visitors can freely drag & reposition.
 */
interface DraggableStickerProps {
  children: React.ReactNode;
  className?: string;
  initialRotate?: number;
}

export const DraggableSticker: React.FC<DraggableStickerProps> = ({
  children,
  className = '',
  initialRotate = -4,
}) => {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const startRef = useRef({ px: 0, py: 0, ox: 0, oy: 0 });

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    startRef.current = {
      px: e.clientX,
      py: e.clientY,
      ox: offset.x,
      oy: offset.y,
    };
  };

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setOffset({
      x: startRef.current.ox + (e.clientX - startRef.current.px),
      y: startRef.current.oy + (e.clientY - startRef.current.py),
    });
  };

  const onUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    setDragging(false);
  };

  return (
    <div
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      title="Drag me"
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0) rotate(${
          dragging ? initialRotate * 0.3 : initialRotate
        }deg) scale(${dragging ? 1.08 : 1})`,
      }}
      className={`touch-none select-none transition-shadow duration-150 ${
        dragging ? 'cursor-grabbing z-50 shadow-[8px_12px_24px_rgba(20,21,24,0.22)]' : 'cursor-grab'
      } ${className}`}
    >
      {children}
    </div>
  );
};

/**
 * React Bits–inspired DecryptedText:
 * Smooth character-scramble reveal whenever `text` updates.
 */
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/◆*';

export const DecryptedText: React.FC<{ text: string; className?: string }> = ({
  text,
  className = '',
}) => {
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    let frame = 0;
    const totalFrames = 14;
    const interval = window.setInterval(() => {
      frame += 1;
      const revealCount = Math.floor((frame / totalFrames) * text.length);
      const next = text
        .split('')
        .map((ch, idx) => {
          if (ch === ' ' || idx < revealCount) return ch;
          return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        })
        .join('');
      setDisplay(next);
      if (frame >= totalFrames) {
        setDisplay(text);
        window.clearInterval(interval);
      }
    }, 26);

    return () => window.clearInterval(interval);
  }, [text]);

  return <span className={className}>{display}</span>;
};
