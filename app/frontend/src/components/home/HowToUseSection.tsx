'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollAnimate } from '@/components/ScrollAnimate';
import Image from 'next/image';
import './CareRitual.css';

const STEPS = [
  {
    num: '01',
    category: 'Placement',
    title: 'Small, enclosed spaces work best',
    description:
      'Wardrobes, shoe cabinets, drawers, cool, shaded car interiors, washrooms. The fragrance concentrates in confined spaces and creates a lasting impression every time you open the door.',
    proTip: 'Hang between garment hangers or nestle in linen drawers for maximum aroma diffusion.',
    accentColor: 'from-amber-600 to-gold',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
    locations: ['Wardrobes', 'Shoe Cabinets', 'Drawers', 'Car Interiors', 'Washrooms'],
  },
  {
    num: '02',
    category: 'Duration',
    title: 'Enjoy 4–6 weeks of continuous fragrance',
    description:
      'Each sachet is engineered with pure unbleached botanical wax to release fine fragrance steadily over weeks. Cooler environments extend longevity even further.',
    proTip: 'Simply replace with a fresh sachet once the aroma gently fades to keep spaces consistently scented.',
    accentColor: 'from-gold to-copper',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
    timeline: [
      { week: 'Wk 1–2', desc: 'Vibrant & fresh top notes' },
      { week: 'Wk 3–4', desc: 'Warm floral & amber heart' },
      { week: 'Wk 5–6', desc: 'Subtle lingering base oils' },
    ],
  },
  {
    num: '03',
    category: 'Care',
    title: 'Keep away from direct heat & sunlight',
    description:
      'Soy wax naturally softens above 45°C. Avoid placing sachets near hot windows, heating vents, or in direct scorching summer sun to preserve their structural shape and delicate oils.',
    proTip: 'Keep in shaded, ambient areas. The wax stays firm and pristine while diffusing pure scent.',
    accentColor: 'from-copper to-amber-700',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2" />
        <path d="M12 20v2" />
        <path d="M4.93 4.93l1.41 1.41" />
        <path d="M17.66 17.66l1.41 1.41" />
        <path d="M2 12h2" />
        <path d="M20 12h2" />
        <path d="M6.34 17.66l-1.41 1.41" />
        <path d="M19.07 4.93l-1.41 1.41" />
      </svg>
    ),
    spec: 'Optimal: Under 38°C · Shaded Living Spaces',
  },
  {
    num: '04',
    category: 'Refresh',
    title: 'Warm gently to revive the aroma',
    description:
      'When the fragrance softens over time, simply rub the sachet gently between your warm palms for 10–15 seconds. Body warmth re-liquefies essential oils on the surface, instantly boosting scent release.',
    proTip: 'Gently warm the sachet between your palms. Avoid direct heat.',
    accentColor: 'from-amber-700 to-deep',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
      </svg>
    ),
    isInteractiveWarmth: true,
  },
];

const SCENES = [
  { image: '/assets/Gifting/2.jpeg', alt: 'Botanical wax sachet hanging in a car interior', position: '50% 48%', label: 'Fragrance where you need it', metric: 'Everyday spaces' },
  { image: '/assets/Gifting/Waxset.webp', alt: 'Dev Creation botanical soy wax gift collection', position: '50% 50%', label: 'A scent that stays', metric: '4–6 weeks' },
  { image: '/assets/Gifting/Pasted image (3).webp', alt: 'Dev Creation wax collection arranged in protective gift packaging', position: '50% 50%', label: 'Preserve your fragrance', metric: 'Under 38°C' },
  { image: '/assets/Gifting/3.jpeg', alt: 'A handcrafted wax sachet with a green ribbon resting on natural linen', position: '50% 58%', label: 'Refresh your ritual', metric: '10–15 seconds' },
];

const SCROLL_STORY_QUERY = '(min-width: 900px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)';
const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

export function HowToUseSection() {
  const [activeStep, setActiveStep] = useState(0);
  const [warmed, setWarmed] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(0);
  const jumpRef = useRef<{ step: number; y: number; expires: number } | null>(null);
  const scrollEnabled = useRef(false);
  const step = STEPS[activeStep];

  const selectStep = useCallback((index: number) => {
    if (index === activeRef.current) return;
    activeRef.current = index;
    setActiveStep(index);
    setWarmed(false);
  }, []);

  useEffect(() => {
    if (!warmed) return;
    const timer = setTimeout(() => setWarmed(false), 3000);
    return () => clearTimeout(timer);
  }, [warmed]);

  useEffect(() => {
    const track = trackRef.current, stage = stageRef.current;
    if (!track || !stage) return;
    const mq = matchMedia(SCROLL_STORY_QUERY);
    let frame = 0;
    const update = () => {
      frame = 0;
      scrollEnabled.current = mq.matches;
      if (!mq.matches) {
        stage.style.setProperty('--ritual-progress', String((activeRef.current + 1) / STEPS.length));
        stage.style.setProperty('--ritual-scene-progress', '0');
        return;
      }
      const range = track.offsetHeight - stage.offsetHeight;
      if (range <= 0) return;
      const pinnedTop = parseFloat(getComputedStyle(stage).top) || 0;
      const progress = clamp01((pinnedTop - track.getBoundingClientRect().top) / range);
      const jump = jumpRef.current;
      if (jump && (Math.abs(window.scrollY - jump.y) < 5 || performance.now() > jump.expires)) jumpRef.current = null;
      const index = jumpRef.current?.step ?? Math.min(STEPS.length - 1, Math.floor(progress * STEPS.length));
      selectStep(index);
      stage.style.setProperty('--ritual-progress', String(progress));
      stage.style.setProperty('--ritual-scene-progress', String(clamp01(progress * STEPS.length - index)));
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const cancelJump = () => { jumpRef.current = null; schedule(); };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    window.addEventListener('wheel', cancelJump, { passive: true });
    window.addEventListener('touchstart', cancelJump, { passive: true });
    mq.addEventListener('change', schedule);
    const observer = new ResizeObserver(schedule);
    observer.observe(track);
    observer.observe(stage);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      mq.removeEventListener('change', schedule);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('wheel', cancelJump);
      window.removeEventListener('touchstart', cancelJump);
    };
  }, [selectStep]);

  const navigate = (index: number) => {
    if (index < 0 || index >= STEPS.length) return;
    selectStep(index);
    const track = trackRef.current, stage = stageRef.current;
    if (!track || !stage) return;
    if (scrollEnabled.current) {
      const top = parseFloat(getComputedStyle(stage).top) || 0;
      const range = Math.max(0, track.offsetHeight - stage.offsetHeight);
      const y = window.scrollY + track.getBoundingClientRect().top - top + range * ((index + 0.5) / STEPS.length);
      jumpRef.current = { step: index, y, expires: performance.now() + 1600 };
      window.scrollTo({ top: y, behavior: 'smooth' });
    } else {
      stage.style.setProperty('--ritual-progress', String((index + 1) / STEPS.length));
      stage.style.setProperty('--ritual-scene-progress', '0');
    }
  };

  return (
    <section id="care" className="dc-care dc-section dc-ritual">
      <div className="dc-shell">
        <ScrollAnimate direction="up" className="dc-section-heading dc-ritual-heading">
          <div>
            <span className="dc-eyebrow">Ritual &amp; Care Guide</span>
            <h2><span>How to use</span><span>your sachet.</span></h2>
          </div>
          <div className="dc-heading-aside"><p>A few simple steps to get the most out of every Dev Creation wax sachet &mdash; richer fragrance throw, longer life, and enduring elegance in your home.</p></div>
        </ScrollAnimate>

        <div className="dc-ritual-track" ref={trackRef}>
          <div ref={stageRef} className={`dc-ritual-stage${warmed ? ' is-warmed' : ''}`} data-step={activeStep}>
            <div className="dc-ritual-visual">
              {SCENES.map((scene, i) => (
                <div key={scene.image} className={`dc-ritual-scene${activeStep === i ? ' is-active' : ''}`} aria-hidden={activeStep !== i}>
                  <Image src={scene.image} alt={scene.alt} fill sizes="(max-width: 900px) 100vw, 48vw" style={{ objectPosition: scene.position }} />
                </div>
              ))}
              <div className="dc-ritual-shade" aria-hidden="true" />
              <div className="dc-ritual-aroma" aria-hidden="true"><i /><i /><i /></div>
              <div className="dc-ritual-meter" key={activeStep}>
                <span>{SCENES[activeStep].label}</span>
                <strong>{SCENES[activeStep].metric}</strong>
              </div>
              <div className="dc-ritual-photo-count" aria-hidden="true">{step.num}<span>/ 04</span></div>
            </div>

            <div className="dc-ritual-content">
              <div className="dc-ritual-tabs" role="group" aria-label="Sachet care steps">
                {STEPS.map((item, idx) => (
                  <button type="button" key={item.num} aria-pressed={activeStep === idx} aria-controls="dc-ritual-detail" onClick={() => navigate(idx)}>
                    <span>{item.num}</span><strong>{item.category}</strong>
                  </button>
                ))}
              </div>
              <div className="dc-ritual-progress" aria-hidden="true"><i /></div>
              <div key={step.num} id="dc-ritual-detail" className="dc-ritual-detail" aria-live="polite">
                <span className="dc-ritual-icon" aria-hidden="true">{step.icon}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
                {'locations' in step && step.locations && <div className="dc-ritual-locations">{step.locations.map((location, i) => <span key={location} style={{ animationDelay: `${180 + i * 65}ms` }}>{location}</span>)}</div>}
                {'timeline' in step && step.timeline && <div className="dc-ritual-timeline">{step.timeline.map((item, i) => <div key={item.week} style={{ animationDelay: `${160 + i * 90}ms` }}><span className="dc-ritual-timeline-line" /><strong>{item.week}</strong><span>{item.desc}</span></div>)}</div>}
                {'spec' in step && step.spec && <div className="dc-ritual-spec"><span aria-hidden="true">&#10003;</span>{step.spec}</div>}
                {'isInteractiveWarmth' in step && step.isInteractiveWarmth && <button className="dc-ritual-warm-button" type="button" onClick={() => setWarmed(true)} disabled={warmed}>{warmed ? 'Aroma revival in motion' : 'Tap to warm & revive'} <span aria-hidden="true">&#8599;</span></button>}
                <div className="dc-ritual-tip"><strong>Pro tip</strong><p>{step.proTip}</p></div>
              </div>
              <div className="dc-ritual-navigation">
                <span className="dc-ritual-scroll-hint">Scroll to explore</span>
                <div>
                  <button type="button" disabled={activeStep === 0} onClick={() => navigate(activeStep - 1)} aria-label="Previous care step">&#8592;</button>
                  <span>{step.num} / 04</span>
                  <button type="button" disabled={activeStep === STEPS.length - 1} onClick={() => navigate(activeStep + 1)} aria-label="Next care step">&#8594;</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
