import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';

export const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const SPRING_SNAPPY = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 34,
  mass: 0.85,
};

interface InteractiveHeadingProps {
  as?: 'h1' | 'h2';
  id?: string;
  className?: string;
  children: React.ReactNode;
  animateEntrance?: boolean;
}

export const InteractiveHeading: React.FC<InteractiveHeadingProps> = ({
  as = 'h1',
  id,
  className = '',
  children,
  animateEntrance = false,
}) => {
  const [isHighlighted, setIsHighlighted] = useState(false);

  const Tag = as === 'h1' ? motion.h1 : motion.h2;

  return (
    <Tag
      id={id}
      onClick={() => setIsHighlighted((prev) => !prev)}
      initial={animateEntrance ? { opacity: 0, y: 18 } : undefined}
      animate={animateEntrance ? { opacity: 1, y: 0 } : undefined}
      transition={
        animateEntrance
          ? { duration: 0.55, delay: 0.08, ease: LUXURY_EASE }
          : { duration: 0.2 }
      }
      whileTap={{ scale: 0.992 }}
      className={`cursor-pointer select-none transition-colors duration-300 ${
        isHighlighted ? 'text-[#B89552]' : 'text-[#0B1F2A] hover:text-[#B89552]'
      } ${className}`}
    >
      {children}
    </Tag>
  );
};

export const ScrollProgressBar: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="fixed top-0 right-0 left-0 z-50 h-[2px] bg-gradient-to-r from-[#0B1F2A] via-[#B89552] to-[#D4B475]"
    />
  );
};

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export const Reveal: React.FC<RevealProps> = ({
  children,
  className = '',
  delay = 0,
  y = 18,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, delay, ease: LUXURY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export interface PortraitSlideItem {
  src: string;
  alt: string;
  objectPosition?: string;
}

interface InteractivePortraitCardProps {
  slides: PortraitSlideItem[];
  autoPlayMs?: number;
}

export const InteractivePortraitCard: React.FC<InteractivePortraitCardProps> = ({
  slides,
  autoPlayMs = 5500,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});
  const isHoveredRef = useRef(false);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const smoothX = useSpring(mouseX, { stiffness: 180, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 180, damping: 24 });

  const rotateX = useTransform(smoothY, [0, 1], [4.5, -4.5]);
  const rotateY = useTransform(smoothX, [0, 1], [-4.5, 4.5]);
  const sheenX = useTransform(smoothX, [0, 1], ['0%', '100%']);
  const sheenY = useTransform(smoothY, [0, 1], ['0%', '100%']);
  const sheenBg = useMotionTemplate`radial-gradient(circle at ${sheenX} ${sheenY}, rgba(251,249,245,0.22), transparent 62%)`;

  const slideCount = slides.length;

  const goToNextSlide = () => {
    if (slideCount <= 1) return;
    setActiveIndex((prev) => (prev + 1) % slideCount);
  };

  useEffect(() => {
    if (slideCount <= 1 || autoPlayMs <= 0) return;
    const timer = window.setInterval(() => {
      if (!isHoveredRef.current) {
        setActiveIndex((prev) => (prev + 1) % slideCount);
      }
    }, autoPlayMs);
    return () => window.clearInterval(timer);
  }, [slideCount, autoPlayMs]);

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    isHoveredRef.current = true;
    goToNextSlide();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    mouseX.set(Math.max(0, Math.min(1, px)));
    mouseY.set(Math.max(0, Math.min(1, py)));
  };

  const handlePointerLeave = () => {
    isHoveredRef.current = false;
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  const currentSlide = slides[activeIndex] ?? slides[0];
  const imgFailed = currentSlide ? Boolean(failedSrcs[currentSlide.src]) : true;

  return (
    <div style={{ perspective: 950 }} className="relative w-full">
      {/* Subtle Champagne Gold offset hairline frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-2.5 -bottom-2.5 h-full w-full rounded-xl border border-[#B89552]/40"
      />
      <motion.div
        ref={cardRef}
        role="button"
        tabIndex={0}
        aria-label={currentSlide?.alt ?? 'Potret Dr. Ade Heryana'}
        onClick={goToNextSlide}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            goToNextSlide();
          }
        }}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        whileHover={{ scale: 1.012 }}
        whileTap={{ scale: 0.99 }}
        transition={{ duration: 0.35, ease: LUXURY_EASE }}
        className="group relative cursor-pointer overflow-hidden rounded-xl border border-[#E7E2D8] bg-white p-2.5 shadow-[0_18px_40px_-24px_rgba(11,31,42,0.28)] transition-colors duration-300 hover:border-[#B89552]/65 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B89552]"
      >
        <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-[#F2EFE9]">
          <AnimatePresence mode="wait">
            {imgFailed || !currentSlide ? (
              <motion.div
                key="fallback"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex h-full w-full flex-col items-center justify-center bg-[#0B1F2A] text-[#FBF9F5]"
              >
                <span className="font-editorial text-5xl font-semibold tracking-wider text-[#B89552]">
                  AH
                </span>
                <span className="mt-2 text-xs tracking-[0.18em] text-[#FBF9F5]/75 uppercase">
                  Dr. Ade Heryana
                </span>
              </motion.div>
            ) : (
              <motion.img
                key={currentSlide.src}
                src={currentSlide.src}
                alt={currentSlide.alt}
                style={{ objectPosition: currentSlide.objectPosition ?? '50% 15%' }}
                initial={{ opacity: 0, x: 24, scale: 1.03 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: -24, scale: 0.98 }}
                transition={{ duration: 0.55, ease: LUXURY_EASE }}
                onError={() =>
                  setFailedSrcs((prev) => ({ ...prev, [currentSlide.src]: true }))
                }
                className="h-full w-full object-cover"
              />
            )}
          </AnimatePresence>

          <motion.div
            aria-hidden="true"
            style={{ background: sheenBg }}
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />

          {/* Minimalist Champagne Gold Slide Indicators */}
          {slideCount > 1 && (
            <div
              className="absolute right-0 bottom-3 left-0 z-10 flex items-center justify-center gap-2"
              onClick={(e) => e.stopPropagation()}
            >
              {slides.map((slide, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={slide.src}
                    type="button"
                    aria-label={`Slide ${idx + 1}`}
                    aria-pressed={isActive}
                    onClick={() => setActiveIndex(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      isActive
                        ? 'w-6 bg-[#B89552] shadow-xs'
                        : 'w-2 bg-white/75 hover:bg-white'
                    }`}
                  />
                );
              })}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
