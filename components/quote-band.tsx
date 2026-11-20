import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons";
import { getDictionary, translator } from "@/lib/i18n/dictionary";
import { localePath, type Locale } from "@/lib/i18n/config";

/** The quote call to action that closes a page: a panel one step lighter
 *  than the page, optionally pre-targeting a robot. The home page passes its own wording. */
export async function QuoteBand({
  locale,
  robotSlug,
  robotModel,
  heading,
  body,
  cta,
}: {
  locale: Locale;
  robotSlug?: string;
  robotModel?: string;
  heading?: string;
  body?: string;
  cta?: string;
}) {
  const t = translator(await getDictionary(locale));
  const href = localePath(
    locale,
    robotSlug ? `/quote?robot=${robotSlug}` : "/quote"
  );
  return (
    <section className="c-wrap c-section c-ui" aria-labelledby="quote-band-title">
      <div className="c-quote-band">
        <div>
          <h2 className="c-h2" id="quote-band-title">
            {heading ??
              (robotModel
                ? t("QUOTEBAND.heading_with_model", { model: robotModel })
                : t("QUOTEBAND.heading_generic"))}
          </h2>
          <p>{body ?? t("QUOTEBAND.body")}</p>
        </div>
        <Link href={href} className="press btn btn-primary">
          {cta ?? t("QUOTEBAND.cta")} <ArrowRightIcon />
        </Link>
      </div>
    </section>
  );
}
