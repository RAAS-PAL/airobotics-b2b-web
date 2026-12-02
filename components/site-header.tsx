"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { Wordmark } from "@/components/logo";
import { ArrowRightIcon, GridIcon } from "@/components/icons";
import { useCatalogue } from "@/components/catalogue/context";
import { localePath, locales, localeNames, type Locale } from "@/lib/i18n/config";

export type HeaderStrings = {
  strap: string;
  skipCatalogue: string;
  skipContent: string;
  searchLabel: string;
  searchPlaceholder: string;
  searchButton: string;
  navLabel: string;
  browse: string;
  compare: string;
  action: string;
  sales: string;
  quote: string;
  languageLabel: string;
};

/** Swaps the locale segment of the current path, so switching language keeps
 *  you on the page you were reading instead of dumping you at the home page. */
function swapLocale(pathname: string, next: Locale) {
  const rest = pathname.replace(/^\/(en|th)(?=\/|$)/, "");
  return localePath(next, rest || "/");
}

/** The catalogue header: a utility strip, the masthead (logo, search, quote
 *  button) and the navigation bar. It scrolls away with the page; nothing is
 *  sticky, so the links stay in view on a phone without a menu button. */
export function SiteHeader({
  locale,
  strings,
}: {
  locale: Locale;
  strings: HeaderStrings;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { query, search, chooseCategory } = useCatalogue();

  /* "/" jumps to the search box, as it does on most catalogues and docs
     sites. Ignored while typing in any field, and with a modifier held. */
  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable='true']")) return;
      event.preventDefault();
      searchRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const strap = strings.strap.split(" · ");
  const home = localePath(locale);
  const onHome = pathname === home;
  const catalogueHref = `${home}#catalogue`;
  const quoteHref = localePath(locale, "/quote");

  const links = [
    { href: localePath(locale, "/robots"), label: strings.compare },
    { href: localePath(locale, "/reference"), label: strings.action },
    { href: localePath(locale, "/contact"), label: strings.sales },
  ];

  return (
    <>
      <a className="c-skip" href={onHome ? "#catalogue" : "#main"}>
        {onHome ? strings.skipCatalogue : strings.skipContent}
      </a>

      <div className="c-utility">
        <div className="c-wrap c-eyebrow">
          {/* "What we sell · where": on a narrow phone only the first part,
              so the strip stays one line beside the language switch. */}
          <span>
            {strap[0]}
            {strap.length > 1 && <span className="c-strap-place"> · {strap.slice(1).join(" · ")}</span>}
          </span>
          <LocaleSwitcher
            locale={locale}
            pathname={pathname}
            label={strings.languageLabel}
          />
        </div>
      </div>

      <header className="c-header c-ui">
        <div className="c-wrap c-masthead">
          <Link href={home} className="c-brand press-text">
            <Wordmark className="" />
          </Link>

          {/* On the home page the list narrows as you type. Anywhere else the
              words wait in the box, and Search takes you to the list. */}
          <form
            className="c-search"
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              search(query);
              if (onHome) document.getElementById("catalogue")?.scrollIntoView();
              else router.push(catalogueHref);
            }}
          >
            <input
              ref={searchRef}
              type="search"
              aria-keyshortcuts="/"
              value={query}
              onChange={(event) => search(event.target.value)}
              aria-label={strings.searchLabel}
              placeholder={strings.searchPlaceholder}
              enterKeyHint="search"
            />
            <button type="submit" className="press">
              {strings.searchButton}
            </button>
          </form>

          <Link
            href={quoteHref}
            aria-current={pathname === quoteHref ? "page" : undefined}
            className="press btn btn-primary"
          >
            {strings.quote} <ArrowRightIcon />
          </Link>
        </div>

        <nav className="c-nav" aria-label={strings.navLabel}>
          <div className="c-wrap">
            <Link
              href={catalogueHref}
              className="c-nav-browse press"
              onClick={() => chooseCategory("all")}
            >
              <GridIcon />
              {strings.browse}
            </Link>
            {links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={pathname === item.href ? "page" : undefined}
                className="press-text"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      </header>
    </>
  );
}

/** Remembers the choice in a cookie so the Proxy honours it on the next
 *  bare-path visit rather than re-guessing from Accept-Language. */
function LocaleSwitcher({
  locale,
  pathname,
  label,
}: {
  locale: Locale;
  pathname: string;
  label: string;
}) {
  return (
    <div className="c-lang" role="group" aria-label={label}>
      {locales.map((l) => (
        <Link
          key={l}
          href={swapLocale(pathname, l)}
          hrefLang={l}
          lang={l}
          aria-current={l === locale ? "true" : undefined}
          onClick={() => {
            document.cookie = `locale=${l};path=/;max-age=31536000;samesite=lax`;
          }}
          className="press-text"
        >
          {l === "th" ? localeNames.th : l.toUpperCase()}
        </Link>
      ))}
    </div>
  );
}
