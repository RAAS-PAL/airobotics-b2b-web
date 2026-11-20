"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { RobotCategory } from "@/lib/robots";

export type CatalogueCategory = "all" | RobotCategory;

type CatalogueState = {
  category: CatalogueCategory;
  query: string;
  /** Picking a cleaning job clears the search: the two never narrow the list
   *  together, so a visitor is never left wondering why it is empty. */
  chooseCategory: (category: CatalogueCategory) => void;
  /** Typing searches every robot, whatever job was picked before. */
  search: (query: string) => void;
};

const CatalogueContext = createContext<CatalogueState | null>(null);

/** What the catalogue is showing. It lives in the layout because the search
 *  box is in the site header and the list is on the home page: a search typed
 *  on any other page is still there when the visitor lands on the list. */
export function CatalogueProvider({ children }: { children: React.ReactNode }) {
  const [category, setCategory] = useState<CatalogueCategory>("all");
  const [query, setQuery] = useState("");

  const chooseCategory = useCallback((next: CatalogueCategory) => {
    setCategory(next);
    setQuery("");
  }, []);
  const search = useCallback((next: string) => {
    setQuery(next);
    setCategory("all");
  }, []);

  const value = useMemo(
    () => ({ category, query, chooseCategory, search }),
    [category, query, chooseCategory, search]
  );
  return <CatalogueContext value={value}>{children}</CatalogueContext>;
}

export function useCatalogue() {
  const state = useContext(CatalogueContext);
  if (!state) throw new Error("useCatalogue needs a CatalogueProvider above it");
  return state;
}
