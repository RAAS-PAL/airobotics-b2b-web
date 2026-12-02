"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isLocale, localePath, type Locale } from "@/lib/i18n/config";

export type NotFoundStrings = { heading: string; body: string; cta: string };

/** A not-found page cannot read the route's params, so the server sends the
 *  words in both languages and this picks the visitor's from the address:
 *  /th/anything gets the Thai page and a link back into the Thai site. */
export function NotFoundContent({ strings }: { strings: Record<Locale, NotFoundStrings> }) {
  const segment = usePathname().split("/")[1] ?? "";
  const locale: Locale = isLocale(segment) ? segment : "en";
  const t = strings[locale];

  return (
    <div lang={locale} className="mx-auto max-w-6xl px-5 py-20">
      <h1 className="display text-4xl text-snow sm:text-5xl">{t.heading}</h1>
      <p className="mt-5 max-w-md leading-relaxed text-fog">{t.body}</p>
      <Link href={localePath(locale, "/robots")} className="press btn btn-primary mt-8">
        {t.cta}
      </Link>
    </div>
  );
}
