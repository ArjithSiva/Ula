import { useEffect, useRef, useState } from 'preact/hooks';
import type { HeroSlide } from '@/lib/schema';
import { getUiLang, subscribeUiLang, t, tRegionShort, type UiLang } from '@/lib/i18n';

interface Props {
  slides: HeroSlide[];
}

const AUTO_ADVANCE_MS = 5500;

export default function HeroPlaceSlider({ slides }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isPausedByUser, setIsPausedByUser] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});
  const [uiLang, setUiLang] = useState<UiLang>('en');

  useEffect(() => {
    setUiLang(getUiLang());
    return subscribeUiLang(setUiLang);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => {
      setPrefersReducedMotion(mq.matches);
      if (mq.matches) setIsPlaying(false);
    };
    apply();
    mq.addEventListener?.('change', apply);
    return () => mq.removeEventListener?.('change', apply);
  }, []);

  const goToIndex = (index: number, behavior: ScrollBehavior = 'smooth') => {
    const clamped = ((index % slides.length) + slides.length) % slides.length;
    setActiveIndex(clamped);
    const track = trackRef.current;
    if (!track) return;
    const slideEl = track.children[clamped] as HTMLElement | undefined;
    if (slideEl) {
      track.scrollTo({
        left: slideEl.offsetLeft,
        behavior: prefersReducedMotion ? 'auto' : behavior,
      });
    }
  };

  useEffect(() => {
    if (!isPlaying || isPausedByUser || prefersReducedMotion || slides.length < 2) return;
    const id = window.setInterval(() => {
      goToIndex(activeIndex + 1, 'smooth');
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(id);
  }, [activeIndex, isPlaying, isPausedByUser, prefersReducedMotion, slides.length]);

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track || track.clientWidth === 0) return;
    const next = Math.round(track.scrollLeft / track.clientWidth);
    if (next >= 0 && next < slides.length && next !== activeIndex) {
      setActiveIndex(next);
    }
  };

  if (!slides.length) return null;

  return (
    <section
      class="hslider"
      aria-roledescription="carousel"
      aria-label="Featured Tamil Nadu districts"
      onMouseEnter={() => setIsPausedByUser(true)}
      onMouseLeave={() => setIsPausedByUser(false)}
      onFocusIn={() => setIsPausedByUser(true)}
      onFocusOut={() => setIsPausedByUser(false)}
      onTouchStart={() => setIsPausedByUser(true)}
      onTouchEnd={() => setIsPausedByUser(false)}
    >
      <div class="hslider-frame">
        <div
          ref={trackRef}
          class="hslider-track"
          onScroll={handleScroll}
          tabIndex={0}
          aria-live="polite"
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') {
              e.preventDefault();
              goToIndex(activeIndex + 1);
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault();
              goToIndex(activeIndex - 1);
            }
          }}
        >
          {slides.map((slide, idx) => {
            const isFailed = !!failedSrcs[slide.src];
            const isAdjacent =
              idx === activeIndex ||
              idx === (activeIndex + 1) % slides.length ||
              idx === (activeIndex - 1 + slides.length) % slides.length;
            return (
              <figure
                key={slide.district}
                class="hslider-slide"
                aria-roledescription="slide"
                aria-label={`${idx + 1} of ${slides.length}: ${slide.place_en}, ${slide.district_label}`}
              >
                <div class="hslider-media">
                  {!isFailed ? (
                    <img
                      src={slide.src}
                      alt={slide.alt}
                      width="1200"
                      height="675"
                      loading={isAdjacent ? 'eager' : 'lazy'}
                      fetchpriority={idx === 0 ? 'high' : 'auto'}
                      decoding={idx === 0 ? 'sync' : 'async'}
                      class="hslider-img"
                      onError={() => setFailedSrcs((prev) => ({ ...prev, [slide.src]: true }))}
                    />
                  ) : (
                    <div class="hslider-fallback" aria-hidden="true">
                      <span class="hslider-fallback-ta tamil" lang="ta">{slide.place_ta}</span>
                      <span class="hslider-fallback-en">{slide.district_label}</span>
                    </div>
                  )}
                  <div class="hslider-scrim" aria-hidden="true" />
                </div>

                <figcaption class="hslider-caption">
                  <div class="hslider-caption-main">
                    <div class="hslider-meta-row">
                      <span class="hslider-region">
                        {slide.district_label} · {tRegionShort(slide.region, uiLang)} {t('common.tn_short', uiLang)}
                      </span>
                      {slide.planner_ready && (
                        <span class="hslider-planner-tag">{t('slider.planner_ready', uiLang)}</span>
                      )}
                    </div>
                    <h2 class="hslider-place">
                      {uiLang === 'ta' ? (
                        <>
                          <span class="tamil" lang="ta">{slide.place_ta}</span>
                          <span class="hslider-place-sub">{slide.place_en}</span>
                        </>
                      ) : (
                        <>
                          {slide.place_en}
                          <span class="tamil" lang="ta">{slide.place_ta}</span>
                        </>
                      )}
                    </h2>
                    <p class="hslider-desc">{slide.caption}</p>
                    <div class="hslider-actions no-print">
                      <a href={`/districts/${slide.district}/`} class="hslider-cta">
                        {uiLang === 'ta'
                          ? `${slide.district_label} ${t('slider.open_guide_suffix', uiLang)}`
                          : `${t('slider.open_guide_prefix', uiLang)} ${slide.district_label} ${t('slider.open_guide_suffix', uiLang)}`}
                      </a>
                      {slide.planner_ready && (
                        <a href={`/itinerary/?city=${slide.district}&days=1`} class="hslider-cta hslider-cta-secondary">
                          {t('slider.plan_trip', uiLang)}
                        </a>
                      )}
                    </div>
                  </div>

                  <p class="hslider-credit">
                    {t('slider.photo', uiLang)}:{' '}
                    <a href={slide.source_url} target="_blank" rel="noopener noreferrer">
                      {slide.credit} · {slide.license}
                    </a>
                  </p>
                </figcaption>
              </figure>
            );
          })}
        </div>

        <div class="hslider-controls no-print">
          <span class="hslider-counter" aria-label={`Slide ${activeIndex + 1} of ${slides.length}`}>
            {activeIndex + 1} / {slides.length}
          </span>
          <div class="hslider-btn-group">
            <button
              type="button"
              class="hslider-btn"
              onClick={() => setIsPlaying((p) => !p)}
              disabled={prefersReducedMotion}
              aria-label={isPlaying ? 'Pause auto-scroll' : 'Play auto-scroll'}
              title={prefersReducedMotion ? 'Auto-scroll disabled (reduced motion)' : isPlaying ? 'Pause auto-scroll' : 'Play auto-scroll'}
            >
              {isPlaying ? t('slider.pause', uiLang) : t('slider.play', uiLang)}
            </button>
            <button
              type="button"
              class="hslider-btn hslider-icon-btn"
              onClick={() => goToIndex(activeIndex - 1)}
              aria-label="Previous place"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            <button
              type="button"
              class="hslider-btn hslider-icon-btn"
              onClick={() => goToIndex(activeIndex + 1)}
              aria-label="Next place"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div class="hslider-jump-wrap no-print" aria-label="Jump to featured district">
        <div class="hslider-jump-row">
          {slides.map((slide, idx) => (
            <button
              key={slide.district}
              type="button"
              class={`hslider-chip${idx === activeIndex ? ' hslider-chip-active' : ''}`}
              aria-pressed={idx === activeIndex}
              onClick={() => goToIndex(idx)}
            >
              {slide.district_label}
            </button>
          ))}
        </div>
      </div>

      <style>{`
        .hslider {
          display: flex;
          flex-direction: column;
          gap: 0.7rem;
          width: 100%;
        }

        .hslider-frame {
          position: relative;
          border-radius: var(--radius-lg);
          overflow: hidden;
          border: 1px solid var(--border);
          background: var(--surface-elevated);
          box-shadow: var(--shadow-md);
        }

        .hslider-track {
          display: flex;
          overflow-x: auto;
          scroll-snap-type: x mandatory;
          scroll-behavior: smooth;
          scrollbar-width: none;
          -webkit-overflow-scrolling: touch;
        }

        .hslider-track::-webkit-scrollbar {
          display: none;
        }

        .hslider-slide {
          position: relative;
          flex: 0 0 100%;
          margin: 0;
          scroll-snap-align: start;
          overflow: hidden;
          background: var(--surface);
          display: flex;
          flex-direction: column;
        }

        .hslider-media {
          position: relative;
          width: 100%;
          aspect-ratio: 16 / 9;
          overflow: hidden;
          background: #221d18;
        }

        @media (min-width: 680px) {
          .hslider-slide {
            aspect-ratio: 16 / 9;
            max-height: 29rem;
            background: #221d18;
          }

          .hslider-media {
            position: absolute;
            inset: 0;
            aspect-ratio: auto;
            height: 100%;
          }
        }

        .hslider-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .hslider-fallback {
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 0.35rem;
          background: linear-gradient(135deg, #2d241c 0%, #4e1f5c 100%);
          color: #f7f2ec;
          padding: 1.5rem;
          text-align: center;
        }

        .hslider-fallback-ta {
          font-size: 1.45rem;
          font-weight: 600;
        }

        .hslider-fallback-en {
          font-family: var(--font-display);
          font-size: 1.15rem;
          opacity: 0.9;
        }

        .hslider-scrim {
          display: none;
        }

        @media (min-width: 680px) {
          .hslider-scrim {
            display: block;
            position: absolute;
            inset: 0;
            background: linear-gradient(
              180deg,
              rgba(20, 18, 16, 0.1) 0%,
              rgba(20, 18, 16, 0.24) 45%,
              rgba(20, 18, 16, 0.85) 100%
            );
            pointer-events: none;
          }
        }

        .hslider-caption {
          padding: 0.95rem 1rem 1.05rem;
          color: var(--ink);
          background: var(--surface);
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        @media (min-width: 680px) {
          .hslider-caption {
            position: absolute;
            inset-inline: 0;
            bottom: 0;
            padding: clamp(1rem, 3vw, 1.65rem);
            color: #fbf8f3;
            background: transparent;
            gap: 0.55rem;
          }
        }

        @media (min-width: 720px) {
          .hslider-caption {
            flex-direction: row;
            align-items: flex-end;
            justify-content: space-between;
            gap: 1.25rem;
          }
        }

        .hslider-caption-main {
          max-width: 40rem;
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
        }

        .hslider-meta-row {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.45rem;
        }

        .hslider-region {
          font-size: 0.72rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: var(--vermilion);
        }

        .hslider-planner-tag {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          line-height: 1;
          font-size: 0.68rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          padding: 0.28rem 0.56rem;
          border-radius: var(--radius-pill);
          background: var(--badge-verify-bg);
          color: var(--badge-verify-ink);
          border: 1px solid color-mix(in srgb, var(--turmeric) 50%, transparent);
          text-box: trim-both cap alphabetic;
        }

        .hslider-place {
          font-family: var(--font-display);
          font-size: clamp(1.25rem, 3.2vw, 1.9rem);
          line-height: 1.15;
          color: var(--ink);
          display: flex;
          flex-wrap: wrap;
          align-items: baseline;
          gap: 0.45rem;
          margin: 0;
        }

        .hslider-place .tamil,
        .hslider-place-sub {
          font-size: 0.68em;
          color: var(--ink-muted);
          font-weight: 500;
        }

        .hslider-desc {
          font-size: 0.88rem;
          color: var(--ink-muted);
          margin: 0;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .hslider-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          margin-top: 0.25rem;
        }

        .hslider-cta {
          display: inline-flex;
          align-items: center;
          padding: 0.44rem 0.88rem;
          border-radius: var(--radius-sm);
          background: #b8321f;
          color: #ffffff;
          text-decoration: none;
          font-size: 0.82rem;
          font-weight: 700;
          transition: background-color var(--dur-fast) var(--ease-snappy),
            transform var(--dur-fast) var(--ease-snappy);
        }

        .hslider-cta:hover {
          background: #962717;
          color: #ffffff;
        }

        .hslider-cta:active {
          transform: scale(0.97);
        }

        .hslider-cta-secondary {
          background: var(--surface-elevated);
          border: 1px solid var(--border-strong);
          color: var(--ink);
        }

        .hslider-cta-secondary:hover {
          border-color: var(--vermilion);
          color: var(--vermilion);
          background: var(--surface-elevated);
        }

        .hslider-credit {
          font-size: 0.7rem;
          color: var(--ink-muted);
          margin: 0;
          flex-shrink: 0;
        }

        .hslider-credit a {
          color: var(--ink-muted);
          text-decoration: underline;
          text-underline-offset: 2px;
        }

        @media (min-width: 680px) {
          .hslider-region {
            color: #f4d98c;
          }

          .hslider-planner-tag {
            background: rgba(244, 180, 0, 0.92);
            color: #1c1917;
            border-color: transparent;
          }

          .hslider-place {
            color: #ffffff;
          }

          .hslider-place .tamil,
          .hslider-place-sub {
            color: rgba(251, 248, 243, 0.9);
          }

          .hslider-desc {
            color: rgba(251, 248, 243, 0.9);
          }

          .hslider-cta-secondary {
            background: rgba(251, 248, 243, 0.16);
            border: 1px solid rgba(251, 248, 243, 0.45);
            color: #ffffff;
            backdrop-filter: blur(4px);
          }

          .hslider-cta-secondary:hover {
            background: rgba(251, 248, 243, 0.28);
            border-color: rgba(251, 248, 243, 0.65);
            color: #ffffff;
          }

          .hslider-credit {
            color: rgba(251, 248, 243, 0.82);
          }

          .hslider-credit a {
            color: rgba(251, 248, 243, 0.92);
          }
        }

        .hslider-controls {
          position: absolute;
          top: 0.75rem;
          inset-inline: 0.75rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.5rem;
          pointer-events: none;
        }

        .hslider-counter {
          pointer-events: auto;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          line-height: 1;
          font-size: 0.78rem;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
          height: 2rem;
          padding-inline: 0.68rem;
          border-radius: var(--radius-pill);
          background: rgba(20, 18, 16, 0.7);
          color: #fbf8f3;
          border: 1px solid rgba(255, 255, 255, 0.2);
          backdrop-filter: blur(6px);
        }

        .hslider-btn-group {
          pointer-events: auto;
          display: flex;
          align-items: center;
          gap: 0.35rem;
        }

        .hslider-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          height: 2rem;
          padding-inline: 0.65rem;
          border-radius: var(--radius-pill);
          border: 1px solid rgba(255, 255, 255, 0.24);
          background: rgba(20, 18, 16, 0.7);
          color: #fbf8f3;
          font-family: var(--font-body);
          font-size: 0.76rem;
          font-weight: 700;
          cursor: pointer;
          backdrop-filter: blur(6px);
          transition: background-color var(--dur-fast) var(--ease-snappy),
            transform var(--dur-fast) var(--ease-snappy);
        }

        .hslider-icon-btn {
          width: 2rem;
          padding-inline: 0;
        }

        .hslider-btn:hover:not(:disabled) {
          background: rgba(184, 50, 31, 0.92);
          border-color: transparent;
        }

        .hslider-btn:active:not(:disabled) {
          transform: scale(0.95);
        }

        .hslider-btn:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .hslider-jump-wrap {
          overflow-x: auto;
          scrollbar-width: none;
          padding-bottom: 0.15rem;
        }

        .hslider-jump-wrap::-webkit-scrollbar {
          display: none;
        }

        .hslider-jump-row {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          min-width: max-content;
        }

        .hslider-chip {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          line-height: 1;
          padding: 0.44rem 0.82rem;
          border-radius: var(--radius-pill);
          border: 1px solid var(--border-strong);
          background: var(--surface);
          color: var(--ink);
          font-family: var(--font-body);
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
          text-box: trim-both cap alphabetic;
          transition: background-color var(--dur-fast) var(--ease-snappy),
            border-color var(--dur-fast) var(--ease-snappy),
            color var(--dur-fast) var(--ease-snappy),
            transform var(--dur-fast) var(--ease-snappy);
        }

        .hslider-chip:hover {
          border-color: var(--vermilion);
          color: var(--vermilion);
        }

        .hslider-chip:active {
          transform: scale(0.96);
        }

        .hslider-chip-active {
          background: var(--turmeric);
          border-color: var(--turmeric);
          color: var(--on-turmeric);
          font-weight: 700;
        }

        .hslider-chip-active:hover {
          color: var(--on-turmeric);
          background: var(--turmeric);
          filter: brightness(0.96);
        }

        @media (prefers-reduced-motion: reduce) {
          .hslider-track {
            scroll-behavior: auto;
          }
        }
      `}</style>
    </section>
  );
}
