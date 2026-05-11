/**
 * optimistic-utils.ts — Helpers for optimistic UI updates with rollback.
 * Pattern: update UI immediately → sync with Supabase → revert on failure.
 */

import type { QueryClient } from "@tanstack/react-query";

export interface OptimisticHelper<T> {
  /** Snapshot of the React Query cache before the optimistic update */
  snapshot: T | undefined;
  /** Restores the cache to the snapshot value on error */
  rollback: () => void;
}

/**
 * createOptimisticHelper captures the current React Query cache for a given
 * queryKey and returns a rollback function that restores it.
 *
 * Usage inside a mutation's `onMutate`:
 * ```ts
 * const { snapshot, rollback } = createOptimisticHelper<Item[]>(queryClient, ['items']);
 * queryClient.setQueryData(['items'], (old) => optimisticallyUpdated(old));
 * return { rollback };
 * ```
 * Then in `onError`: `context.rollback()`
 */
export function createOptimisticHelper<T>(
  queryClient: QueryClient,
  queryKey: unknown[],
): OptimisticHelper<T> {
  // Cancel any in-flight refetches so they don't overwrite our optimistic update
  queryClient.cancelQueries({ queryKey });

  const snapshot = queryClient.getQueryData<T>(queryKey);

  const rollback = () => {
    queryClient.setQueryData(queryKey, snapshot);
  };

  return { snapshot, rollback };
}
