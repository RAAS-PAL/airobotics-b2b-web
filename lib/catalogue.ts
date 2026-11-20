import { robotCategories, type Robot, type RobotCategory } from "@/lib/robots";
import { robotImages } from "@/lib/robot-images";
import { localePath, type Locale } from "@/lib/i18n/config";
import type { T } from "@/lib/i18n/dictionary";
import type { ProductCardRobot, ProductCardStrings } from "@/components/product-card";

/* Everything the pages need to turn robot data into catalogue cards. A new
   robot needs nothing here: give it a `category`, `fit` and `summary` in
   lib/robots.ts and a `front` cut-out in lib/robot-images.ts. */

export function categoryLabels(t: T): Record<RobotCategory, string> {
  return {
    scrub: t("CATALOGUE.cat_scrub"),
    sweep: t("CATALOGUE.cat_sweep"),
    vacuum: t("CATALOGUE.cat_vacuum"),
    pallet: t("CATALOGUE.cat_pallet"),
  };
}

/** Grouped by cleaning job, in the order the jobs are listed; robots keep
 *  their lib/robots.ts order inside a job. */
export function byCategory(robots: Robot[]): Robot[] {
  return robotCategories.flatMap((category) =>
    robots.filter((robot) => robot.category === category)
  );
}

export function cardRobot(
  robot: Robot,
  locale: Locale,
  labels: Record<RobotCategory, string>
): ProductCardRobot {
  return {
    slug: robot.slug,
    model: robot.model,
    kind: robot.kind,
    fit: robot.fit,
    summary: robot.summary,
    categoryLabel: labels[robot.category],
    href: localePath(locale, `/robots/${robot.slug}`),
    image: robotImages[robot.slug]?.front,
  };
}

export function cardStrings(t: T): ProductCardStrings {
  return {
    bestFor: t("CATALOGUE.card_best_for"),
    view: t("CATALOGUE.card_view"),
    viewAria: t("CATALOGUE.card_view_aria"),
    photoPlaceholder: t("ROBOTDETAIL.card_photo_placeholder"),
  };
}

/** What the catalogue search matches for one robot: what the card shows,
 *  the robot's other short copy in the visitor's language, and the hidden
 *  search words. Lower-cased once here rather than on every keystroke. */
export function searchHaystack(robot: Robot, categoryLabel: string): string {
  return [
    robot.model,
    robot.kind,
    categoryLabel,
    robot.fit,
    robot.summary,
    robot.tagline,
    robot.bestFor,
    ...robot.highlights,
    ...robot.environments,
    robot.searchTerms,
  ]
    .join(" ")
    .toLowerCase();
}

const EN_NUMBERS = [
  "zero", "one", "two", "three", "four", "five", "six",
  "seven", "eight", "nine", "ten", "eleven", "twelve",
];

/** "six" in English prose up to twelve, digits otherwise; Thai copy on this
 *  site writes counts as digits. */
export function countWord(count: number, locale: Locale): string {
  return locale === "en" && EN_NUMBERS[count] ? EN_NUMBERS[count] : String(count);
}
