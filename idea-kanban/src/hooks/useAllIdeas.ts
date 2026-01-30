/**
 * useAllIdeas Hook
 * Fetches all ideas with full relationships populated (tags, tools, links)
 * Uses React Query for caching and automatic refetching
 * CRITICAL: Invalidate 'all-ideas' query key after mutations
 */

import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { IdeaWithRelations } from '../types';

/**
 * Fetch all ideas with relations
 * Query key: ['all-ideas']
 * Caching: 5 minutes default stale time
 *
 * CRITICAL: This query must include all relations needed by components:
 * - idea_tags: for tag display and filtering
 * - idea_tools: for tool display and filtering
 * - idea_links: for relationship visualization
 */
const fetchAllIdeas = async (): Promise<IdeaWithRelations[]> => {
  const { data, error } = await supabase
    .from('ideas')
    .select(`
      *,
      idea_tags(id, idea_id, tag, created_at),
      idea_tools(id, idea_id, tool, created_at),
      idea_links(id, idea_id_from, idea_id_to, link_type, created_at)
    `)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch ideas: ${error.message}`);
  }

  // TypeScript type assertion - Supabase client returns correct structure
  return (data || []) as IdeaWithRelations[];
};

/**
 * React Hook: useAllIdeas
 * Returns all ideas with loading/error states
 *
 * Usage:
 * ```
 * const { data: ideas, isLoading, error } = useAllIdeas();
 * if (isLoading) return <LoadingSpinner />;
 * if (error) return <ErrorMessage error={error} />;
 * return ideas.map(idea => <IdeaCard key={idea.id} idea={idea} />);
 * ```
 */
export const useAllIdeas = () => {
  return useQuery({
    queryKey: ['all-ideas'],
    queryFn: fetchAllIdeas,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // Garbage collect after 10 minutes (formerly cacheTime)
  });
};
