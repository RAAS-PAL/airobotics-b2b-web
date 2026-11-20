"use client";

import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons";
import { useCatalogue, type CatalogueCategory } from "./context";

/** The cleaning-job list beside the hero. Picking a job filters the list
 *  below and takes the visitor to it. */
export function CategoryRail({
  label,
  heading,
  categories,
  compareHref,
  compareLabel,
}: {
  label: string;
  heading: string;
  categories: { id: CatalogueCategory; label: string; count: number }[];
  compareHref: string;
  compareLabel: string;
}) {
  const { category, chooseCategory } = useCatalogue();

  return (
    <aside className="c-rail" aria-label={label}>
      <p className="c-eyebrow">{heading}</p>
      {categories.map((item) => (
        <button
          key={item.id}
          type="button"
          className="press"
          aria-pressed={category === item.id}
          onClick={() => {
            chooseCategory(item.id);
            document.getElementById("catalogue")?.scrollIntoView();
          }}
        >
          {item.label} <small>{String(item.count).padStart(2, "0")}</small>
        </button>
      ))}
      <Link href={compareHref} className="press-text">
        {compareLabel} <ArrowRightIcon />
      </Link>
    </aside>
  );
}

/** A link down to the list that also picks which cleaning job it shows. */
export function CategoryLink({
  category,
  className,
  children,
}: {
  category: CatalogueCategory;
  className?: string;
  children: React.ReactNode;
}) {
  const { chooseCategory } = useCatalogue();
  return (
    <a href="#catalogue" className={className} onClick={() => chooseCategory(category)}>
      {children}
    </a>
  );
}
