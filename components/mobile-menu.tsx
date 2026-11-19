"use client";

import { animate, motion, useMotionValue, useTransform } from "motion/react";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from "react";

/* apple-design defaults: critically damped, no overshoot, for anything opened
   or closed with a tap. A little bounce only when a flick carried momentum. */
const SPRING = { type: "spring" as const, visualDuration: 0.3, bounce: 0 };
/* Leaving is a system response, so it is quicker: after a link tap the next
   page shows sooner. */
const CLOSE_SPRING = { ...SPRING, visualDuration: 0.25 };
const FLICK_BOUNCE = 0.15;
/* Reduced motion: no travel, a short fade on a strong ease-out. */
const FADE = {
  duration: 0.15,
  ease: [0.23, 1, 0.32, 1] as [number, number, number, number],
};
/* Where the desktop nav takes over: 1024px, because English labels wrapped
   and overflowed the header below that. Keep in step with `lg:hidden` below
   and with `lg:` in site-header.tsx. */
const DESKTOP_QUERY = "(min-width: 64rem)";
/* Movement before a press counts as a drag, so a tap on a link stays a tap. */
const DRAG_SLOP = 10;

/** Apple's momentum projection (Designing Fluid Interfaces, WWDC 2018):
 *  where a flick would come to rest. A quick swipe dismisses without a long
 *  drag; a slow one that stops short springs back. */
function project(velocity: number, decelerationRate = 0.998) {
  return ((velocity / 1000) * decelerationRate) / (1 - decelerationRate);
}

/** Pulled past its open position, the sheet follows less the further it
 *  goes: resistance instead of a wall. */
function rubberband(overshoot: number, dimension = 120, constant = 0.55) {
  return (
    (overshoot * dimension * constant) /
    (dimension + constant * Math.abs(overshoot))
  );
}

type Drag = {
  id: number;
  startY: number;
  /** sheet offset in px when the drag took over: 0 open, -h closed */
  startPx: number;
  h: number;
  active: boolean;
  /** recent [timeStamp, clientY] pairs, for the release velocity */
  samples: [number, number][];
};

/** The phone menu: a sheet that drops from under the header over a dimmed
 *  page. Rendered beside the header, not inside it: the header's backdrop
 *  blur makes it the containing block for fixed children, which would
 *  confine this overlay to the header's own 65px. */
export function MobileMenu({
  id,
  label,
  open,
  onClose,
  headerRef,
  toggleRef,
  children,
}: {
  id: string;
  label: string;
  open: boolean;
  onClose: () => void;
  headerRef: RefObject<HTMLElement | null>;
  toggleRef: RefObject<HTMLButtonElement | null>;
  children: ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const openRef = useRef(open);
  const draggable = useRef(false);
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef(false);
  const releaseVelocity = useRef<number | null>(null);

  /* One value drives the whole menu: 0 closed, 1 open. The sheet's travel and
     the scrim's dimming both read from it, so they can't drift apart, and a
     drag simply sets it. `still` is 1 under reduced motion: the sheet then
     fades in place instead of travelling. */
  const progress = useMotionValue(0);
  const still = useMotionValue(0);
  const y = useTransform([progress, still], ([p, s]: number[]) =>
    s ? "0%" : `${(p - 1) * 100}%`
  );
  const sheetOpacity = useTransform([progress, still], ([p, s]: number[]) =>
    s ? p : 1
  );

  // Open and close. A new target interrupts the running spring from wherever
  // the sheet is, carrying its velocity, so a quick second tap reverses it
  // mid-flight instead of finishing first.
  useLayoutEffect(() => {
    openRef.current = open;
    const root = rootRef.current;
    const sheet = sheetRef.current;
    const scroller = scrollerRef.current;
    if (!root || !sheet || !scroller) return;

    const handoff = releaseVelocity.current;
    releaseVelocity.current = null;
    const velocity = handoff ?? progress.getVelocity();

    if (open) {
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      still.set(reduced ? 1 : 0);
      root.style.visibility = "visible";
      // A sheet taller than a landscape phone scrolls instead of dragging.
      draggable.current =
        !reduced && scroller.scrollHeight <= scroller.clientHeight + 1;
      // The browser takes touch-action from the touched element up to the
      // nearest scroll container only, and the scroller is one: set on the
      // sheet alone it never reached a finger on a link, and the browser
      // cancelled the swipe to pan instead.
      const touchAction = draggable.current ? "none" : "";
      sheet.style.touchAction = touchAction;
      scroller.style.touchAction = touchAction;
      const controls = animate(
        progress,
        1,
        reduced ? FADE : { ...SPRING, velocity }
      );
      return () => controls.stop();
    }

    if (progress.get() === 0 && !progress.isAnimating()) {
      root.style.visibility = "";
      return;
    }
    const controls = animate(
      progress,
      0,
      still.get() ? FADE : { ...CLOSE_SPRING, velocity }
    );
    controls.then(() => {
      if (!openRef.current) root.style.visibility = "";
    });
    return () => controls.stop();
  }, [open, progress, still]);

  // While open the page behind is out of reach: no scrolling, no tabbing into
  // it, hidden from screen readers. Escape, or widening to desktop, closes.
  useEffect(() => {
    if (!open) return;
    const toggle = toggleRef.current;
    const html = document.documentElement;
    const previous = {
      overflow: html.style.overflow,
      gutter: html.style.scrollbarGutter,
    };
    const hadScrollbar = window.innerWidth > html.clientWidth;
    html.style.overflow = "hidden";
    // keep the page from shifting sideways where scrollbars take up room
    if (hadScrollbar) html.style.scrollbarGutter = "stable";

    const parent = headerRef.current?.parentElement;
    const behind = parent
      ? Array.from(parent.children).filter(
          (el): el is HTMLElement =>
            el instanceof HTMLElement &&
            (el.tagName === "MAIN" || el.tagName === "FOOTER")
        )
      : [];
    for (const el of behind) el.inert = true;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      onClose();
    };
    document.addEventListener("keydown", onKeyDown);

    const desktop = window.matchMedia(DESKTOP_QUERY);
    const onDesktop = () => {
      if (desktop.matches) onClose();
    };
    desktop.addEventListener("change", onDesktop);

    const sheet = sheetRef.current;
    return () => {
      html.style.overflow = previous.overflow;
      html.style.scrollbarGutter = previous.gutter;
      for (const el of behind) el.inert = false;
      document.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onDesktop);
      // Focus inside a sheet that is about to go inert would be lost to the
      // page; hand it back to the button that opened it.
      if (sheet?.contains(document.activeElement)) toggle?.focus();
    };
  }, [open, onClose, headerRef, toggleRef]);

  const onPointerDown = (e: ReactPointerEvent<HTMLElement>) => {
    suppressClick.current = false;
    // one finger at a time: a second touch mid-drag would make it jump
    if (!draggable.current || drag.current) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    drag.current = {
      id: e.pointerId,
      startY: e.clientY,
      startPx: 0,
      h: e.currentTarget.offsetHeight,
      active: false,
      samples: [[e.timeStamp, e.clientY]],
    };
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    if (!d.active) {
      if (Math.abs(e.clientY - d.startY) < DRAG_SLOP) return;
      // Committed to a drag: take the sheet from wherever a running spring
      // has it, and track the finger 1:1 from here on.
      progress.stop();
      d.active = true;
      d.startY = e.clientY;
      d.startPx = (progress.get() - 1) * d.h;
      suppressClick.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const raw = d.startPx + (e.clientY - d.startY);
    const px = raw > 0 ? rubberband(raw) : Math.max(raw, -d.h);
    progress.set(1 + px / d.h);
    d.samples.push([e.timeStamp, e.clientY]);
    while (d.samples.length > 2 && e.timeStamp - d.samples[0][0] > 100) {
      d.samples.shift();
    }
  };

  const endDrag = (e: ReactPointerEvent<HTMLElement>, cancelled: boolean) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    drag.current = null;
    if (!d.active) return;

    const [t0, y0] = d.samples[0];
    const [t1, y1] = d.samples[d.samples.length - 1];
    // a finger that stopped before lifting has no momentum left
    const fresh = t1 > t0 && e.timeStamp - t1 < 80;
    const velocityPx = !cancelled && fresh ? ((y1 - y0) / (t1 - t0)) * 1000 : 0;
    const velocity = velocityPx / d.h; // in progress units per second
    const offsetPx = (progress.get() - 1) * d.h;

    if (offsetPx + project(velocityPx) < -d.h / 2) {
      // hand the finger's speed to the closing spring: no seam at release
      releaseVelocity.current = velocity;
      onClose();
    } else {
      animate(progress, 1, {
        ...SPRING,
        bounce: Math.abs(velocityPx) > 300 ? FLICK_BOUNCE : 0,
        velocity,
      });
    }
  };

  // A press that became a drag must not also follow the link under it.
  const onClickCapture = (e: ReactMouseEvent) => {
    if (!suppressClick.current) return;
    suppressClick.current = false;
    e.preventDefault();
    e.stopPropagation();
  };

  // Any link closes the menu, including in-page ones like #why, where the
  // path doesn't change and nothing else would.
  const onClick = (e: ReactMouseEvent) => {
    if ((e.target as Element).closest("a")) onClose();
  };

  return (
    <div
      ref={rootRef}
      inert={!open}
      className="invisible fixed inset-x-0 top-16 bottom-0 z-40 overflow-hidden lg:hidden"
    >
      {/* Dims the page. A tap anywhere outside the sheet closes the menu. */}
      <motion.div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 touch-none bg-ink/60"
        style={{ opacity: progress }}
      />
      {/* The ::before fill sits above the sheet, so pulling it down past
          open never opens a gap under the header. */}
      <motion.nav
        ref={sheetRef}
        id={id}
        aria-label={label}
        style={{ y, opacity: sheetOpacity }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(e) => endDrag(e, false)}
        onPointerCancel={(e) => endDrag(e, true)}
        onClickCapture={onClickCapture}
        onClick={onClick}
        className="relative flex max-h-full flex-col border-b border-line bg-base shadow-2xl select-none before:absolute before:inset-x-0 before:bottom-full before:h-32 before:bg-base"
      >
        {/* Links are natively draggable: a mouse drag that starts on one
            would turn into the browser's drag-and-drop and cancel the swipe.
            Handled here, on a plain element: on motion.nav, onDragStart is
            Motion's own drag gesture, not the DOM event. */}
        <div
          ref={scrollerRef}
          onDragStart={(e) => e.preventDefault()}
          className="min-h-0 overflow-y-auto overscroll-contain px-5 pt-3 pb-3"
        >
          {children}
          {/* grab bar: says the sheet can be swiped away */}
          <span
            aria-hidden="true"
            className="mx-auto mt-5 block h-1 w-9 rounded-sm bg-line"
          />
        </div>
      </motion.nav>
    </div>
  );
}
