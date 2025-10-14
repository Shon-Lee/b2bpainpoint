// src/components/FeaturesSection.tsx
'use client';
import React, { useEffect, useRef, useState } from 'react';

type Feature =
  | { title: string; subtitle: string; description: string; type: 'image'; src: string }
  | { title: string; subtitle: string; description: string; type: 'video'; src: string; poster?: string };

const features: Feature[] = [
  {
    title: "Real problems, not fairy tales",
    subtitle: "Know what’s actually broken",
    description:
      "A living library of real pains people deal with every day — so you’re not guessing or chasing made-up ‘growth hacks’.",
    type: "image",
    src: "https://dummyimage.com/1080x1080/e8e7d5/c1bebc.png&text=Real+Problems",
  },
  {
    title: "Launch plans that aren’t fluff",
    subtitle: "Step into your niche with confidence",
    description:
      "Straight-up entry strategies and requirements for your first market. No theory — just what to ship and how to price it.",
    type: "video",
    src: "https://www.w3schools.com/html/movie.mp4",
    poster: "https://dummyimage.com/1080x1080/eee/aaa.png&text=Market+Entry",
  },
  {
    title: "Founder cheat-notes",
    subtitle: "Actionable, quick hits",
    description:
      "Concise recommendations on model, positioning, partnerships and non-negotiables — the stuff you wish someone told you earlier.",
    type: "image",
    src: "https://dummyimage.com/1080x1080/e8e7d5/c1bebc.png&text=Founder+Notes",
  },
  {
    title: "B2B shortcuts",
    subtitle: "Handle buyer checklists fast",
    description:
      "Pre-made templates for things like SSO/MFA and warranty packets so you can breeze through security reviews instead of drowning in them.",
    type: "image",
    src: "https://dummyimage.com/1080x1080/e8e7d5/c1bebc.png&text=Compliance",
  },
  {
    title: "Instant marketing ammo",
    subtitle: "Personas & workflows ready to go",
    description:
      "One-pagers on roles, workflows and motivations to drop straight into your decks, emails and landing pages.",
    type: "image",
    src: "https://dummyimage.com/1080x1080/e8e7d5/c1bebc.png&text=Marketing+Kit",
  },
  {
    title: "A community that actually builds",
    subtitle: "No hustle-bro noise",
    description:
      "A private network of real builders to reality-check ideas, swap feedback and share progress without the BS.",
    type: "video",
    src: "https://www.w3schools.com/html/mov_bbb.mp4",
    poster: "https://dummyimage.com/1080x1080/eee/aaa.png&text=Community",
  },
  {
    title: "Lifetime updates included",
    subtitle: "Always fresh, one-time payment",
    description:
      "As new insights, playbooks and templates drop, you get them automatically — no upsell, no nickel-and-diming.",
    type: "image",
    src: "https://dummyimage.com/1080x1080/e8e7d5/c1bebc.png&text=Updates",
  },
];

const clamp = (n: number, min: number, max: number) => Math.min(Math.max(n, min), max);

// Preview size
const PREVIEW_W = 670;
const PREVIEW_H = 670;
const HALF = PREVIEW_H / 2;

// Highlight line (55% from the top)
const HIGHLIGHT_RATIO = 0.55;

const FeaturesSection: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [topAdjustPx, setTopAdjustPx] = useState(0);

  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const lastCardRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  const [seg, setSeg] = useState({
    activeTop: 0,
    activeH: 0,
    hoverTop: 0,
    hoverH: 0,
    hasHover: false,
  });

  useEffect(() => {
    let ticking = false;

    const computeActive = () => {
      const line = window.innerHeight * HIGHLIGHT_RATIO;
      const last = Math.max(features.length - 1, 0);

      let found = 0;
      let fallback = 0;

      for (let i = 0; i < features.length; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const r = el.getBoundingClientRect();

        if (r.top <= line) fallback = i;
        if (r.top <= line && r.bottom >= line) {
          found = i;
          setActiveIdx(clamp(found, 0, last));
          return;
        }
      }
      setActiveIdx(clamp(fallback, 0, last));
    };

    const onScrollOrResize = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        computeActive();
        ticking = false;
      });
    };

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    onScrollOrResize();
    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, []);

  useEffect(() => {
    let ticking = false;

    const updateTopAdjust = () => {
      const lastEl = lastCardRef.current;
      if (!lastEl) return;
      const stickyBottomPinnedY = window.innerHeight * 0.5 + HALF;
      const lastBottomY = lastEl.getBoundingClientRect().bottom;
      const epsilon = 1;
      const extra = Math.max(0, stickyBottomPinnedY - (lastBottomY - epsilon));
      setTopAdjustPx(extra);
    };

    const onScrollOrResize = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        updateTopAdjust();
        ticking = false;
      });
    };

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    onScrollOrResize();
    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, []);

  useEffect(() => {
    let ticking = false;

    const updateSegments = () => {
      const list = listRef.current;
      if (!list) return;

      const listBox = list.getBoundingClientRect();

      const getSeg = (idx: number | null) => {
        if (idx == null) return { top: 0, h: 0, ok: false };
        const el = cardRefs.current[idx];
        if (!el) return { top: 0, h: 0, ok: false };
        const r = el.getBoundingClientRect();
        return { top: r.top - listBox.top, h: r.height, ok: true };
      };

      const a = getSeg(activeIdx);
      const h = getSeg(hoverIdx !== null && hoverIdx !== activeIdx ? hoverIdx : null);

      setSeg({
        activeTop: a.ok ? a.top : 0,
        activeH: a.ok ? a.h : 0,
        hoverTop: h.ok ? h.top : 0,
        hoverH: h.ok ? h.h : 0,
        hasHover: h.ok,
      });
    };

    const onScrollOrResize = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        updateSegments();
        ticking = false;
      });
    };

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    onScrollOrResize();

    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [activeIdx, hoverIdx]);

  const scrollToCard = (idx: number) => {
    const el = cardRefs.current[idx];
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const targetTop = window.scrollY + rect.top - window.innerHeight * HIGHLIGHT_RATIO + 1;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: Math.max(0, targetTop), behavior: reduced ? 'auto' : 'smooth' });
  };

  const safeIdx = clamp(activeIdx, 0, Math.max(features.length - 1, 0));
  const current = features[safeIdx];

  return (
    <section className="relative bg-[#E8E7D5] text-[#001e2b] py-24">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-[115px] px-4 items-start">
        {/* Left: Feature Cards + spine */}
        <div className="flex flex-col gap-4">
          <div
            ref={listRef}
            className="relative flex flex-col gap-2"
            role="tablist"
            aria-orientation="vertical"
          >
            {/* Spine track */}
            <div
              aria-hidden
              className="absolute -left-3 top-0 bottom-0 w-1 rounded-full"
              style={{ backgroundColor: 'rgba(193,190,188,0.2)' }} // X11 Gray /20
            />
            {/* Active (primary green) segment */}
            <div
              aria-hidden
              className="absolute -left-3 w-1 rounded-full transition-all duration-200"
              style={{ top: seg.activeTop, height: seg.activeH, backgroundColor: '#007C3D' }} // American Green
            />
            {/* Hover (secondary green) segment */}
            {seg.hasHover && (
              <div
                aria-hidden
                className="absolute -left-3 w-1 rounded-full transition-all duration-150"
                style={{ top: seg.hoverTop, height: seg.hoverH, backgroundColor: '#3FA037' }} // Wageningen Green
              />
            )}

            {features.map((feature, idx) => {
              const isLast = idx === features.length - 1;
              const isActive = safeIdx === idx;
              return (
                <div
                  key={feature.title}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                    if (isLast) lastCardRef.current = el;
                  }}
                  data-idx={idx}
                  data-active={isActive ? '1' : '0'}
                  onMouseEnter={() => setHoverIdx(idx)}
                  onMouseLeave={() => setHoverIdx(null)}
                  onFocus={() => setHoverIdx(idx)}
                  onBlur={() => setHoverIdx(null)}
                  onClick={() => scrollToCard(idx)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      scrollToCard(idx);
                    }
                  }}
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`feature-panel-${idx}`}
                  id={`feature-tab-${idx}`}
                  tabIndex={0}
                  className={`rounded-2xl transition-all focus:outline-none cursor-pointer ${
                    isActive
                      ? 'bg-white border-[#007C3D] text-[#001e2b] font-semibold'
                      : 'bg-[#E8E7D5] border-transparent text-[#001e2b]'
                  }`}
                  style={{
                    width: '100%',
                    maxWidth: 530,
                    minHeight: 240,
                    padding: '1.5rem',
                    margin: '0 auto',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    borderWidth: '2px',
                    borderStyle: 'solid',
                    boxSizing: 'border-box',
                  }}
                >
                  <h3 className="text-2xl font-bold mb-2 text-[#007C3D]">{feature.title}</h3>
                  <span className="block text-base mb-2 text-[#3F3E42] px-2 py-1 rounded">{feature.subtitle}</span>
                  <span className="block text-lg">{feature.description}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: sticky preview */}
        <div
          className="md:sticky"
          style={{ top: `calc(50vh - ${HALF}px - ${topAdjustPx}px)` }}
        >
          <div className="grid place-items-center">
            <div
              className="bg-white rounded-3xl shadow-2xl border border-[#C1BEBC] overflow-hidden w-full max-w-[670px] aspect-square md:w-[670px] md:h-[670px] md:aspect-auto"
              style={{ maxWidth: '90vw', maxHeight: '90vh' }}
              aria-live="polite"
            >
              {!current ? null : current.type === 'video' ? (
                <video
                  muted
                  loop
                  playsInline
                  autoPlay
                  poster={current.poster}
                  className="w-full h-full object-cover block"
                >
                  <source src={current.src} type="video/mp4" />
                </video>
              ) : (
                <img
                  src={current.src}
                  alt={current.title}
                  className="w-full h-full object-cover block"
                  loading="lazy"
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
