type Rect = { x: number; y: number; w: number; h: number };
const slots = ['s1t', 's1c', 's1d', 's1L', 's1R', 's2t', 's2c', 's2d', 's2L', 's2T', 's2R'] as const;
type Slot = typeof slots[number];

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Reference cubic-bezier, solving x(t) before returning y(t). */
function bez(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3*x1, bx = 3*(x2-x1)-cx, ax = 1-cx-bx;
  const cy = 3*y1, by = 3*(y2-y1)-cy, ay = 1-cy-by;
  return (t: number) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    let s = t;
    for (let i=0; i<12; i++) {
      const x = ((ax*s+bx)*s+cx)*s-t, d=(3*ax*s+2*bx)*s+cx;
      if (Math.abs(d)<1e-6) break;
      s = clamp(s-x/d);
    }
    return ((ay*s+by)*s+cy)*s;
  };
}
const growE = bez(.88,.08,.48,.84);
const ioC = (t: number) => t<.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2;
const oC = (t: number) => 1-Math.pow(1-t,3);
const SL = 1.6;
const T = { grow0:.37*SL, grow1:.93*SL, ttl0:.60*SL, ttl1:.93*SL, card0:.73*SL, card1:.93*SL, ui0:.77*SL, ui1:1*SL, cut:1.30*SL };

/** The supplied reference's real animation, scoped to the storefront section.
 *  It does not hijack the rest of the store's scroll, navigation or cart.
 */
export function mountCinematicAnimation(story: HTMLElement): () => void {
  const $ = <E extends HTMLElement = HTMLElement>(id: string) => {
    const node = story.querySelector<E>('#'+id);
    if (!node) throw new Error(`Missing animation element: ${id}`);
    return node;
  };
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stage = $('stage'), vid=$('vid'), hv=$<HTMLVideoElement>('hv'), tb=$('tblock'), panel=$('panel');
  const heroCandleLabel=$('heroCandleLabel');
  const glow=$('glow'), cap=$('cap'), award=$('award'), pcard=$('pcard'), note=$('note'), hdisc=$('hdisc'), explore=$('explore');
  const pt=$('pt'), pc=$('pc'), pc2=$('pc2'), pd=$('pd'), tc=$('tc'), tL=$('tL'), tR=$('tR');
  const shots = Array.from(pcard.querySelectorAll<HTMLElement>('.shot'));
  const L = {} as Record<Slot, Rect>;
  let clip = { t: 0, b: 0, l: 0 }, tdx = 0, tdy = 0;
  let W=0, H=0, portrait=false, mobile=false, panelInset=0, travel=0;
  let t0: number | null=null, introDone=RM, active=true, frameId=0, cutIx=0;
  let lastT=performance.now(), rotL=-12, rotR=12, tcK=0;
  let smoothScroll=0, lastScroll=-1;
  let lastVisibility=true;
  let reelTimer=0;
  const heroOffsets = new Map<HTMLElement, number>();

  const rel = (el: HTMLElement, base: HTMLElement): Rect => {
    const r=el.getBoundingClientRect(), b=base.getBoundingClientRect();
    return { x:r.left-b.left, y:r.top-b.top, w:r.width, h:r.height };
  };
  // The label occupies this rectangle of the original centered hero video frame.
  // Convert from the video frame to its rendered object-fit:cover rectangle, not
  // the viewport, so the artwork follows the candle at different aspect ratios.
  function positionHeroCandleLabel() {
    const media=hv.getBoundingClientRect().width ? hv : vid.querySelector<HTMLElement>('.poster');
    if (!media) return;
    const bounds=rel(media,vid);
    if (!bounds.w || !bounds.h) return;
    const sourceW=hv.videoWidth || 1276, sourceH=hv.videoHeight || 720;
    const scale=Math.max(bounds.w/sourceW,bounds.h/sourceH);
    const width=sourceW*scale,height=sourceH*scale;
    const left=bounds.x+(bounds.w-width)/2, top=bounds.y+(bounds.h-height)/2;
    heroCandleLabel.style.left=`${left+width*.417}px`;
    heroCandleLabel.style.top=`${top+height*.545}px`;
    heroCandleLabel.style.width=`${width*.146}px`;
    heroCandleLabel.style.height=`${height*.205}px`;
    heroCandleLabel.style.visibility='visible';
  }
  function measure() {
    W=stage.clientWidth; H=stage.clientHeight; portrait=W/H<=1;
    mobile=matchMedia('(max-width: 767px) and (max-aspect-ratio: 1/1)').matches;
    if (!W || !H) return;
    panelInset=mobile?Math.max(.09*H,74):.09*H;
    travel=H-panelInset;
    positionHeroCandleLabel();
    panel.style.transform='translateY(0px)';
    panel.style.height=`${travel}px`;
    for (const key of slots) L[key]=rel($(key),panel);
    const tile=portrait?{w:.5*W,h:.32*H}:{w:.183*W,h:.36*H};
    // Follow the mobile media anchor during the opening reveal.
    const poster=vid.querySelector<HTMLElement>('.poster');
    const cy=.60*H+(mobile&&poster ? poster.offsetTop-.44*H : 0);
    clip={t:(cy-tile.h/2)/H*100,b:(H-(cy+tile.h/2))/H*100,l:(W-tile.w)/2/W*100};
    const a=rel($('loadSlot'),stage), b=rel($('heroSlot'),stage);
    tdx=a.x-b.x; tdy=a.y-b.y;
    tb.style.left=`${b.x}px`; tb.style.top=`${b.y}px`; tb.style.width=`${b.w}px`;
    for (const el of [note,award,pcard,hdisc,explore,tb]) heroOffsets.set(el,el.offsetTop+el.offsetHeight/2);
    story.style.height=`${H+travel}px`;
    panel.style.transform=`translateY(${Math.max(H-smoothScroll,panelInset)}px)`;
    if (!introDone) intro(t0===null ? 0 : (performance.now()-t0)/1000);
    lastScroll=-1;
  }

  function intro(t: number) {
    const g=growE(clamp((t-T.grow0)/(T.grow1-T.grow0)));
    vid.style.setProperty('--ct',lerp(clip.t,0,g)+'%');
    vid.style.setProperty('--cb',lerp(clip.b,0,g)+'%');
    vid.style.setProperty('--cl',lerp(clip.l,0,g)+'%');
    vid.style.setProperty('--cr',lerp(clip.l,0,g)+'%');
    vid.style.setProperty('--cr0',lerp(4,0,g)+'px');
    vid.style.setProperty('--vo',String(g));
    glow.style.opacity=String(1-clamp(g*1.6));
    cap.style.opacity=String(1-clamp((t-T.grow0)/.35));
    const q=ioC(clamp((t-T.ttl0)/(T.ttl1-T.ttl0)));
    tb.style.transform=`translate(${tdx*(1-q)}px,${tdy*(1-q)}px)`;
    const c=clamp(g*1.4);
    const color=`rgb(${Math.round(lerp(26,255,c))},${Math.round(lerp(20,255,c))},${Math.round(lerp(12,255,c))})`;
    tb.style.color=color; explore.style.setProperty('--exc',color);
    const cs=oC(clamp((t-T.card0)/(T.card1-T.card0)));
    for (const el of [award,pcard]) {
      const fromRight=portrait&&el===pcard;
      const off=fromRight?(W-el.offsetLeft+20):-(el.offsetLeft+el.offsetWidth+20);
      el.dataset.ix=String(off*(1-cs));
    }
    const u=oC(clamp((t-T.ui0)/(T.ui1-T.ui0)));
    note.dataset.o=hdisc.dataset.o=String(u);
    note.dataset.iy=hdisc.dataset.iy=String((1-u)*12);
    if (t > T.ui1+.05) { introDone=true; story.classList.remove('pre'); }
  }

  function startIntro() {
    if (!active || t0!==null || RM) return;
    t0=performance.now();
    story.classList.remove('pre');
    if (hv.readyState>=2) void hv.play().catch(()=>{});
    requestFrame();
  }
  const ready = () => {
    hv.classList.add('ready');
    positionHeroCandleLabel();
    startIntro();
    if (!RM && lastVisibility) void hv.play().catch(()=>{});
  };
  const failed = () => { hv.classList.remove('ready'); startIntro(); };
  hv.addEventListener('canplay',ready);
  hv.addEventListener('loadedmetadata',positionHeroCandleLabel);
  hv.addEventListener('error',failed);
  const failsafe=window.setTimeout(startIntro,2500);

  const flip=(el:HTMLElement,a:Rect,b:Rect,k:number,scaleFont=false) => {
    const x=lerp(a.x,b.x,k),y=lerp(a.y,b.y,k),s=scaleFont?lerp(a.h/b.h,1,k):1;
    el.style.transform=`translate(${x}px,${y}px) scale(${s})`;
  };
  const panelProgress=(s:number)=>mobile?clamp((s-.32*travel)/(.68*travel)):clamp((s-.375*H)/(.535*H));
  function scroll(s: number) {
    panel.style.transform=`translateY(${Math.max(H-s,panelInset)}px)`;
    for (const el of [note,award,pcard,hdisc,explore,tb]) {
      const ix=Number(el.dataset.ix||0), iy=Number(el.dataset.iy||0);
      const c=(mobile?(heroOffsets.get(el)??0):el.offsetTop+el.offsetHeight/2)-s, o=clamp((c-.1*H)/(.32*H));
      el.style.translate=`${ix}px ${iy-s}px`;
      el.style.opacity=String((el.dataset.o!==undefined?Number(el.dataset.o):1)*(s>0?o:1));
      el.style.filter=!mobile&&s>0&&o<.999?`blur(${((1-o)*9).toFixed(2)}px)`:'none';
    }
    const g=panelProgress(s);
    flip(pt,L.s1t,L.s2t,g,true); flip(pc,L.s1c,L.s2c,g); flip(pc2,L.s1c,L.s2c,g); flip(pd,L.s1d,L.s2d,g);
    const x=clamp((g-.38)/.08); pc.style.opacity=String(1-x);pc2.style.opacity=String(x);
    for (const [el,a,b,rot] of [[tL,L.s1L,L.s2L,rotL],[tR,L.s1R,L.s2R,rotR]] as const) {
      if (mobile) {
        // Keep the final tile dimensions stable, animate only their compositor
        // transforms instead of resizing image containers on every touch frame.
        el.style.left='0px'; el.style.top='0px';
        el.style.width=`${b.w}px`; el.style.height=`${b.h}px`;
        const w=lerp(a.w,b.w,g),h=lerp(a.h,b.h,g);
        el.style.transformOrigin='0 0';
        el.style.transform=`translate3d(${lerp(a.x,b.x,g)}px,${lerp(a.y,b.y,g)}px,0) translate(${w/2}px,${h/2}px) rotate(${rot*.65}deg) translate(${-w/2}px,${-h/2}px) scale(${w/Math.max(1,b.w)},${h/Math.max(1,b.h)})`;
      } else {
        el.style.left=`${lerp(a.x,b.x,g)}px`; el.style.top=`${lerp(a.y,b.y,g)}px`;
        el.style.width=`${lerp(a.w,b.w,g)}px`; el.style.height=`${lerp(a.h,b.h,g)}px`;
        el.style.transformOrigin=''; el.style.transform=`rotate(${rot}deg)`;
      }
    }
    tc.style.left=`${L.s2T.x}px`;tc.style.top=`${L.s2T.y}px`;tc.style.width=`${L.s2T.w}px`;tc.style.height=`${L.s2T.h}px`;
    tc.style.transform=`translateX(${(1-oC(tcK))*(W-L.s2T.x+30)}px)`;
    // Prevent off-screen interactive elements becoming invisible tab stops.
    panel.inert=s < .1*H;
    hdisc.tabIndex=s>.4*H?-1:0; explore.tabIndex=s>.4*H?-1:0;
    return g;
  }

  function frame(now: number) {
    frameId=0;
    if (!active || !H || !W) return;
    const dt=Math.min(.05,Math.max(0,(now-lastT)/1000));lastT=now;
    const bounds=story.getBoundingClientRect();
    const visible=bounds.bottom>0 && bounds.top<innerHeight;
    const target=clamp(-bounds.top,0,travel);
    const f=RM?1:1-Math.pow(1-.14,dt*60);
    // Same reference scroll positions; smooth wheel without replacing global storefront scrolling.
    smoothScroll=RM?target:lerp(smoothScroll,target,1-Math.pow(1-(mobile?.24:.06),dt*60));
    if (Math.abs(target-smoothScroll)<.25 || bounds.bottom<=H) smoothScroll=target;
    if (t0!==null&&!introDone) intro((now-t0)/1000);
    const g=panelProgress(smoothScroll);
    rotL+=(-12*(1-g)-rotL)*f;rotR+=(12*(1-g)-rotR)*f;
    tcK+=(clamp((g-.3)/.6)-tcK)*f;
    if (lastScroll!==smoothScroll || !introDone || Math.abs(rotL+12*(1-g))>.01 || Math.abs(tcK-clamp((g-.3)/.6))>.001) {
      scroll(smoothScroll);lastScroll=smoothScroll;
    }
    if (t0!==null&&visible&&!RM&&!mobile) {
      const tt=(now-t0)/1000-T.card0;
      if (tt>0) {
        const ix=Math.floor(tt/T.cut)%shots.length;
        if (ix!==cutIx) { shots[cutIx].classList.remove('on');shots[ix].classList.add('on');cutIx=ix; }
        (shots[cutIx].firstElementChild as HTMLElement).style.setProperty('--k',String(1+.06*((tt%T.cut)/T.cut)));
      }
    }
    if (visible!==lastVisibility) {
      lastVisibility=visible;
      if (!visible) hv.pause();
      else if (introDone&&!RM&&!hv.ended&&hv.readyState>=2) void hv.play().catch(()=>{});
    }
    const settling=Math.abs(target-smoothScroll)>.25 || Math.abs(rotL+12*(1-g))>.01 || Math.abs(tcK-clamp((g-.3)/.6))>.001;
    if (visible && (mobile?(!introDone&&t0!==null||settling):(!RM||smoothScroll!==target))) requestFrame();
  }
  function requestFrame(){ if (!frameId&&active) frameId=requestAnimationFrame(frame); }
  const resize=()=>{ if(stage.clientWidth!==W || stage.clientHeight!==H) {measure();requestFrame();} };

  // Reset the animation for React Strict Mode and repeat visits.
  story.classList.add('pre');
  measure();
  if (RM) {
    intro(T.ui1+.1);story.classList.remove('pre');tb.style.transform='none';
  } else if (hv.readyState>=3) ready();
  if (mobile&&!RM) {
    // iOS can defer canplay until playback is requested. Start with the
    // original poster and let the real muted video crossfade in when ready.
    hv.muted=true; hv.playsInline=true;
    startIntro();
    void hv.play().catch(()=>{});
  }
  reelTimer=window.setInterval(()=>{
    if (!mobile||RM||!introDone||!lastVisibility||document.hidden) return;
    shots[cutIx].classList.remove('on');
    cutIx=(cutIx+1)%shots.length;
    shots[cutIx].classList.add('on');
  },2600);
  scroll(0);
  if (document.fonts) void document.fonts.ready.then(()=> { if(active) {measure();requestFrame();} });
  window.addEventListener('resize',resize,{passive:true});
  window.addEventListener('scroll',requestFrame,{passive:true});
  requestFrame();
  return ()=>{
    active=false;clearTimeout(failsafe);clearInterval(reelTimer);cancelAnimationFrame(frameId);hv.pause();
    hv.removeEventListener('canplay',ready);hv.removeEventListener('loadedmetadata',positionHeroCandleLabel);hv.removeEventListener('error',failed);
    window.removeEventListener('resize',resize);window.removeEventListener('scroll',requestFrame);
  };
}
