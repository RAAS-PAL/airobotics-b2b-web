import Link from "next/link";
import { Wordmark } from "@/components/logo";
import { localizeRobots } from "@/lib/i18n/localize-robots";
import { getDictionary, translator } from "@/lib/i18n/dictionary";
import { localePath, type Locale } from "@/lib/i18n/config";

export async function SiteFooter({ locale }: { locale: Locale }) {
  const dict = await getDictionary(locale);
  const t = translator(dict);
  const robots = localizeRobots(dict, locale);
  const link = "press-text hit text-fog hover:text-snow";

  return (
    <footer className="c-footer bg-mast">
      <div className="c-wrap grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Wordmark className="h-7 w-auto" />
          <p className="max-w-xs leading-relaxed">{t("FOOTER.tagline")}</p>
        </div>

        <div>
          <h2 className="c-eyebrow mb-4 text-amber">
            {t("FOOTER.col_fleet_heading")}
          </h2>
          <ul className="space-y-2.5">
            {robots.map((r) => (
              <li key={r.slug}>
                <Link href={localePath(locale, `/robots/${r.slug}`)} className={link}>
                  {r.model} — {r.kind}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="c-eyebrow mb-4 text-amber">
            {t("FOOTER.col_company_heading")}
          </h2>
          <ul className="space-y-2.5">
            <li>
              <Link href={localePath(locale, "/robots")} className={link}>
                {t("FOOTER.link_compare")}
              </Link>
            </li>
            <li>
              <Link href={localePath(locale, "/reference")} className={link}>
                {t("FOOTER.link_reference")}
              </Link>
            </li>
            <li>
              <Link href={localePath(locale, "/contact")} className={link}>
                {t("NAV.contact")}
              </Link>
            </li>
            <li>
              <Link href={localePath(locale, "/quote")} className={link}>
                {t("FOOTER.link_quote")}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="c-eyebrow mb-4 text-amber">
            {t("FOOTER.col_contact_heading")}
          </h2>
          <p className="leading-relaxed">{t("FOOTER.contact_body")}</p>
          <Link
            href={localePath(locale, "/quote")}
            className="press btn btn-secondary mt-5"
          >
            {t("FOOTER.contact_cta")}
          </Link>
        </div>
      </div>
      <div className="border-t border-line">
        <p className="c-wrap py-5 text-xs">
          {t("FOOTER.copyright", { year: String(new Date().getFullYear()) })}
        </p>
      </div>
    </footer>
  );
}
