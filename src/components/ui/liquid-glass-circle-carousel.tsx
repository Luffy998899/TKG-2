"use client";

import "./liquid-glass-circle-carousel.css";

/* eslint-disable @next/next/no-img-element -- Transforming photo prints require native image elements. */
import {
  useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore,
  type CSSProperties, type RefObject, type MutableRefObject,
} from "react";

export type { DeckPhoto, GalleryDeck };
export type LiquidGlassCirclePlayerProps = DeckCarouselProps;
export type LiquidGlassCircleCarouselProps = {
  galleries: readonly GalleryDeck[];
  /** Total tour duration per deck, in seconds. */
  duration?: number;
  className?: string;
  style?: CSSProperties;
};

/** Browse one or more photo decks. Wheel or swipe to explore, or click to tour them in sequence. */
export function LiquidGlassCircleCarousel(props: LiquidGlassCircleCarouselProps) {
  return <GalleryPair {...props} />;
}

/** Embed the individual carousel directly, with its own transport controls. */
export function LiquidGlassCirclePlayer(props: LiquidGlassCirclePlayerProps) {
  return <CircleCarousel {...props} />;
}

export default LiquidGlassCircleCarousel;

type DeckPhoto = {
  src: string;
  title: string;
  alt: string;
  credit?: string;
  creditUrl?: string;
};

type DeckSide = "left" | "right";
type DeckPhase = "Resting" | "Lifting" | "Separating" | "Orbiting" | "Gathering" | "Landing";

const TAU = Math.PI * 2;
const orbitStart = 0.315;
const deckGatherStart = 0.805;
const orbitEnd = deckGatherStart;
const maxSpread = 1.8 * 0.7;

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;
const length = (count: number) => Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
const extent = (pixels: number) => Number.isFinite(pixels) ? Math.max(1, pixels) : 1;

function transition(from: number, to: number, progress: number) {
  const t = clamp((progress - from) / (to - from));
  return t * t * (3 - 2 * t);
}

function getDeckLayout(width: number, height: number, count: number, presentation: "cycle" | "browse" = "cycle") {
  const w = extent(width);
  const h = extent(height);
  const wide = transition(460, 1050, w);
  const browse = presentation === "browse" && count > 1;
  // A readable foreground photo in a travelling deck can fill half the viewport.
  // In the interactive formation, reserve the centre and both sides for the rest of the set.
  const cardWidth = browse
    ? Math.min(w * mix(.34, .255, wide) * Math.min(1, 1.5 / Math.sqrt(Math.max(1, count / 3))), h * .43, 356)
    : Math.min(w * mix(0.56, 0.43, wide), h * 0.89, 610);
  const cardHeight = cardWidth * 0.69;
  return {
    width: w, height: h, count: length(count), cardWidth, cardHeight, browse,
    perspective: Math.max(540, Math.min(1800, w * 1.4)),
    floorX: w * mix(0.163, 0.21, wide),
    floorY: h * 0.215,
    radiusX: w * (browse ? mix(.32, .35, wide) : mix(0.285, 0.325, wide)),
    radiusY: browse ? Math.min(h * .29, w * .30) : Math.min(h * 0.105, cardHeight * 0.4),
    radiusZ: cardWidth * 0.30,
    coilHeight: browse ? Math.min(h * .20, w * .14) : Math.min(h * 0.165, cardHeight * 0.67),
  };
}

type DeckLayout = ReturnType< typeof getDeckLayout>;

type OrbitPose = {
  x: number; y: number; z: number;
  rx: number; ry: number; rz: number; scale: number;
};

type DeckChoreography = {
  name: string;
  circuits: number;
  position: (angle: number, layout: DeckLayout) => OrbitPose;
};

type Pose = {
  x: number; y: number; z: number;
  rx: number; ry: number; rz: number;
  scale: number; opacity: number; depth: number;
};

function getDeckImageStop(index: number, count: number, choreography: DeckChoreography) {
  const n = length(count);
  if (n <= 1) return 0;
  const i = Math.max(0, Math.min(n - 1, Number.isFinite(index) ? Math.floor(index) : 0));
  return mix(orbitStart, orbitEnd, i / (n * choreography.circuits));
}

/** Interpolate to a photo in the requested direction, including across the loop seam. */
function planDeckStep(from: number, index: number, by: number, count: number, choreography: DeckChoreography) {
  const target = getDeckImageStop(index, count, choreography);
  if (from < orbitStart || from > orbitEnd) return (t: number) => mix(from, target, t);

  const span = orbitEnd - orbitStart;
  const lap = span / choreography.circuits;
  let next = target + Math.floor((from - orbitStart) / lap) * lap;
  if (by > 0 && next < from) next += lap;
  if (by < 0 && next > from) next -= lap;
  return (t: number) => {
    const p = mix(from, next, t);
    if (p > orbitEnd) return p - span;
    if (p < orbitStart) return p + span;
    return p;
  };
}

function getPhase(t: number): DeckPhase {
  if (t <= .055 || t >= .965) return "Resting";
  if (t < .14) return "Lifting";
  if (t < orbitStart) return "Separating";
  if (t <= orbitEnd) return "Orbiting";
  return t < .89 ? "Gathering" : "Landing";
}

function travel(t: number, frames: number) {
  const position = clamp((t - orbitStart) / (orbitEnd - orbitStart)) * frames;
  const stop = Math.floor(position);
  // A brief pause with each photograph square to the viewer.
  return stop + transition(0.035, 0.965, position - stop);
}

function getDeckFrame(
  progress: number, layout: DeckLayout, choreography: DeckChoreography, side: DeckSide, direction: 1 | -1,
) {
  const { count, perspective, cardWidth, cardHeight } = layout;
  const t = count > 1 && Number.isFinite(progress) ? clamp(progress) : 0;
  const hand = side === "right" ? 1 : -1;
  const elevation = transition(.055, .185, t) * (1 - transition(.865, .965, t));
  const spread = transition(.14, .235, t) * (1 - transition(.845, .912, t));
  const unfolded = transition(.235, orbitStart, t) * (1 - transition(orbitEnd, .865, t));
  const steps = layout.browse
    ? clamp((t - orbitStart) / (orbitEnd - orbitStart)) * count * choreography.circuits
    : travel(t, count * choreography.circuits);
  const turns = count > 0 ? steps / count : 0;
  const active = count > 0 ? Math.round(steps) % count : -1;
  const poses: Pose[] = Array.from({ length: count }, (_, i) => {
    const slot = count > 1 ? i / (count - 1) : 0;
    // Several paper edges remain visible while the photographs are on the floor.
    // Limit the thickness of long galleries instead of fanning them across the stage.
    const edge = slot * Math.min(7, count - 1) * Math.min(3.5, cardWidth * .0105);
    const floorX = hand * (layout.floorX + edge * .25);
    const floorY = layout.floorY + edge - cardHeight * .06;
    const signed = slot * 2 - 1;
    const deckZ = mix(100, -50, slot) * maxSpread * Math.min(1.15, cardWidth / 460) * spread;
    const deckX = mix(floorX, hand * layout.floorX * .40, elevation)
      + (-hand * signed * cardWidth * .26 - hand * layout.floorX * .40) * spread;
    const deckY = mix(floorY, -layout.radiusY * .37, elevation) - signed * cardHeight * .18 * spread;
    const deckRX = mix(65, 13, elevation);
    const deckRY = hand * mix(-9, 15, elevation) + hand * 28 * spread;
    const deckRZ = hand * mix(10 - slot * 1.3, 1, elevation) + hand * 6 * spread;

    const orbit = choreography.position((i / count - turns) * TAU, layout);
    const z = mix(deckZ, orbit.z, unfolded);
    // Projected coordinates make the travel fit an arbitrary host aspect ratio;
    // actual Z is retained for paint order and the perspective of tilted corners.
    const correction = (perspective - z) / perspective;
    return {
      x: mix(deckX, direction * orbit.x, unfolded) * correction,
      y: mix(deckY, orbit.y, unfolded) * correction,
      z,
      rx: mix(deckRX, orbit.rx, unfolded),
      ry: mix(deckRY, direction * orbit.ry, unfolded),
      rz: mix(deckRZ, direction * orbit.rz, unfolded),
      scale: mix(mix(1, .88, spread), orbit.scale, unfolded) * correction,
      opacity: 1,
      depth: z + (1 - slot) * .001,
    };
  });
  return { poses, active, phase: getPhase(t), elevation, unfolded };
}

/** When browsing ends midway around the loop, fold those actual poses back into the stack. */
function getLandingFrame(
  progress: number, from: number, layout: DeckLayout, choreography: DeckChoreography, side: DeckSide, direction: 1 | -1,
) {
  const frame = getDeckFrame(progress, layout, choreography, side, direction);
  const fold = transition(deckGatherStart, 0.89, progress);
  if (fold === 1) return frame;
  const origin = getDeckFrame(from, layout, choreography, side, direction);
  const poses = frame.poses.map((target, i) => {
    const start = origin.poses[i];
    return {
      x: mix(start.x, target.x, fold), y: mix(start.y, target.y, fold), z: mix(start.z, target.z, fold),
      rx: mix(start.rx, target.rx, fold), ry: mix(start.ry, target.ry, fold), rz: mix(start.rz, target.rz, fold),
      scale: mix(start.scale, target.scale, fold), depth: mix(start.depth, target.depth, fold), opacity: 1,
    };
  });
  const active = poses.length ? poses.reduce((front, pose, i) => pose.depth > poses[front].depth ? i : front, 0) : -1;
  return { poses, active, phase: "Gathering" as const,
    elevation: mix(origin.elevation, frame.elevation, fold), unfolded: mix(origin.unfolded, frame.unfolded, fold) };
}

function targetsScrollableChild(event: WheelEvent, stage: HTMLElement, horizontal: boolean) {
  for (const target of event.composedPath()) {
    if (target === stage) break;
    if (!(target instanceof HTMLElement)) continue;
    if (target.isContentEditable || target.matches("input, select, textarea")) return true;
    const overflows = horizontal ? target.scrollWidth > target.clientWidth : target.scrollHeight > target.clientHeight;
    if (!overflows) continue;
    const style = getComputedStyle(target);
    if (/auto|scroll|overlay/.test(horizontal ? style.overflowX : style.overflowY)) return true;
  }
  return false;
}

/** One deliberate wheel or trackpad gesture advances one photograph on an open gallery. */
function useCarouselWheel< T extends HTMLElement>(
  stageRef: RefObject< T | null>, enabled: boolean, onStep: (direction: 1 | -1) => void,
  canStep: (direction: 1 | -1) => boolean,
) {
  const callback = useRef(onStep);
  const allowed = useRef(canStep);
  useLayoutEffect(() => { callback.current = onStep; allowed.current = canStep; }, [onStep, canStep]);
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !enabled) return;
    let lastTime = -Infinity;
    let distance = 0;
    let lockedDirection: -1 | 0 | 1 = 0;
    let steppedAt = -Infinity;
    let peak = 0;

    const wheel = (event: WheelEvent) => {
      if (event.defaultPrevented || !event.cancelable || event.ctrlKey || event.metaKey || event.altKey) return;
      const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
      const raw = horizontal ? event.deltaX : event.deltaY;
      if (!raw || targetsScrollableChild(event, stage, horizontal)) return;
      // At either end, let the same gesture continue scrolling the page.
      if (!allowed.current(raw > 0 ? 1 : -1)) return;
      event.preventDefault();
      const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? stage.clientHeight : 1;
      const delta = raw * scale;
      const now = performance.now();
      if (now - lastTime > 160) {
        distance = 0;
        lockedDirection = 0;
        peak = 0;
      }
      lastTime = now;
      if (Math.sign(delta) === lockedDirection) {
        // Trackpad momentum fades out. A sustained wheel movement, on the
        // other hand, should carry the visitor through more than one photo.
        if (now - steppedAt < 360 || Math.abs(delta) < Math.max(2, peak * .33)) return;
      } else if (distance && Math.sign(distance) !== Math.sign(delta)) distance = 0;
      peak = Math.max(Math.abs(delta), peak * .96);
      distance += delta;
      if (Math.abs(distance) < (lockedDirection === Math.sign(delta) ? 95 : 26)) return;
      lockedDirection = distance > 0 ? 1 : -1;
      steppedAt = now;
      distance = 0;
      callback.current(lockedDirection);
    };

    stage.addEventListener("wheel", wheel, {passive: false});
    return () => stage.removeEventListener("wheel", wheel);
  }, [stageRef, enabled]);
}

type DeckCarouselProps = {
  images: readonly DeckPhoto[];
  label?: string;
  side?: DeckSide;
  direction?: 1 | -1;
  /** Seconds from a resting deck to the end of its landing. */
  duration?: number;
  autoPlay?: boolean;
  /** A page-scroll position from zero to one; disables independent playback. */
  scrollProgress?: number;
  showControls?: boolean;
  /** Reports the selected photograph for an accompanying service link. */
  onActiveChange?: (index: number) => void;
  /** Called once when the playing deck has landed, including after replay. */
  onComplete?: () => void;
  /** Capture wheel gestures over this stage for browsing individual photos. */
  wheelNavigation?: boolean;
  /** Release page scrolling at the first/last photo instead of looping the wheel. */
  releaseWheelAtEdges?: boolean;
  /** Advancing past the last photo gathers this deck and calls onComplete. */
  closeAtEnd?: boolean;
  /** Browse opens the complete formation. Turn off autoPlay to hold it for input. */
  presentation?: "cycle" | "browse";
};

type DeckPlayerProps = DeckCarouselProps & {
  choreography: DeckChoreography;
};
const motionQuery = "(prefers-reduced-motion: reduce)";
const prefersStill = () => window.matchMedia(motionQuery).matches;
const serverMotion = () => true;

function watchPreference(change: () => void) {
  const query = window.matchMedia(motionQuery);
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
}

type Playback = "opening" | "ready" | "playing" | "paused" | "complete";
type Glyph = "previous" | "next" | "play" | "pause" | "replay";
const strokes: Record< Glyph, string> = {
  previous: "M14 5l-7 7 7 7",
  next: "M10 5l7 7-7 7",
  play: "M7 4.5v15l12-7.5Z",
  pause: "M8 5v14 M16 5v14",
  replay: "M4.5 10a7.7 7.7 0 1 1 .8 6.1 M4.5 4.5V10H10",
};

function Icon({ name }: { name: Glyph }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"
    strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={strokes[name]}/></svg>;
}

function DeckCarousel(props: DeckPlayerProps) {
  if (!props.images.length) return null;
  return <DeckPlayer key={[props.images.length, props.choreography.name, props.side, props.direction, props.autoPlay, props.presentation].join("/")} {...props}/>;
}

function DeckPlayer({
  images, label = "Photo gallery", choreography, side = "left", direction = 1, duration = 16, autoPlay = true,
  onComplete, onActiveChange, scrollProgress, showControls = true, wheelNavigation = false, releaseWheelAtEdges = false, closeAtEnd = false, presentation = "cycle",
}: DeckPlayerProps) {
  const root = useRef< HTMLElement>(null);
  const scene = useRef< HTMLDivElement>(null);
  const shadow = useRef< HTMLDivElement>(null);
  const cards = useRef< (HTMLElement | null)[]>([]);
  const elapsed = useRef(0);
  const complete = useRef(onComplete);
  const closingFrom = useRef< number | null>(null);
  const completionSent = useRef(false);
  const seek = useRef(0);
  const seekIndex = useRef< number | null>(null);
  const touchStart = useRef< { x: number; y: number } | null>(null);
  const activeRef = useRef(0);
  const id = useId();
  const count = images.length;
  const scrollDriven = scrollProgress !== undefined;
  const browse = presentation === "browse" && count > 1;
  const openStop = getDeckImageStop(0, count, choreography);
  const [active, setActive] = useState(0);
  useEffect(() => { onActiveChange?.(active); }, [active, onActiveChange]);
  const [mode, setMode] = useState< Playback>(scrollDriven ? "ready" : browse ? "opening" : autoPlay ? "playing" : "ready");
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [coverReady, setCoverReady] = useState(false);
  const [motionOptIn, setMotionOptIn] = useState(false);
  const reduceMotion = useSyncExternalStore(watchPreference, prefersStill, serverMotion);
  const still = count === 1 || (reduceMotion && !motionOptIn);
  const [size, setSize] = useState({width: 0, height: 0});
  const layout = useMemo(() => getDeckLayout(size.width, size.height, count, presentation), [size, count, presentation]);
  useLayoutEffect(() => { complete.current = onComplete; }, [onComplete]);

  const finish = useCallback(() => {
    closingFrom.current = null;
    setMode("complete");
    if (!completionSent.current) {
      completionSent.current = true;
      complete.current?.();
    }
  }, []);

  useLayoutEffect(() => {
    const stage = scene.current!;
    const measure = () => {
      const width = stage.clientWidth, height = stage.clientHeight;
      setSize(last => last.width === width && last.height === height ? last : {width, height});
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const visibility = () => setPageVisible(!document.hidden);
    visibility();
    document.addEventListener("visibilitychange", visibility);
    // Observe the stage and allow regular document or nested-container scrolling.
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting && entry.intersectionRatio >= 0.4);
    }, {threshold: [0, 0.4]});
    observer.observe(scene.current!);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  const paint = useCallback((progress: number, stillIndex = activeRef.current) => {
    if (!root.current || !size.width || !size.height) return;
    const single = still && !browse;
    const display = still && browse ? getDeckImageStop(stillIndex, count, choreography) : progress;
    const frame = closingFrom.current === null
      ? getDeckFrame(display, layout, choreography, side, direction)
      : getLandingFrame(progress, closingFrom.current, layout, choreography, side, direction);
    const index = still ? stillIndex : frame.active;
    root.current.dataset.phase = single ? "Still" : frame.phase;
    root.current.dataset.progress = display.toFixed(5);
    root.current.dataset.motion = still ? "reduced" : "full";
    // Keep the cover above every paper edge, even when the deck is fully flat.
    const backToFront = frame.poses.map((_, i) => i).sort((a, b) => frame.poses[a].depth - frame.poses[b].depth);
    backToFront.forEach((i, rank) => {
      const card = cards.current[i];
      if (card) card.style.zIndex = String(still && i === index ? count + 1 : rank + 1);
    });
    cards.current.forEach((card, i) => {
      if (!card) return;
      const pose = frame.poses[i];
      card.style.transform = single ? "none" :
        `translate3d(${pose.x}px,${pose.y}px,${pose.z}px) rotateZ(${pose.rz}deg) rotateY(${pose.ry}deg) rotateX(${pose.rx}deg) scale(${pose.scale})`;
      card.style.opacity = String(single ? Number(i === index) : pose.opacity);
      card.dataset.active = String(i === index);
      card.style.setProperty("--lgcircle-dc-bearing", `${120 + pose.ry * .62 + pose.rz * .3}deg`);
      card.setAttribute("aria-hidden", String(i !== index && !(browse && frame.phase === "Orbiting")));
    });
    if (shadow.current) {
      const lift = frame.elevation;
      const x = (side === "left" ? -1 : 1) * layout.floorX * (1 - lift);
      shadow.current.style.transform = `translate(-50%, -50%) translate(${x}px,${layout.floorY + layout.cardHeight * .19}px) scale(${1 + lift * .45})`;
      shadow.current.style.opacity = String(still ? 0 : .31 * (1 - lift));
    }
    if (activeRef.current !== index) {
      activeRef.current = index;
      setActive(index);
    }
  }, [browse, choreography, count, direction, layout, side, size, still]);

  useLayoutEffect(() => {
    if (still && closingFrom.current !== null) {
      elapsed.current = 1;
      paint(1, 0);
      finish();
    } else {
      paint(elapsed.current);
    }
  }, [paint, still, finish]);

  useLayoutEffect(() => {
    if (scrollProgress === undefined) return;
    const progress = clamp(Number.isFinite(scrollProgress) ? scrollProgress : 0);
    const lastStop = getDeckImageStop(count - 1, count, choreography);
    elapsed.current = mix(openStop, lastStop, progress);
    paint(elapsed.current, Math.round(progress * (count - 1)));
  }, [scrollProgress, count, choreography, openStop, paint]);

  useEffect(() => {
    if (scrollDriven) return;
    const opening = mode === "opening";
    if (opening && still) {
      elapsed.current = openStop;
      setMode(autoPlay ? "playing" : "ready");
      return;
    }
    if ((!opening && mode !== "playing") || still || !inView || !pageVisible || !coverReady || !size.width) return;
    const milliseconds = (Number.isFinite(duration) && duration > 0 ? duration : 16) * 1000;
    let previous: number | undefined;
    let request = 0;
    let held = 0;
    function tick(now: number) {
      const delta = previous === undefined ? 0 : now - previous;
      previous = now;
      if (opening) {
        elapsed.current = Math.min(openStop, elapsed.current + delta * openStop / 740);
        paint(elapsed.current);
        if (elapsed.current === openStop) {
          held += delta;
          if (!autoPlay || held >= 680) {
            setMode(autoPlay ? "playing" : "ready");
            return;
          }
        }
      } else {
        // Keep the orbit steady, with a separate short settling time at its end.
        const speed = !browse ? 1 / milliseconds : elapsed.current >= deckGatherStart
          ? (1 - deckGatherStart) / 790 : (deckGatherStart - openStop) / Math.max(800, milliseconds * .8);
        elapsed.current = Math.min(1, elapsed.current + delta * speed);
        paint(elapsed.current);
      }
      if (elapsed.current === 1) {
        finish();
      } else {
        request = requestAnimationFrame(tick);
      }
    }
    request = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(request);
  }, [scrollDriven, mode, still, inView, pageVisible, coverReady, size.width, duration, paint, finish, autoPlay, browse, openStop]);

  useEffect(() => {
    if (scrollDriven || !browse || !still || mode !== "playing" || !inView || !pageVisible || !coverReady) return;
    const milliseconds = (Number.isFinite(duration) && duration > 0 ? duration : 16) * 1000;
    // Advance in discrete poses without animating between them.
    const timer = window.setInterval(() => {
      const next = activeRef.current + 1;
      if (next >= count) {
        finish();
      } else {
        elapsed.current = getDeckImageStop(next, count, choreography);
        paint(elapsed.current, next);
      }
    }, Math.max(450, milliseconds / count));
    return () => window.clearInterval(timer);
  }, [scrollDriven, browse, still, mode, inView, pageVisible, coverReady, duration, count, choreography, paint, finish]);

  useEffect(() => () => {
    cancelAnimationFrame(seek.current);
    seekIndex.current = null;
  }, [paint, pageVisible, inView]);

  function toggle() {
    cancelAnimationFrame(seek.current);
    seekIndex.current = null;
    if (still && !browse) {
      completionSent.current = false;
      elapsed.current = browse ? getDeckImageStop(activeRef.current, count, choreography) : 0;
      setMotionOptIn(true);
      setMode("playing");
    } else if (mode === "playing" || mode === "opening") {
      if (mode === "opening") {
        elapsed.current = openStop;
        paint(openStop);
      }
      setMode("paused");
    } else {
      if (mode === "complete") {
        completionSent.current = false;
        elapsed.current = browse ? openStop : 0;
        paint(elapsed.current, 0);
      }
      setMode("playing");
    }
  }

  function step(by: number) {
    if (closingFrom.current !== null) return;
    const current = seekIndex.current ?? activeRef.current;
    if (browse && current === 0 && by < 0 && closeAtEnd) {
      if (mode === "opening") {
        elapsed.current = openStop;
        paint(openStop, 0);
      }
      setMode("paused");
      return;
    }
    cancelAnimationFrame(seek.current);
    if (closeAtEnd && by > 0 && current === count - 1) {
      seekIndex.current = null;
      if (still) {
        elapsed.current = 1;
        paint(1, 0);
        finish();
      } else {
        closingFrom.current = elapsed.current;
        elapsed.current = deckGatherStart;
        paint(elapsed.current);
        setMode("playing");
      }
      return;
    }
    completionSent.current = false;
    const index = (current + by + count) % count;
    setMode("paused");
    if (still) {
      elapsed.current = getDeckImageStop(index, count, choreography);
      paint(elapsed.current, index);
      return;
    }
    // A gesture during opening should move through the fully open formation.
    const from = browse && elapsed.current < openStop ? openStop : elapsed.current;
    const position = planDeckStep(from, index, by, count, choreography);
    const started = performance.now();
    seekIndex.current = index;
    function glide(now: number) {
      const t = Math.min(1, (now - started) / 570);
      elapsed.current = position(t * t * (3 - 2 * t));
      paint(elapsed.current);
      if (t < 1) seek.current = requestAnimationFrame(glide);
      else seekIndex.current = null;
    }
    seek.current = requestAnimationFrame(glide);
  }

  const photo = images[active];
  useCarouselWheel(scene, !scrollDriven && wheelNavigation && count > 1, step, (direction) => {
    const index = seekIndex.current ?? activeRef.current;
    return !releaseWheelAtEdges || (direction > 0 ? index < count - 1 : index > 0);
  });
  const transport = (still && !browse) || mode === "ready" ? {name: "Play animation", icon: "play" as const}
    : mode === "complete" ? {name: "Replay animation", icon: "replay" as const}
    : mode === "playing" || mode === "opening" ? {name: "Pause animation", icon: "pause" as const}
    : {name: "Resume animation", icon: "play" as const};

  return <section ref={root} className="lgcircle-dc-carousel" aria-roledescription="carousel" aria-labelledby={id}
    data-side={side} data-direction={direction} data-path={choreography.name} data-mode={mode} data-presentation={presentation}
    onKeyDown={event => {
      if (scrollDriven || count < 2 || event.altKey || event.metaKey || event.ctrlKey) return;
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        step(event.key === "ArrowRight" ? 1 : -1);
      }
    }}>
    <div ref={scene} data-lenis-prevent-wheel={!scrollDriven && wheelNavigation ? '' : undefined} className="lgcircle-dc-scene" tabIndex={scrollDriven ? undefined : 0} aria-label={scrollDriven ? 'Service photos follow page scrolling.' : 'Service photos. Scroll or use left and right arrow keys to browse.'} style={{perspective: layout.perspective}}
      onTouchStart={event => {
        if (scrollDriven) return;
        const finger = event.touches[0];
        touchStart.current = event.touches.length === 1 ? {x: finger.clientX, y: finger.clientY} : null;
      }}
      onTouchCancel={() => {touchStart.current = null;}}
      onTouchEnd={event => {
        const start = touchStart.current, end = event.changedTouches[0];
        touchStart.current = null;
        if (scrollDriven || !start || !end || count <= 1 || event.touches.length > 0) return;
        const dx = end.clientX - start.x, dy = end.clientY - start.y;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          step(dx < 0 ? 1 : -1);
        }
      }}>
      <div className="lgcircle-dc-shadow" aria-hidden="true" ref={shadow} style={{width: layout.cardWidth, height: layout.cardHeight * .45}}/>
      {images.map((image, i) => <figure className="lgcircle-dc-card" key={i}
        ref={node => {cards.current[i] = node;}}
        style={{width: layout.cardWidth, height: layout.cardHeight, marginLeft: -layout.cardWidth / 2, marginTop: -layout.cardHeight / 2}}>
        <img className="lgcircle-dc-image" src={image.src} alt={image.alt} draggable={false} decoding="async" width={640} height={442}
          loading={i === 0 ? "eager" : "lazy"}
          onLoad={i === 0 ? () => setCoverReady(true) : undefined} onError={i === 0 ? () => setCoverReady(true) : undefined}/>
        <span className="lgcircle-dc-lens" aria-hidden="true"><img src={image.src} alt="" draggable={false} decoding="async"/></span>
      </figure>)}
    </div>
    <div className="lgcircle-dc-bar">
      <div className="lgcircle-dc-caption">
        <h2 id={id}>{label}</h2>
        <p>{photo.title}{photo.credit && <> <span aria-hidden="true">/</span> {photo.creditUrl
          ? <a href={photo.creditUrl} target="_blank" rel="noreferrer">{photo.credit}</a> : photo.credit}</>}</p>
      </div>
      {count > 1 && showControls &&
        <div className="lgcircle-dc-controls" role="group" aria-label="Gallery controls">
          <button type="button" aria-label="Previous photo" title="Previous photo" disabled={browse && closeAtEnd && active === 0 && seekIndex.current === null} onClick={() => step(-1)}><Icon name="previous"/></button>
          <span className="lgcircle-dc-count" aria-label={`Photo ${active + 1} of ${count}`}>{active + 1} / {count}</span>
          <button type="button" aria-label="Next photo" title="Next photo" onClick={() => step(1)}><Icon name="next"/></button>
          <button type="button" className="lgcircle-dc-play" aria-label={transport.name} title={transport.name} onClick={toggle}><Icon name={transport.icon}/></button>
        </div>
      }
      {count > 1 && !showControls && <span className="lgcircle-dc-count" aria-label={`Division ${active + 1} of ${count}`}>{active + 1} / {count}</span>}
    </div>
  </section>;
}

const circle: DeckChoreography = {
  name: "circle",
  circuits: 1,
  position(angle, layout) {
    const side = Math.sin(angle);
    const depth = Math.cos(angle);
    const near = (depth + 1) / 2;
    // View the orbit almost edge-on. Size the track from the display photo
    // so neighbouring prints still overlap in both wide and narrow embeds.
    const displayWidth = Math.min(layout.width * .54, layout.height * .88, 540);
    const radius = Math.min(layout.width * .295, displayWidth * .65);
    return {
      x: radius * side,
      y: radius * .13 * depth,
      z: displayWidth * .25 * depth,
      rx: 0, ry: -14 * side, rz: 0,
      scale: displayWidth / layout.cardWidth * (.62 + .38 * near ** 3),
    };
  },
};

function CircleCarousel({ label = "Chromatic tides", side = "left", ...props }: DeckCarouselProps) {
  return <DeckCarousel {...props} label={label} side={side} choreography={circle}/>;
}

/** Scope gesture activation to the pictured decks; everything else retains native scrolling. */
function useDeckOpener(
  root: RefObject< HTMLElement | null>,
  open: (index: number) => void,
  releasedDeck: MutableRefObject< number | null>,
  quietUntil: MutableRefObject< number>,
  enabled: boolean,
) {
  const latestOpen = useRef(open);
  useLayoutEffect(() => { latestOpen.current = open; }, [open]);
  useEffect(() => {
    const element = root.current;
    if (!element || !enabled) return;
    let accumulated = 0;
    let lastDeck = -1;
    let lastWheel = 0;
    let finger: { index: number; id: number; x: number; y: number } | null = null;
    const choice = (target: EventTarget | null) => target instanceof Element
      ? target.closest< HTMLButtonElement>("button[data-deck-index]") : null;

    const wheel = (event: WheelEvent) => {
      if (event.defaultPrevented || !event.cancelable || event.ctrlKey || event.metaKey || event.altKey) return;
      const now = performance.now();
      const button = choice(event.target);
      if (element.dataset.sequence === "handoff") {
        event.preventDefault();
        quietUntil.current = now + 140;
        return;
      }
      // Momentum from the opening gesture must not skip the first photograph.
      if (!button) {
        if (now < quietUntil.current && event.target instanceof Element && event.target.closest(".lgcircle-gp-view")) {
          event.preventDefault();
        }
        return;
      }
      const index = Number(button.dataset.deckIndex);
      const raw = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
      if (!raw || (releasedDeck.current === index && raw > 0)) return;
      event.preventDefault();
      const delta = raw * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? element.clientHeight : 1);
      if (now - lastWheel > 180 || index !== lastDeck) accumulated = 0;
      lastDeck = index;
      lastWheel = now;
      accumulated += delta;
      if (Math.abs(accumulated) < 10) return;
      accumulated = 0;
      quietUntil.current = now + 240;
      latestOpen.current(index);
    };

    const touchStart = (event: TouchEvent) => {
      const button = choice(event.target);
      const first = event.touches[0];
      finger = button && event.touches.length === 1
        ? { index: Number(button.dataset.deckIndex), id: first.identifier, x: first.clientX, y: first.clientY } : null;
    };
    const touchMove = (event: TouchEvent) => {
      if (!finger || event.touches.length !== 1 || !event.cancelable) { finger = null; return; }
      const touch = event.touches[0];
      if (touch.identifier !== finger.id) return;
      const dy = finger.y - touch.clientY, dx = finger.x - touch.clientX;
      if (releasedDeck.current === finger.index && dy > 0 && Math.abs(dy) >= Math.abs(dx)) return;
      if (Math.max(Math.abs(dy), Math.abs(dx)) < 8) return;
      event.preventDefault();
      const index = finger.index;
      finger = null;
      latestOpen.current(index);
    };
    const touchEnd = () => { finger = null; };
    element.addEventListener("wheel", wheel, { capture: true, passive: false });
    element.addEventListener("touchstart", touchStart, { passive: true });
    element.addEventListener("touchmove", touchMove, { passive: false });
    element.addEventListener("touchend", touchEnd);
    element.addEventListener("touchcancel", touchEnd);
    return () => {
      element.removeEventListener("wheel", wheel, true);
      element.removeEventListener("touchstart", touchStart);
      element.removeEventListener("touchmove", touchMove);
      element.removeEventListener("touchend", touchEnd);
      element.removeEventListener("touchcancel", touchEnd);
    };
  }, [root, releasedDeck, quietUntil, enabled]);
}

type GalleryDeck = {
  label: string;
  images: readonly DeckPhoto[];
};

type Session = { index: number; intent: "scroll" | "tour"; phase: "open" | "handoff" };

function DeckCover({ gallery }: { gallery: GalleryDeck }) {
  return <span className="lgcircle-gp-stack" aria-hidden="true">
    {gallery.images.slice(0, 4).map((photo, i) =>
      <span key={photo.src} className="lgcircle-gp-print" style={{ "--sheet": i, zIndex: 4 - i } as CSSProperties}>
        <img src={photo.src} alt="" draggable={false} decoding="async" />
      </span>
    )}
  </span>;
}

function GalleryPair({ galleries, duration, className, style }: LiquidGlassCircleCarouselProps) {
  const decks = useMemo(() => galleries.filter(gallery => gallery.images.length > 0), [galleries]);
  const [session, setSession] = useState< Session | null>(null);
  const deck = session?.phase === "open" ? decks[session.index] : undefined;
  const root = useRef< HTMLElement>(null);
  const view = useRef< HTMLDivElement>(null);
  const table = useRef< HTMLDivElement>(null);
  const choices = useRef< (HTMLButtonElement | null)[]>([]);
  const restoreFocus = useRef< number | null>(null);
  const focusPlayer = useRef(true);
  const releasedDeck = useRef< number | null>(null);
  const quietUntil = useRef(0);
  const heading = useId();

  function start(index: number, intent: Session["intent"]) {
    if (!decks[index]) return;
    releasedDeck.current = null;
    restoreFocus.current = null;
    focusPlayer.current = true;
    const scroller = table.current;
    if (scroller) {
      scroller.scrollTop = (scroller.scrollHeight - scroller.clientHeight) * index / Math.max(1, decks.length - 1);
    }
    setSession({index, intent, phase: "open"});
  }
  useDeckOpener(root, index => start(index, "scroll"), releasedDeck, quietUntil, decks.length > 0);

  function close(finished: boolean) {
    if (!session) return;
    const ownedFocus = Boolean(root.current?.contains(document.activeElement));
    if (finished && session.phase === "open" && session.index + 1 < decks.length) {
      focusPlayer.current = ownedFocus;
      if (ownedFocus) restoreFocus.current = session.index + 1;
      setSession({...session, phase: "handoff"});
      return;
    }
    releasedDeck.current = session.index;
    quietUntil.current = 0;
    if (ownedFocus) restoreFocus.current = session.index;
    setSession(null);
  }

  // Show the landed deck, then travel down the real scroll surface to the next pile.
  useLayoutEffect(() => {
    if (session?.phase !== "handoff" || !table.current) return;
    const scroller = table.current;
    const next = session.index + 1;
    if (!decks[next]) { setSession(null); return; }
    const from = scroller.scrollTop;
    const to = (scroller.scrollHeight - scroller.clientHeight) * next / Math.max(1, decks.length - 1);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const began = performance.now();
    let frame = 0;
    const travel = (now: number) => {
      const elapsed = now - began;
      const t = reduce ? 1 : Math.max(0, Math.min(1, (elapsed - 160) / 520));
      scroller.scrollTop = from + (to - from) * t * t * (3 - 2 * t);
      if (elapsed >= (reduce ? 140 : 820)) {
        setSession({index: next, intent: session.intent, phase: "open"});
      } else frame = requestAnimationFrame(travel);
    };
    frame = requestAnimationFrame(travel);
    return () => cancelAnimationFrame(frame);
  }, [session, decks]);

  useLayoutEffect(() => {
    if (deck && focusPlayer.current) {
      const player = view.current?.querySelector< HTMLElement>('[aria-roledescription="carousel"]');
      if (player) {
        player.tabIndex = -1;
        player.focus({ preventScroll: true });
      }
    } else if (restoreFocus.current !== null) {
      choices.current[restoreFocus.current]?.focus({ preventScroll: true });
      restoreFocus.current = null;
    }
  }, [session, deck]);

  if (!decks.length) return null;
  return <section ref={root} className={["lgcircle-gp-pair", className].filter(Boolean).join(" ")} style={style} data-style="circle" data-sequence={session?.phase ?? "idle"}
    aria-label={"Circle" + " galleries"}
    onKeyDown={event => {
      if (session && event.key === "Escape") {
        event.preventDefault();
        close(false);
      }
    }}>
    {deck && session &&
        <div key={session.index} ref={view} className="lgcircle-gp-view">
          <CircleCarousel duration={duration} images={deck.images} label={deck.label} side={session.index % 2 === 0 ? "left" : "right"}
            presentation="browse" autoPlay={session.intent === "tour"} wheelNavigation closeAtEnd onComplete={() => close(true)} />
          <button className="lgcircle-gp-back" type="button" onClick={() => close(false)}>
            <span aria-hidden="true">←</span> Back to decks
          </button>
        </div>}
    <div ref={table} className="lgcircle-gp-scroll" aria-hidden={deck ? true : undefined}>
        <div className="lgcircle-gp-table">
          <header className="lgcircle-gp-heading">
            <h1 id={heading}>{"Circle"} galleries</h1>
            <p><span className="lgcircle-gp-wheel-hint">Scroll over a deck to explore, or click to play.</span>
              <span className="lgcircle-gp-touch-hint">Swipe a deck to explore, or tap to play.</span></p>
          </header>
          <div className="lgcircle-gp-choices" role="group" aria-labelledby={heading}>
            {decks.map((gallery, i) =>
              <button key={i} ref={node => { choices.current[i] = node; }} className="lgcircle-gp-choice"
                type="button" data-deck-index={i} aria-label={`Open ${gallery.label}, ${gallery.images.length} photos`}
                onPointerLeave={() => { if (releasedDeck.current === i) releasedDeck.current = null; }}
                onClick={() => start(i, "tour")}>
                <DeckCover gallery={gallery} />
                <span className="lgcircle-gp-legend">
                  <span className="lgcircle-gp-name">{gallery.label}</span>
                  <span className="lgcircle-gp-detail">{gallery.images.length} {gallery.images.length === 1 ? "photo" : "photos"}</span>
                  <span className="lgcircle-gp-open" aria-hidden="true">↗</span>
                </span>
              </button>
            )}
          </div>
        </div>
    </div>
  </section>;
}
