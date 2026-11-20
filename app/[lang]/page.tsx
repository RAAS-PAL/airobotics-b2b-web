import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { robotCategories } from "@/lib/robots";
import { robotImages } from "@/lib/robot-images";
import { media } from "@/lib/reference-media";
import { pageMetadata } from "@/lib/page-metadata";
import {
  byCategory,
  cardRobot,
  cardStrings,
  categoryLabels,
  countWord,
  searchHaystack,
} from "@/lib/catalogue";
import { Catalogue, type CatalogueRobot } from "@/components/catalogue/catalogue";
import { CategoryLink, CategoryRail } from "@/components/catalogue/category-controls";
import { ReferenceVideos, type ReferenceVideo } from "@/components/catalogue/reference-videos";
import { HeroSlides } from "@/components/catalogue/hero-slides";
import type { CatalogueCategory } from "@/components/catalogue/context";
import { QuoteBand } from "@/components/quote-band";
import { ArrowDownIcon, ArrowRightIcon, Arrowed } from "@/components/icons";
import { OrganizationJsonLd } from "@/components/organization-json-ld";
import { getDictionary, translator } from "@/lib/i18n/dictionary";
import { localizeRobots } from "@/lib/i18n/localize-robots";
import { localizeReferences } from "@/lib/i18n/localize-references";
import { isLocale, localePath, type Locale } from "@/lib/i18n/config";
import heroAisle from "@/public/robots/shared/home-hero-fleet-aisle.webp";
import heroPallet from "@/public/robots/shared/home-hero-pallet-aisle.webp";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = translator(await getDictionary(lang));
  return pageMetadata({
    t,
    locale: lang,
    path: "/",
    description: t("META.site_description"),
  });
}

/* The two shortcuts beside the hero: a cleaning job, and the robot that
   stands for it in the picture. */
const spotlights = [
  { category: "scrub", robot: "l50" },
  { category: "vacuum", robot: "sp50" },
] as const;

/** The home page is the catalogue: pick a cleaning job or search, read the
 *  cards, tick two to compare, watch a machine at a customer's site, ask for
 *  a quote. Design: design-exploration/ai-robotics-catalogue-preview.html. */
export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale = lang as Locale;

  const dict = await getDictionary(locale);
  const t = translator(dict);
  const labels = categoryLabels(t);
  const robots = byCategory(localizeRobots(dict, locale));

  const cards: CatalogueRobot[] = robots.map((robot) => ({
    ...cardRobot(robot, locale, labels),
    category: robot.category,
    haystack: searchHaystack(robot, labels[robot.category]),
  }));

  // only the jobs some robot actually does, each with how many do it
  const categories: { id: CatalogueCategory; label: string; count: number }[] = [
    { id: "all", label: t("CATALOGUE.cat_all"), count: robots.length },
    ...robotCategories
      .map((id) => ({
        id,
        label: labels[id],
        count: robots.filter((robot) => robot.category === id).length,
      }))
      .filter((item) => item.count > 0),
  ];

  /* Customer footage, each clip named by the customer it was filmed at. */
  const references = localizeReferences(dict);
  const videos: ReferenceVideo[] = media.flatMap((item) => {
    const ref = references.find((r) => r.slug === item.reference);
    if (item.kind !== "video" || !ref) return [];
    return [
      {
        slug: ref.slug,
        name: ref.organisation,
        sector: ref.sector,
        location: t("CATALOGUE.vid_location", { location: ref.location }),
        src: item.src,
        poster: typeof item.poster === "string" ? item.poster : item.poster?.src,
      },
    ];
  });

  return (
    <>
      <div className="c-wrap c-home c-ui">
        <div className="c-discovery">
          <CategoryRail
            label={t("CATALOGUE.rail_label")}
            heading={t("CATALOGUE.rail_heading")}
            categories={categories}
            compareHref={localePath(locale, "/robots")}
            compareLabel={t("CATALOGUE.rail_compare")}
          />

          <section className="c-hero" aria-labelledby="hero-title">
            {/* Two slides take turns, each a photo with its own words: the
                cleaning fleet, then the pallet machines. The first is what
                the server sends, what search engines read (it holds the
                h1), and what a visitor who asked for less motion keeps. */}
            <HeroSlides
              slides={[
                {
                  photo: heroAisle,
                  alt: t("ALT.home_hero"),
                  sizes: "(min-width: 1101px) 900px, 100vw",
                  copy: (
                    <>
                      <h1 id="hero-title">{t("CATALOGUE.hero_h1")}</h1>
                      <p className="c-hero-body">{t("CATALOGUE.hero_body")}</p>
                      <CategoryLink category="all" className="press btn btn-primary">
                        {t("CATALOGUE.hero_cta", {
                          count: countWord(robots.length, locale),
                        })}
                        <ArrowDownIcon />
                      </CategoryLink>
                    </>
                  ),
                },
                {
                  photo: heroPallet,
                  alt: t("ALT.home_hero_pallet"),
                  sizes: "(min-width: 1101px) 760px, 100vw",
                  photoClassName: "c-hero-photo-pallet",
                  /* The APX20 and AR15 are not in the catalogue yet, so
                     this slide sends the visitor to the quote form. Point
                     it at the list once they are. */
                  copy: (
                    <>
                      <p className="c-hero-title">{t("CATALOGUE.hero2_title")}</p>
                      <p className="c-hero-body">{t("CATALOGUE.hero2_body")}</p>
                      <Link
                        href={localePath(locale, "/quote")}
                        className="press btn btn-primary"
                      >
                        {t("NAV.quote_cta")}
                        <ArrowRightIcon />
                      </Link>
                    </>
                  ),
                },
              ]}
              strings={{
                pause: t("CATALOGUE.hero_pause"),
                play: t("CATALOGUE.hero_play"),
                show: t("CATALOGUE.hero_show"),
              }}
            />
          </section>

          <div
            className="c-feature-stack"
            role="group"
            aria-label={t("CATALOGUE.spot_label")}
          >
            {spotlights.map((spot) => {
              const front = robotImages[spot.robot]?.front;
              return (
                <CategoryLink
                  key={spot.category}
                  category={spot.category}
                  className="c-spotlight"
                >
                  <div>
                    <span className="c-eyebrow">
                      {t(`CATALOGUE.spot_${spot.category}_eyebrow`)}
                    </span>
                    <p>
                      <Arrowed text={t(`CATALOGUE.spot_${spot.category}_text`)} size={14} />
                    </p>
                  </div>
                  {front && <Image src={front} alt="" sizes="72px" />}
                </CategoryLink>
              );
            })}
          </div>
        </div>

        <Catalogue
          robots={cards}
          categories={categories}
          strings={{
            listHeading: t("CATALOGUE.list_heading"),
            compareSelected: t("CATALOGUE.compare_selected"),
            filtersLabel: t("CATALOGUE.filters_label"),
            countOne: t("CATALOGUE.count_one"),
            countOther: t("CATALOGUE.count_other"),
            compare: t("CATALOGUE.card_compare"),
            compareAria: t("CATALOGUE.card_compare_aria"),
            emptyText: t("CATALOGUE.empty_text"),
            emptyReset: t("CATALOGUE.empty_reset"),
            cmpHeading: t("CATALOGUE.cmp_heading"),
            cmpNone: t("CATALOGUE.cmp_none"),
            cmpOne: t("CATALOGUE.cmp_one"),
            cmpTwo: t("CATALOGUE.cmp_two"),
            cmpClear: t("CATALOGUE.cmp_clear"),
            cmpTableLabel: t("CATALOGUE.cmp_table_label"),
            cmpCol: t("CATALOGUE.cmp_col"),
            cmpRowKind: t("CATALOGUE.cmp_row_kind"),
            cmpRowFit: t("CATALOGUE.cmp_row_fit"),
            cmpRowWhat: t("CATALOGUE.cmp_row_what"),
            card: cardStrings(t),
          }}
        />

        <section
          className="c-section"
          id="reference-videos"
          aria-labelledby="video-title"
        >
          <div className="c-section-heading">
            <h2 className="c-h2" id="video-title">
              {t("CATALOGUE.vid_heading")}
            </h2>
            <p className="c-sub">{t("CATALOGUE.vid_note")}</p>
          </div>
          <ReferenceVideos
            videos={videos}
            strings={{
              watchAria: t("CATALOGUE.vid_watch_aria"),
              dialogTitle: t("CATALOGUE.vid_dialog_title"),
              close: t("CATALOGUE.vid_close"),
              error: t("CATALOGUE.vid_error"),
            }}
          />
        </section>
      </div>

      <QuoteBand
        locale={locale}
        heading={t("CATALOGUE.quote_heading")}
        body={t("CATALOGUE.quote_body")}
        cta={t("CATALOGUE.quote_cta")}
      />
      <OrganizationJsonLd description={t("META.site_description")} />
    </>
  );
}
