"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getCatalogCategories,
  type CatalogCategory,
} from "./catalog-client";

export function useCatalogCategories() {
  const [categories, setCategories] = useState<CatalogCategory[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [settledAttempt, setSettledAttempt] = useState(-1);
  const isLoading = settledAttempt !== attempt;

  useEffect(() => {
    let active = true;
    getCatalogCategories(attempt > 0)
      .then((result) => {
        if (active) {
          setCategories(result);
          setError(null);
        }
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(
            reason instanceof Error
              ? reason.message
              : "Categories could not be loaded.",
          );
        }
      })
      .finally(() => {
        if (active) setSettledAttempt(attempt);
      });

    return () => {
      active = false;
    };
  }, [attempt]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  return { categories, isLoading, error, retry };
}
