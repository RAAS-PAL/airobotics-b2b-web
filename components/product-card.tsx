import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { LogoMark } from "@/components/logo";
import { ArrowRightIcon } from "@/components/icons";

/** What a card needs of a robot. Plain data, so a server page can hand a
 *  list of these to the catalogue, which filters them in the browser. */
export type ProductCardRobot = {
  slug: string;
  model: string;
  kind: string;
  fit: string;
  summary: string;
  /** the cleaning job, already in the visitor's language */
  categoryLabel: string;
  href: string;
  image?: StaticImageData;
};

export type ProductCardStrings = {
  bestFor: string;
  view: string;
  /** "View {model} details" */
  viewAria: string;
  photoPlaceholder: string;
};

/** One robot in the catalogue. Every card has the same image well and every
 *  cut-out is drawn at the same height (they are trimmed to the machine), so
 *  the grid stays even whatever shape the next robot is. `action` is the
 *  slot beside "View model": the home page puts its compare tick there. */
export function ProductCard({
  robot,
  strings,
  action,
  transitionName,
}: {
  robot: ProductCardRobot;
  strings: ProductCardStrings;
  action?: React.ReactNode;
  /** names the card for a view transition, so it can move, not jump, when
   *  the list around it changes; must be unique on the page */
  transitionName?: string;
}) {
  const viewAria = strings.viewAria.replace("{model}", robot.model);

  return (
    <article className="c-product c-ui" style={{ viewTransitionName: transitionName }}>
      {/* The picture repeats the name's link, so it is kept out of the tab
          order and the accessibility tree: one stop per card, not two. */}
      <Link
        href={robot.href}
        className="c-product-image"
        tabIndex={-1}
        aria-hidden="true"
      >
        <span className="c-model-tag">{robot.categoryLabel}</span>
        {robot.image ? (
          <Image
            src={robot.image}
            alt=""
            sizes="(min-width: 701px) 180px, 120px"
          />
        ) : (
          <span className="flex flex-col items-center gap-3 text-fog">
            <LogoMark className="h-10 w-10 opacity-25" />
            <span className="c-eyebrow">{strings.photoPlaceholder}</span>
          </span>
        )}
      </Link>
      <div className="c-product-copy">
        <h3>
          <Link href={robot.href}>{robot.model}</Link>
        </h3>
        <p className="c-kind">{robot.kind}</p>
        <p className="c-fit">
          <span>{strings.bestFor}</span> {robot.fit}
        </p>
        <p className="c-description">{robot.summary}</p>
        <div className="c-product-actions">
          <Link href={robot.href} className="c-model-link press-text" aria-label={viewAria}>
            {strings.view} <ArrowRightIcon />
          </Link>
          {action}
        </div>
      </div>
    </article>
  );
}
