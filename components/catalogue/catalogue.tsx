"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  ProductCard,
  type ProductCardRobot,
  type ProductCardStrings,
} from "@/components/product-card";
import { useCatalogue, type CatalogueCategory } from "./context";

export type CatalogueRobot = ProductCardRobot & {
  category: Exclude<CatalogueCategory, "all">;
  /** everything the search matches, lower-cased on the server */
  haystack: string;
};

export type CatalogueStrings = {
  listHeading: string;
  compareSelected: string;
  filtersLabel: string;
  countOne: string;
  countOther: string;
  compare: string;
  /** "Compare {model}" */
  compareAria: string;
  emptyText: string;
  emptyReset: string;
  cmpHeading: string;
  cmpNone: string;
  cmpOne: string;
  /** "Comparing {a} and {b}." */
  cmpTwo: string;
  cmpClear: string;
  cmpTableLabel: string;
  cmpCol: string;
  cmpRowKind: string;
  cmpRowFit: string;
  cmpRowWhat: string;
  card: ProductCardStrings;
};

/** How many robots can stand side by side in the comparison. */
const COMPARE_LIMIT = 2;

/** The list of robots, the cleaning-job filters above it and the two-robot
 *  comparison below it. What is shown comes from the shared catalogue state,
 *  so the header's search box and the job list beside the hero drive it too. */
export function Catalogue({
  robots,
  categories,
  strings,
}: {
  robots: CatalogueRobot[];
  categories: { id: CatalogueCategory; label: string }[];
  strings: CatalogueStrings;
}) {
  const { category, query, chooseCategory, search } = useCatalogue();
  const [compared, setCompared] = useState<string[]>([]);
  const filtersRef = useRef<HTMLDivElement>(null);

  /* A job picked from the buttons: the cards that stay slide to their new
     places. flushSync so the browser's snapshot of "after" is the filtered
     list. Skipped where unsupported or when less motion is asked for. */
  const pick = (next: CatalogueCategory) => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still || !("startViewTransition" in document)) {
      chooseCategory(next);
      return;
    }
    document.startViewTransition(() => flushSync(() => chooseCategory(next)));
  };

  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const visible = robots.filter(
    (robot) =>
      (category === "all" || robot.category === category) &&
      terms.every((term) => robot.haystack.includes(term))
  );
  const count = (visible.length === 1 ? strings.countOne : strings.countOther).replace(
    "{count}",
    String(visible.length)
  );

  // in the order they were ticked, so the first choice stays in the first column
  const selected = compared
    .map((slug) => robots.find((robot) => robot.slug === slug))
    .filter((robot) => robot !== undefined);
  const full = selected.length >= COMPARE_LIMIT;
  const status =
    selected.length === 2
      ? strings.cmpTwo.replace("{a}", selected[0].model).replace("{b}", selected[1].model)
      : selected.length === 1
        ? strings.cmpOne
        : strings.cmpNone;

  return (
    <>
      <section className="c-section c-ui" id="catalogue" aria-labelledby="catalogue-title">
        <div className="c-section-heading">
          <h2 className="c-h2" id="catalogue-title">
            {strings.listHeading}
          </h2>
          <a
            href="#comparison"
            className={`press btn ${full ? "btn-primary" : "btn-secondary"}`}
          >
            {strings.compareSelected}{" "}
            <span className="tabular-nums">({selected.length})</span>
          </a>
        </div>

        <div
          ref={filtersRef}
          className="c-filters"
          role="group"
          aria-label={strings.filtersLabel}
        >
          {categories.map((item) => (
            <button
              key={item.id}
              type="button"
              className="press"
              aria-pressed={category === item.id}
              onClick={() => pick(item.id)}
            >
              {item.label}
            </button>
          ))}
          <p className="c-count" role="status">
            {count}
          </p>
        </div>

        <div className="c-products">
          {visible.map((robot) => {
            const checked = compared.includes(robot.slug);
            return (
              <ProductCard
                key={robot.slug}
                robot={robot}
                strings={strings.card}
                transitionName={`card-${robot.slug}`}
                action={
                  <label className="c-compare-check">
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={full && !checked}
                      aria-label={strings.compareAria.replace("{model}", robot.model)}
                      onChange={(event) =>
                        setCompared((list) =>
                          event.target.checked
                            ? [...list, robot.slug].slice(0, COMPARE_LIMIT)
                            : list.filter((slug) => slug !== robot.slug)
                        )
                      }
                    />{" "}
                    {strings.compare}
                  </label>
                }
              />
            );
          })}
        </div>

        {visible.length === 0 && (
          <div className="c-panel c-empty">
            <p>{strings.emptyText}</p>
            <button
              type="button"
              className="press btn btn-secondary"
              onClick={() => {
                search("");
                // the button is about to go: put the visitor back in the search box
                document.querySelector<HTMLInputElement>(".c-search input")?.focus();
              }}
            >
              {strings.emptyReset}
            </button>
          </div>
        )}
      </section>

      <section className="c-section c-ui" id="comparison" aria-labelledby="comparison-title">
        <div className="c-section-heading">
          <h2 className="c-h2" id="comparison-title">
            {strings.cmpHeading}
          </h2>
        </div>
        <div className="c-panel c-compare">
          <p className="c-compare-note" role="status">
            {status}
          </p>
          {selected.length > 0 && (
            <button
              type="button"
              className="c-compare-clear press-text"
              onClick={() => {
                setCompared([]);
                // the button is about to go: hand focus back to the filters
                filtersRef.current
                  ?.querySelector<HTMLButtonElement>('button[aria-pressed="true"]')
                  ?.focus();
              }}
            >
              {strings.cmpClear}
            </button>
          )}
          {selected.length === COMPARE_LIMIT && (
            <table aria-label={strings.cmpTableLabel}>
              <thead>
                <tr>
                  <th scope="col">{strings.cmpCol}</th>
                  {selected.map((robot) => (
                    <th key={robot.slug} scope="col">
                      <Link href={robot.href}>{robot.model}</Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(
                  [
                    [strings.cmpRowKind, "kind"],
                    [strings.cmpRowFit, "fit"],
                    [strings.cmpRowWhat, "summary"],
                  ] as const
                ).map(([label, field]) => (
                  <tr key={field}>
                    <th scope="row">{label}</th>
                    {selected.map((robot) => (
                      <td key={robot.slug}>{robot[field]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </>
  );
}
