/**
 * useIdeasByStatus Hook
 * Filters ideas by status column with full relationships populated
 * Uses React Query for caching
 * Query key: ['ideas-by-status', status]
 */

import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { IdeaStatus, IdeaWithRelations } from '../types';

/**
 * Fetch ideas filtered by status
 * @param status - The idea status to filter by (spark, exploring, designing, etc.)
 * @returns Array of ideas matching the status with relations populated
 */
const fetchIdeasByStatus = async (status: IdeaStatus): Promise<IdeaWithRelations[]> => {
  // CRITICAL: Status validation - must be one of the valid enum values
  const validStatuses: IdeaStatus[] = ['spark', 'exploring', 'designing', 'building', 'testing', 'live', 'archived'];
  if (!validStatuses.includes(status)) {
    throw new Error(`Invalid status: ${status}. Must be one of: ${validStatuses.join(', ')}`);
  }

  const { data, error } = await supabase
    .from('ideas')
    .select(`
      *,
      idea_tags(id, idea_id, tag, created_at),
      idea_tools(id, idea_id, tool, created_at),
      idea_links(id, idea_id_from, idea_id_to, link_type, created_at)
    `)
    .eq('status', status)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch ideas by status ${status}: ${error.message}`);
  }

  return (data || []) as IdeaWithRelations[];
};

/**
 * React Hook: useIdeasByStatus
 * Returns ideas filtered by status with loading/error states
 *
 * Usage:
 * ```
 * const { data: sparkIdeas, isLoading } = useIdeasByStatus('spark');
 * const { data: exploringIdeas } = useIdeasByStatus('exploring');
 * // Use for populating Kanban columns
 * ```
 *
 * @param status - The idea status to filter by
 * @returns Query result with ideas array, loading state, and error state
 */
export const useIdeasByStatus = (status: IdeaStatus) => {
  return useQuery({
    queryKey: ['ideas-by-status', status],
    queryFn: () => fetchIdeasByStatus(status),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000,
    // Disable automatic refetching - status queries are cheap since we have all-ideas cached
    enabled: true,
  });
};
