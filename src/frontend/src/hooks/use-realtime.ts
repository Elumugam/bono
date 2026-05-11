/**
 * use-realtime.ts — Polling-based data refresh hook.
 * Replaces Supabase real-time subscriptions with setInterval polling.
 */

import { useCallback, useEffect, useRef } from "react";

export interface RealtimeFilter {
  column: string;
  value: string;
}

/**
 * Poll every `intervalMs` ms, calling onUpdate on each tick.
 * API-compatible with the previous Supabase subscription hook.
 */
export function useRealtimeTable(
  _table: string,
  onUpdate: () => void,
  _filter?: RealtimeFilter,
  intervalMs = 30_000,
) {
  const onUpdateRef = useRef(onUpdate);
  useEffect(() => {
    onUpdateRef.current = onUpdate;
  }, [onUpdate]);

  const handler = useCallback(() => {
    onUpdateRef.current();
  }, []);

  useEffect(() => {
    const id = setInterval(handler, intervalMs);
    return () => clearInterval(id);
  }, [handler, intervalMs]);
}
