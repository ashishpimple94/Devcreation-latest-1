'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { mountCinematicAnimation } from './cinematicAnimation';
import './CinematicHeroReference.css';

export function CinematicHero() {
  const storyRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!storyRef.current) return;
    return mountCinematicAnimation(storyRef.current);
  }, []);
  const explore = () => {
    const story = storyRef.current;
    if (!story) return;
    const stage = story.querySelector<HTMLElement>('#stage');
    if (!stage) return;
    const y = story.getBoundingClientRect().top + window.scrollY + story.offsetHeight - stage.offsetHeight;
    window.scrollTo({ top: y, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  };
  return (
    <section ref={storyRef} className="dc-story pre" aria-label="Devcreation cinematic candle collection">
      <div id="stage">
        <div className="glow" id="glow"></div>
        <p className="cap" id="cap">Where beautiful fragrance begins.</p>

        <div className="vid" id="vid">
          <div className="poster"></div>
          <video id="hv" muted playsInline preload="auto" src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261129_074232_e46c42af-f698-4426-8a68-ef2865859682.mp4"></video>
          <div className="dc-hero-candle-label" id="heroCandleLabel" aria-hidden="true" />
        </div>

        <div id="hui">
          <div className="hui note" id="note"><b>Discover the world of Devcreation</b><span className="pill">HANDCRAFTED</span><p>Scented candles, wax sachets<br />and thoughtful gifts.</p></div>
          <div className="hui award" id="award">
            <div className="yr">
              <svg viewBox="0 0 46 62" fill="none" stroke="#f3e7d5" strokeWidth="1.3" strokeLinecap="round"><path d="M38 58C22 50 14 36 16 6"/><path d="M17 14c-6-2-9-6-9-11 5 1 9 5 9 11zM16 24c-7-1-11-5-12-10 6 0 10 4 12 10zM18 34c-7 0-12-3-14-8 6-1 11 2 14 8zM22 43c-7 1-12-1-15-6 6-2 11 0 15 6zM28 51c-6 2-12 1-16-3 6-3 11-2 16 3z"/><path d="M17 14c4-4 9-5 13-4-2 5-7 6-13 4zM17 25c4-5 9-6 13-6-1 5-6 7-13 6zM20 35c4-5 9-7 13-6-1 5-6 7-13 6z"/></svg>
              <div><small>HAND-POURED</small><strong>SOY WAX</strong></div>
              <svg viewBox="0 0 46 62" fill="none" stroke="#f3e7d5" strokeWidth="1.3" strokeLinecap="round" style={{ transform: "scaleX(-1)" }}><path d="M38 58C22 50 14 36 16 6"/><path d="M17 14c-6-2-9-6-9-11 5 1 9 5 9 11zM16 24c-7-1-11-5-12-10 6 0 10 4 12 10zM18 34c-7 0-12-3-14-8 6-1 11 2 14 8zM22 43c-7 1-12-1-15-6 6-2 11 0 15 6zM28 51c-6 2-12 1-16-3 6-3 11-2 16 3z"/><path d="M17 14c4-4 9-5 13-4-2 5-7 6-13 4zM17 25c4-5 9-6 13-6-1 5-6 7-13 6zM20 35c4-5 9-7 13-6-1 5-6 7-13 6z"/></svg>
            </div>
            <h3>The art of fragrance</h3>
            <p>Hand-poured. Naturally inspired.<br />Made for everyday moments.</p>
            <svg className="ar" viewBox="0 0 36 10" fill="none" stroke="#f3e7d5" strokeWidth="1.2"><path d="M0 5h34M30 1l4 4-4 4"/></svg>
          </div>
          <div className="hui pcard" id="pcard">
            <div className="shot on"><div className="ph tl"></div></div>
            <div className="shot"><div className="ph bl"></div></div>
            <div className="shot"><div className="ph jar"></div></div>
          </div>
          <Link className="hdisc disc" id="hdisc" href="/products">DISCOVER <svg viewBox="0 0 34 10" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M0 5h32M28 1l4 4-4 4"/></svg></Link>
          <button className="explore" id="explore" type="button" onClick={explore}>EXPLORE MORE<i/></button>
        </div>

        <div className="tblock slot load-slot" id="loadSlot" aria-hidden="true"><h1>DEVCREATION</h1><p>Hand-poured candles and wax creations, bringing warmth, fragrance and a little luxury into everyday life.</p></div>
        <div className="tblock slot hero-slot" id="heroSlot" aria-hidden="true"><h1>DEVCREATION</h1><p>Hand-poured candles and wax creations, bringing warmth, fragrance and a little luxury into everyday life.</p></div>
        <div className="tblock" id="tblock"><h1>DEVCREATION</h1><p>Hand-poured candles and wax creations, bringing warmth, fragrance and a little luxury into everyday life.</p></div>

        <section className="panel" id="panel">
          <div className="g ptitle" id="s1t"><span>OUR </span><b>CRAFT</b></div>
          <p className="g pcopy s1" id="s1c">From scented candles to handcrafted wax sachets, Devcreation brings beautiful fragrance to the spaces you love.</p>
          <span className="g disc" id="s1d">DISCOVER <svg viewBox="0 0 34 10"></svg></span>
          <div className="g" id="s1L"></div><div className="g" id="s1R"></div>
          <div className="g ptitle" id="s2t"><span>OUR </span><b>CRAFT</b></div>
          <p className="g pcopy" id="s2c">From scented candles to handcrafted wax sachets, Devcreation brings beautiful fragrance to the spaces you love.</p>
          <span className="g disc" id="s2d">DISCOVER <svg viewBox="0 0 34 10"></svg></span>
          <div className="g" id="s2L"></div><div className="g" id="s2T"></div><div className="g" id="s2R"></div>

          <div className="ptitle" id="pt" role="heading" aria-level={2}><span>OUR </span><b>CRAFT</b></div>
          <p className="pcopy s1" id="pc" aria-hidden="true">From scented candles to handcrafted wax sachets, Devcreation brings beautiful fragrance to the spaces you love.</p>
          <p className="pcopy" id="pc2">From scented candles to handcrafted wax sachets, Devcreation brings beautiful fragrance to the spaces you love.</p>
          <Link className="pdisc disc" id="pd" href="/products">DISCOVER <svg viewBox="0 0 34 10" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M0 5h32M28 1l4 4-4 4"/></svg></Link>
          <div className="tcard" id="tc">
            <span className="ico"><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M6 1v10M1 6h10"/></svg></span>
            <h4>The art of<br />everyday fragrance</h4>
            <p>Discover hand-poured candles, scented wax sachets and thoughtfully curated gifts.</p>
            <Link className="lm" href="/our-story">Learn more <svg viewBox="0 0 26 10" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M0 5h24M20 1l4 4-4 4"/></svg></Link>
          </div>
          <Link className="tile" id="tL" href="/products" aria-label="Explore the candle collection"><div className="ph tr"></div><span className="ico"><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M3 9l6-6M4 3h5v5"/></svg></span></Link>
          <Link className="tile" id="tR" href="/categories/gift-sets" aria-label="Explore gift sets"><div className="ph br"></div><span className="ico"><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M1 6h9M7 3l3 3-3 3"/></svg></span></Link>
        </section>
      </div>

    </section>
  );
}
