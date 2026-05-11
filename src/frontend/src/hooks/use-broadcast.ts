/**
 * use-broadcast.ts — Hook to listen lawyers sync & invalidate queries
 */

import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { listenLawyersSync } from '../lib/local-sync';
import type { Lawyer } from '../types';

export function useBroadcastLawyers() {
  const queryClient = useQueryClient();
  
  useEffect(() => {
    return listenLawyersSync((lawyers) => {
      // Invalidate lawyers queries on sync
      queryClient.invalidateQueries({ queryKey: ['lawyers'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      
      // Optional: set optimistic data
      queryClient.setQueryData(['lawyers'], lawyers);
    });
  }, [queryClient]);
}
