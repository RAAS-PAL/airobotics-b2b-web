"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Wordmark } from "@/components/logo";
import { MobileMenu } from "@/components/mobile-menu";
import { localePath, locales, localeNames, type Locale } from "@/lib/i18n/config";

export type NavStrings = {
  fleet: string;
  why: string;
  reference: string;
  contact: string;
  quote: string;
  openMenu: string;
  closeMenu: string;
};

/** Swaps the locale segment of the current path, so switching language keeps
 *  you on the page you were reading instead of dumping you at the home page. */
function swapLocale(pathname: string, next: Locale) {
  const rest = pathname.replace(/^\/(en|th)(?=\/|$)/, "");
  return localePath(next, rest || "/");
}

export function SiteHeader({
  locale,
  nav,
}: {
  locale: Locale;
  nav: NavStrings;
}) {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  /* The menu belongs to the page it was opened on, so any navigation closes
     it, back and forward included. Adjusted while rendering rather than in an
     effect, which would paint one frame of the open menu on the new page. */
  const [openOn, setOpenOn] = useState<string | null>(null);
  if (openOn !== null && openOn !== pathname) setOpenOn(null);
  const open = openOn === pathname;
  const close = useCallback(() => setOpenOn(null), []);

  /* `scrolled` shows the soft edge under the header once content passes
     beneath it. `compact` folds the phone header to make room for the quote
     button once the page's first section, which holds the hero's own quote
     button, has gone under the header (at most one screen down), so the two
     buttons never show together. Read once per frame at most. */
  const [scrolled, setScrolled] = useState(false);
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const y = window.scrollY;
      const first = document.querySelector("main")?.firstElementChild;
      const firstEnd = first
        ? first.getBoundingClientRect().bottom + y - 64
        : window.innerHeight * 0.5;
      setScrolled(y > 4);
      setCompact(y > Math.min(firstEnd, window.innerHeight));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  const quoteHref = localePath(locale, "/quote");
  const onQuotePage = pathname === quoteHref;

  /* "page" for the page itself, "true" for a page inside its section (a robot
     page sits under The fleet). The in-page #why link is never current. */
  const links = [
    { href: localePath(locale, "/robots"), label: nav.fleet },
    { href: `${localePath(locale)}#why`, label: nav.why },
    { href: localePath(locale, "/reference"), label: nav.reference },
    { href: localePath(locale, "/contact"), label: nav.contact },
  ].map((item) => {
    const current: "page" | "true" | undefined =
      pathname === item.href
        ? "page"
        : pathname.startsWith(`${item.href}/`)
          ? "true"
          : undefined;
    return { ...item, current };
  });

  return (
    <>
      <header
        ref={headerRef}
        data-scrolled={scrolled || undefined}
        data-compact={compact || undefined}
        className="header-material sticky top-0 z-50"
      >
        <div className="relative mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link href={localePath(locale)} className="press-text shrink-0">
            <Wordmark className="hdr-wordmark h-7 w-auto" />
          </Link>

          {/* Links run the header's full height: the current page's amber
              bar sits on its bottom edge, and the click target is 64px tall. */}
          <nav className="hidden h-16 items-stretch gap-7 lg:flex" aria-label="Main">
            {links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={item.current}
                data-current={item.current ? "" : undefined}
                className="press-text stencil relative flex items-center whitespace-nowrap text-cloud after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-amber after:opacity-0 hover:text-snow focus-visible:-outline-offset-4 data-current:text-snow data-current:after:opacity-100"
              >
                {item.label}
              </Link>
            ))}

            <div className="flex items-center">
              <LocaleSwitcher locale={locale} pathname={pathname} />
            </div>

            <div className="flex items-center">
              <Link
                href={quoteHref}
                aria-current={onQuotePage ? "page" : undefined}
                className="press stencil whitespace-nowrap rounded-sm bg-amber px-4 py-2.5 text-ink hover:bg-amber-hot"
              >
                {nav.quote}
              </Link>
            </div>
          </nav>

          <div className="flex items-center gap-1 lg:hidden">
            {/* Below 640px this waits for the header to fold (see .hdr-cta);
                on the quote page itself it would only point back here. */}
            {!onQuotePage && (
              <Link
                href={quoteHref}
                className="hdr-cta stencil flex h-10 items-center whitespace-nowrap rounded-sm bg-amber px-3.5 text-ink hover:bg-amber-hot max-sm:absolute max-sm:top-3 max-sm:right-[4.25rem]"
              >
                {nav.quote}
              </Link>
            )}
            <button
              ref={toggleRef}
              type="button"
              className="press flex h-11 w-11 items-center justify-center text-snow"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? nav.closeMenu : nav.openMenu}
              onClick={() => setOpenOn(open ? null : pathname)}
            >
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
                {open ? (
                  <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                ) : (
                  <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </header>

      <MobileMenu
        id="mobile-nav"
        label="Main"
        open={open}
        onClose={close}
        headerRef={headerRef}
        toggleRef={toggleRef}
      >
        {/* the current page leads with the amber square of the eyebrows */}
        {links.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={item.current}
            data-current={item.current ? "" : undefined}
            className="press-text stencil flex items-center gap-3 border-b border-line py-4 text-fog before:hidden before:h-1.5 before:w-1.5 before:shrink-0 before:bg-amber data-current:text-snow data-current:before:block"
          >
            {item.label}
          </Link>
        ))}
        <div className="border-b border-line py-4">
          <LocaleSwitcher locale={locale} pathname={pathname} />
        </div>
        <Link
          href={quoteHref}
          aria-current={onQuotePage ? "page" : undefined}
          className="press stencil mt-5 block rounded-sm bg-amber px-4 py-3.5 text-center text-ink"
        >
          {nav.quote}
        </Link>
      </MobileMenu>
    </>
  );
}

/** Remembers the choice in a cookie so the Proxy honours it on the next
 *  bare-path visit rather than re-guessing from Accept-Language. */
function LocaleSwitcher({
  locale,
  pathname,
}: {
  locale: Locale;
  pathname: string;
}) {
  return (
    // inline-flex, not flex: in the mobile menu this sits in a block wrapper,
      // where a block-level flex box stretches the border the full width while
      // the two buttons stay content-sized.
      <div className="inline-flex items-center gap-px border border-line" role="group" aria-label="Language">
      {locales.map((l) => (
        <Link
          key={l}
          href={swapLocale(pathname, l)}
          hrefLang={l}
          aria-current={l === locale ? "true" : undefined}
          onClick={() => {
            document.cookie = `locale=${l};path=/;max-age=31536000;samesite=lax`;
          }}
          className={`press px-2.5 py-1.5 font-mono text-[0.65rem] uppercase tracking-[0.1em] ${
            l === locale
              ? "bg-amber text-ink"
              : "bg-surface text-fog hover:text-snow"
          }`}
        >
          {l === "th" ? localeNames.th : l.toUpperCase()}
        </Link>
      ))}
    </div>
  );
}
