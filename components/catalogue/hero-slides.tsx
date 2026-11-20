"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, useState } from "react";
import { PauseIcon, PlayIcon } from "@/components/icons";

export type HeroSlide = {
  photo: StaticImageData;
  alt: string;
  sizes: string;
  /** extra framing for this photo (see .c-hero-photo-* in catalogue.css) */
  photoClassName?: string;
  /** the words that go with this photo: heading, paragraph and button */
  copy: React.ReactNode;
};

export type HeroSlideStrings = {
  pause: string;
  play: string;
  /** "Show photo {n} of {total}" */
  show: string;
};

/** How long each slide stays before the next fades in. */
const HOLD_MS = 7000;

/** The hero's slides: a photo and the words that belong to it, one
 *  cross-fading into the next. The words change with the photo, so a picture
 *  of pallet machines is never captioned as cleaning robots.
 *
 *  It never moves on its own for a visitor who asked for less motion, while
 *  the pointer is over the hero or focus is inside it, while the tab is in
 *  the background, or once the hero has scrolled out of view. The dots pick a
 *  slide by hand (and stop the rotation: the visitor has taken over); the
 *  button pauses and resumes it.
 *
 *  Every slide's words are in the page from the start, stacked in one grid
 *  cell, so the hero is as tall as its tallest slide and nothing below it
 *  moves. The slides that are not showing are inert: out of the tab order
 *  and hidden from screen readers. */
export function HeroSlides({
  slides,
  strings,
}: {
  slides: HeroSlide[];
  strings: HeroSlideStrings;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const controlsRef = useRef<HTMLDivElement>(null);
  const onScreenRef = useRef(true);

  /* The hero itself is the hover and focus area, so the listeners go on the
     section this sits in rather than on the small controls. */
  useEffect(() => {
    const hero = controlsRef.current?.parentElement;
    if (!hero) return;
    const hold = (event: Event) => {
      if (event instanceof PointerEvent && event.pointerType !== "mouse") return;
      setHeld(true);
    };
    const release = () => setHeld(false);
    hero.addEventListener("pointerenter", hold);
    hero.addEventListener("pointerleave", release);
    hero.addEventListener("focusin", hold);
    hero.addEventListener("focusout", release);
    const seen = new IntersectionObserver(([entry]) => {
      onScreenRef.current = entry.isIntersecting;
    });
    seen.observe(hero);
    return () => {
      hero.removeEventListener("pointerenter", hold);
      hero.removeEventListener("pointerleave", release);
      hero.removeEventListener("focusin", hold);
      hero.removeEventListener("focusout", release);
      seen.disconnect();
    };
  }, []);

  /* `index` is a dependency on purpose: a slide picked by hand, or one that
     just arrived, always gets its full time. */
  useEffect(() => {
    if (paused || held || slides.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      if (document.hidden || !onScreenRef.current) return;
      setIndex((current) => (current + 1) % slides.length);
    }, HOLD_MS);
    return () => window.clearInterval(timer);
  }, [paused, held, slides.length, index]);

  return (
    <>
      {slides.map((slide, i) => (
        <Image
          key={slide.photo.src}
          src={slide.photo}
          alt={slide.alt}
          aria-hidden={i === index ? undefined : true}
          data-active={i === index ? "" : undefined}
          // the first photo is the page's largest paint; the rest can wait
          preload={i === 0}
          fetchPriority={i === 0 ? undefined : "low"}
          quality={92}
          sizes={slide.sizes}
          className={`c-hero-photo ${slide.photoClassName ?? ""}`}
        />
      ))}

      <div className="c-hero-copy">
        {slides.map((slide, i) => (
          <div
            key={slide.photo.src}
            className="c-hero-slide"
            data-active={i === index ? "" : undefined}
            inert={i !== index}
          >
            {slide.copy}
          </div>
        ))}
      </div>

      {slides.length > 1 && (
        <div ref={controlsRef} className="c-hero-controls">
          {slides.map((slide, i) => (
            <button
              key={slide.photo.src}
              type="button"
              className="c-hero-dot"
              aria-label={strings.show
                .replace("{n}", String(i + 1))
                .replace("{total}", String(slides.length))}
              aria-current={i === index ? "true" : undefined}
              onClick={() => {
                setIndex(i);
                setPaused(true);
              }}
            />
          ))}
          <button
            type="button"
            className="c-hero-pause press"
            aria-label={paused ? strings.play : strings.pause}
            onClick={() => setPaused((now) => !now)}
          >
            {paused ? <PlayIcon size={12} /> : <PauseIcon size={12} />}
          </button>
        </div>
      )}
    </>
  );
}
