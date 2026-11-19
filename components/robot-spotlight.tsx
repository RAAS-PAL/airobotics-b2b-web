"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { Robot } from "@/lib/robots";
import { Eyebrow } from "@/components/ui";
import { OffscreenPause } from "@/components/offscreen-pause";
import { localePath, type Locale } from "@/lib/i18n/config";

import l3 from "@/public/robots/fleet/l3.webp";
import l4 from "@/public/robots/fleet/l4.webp";
import l50 from "@/public/robots/fleet/l50.webp";
import sp50 from "@/public/robots/fleet/sp50.webp";
import s5 from "@/public/robots/fleet/s5.webp";
import v3 from "@/public/robots/fleet/v3.webp";

/* Front-facing trimmed cutouts, so every machine sits at a predictable scale
   as you flip through — mixed 3/4 views made the stage jump around. */
const stage: Record<
  string,
  { img: StaticImageData; beacon: { x: number; y: number } }
> = {
  l3: { img: l3, beacon: { x: 33, y: 7 } },
  l4: { img: l4, beacon: { x: 31, y: 8 } },
  l50: { img: l50, beacon: { x: 50, y: 4 } },
  sp50: { img: sp50, beacon: { x: 50, y: 4 } },
  s5: { img: s5, beacon: { x: 30, y: 6 } },
  v3: { img: v3, beacon: { x: 54, y: 8 } },
};

/* Readouts sit at the edges of the stage, NOT tethered to parts of the machine.
   An earlier pass drew a dot and leader line into the robot, which is the visual
   language of a technical annotation and implied we knew which component each
   figure belonged to. We don't — and most of these are performance rates
   (coverage, runtime, charge time) that have no physical location at all. */
const READOUTS = ["left-5 top-14", "left-5 bottom-16", "right-5 bottom-16"];

/* Fixed point-cloud: deterministic positions so server and client agree. */
const POINTS: ReadonlyArray<{ x: number; y: number; d: number; hot?: boolean }> = [
  { x: 8, y: 18, d: 0.0 }, { x: 14, y: 62, d: 1.1 }, { x: 6, y: 44, d: 2.3 },
  { x: 12, y: 82, d: 0.6 }, { x: 20, y: 30, d: 1.8, hot: true }, { x: 26, y: 10, d: 0.9 },
  { x: 88, y: 24, d: 1.4 }, { x: 93, y: 48, d: 0.3, hot: true }, { x: 86, y: 70, d: 2.0 },
  { x: 94, y: 86, d: 1.2 }, { x: 80, y: 8, d: 2.6 }, { x: 74, y: 90, d: 0.2 },
  { x: 30, y: 92, d: 1.6 }, { x: 60, y: 94, d: 2.2 }, { x: 44, y: 6, d: 1.9 },
  { x: 68, y: 14, d: 0.4 }, { x: 4, y: 70, d: 2.8, hot: true }, { x: 96, y: 12, d: 1.7 },
  { x: 10, y: 6, d: 2.1 }, { x: 90, y: 60, d: 0.8 }, { x: 24, y: 74, d: 2.5 },
  { x: 78, y: 40, d: 1.0 },
];

const CORNERS = [
  "top-3 left-3 border-t-2 border-l-2",
  "top-3 right-3 border-t-2 border-r-2",
  "bottom-3 left-3 border-b-2 border-l-2",
  "bottom-3 right-3 border-b-2 border-r-2",
] as const;

/* Choosing a model from the tabs or the keyboard settles everything that
   changed (the robot, its readouts, the answer) as one unit: 8px on a strong
   ease-out, readable from the first frame since nothing fades. Swipes get no
   settle; there the finger is the motion. */
const SETTLE: Keyframe[] = [{ transform: "translateY(8px)" }, { transform: "none" }];
const SETTLE_TIMING: KeyframeAnimationOptions = {
  duration: 220,
  easing: "cubic-bezier(0.23, 1, 0.32, 1)",
};
/* the tab grid is three across at every width: Up and Down move by a row */
const COLUMNS = 3;

/** Machine finder. The selector is labelled by *situation* rather than model
 *  number, because a first-time visitor knows their building, not our SKUs —
 *  so the section answers "which one do I need?" instead of listing what we
 *  happen to sell. Picking a situation names the machine and says why. */
export type SpotlightStrings = {
  eyebrow: string;
  heading: string;
  intro: string;
  tablistLabel: string;
  worksIn: string;
  compare: string;
  /** contains {model} */
  viewTemplate: string;
};

export function RobotSpotlight({
  locale,
  robots,
  strings,
}: {
  locale: Locale;
  robots: Robot[];
  strings: SpotlightStrings;
}) {
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const settleNext = useRef(false);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const panelsRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<(HTMLButtonElement | null)[]>([]);

  const robot = robots[active];

  /* From a tab or a key: the stage goes straight to the model, without
     travelling past the ones in between, and the switch is the same frame.
     Arrow keys switch without the settle: keyboard moves repeat quickly, and
     motion on each would only make them feel slower. */
  const choose = (i: number, settle = true) => {
    if (i === active) return;
    settleNext.current = settle;
    setActive(i);
    const scroller = scrollerRef.current;
    if (scroller) {
      scroller.scrollTo({ left: i * scroller.clientWidth, behavior: "instant" });
    }
  };

  useEffect(() => {
    activeRef.current = active;
    if (!settleNext.current) return;
    settleNext.current = false;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const slide = scrollerRef.current?.children[active]?.firstElementChild;
    const panel = panelsRef.current?.children[active];
    for (const el of [slide, panel]) {
      if (el instanceof HTMLElement) el.animate(SETTLE, SETTLE_TIMING);
    }
  }, [active]);

  /* A swipe on the stage is the browser's own scroll: its momentum, its snap.
     The tabs follow whichever model is centred, and a resize keeps the chosen
     model in place. */
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const i = Math.round(scroller.scrollLeft / scroller.clientWidth);
        if (i >= 0 && i < robots.length) setActive(i);
      });
    };
    const resize = new ResizeObserver(() => {
      scroller.scrollTo({
        left: activeRef.current * scroller.clientWidth,
        behavior: "instant",
      });
    });
    scroller.addEventListener("scroll", onScroll, { passive: true });
    resize.observe(scroller);
    return () => {
      scroller.removeEventListener("scroll", onScroll);
      resize.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [robots.length]);

  // The tabs pattern: one tab stop, arrows move between models and choose.
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const n = robots.length;
    const step: Record<string, number> = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowDown: COLUMNS,
      ArrowUp: -COLUMNS,
    };
    let next: number | null = null;
    if (e.key in step) next = (active + step[e.key] + n) % n;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    if (next === null) return;
    e.preventDefault();
    choose(next, false);
    tabsRef.current[next]?.focus();
  };

  return (
    <section
      id="finder"
      aria-labelledby="finder-title"
      className="scroll-mt-16 border-b border-line bg-base"
    >
      {/* One grid, so a phone reads heading, tabs, the robot, then the answer
          (the stage used to come last, below the buttons). From lg the stage
          takes the right column across every row. */}
      <div className="mx-auto grid max-w-6xl px-5 py-16 sm:py-20 lg:grid-cols-[1fr_1.15fr] lg:grid-rows-[auto_auto_auto_auto_1fr] lg:gap-x-12">
        <div className="lg:col-start-1">
          <Eyebrow>{strings.eyebrow}</Eyebrow>
          <h2
            id="finder-title"
            className="display mt-5 max-w-md text-3xl text-snow sm:text-4xl"
          >
            {strings.heading}
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-fog">
            {strings.intro}
          </p>
        </div>

        {/* Situation-led selector: what you have, not what we stock */}
        <div
          role="tablist"
          aria-label={strings.tablistLabel}
          onKeyDown={onKeyDown}
          className="mt-7 grid grid-cols-3 gap-px border border-line bg-line lg:col-start-1"
        >
          {robots.map((r, i) => (
            <button
              key={r.slug}
              ref={(el) => {
                tabsRef.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`finder-tab-${r.slug}`}
              aria-selected={i === active}
              aria-controls={`finder-panel-${r.slug}`}
              tabIndex={i === active ? 0 : -1}
              onClick={() => choose(i)}
              className={`press px-2 py-3 text-center ${
                i === active ? "bg-amber text-ink" : "bg-surface hover:bg-raise"
              }`}
            >
              <span
                className={`block text-xs font-semibold leading-tight ${
                  i === active ? "text-ink" : "text-snow"
                }`}
              >
                {r.bestFor}
              </span>
              <span
                className={`tag mt-1 block ${
                  i === active ? "text-ink/70" : "text-fog"
                }`}
              >
                {r.model}
              </span>
            </button>
          ))}
        </div>

        {/* ── Scanner stage: one slide per model, the robot and its readouts
            together, at one fixed height whatever the machine's shape. A
            visual companion to the answer, which carries the same facts for
            screen readers, so the stage itself is hidden from them. ── */}
        <div className="mt-8 lg:col-start-2 lg:row-span-5 lg:row-start-1 lg:mt-0 lg:self-center">
          <div className="grid-plate relative overflow-hidden border border-line bg-surface">
            <OffscreenPause />
            {CORNERS.map((pos) => (
              <span
                key={pos}
                aria-hidden="true"
                className={`absolute z-20 h-4 w-4 border-amber/70 ${pos}`}
              />
            ))}

            <p
              aria-hidden="true"
              className="absolute right-5 top-4 z-20 font-mono text-xs tabular-nums text-fog"
            >
              <span className="text-amber">
                {String(active + 1).padStart(2, "0")}
              </span>
              {" / "}
              {String(robots.length).padStart(2, "0")}
            </p>

            {POINTS.map((p, i) => (
              <span
                key={i}
                aria-hidden="true"
                className={`finder-point absolute z-0 h-1 w-1 rounded-full ${
                  p.hot ? "bg-amber" : "bg-fog"
                }`}
                style={{
                  left: `${p.x}%`,
                  top: `${p.y}%`,
                  animationDuration: `${3 + (i % 5) * 0.7}s`,
                  animationDelay: `${p.d}s`,
                }}
              />
            ))}

            {/* the sweep: the wrapper is the stage's height, so translating
                it by a percentage moves the beam down the stage */}
            <div
              aria-hidden="true"
              className="finder-scan pointer-events-none absolute inset-x-4 top-0 z-10 h-full"
            >
              <span
                className="block h-px w-full"
                style={{
                  background:
                    "linear-gradient(90deg, transparent, var(--color-amber) 20%, var(--color-amber) 80%, transparent)",
                  boxShadow: "0 0 18px 2px rgba(255, 154, 31, 0.35)",
                }}
              />
            </div>

            <div
              ref={scrollerRef}
              aria-hidden="true"
              tabIndex={-1}
              className="relative z-[5] flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {robots.map((r) => {
                const { img, beacon } = stage[r.slug];
                const readouts = r.heroStats.slice(0, 3);
                return (
                  <div
                    key={r.slug}
                    className="w-full shrink-0 snap-center [container-type:inline-size]"
                  >
                    <div className="relative h-full">
                      {/* One floor line and one height for every machine, but
                          never wider than the space the edge readouts leave
                          (from sm, where they sit beside it): a wide machine
                          like the V3 is drawn shorter instead of running under
                          them. */}
                      <div className="mx-auto my-10 flex h-56 items-end justify-center [--reserve:0px] sm:my-12 sm:h-72 sm:[--reserve:19rem] lg:h-[26rem]">
                        <div
                          className="relative"
                          style={{
                            height: `min(100%, calc((100cqw - var(--reserve)) * ${(
                              img.height / img.width
                            ).toFixed(3)}))`,
                          }}
                        >
                          <Image
                            src={img}
                            alt=""
                            className="relative z-[5] h-full w-auto"
                            sizes="(min-width: 1024px) 360px, (min-width: 640px) 240px, 200px"
                          />
                          <span
                            className="finder-beacon absolute z-[6] h-6 w-6 rounded-full bg-amber blur-md"
                            style={{
                              left: `${beacon.x}%`,
                              top: `${beacon.y}%`,
                              transform: "translate(-50%, -50%)",
                            }}
                          />
                        </div>
                      </div>

                      {/* edge readouts: figures about the machine, not labels of parts */}
                      {readouts.map((s, i) => (
                        <div
                          key={s.label}
                          className={`absolute z-20 hidden w-32 border border-line bg-base px-3 py-2 sm:block ${READOUTS[i]}`}
                        >
                          <span className="flex items-center gap-2">
                            <span
                              className="finder-blink block h-1.5 w-1.5 shrink-0 bg-amber"
                              style={{ animationDelay: `${i * 0.5}s` }}
                            />
                            <span className="font-mono text-sm font-semibold tabular-nums text-snow">
                              {s.value}
                              <span className="ml-0.5 text-xs font-normal text-fog">
                                {s.unit}
                              </span>
                            </span>
                          </span>
                          <span className="tag mt-1 block text-fog">
                            {s.label}
                          </span>
                        </div>
                      ))}

                      {/* on a phone the readouts sit under the robot */}
                      <dl className="mx-4 mb-4 grid grid-cols-3 gap-px border border-line bg-line sm:hidden">
                        {readouts.map((s) => (
                          <div key={s.label} className="bg-surface p-3">
                            <dt className="tag text-fog">{s.label}</dt>
                            <dd className="mt-1 font-mono text-sm font-semibold tabular-nums text-snow">
                              {s.value}
                              <span className="ml-0.5 text-xs text-fog">
                                {s.unit}
                              </span>
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* The answers share one grid cell, so the block is always as tall as
            the longest and nothing below moves when the model changes. */}
        <div ref={panelsRef} className="mt-8 grid lg:col-start-1">
          {robots.map((r, i) => {
            const current = i === active;
            return (
              <div
                key={r.slug}
                role="tabpanel"
                id={`finder-panel-${r.slug}`}
                aria-labelledby={`finder-tab-${r.slug}`}
                tabIndex={current ? 0 : -1}
                inert={!current}
                className={`[grid-area:1/1] ${current ? "" : "invisible"}`}
              >
                <p className="flex items-baseline gap-3">
                  <span className="display text-4xl text-snow sm:text-5xl">
                    {r.model}
                  </span>
                  <span className="stencil text-fog">{r.kind}</span>
                </p>
                <p className="mt-4 max-w-md leading-relaxed text-cloud">
                  {r.pickIf}
                </p>
                {/* the stage's readouts, for screen readers */}
                <dl className="sr-only">
                  {r.heroStats.slice(0, 3).map((s) => (
                    <div key={s.label}>
                      <dt>{s.label}</dt>
                      <dd>
                        {s.value} {s.unit}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-6">
                  <p className="stencil text-amber">{strings.worksIn}</p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {r.environments.map((env) => (
                      <li
                        key={env}
                        className="border border-line px-2.5 py-1 tag text-cloud"
                      >
                        {env}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex flex-wrap gap-4 lg:col-start-1">
          <Link
            href={localePath(locale, `/robots/${robot.slug}`)}
            className="press stencil rounded-sm bg-amber px-7 py-4 text-ink hover:bg-amber-hot"
          >
            {strings.viewTemplate.replace("{model}", robot.model)}
          </Link>
          <Link
            href={localePath(locale, "/robots")}
            className="press stencil rounded-sm border border-snow/40 px-7 py-4 text-snow hover:border-snow hover:bg-snow/10"
          >
            {strings.compare}
          </Link>
        </div>
      </div>
    </section>
  );
}
