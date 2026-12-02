import { NotFoundContent } from "@/components/not-found-content";
import { getDictionary, translator } from "@/lib/i18n/dictionary";
import { locales } from "@/lib/i18n/config";

/* not-found cannot read route params, so both languages' words go to the
   client component, which picks the visitor's from the address. */
export default async function NotFound() {
  const strings = Object.fromEntries(
    await Promise.all(
      locales.map(async (locale) => {
        const t = translator(await getDictionary(locale));
        return [locale, { heading: t("404.heading"), body: t("404.body"), cta: t("404.cta") }] as const;
      })
    )
  ) as Record<(typeof locales)[number], { heading: string; body: string; cta: string }>;

  return (
    <section className="flex min-h-[60svh] items-center bg-base">
      <NotFoundContent strings={strings} />
    </section>
  );
}
