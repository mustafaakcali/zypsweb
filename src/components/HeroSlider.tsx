import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { HeroSlide } from '../types/clinic.ts';
import { ClinicImage } from './ClinicImage.tsx';

interface HeroSliderProps {
  slides: HeroSlide[];
  onPrimaryAction: (slideIndex: number) => void;
}

export function HeroSlider({ slides, onPrimaryAction }: HeroSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = slides.length;

  useEffect(() => {
    if (count < 2 || paused) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [count, paused]);

  useEffect(() => {
    if (activeIndex >= count && count > 0) {
      setActiveIndex(0);
    }
  }, [activeIndex, count]);

  if (count === 0) return null;

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + count) % count);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % count);

  return (
    <section
      aria-label="Klinik vitrin görselleri"
      className="relative h-[500px] w-full overflow-hidden bg-[#0C2340] sm:h-[560px] lg:h-[620px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {slides.map((slide, idx) => {
        const isActive = idx === activeIndex;
        return (
          <div
            key={slide.id}
            aria-hidden={!isActive}
            className={`absolute inset-0 transition-opacity duration-700 ease-out ${
              isActive ? 'z-10 opacity-100' : 'z-0 opacity-0'
            }`}
          >
            <ClinicImage
              src={slide.imageUrl}
              alt={slide.title}
              fallbackLabel={slide.title}
              className={`h-full w-full object-cover object-center transition-transform duration-[5500ms] ease-out ${
                isActive ? 'scale-[1.04]' : 'scale-100'
              }`}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#08182B]/85 via-[#08182B]/55 to-[#08182B]/15" />

            <div className="absolute inset-0 mx-auto flex max-w-6xl items-center px-4 sm:px-6 lg:px-8">
              <div className="max-w-xl text-white">
                {slide.kicker && (
                  <p className="mb-3 text-sm font-medium text-[#BFDBFE]">
                    {slide.kicker}
                  </p>
                )}
                <h1 className="font-display text-balance text-[clamp(2rem,4.2vw,3.5rem)] leading-[1.1] font-bold tracking-tight text-white">
                  {slide.title}
                </h1>
                <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-200 sm:text-[17px]">
                  {slide.subtitle}
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onPrimaryAction(idx)}
                    className="h-12 whitespace-nowrap rounded-lg bg-[#0B63B6] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#1B7AD1]"
                  >
                    {slide.ctaLabel || 'Online Randevu Al'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Minimal Prev / Next controls */}
      {count > 1 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Önceki fotoğraf"
            className="absolute top-1/2 left-4 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#08182B]/40 text-white backdrop-blur-sm transition-colors hover:bg-[#08182B]/70 sm:flex"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Sonraki fotoğraf"
            className="absolute top-1/2 right-4 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#08182B]/40 text-white backdrop-blur-sm transition-colors hover:bg-[#08182B]/70 sm:flex"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          {/* Bottom thin progress selectors for the 4 rotating photos */}
          <div className="absolute right-0 bottom-6 left-0 z-20 mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2.5" role="tablist" aria-label="Slayt seçimi">
              {slides.map((slide, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`${idx + 1}. fotoğraf: ${slide.title}`}
                    onClick={() => setActiveIndex(idx)}
                    className="group py-2"
                  >
                    <span
                      className={`block h-1 rounded-full transition-all duration-300 ${
                        isActive ? 'w-12 bg-white' : 'w-6 bg-white/40 group-hover:bg-white/70'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
            <span className="font-mono text-xs tabular-nums text-white/80">
              {String(activeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>
          </div>
        </>
      )}
    </section>
  );
}
