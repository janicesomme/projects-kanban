/**
 * KanbanBoard Component
 * Main Kanban board layout with 7 columns: Spark, Exploring, Designing, Building, Testing, Live, Archived
 * Implements drag-and-drop functionality using @dnd-kit
 * Responsive flexbox layout with dark theme and neon borders
 */

import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { useSortable } from '@dnd-kit/sortable';
import { useQueryClient } from '@tanstack/react-query';
import clsx from 'clsx';
import { useState } from 'react';
import { useAllIdeas } from '../hooks/useAllIdeas';
import { useIdeaMutations } from '../hooks/useIdeaMutations';
import { IdeaStatus } from '../types';
import { IdeaCard } from './IdeaCard';

const STATUSES: { status: IdeaStatus; label: string; color: string }[] = [
  { status: 'spark', label: 'Spark', color: 'border-cyan-500' },
  { status: 'exploring', label: 'Exploring', color: 'border-purple-500' },
  { status: 'designing', label: 'Designing', color: 'border-teal-500' },
  { status: 'building', label: 'Building', color: 'border-cyan-500' },
  { status: 'testing', label: 'Testing', color: 'border-purple-500' },
  { status: 'live', label: 'Live', color: 'border-teal-500' },
  { status: 'archived', label: 'Archived', color: 'border-gray-700' },
];

/**
 * Empty column placeholder
 */
const EmptyColumnPlaceholder: React.FC<{ status: string }> = ({ status }) => (
  <div className="flex flex-col items-center justify-center py-12 text-center">
    <div className="text-4xl mb-2">📭</div>
    <p className="text-gray-500 text-sm">No ideas in {status} yet</p>
    <p className="text-gray-700 text-xs mt-1">Drag ideas here to move them</p>
  </div>
);

/**
 * Column component for a single status
 */
interface KanbanColumnProps {
  status: IdeaStatus;
  label: string;
  color: string;
  ideas: any[];
  isLoading: boolean;
  isDragOver?: boolean;
  onCardClick: (ideaId: string) => void;
}

const KanbanColumn: React.FC<KanbanColumnProps> = ({
  status,
  label,
  color,
  ideas,
  isLoading,
  isDragOver = false,
  onCardClick,
}) => {
  const ideaIds = ideas.map((idea) => idea.id);
  const { setNodeRef, isOver } = useSortable({ id: status });

  return (
    <div
      ref={setNodeRef}
      className={clsx(
        'flex-1 min-w-[300px] max-w-[380px]',
        'bg-gray-950 border-2 rounded-lg p-4',
        'overflow-hidden flex flex-col',
        'transition-all duration-200',
        isOver && 'border-cyan-400 shadow-lg shadow-cyan-500/20'
      )}
    >
      {/* Column header */}
      <div
        className={clsx(
          'flex items-center justify-between mb-4 pb-3',
          'border-b border-gray-800'
        )}
      >
        <h2
          className={clsx(
            'text-lg font-bold flex items-center gap-2',
            color.replace('border-', 'text-')
          )}
        >
          <span className="text-2xl">
            {status === 'spark' && '✨'}
            {status === 'exploring' && '🔍'}
            {status === 'designing' && '🎨'}
            {status === 'building' && '🔨'}
            {status === 'testing' && '🧪'}
            {status === 'live' && '🚀'}
            {status === 'archived' && '📦'}
          </span>
          {label}
        </h2>
        <span className={clsx(
          'text-xs font-medium px-2.5 py-1 rounded-full',
          'bg-gray-900 text-gray-400',
          isOver && 'text-cyan-400 bg-cyan-900/20'
        )}>
          {ideas.length}
        </span>
      </div>

      {/* Column content */}
      <div className={clsx(
        color,
        'flex-1 rounded border-2 border-dashed p-3 mb-2',
        'transition-colors duration-200',
        isOver && 'border-cyan-400/50 bg-cyan-950/10'
      )}>
        <SortableContext
          items={ideaIds}
          strategy={verticalListSortingStrategy}
        >
          {isLoading ? (
            <>
              <IdeaCard idea={{} as any} isLoading />
              <div className="h-3" />
              <IdeaCard idea={{} as any} isLoading />
            </>
          ) : ideas.length === 0 ? (
            <EmptyColumnPlaceholder status={label} />
          ) : (
            <div className="space-y-3">
              {ideas.map((idea) => (
                <IdeaCard
                  key={idea.id}
                  idea={idea}
                  onClick={() => onCardClick(idea.id)}
                />
              ))}
            </div>
          )}
        </SortableContext>
      </div>
    </div>
  );
};

/**
 * Main KanbanBoard component
 */
interface KanbanBoardProps {
  onIdeaClick?: (idea: any) => void;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({ onIdeaClick }) => {
  const { data: allIdeas = [], isLoading } = useAllIdeas();
  const { updateIdeaStatus } = useIdeaMutations();
  const queryClient = useQueryClient();
  const [optimisticUpdates, setOptimisticUpdates] = useState<
    Record<string, IdeaStatus>
  >({});
  const [draggedCardId, setDraggedCardId] = useState<string | null>(null);

  // Configure drag sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      distance: 8,
    })
  );

  /**
   * Get the display ideas with optimistic updates applied
   */
  const getDisplayIdeas = (status: IdeaStatus) => {
    // Start with all ideas in this status
    let statusIdeas = allIdeas.filter((idea) => {
      const optimisticStatus = optimisticUpdates[idea.id];
      return optimisticStatus ? optimisticStatus === status : idea.status === status;
    });

    return statusIdeas;
  };

  /**
   * Handle drag end event
   */
  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setDraggedCardId(null);

    if (!over) {
      return;
    }

    // Find the idea being dragged
    const draggedIdea = allIdeas.find((idea) => idea.id === active.id);
    if (!draggedIdea) {
      return;
    }

    // Determine the target status
    // The over.id can be either a column status ID or another idea's ID
    let targetStatus: IdeaStatus | undefined;

    // Check if the over element is a column (status)
    if (STATUSES.some((s) => s.status === over.id)) {
      targetStatus = over.id as IdeaStatus;
    } else {
      // Check if the over element is an idea in another column
      const overIdea = allIdeas.find((idea) => idea.id === over.id);
      if (overIdea) {
        targetStatus = overIdea.status;
      }
    }

    if (!targetStatus || draggedIdea.status === targetStatus) {
      return;
    }

    try {
      // Optimistic UI update
      setOptimisticUpdates((prev) => ({
        ...prev,
        [draggedIdea.id]: targetStatus,
      }));

      // Call the mutation
      await updateIdeaStatus.mutateAsync({
        id: draggedIdea.id,
        newStatus: targetStatus,
      });

      // Clear optimistic update on success
      setOptimisticUpdates((prev) => {
        const updated = { ...prev };
        delete updated[draggedIdea.id];
        return updated;
      });
    } catch (error) {
      // Revert optimistic update on error
      setOptimisticUpdates((prev) => {
        const updated = { ...prev };
        delete updated[draggedIdea.id];
        return updated;
      });
      console.error('Failed to update idea status:', error);
    }
  };

  /**
   * Handle drag start
   */
  const handleDragStart = (event: any) => {
    setDraggedCardId(event.active.id);
  };

  /**
   * Handle card click - opens detail view
   */
  const handleCardClick = (ideaId: string) => {
    const idea = allIdeas.find((i) => i.id === ideaId);
    if (idea) {
      onIdeaClick?.(idea);
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragEnd={handleDragEnd}
      onDragStart={handleDragStart}
    >
      {/* Main board container */}
      <div className="min-h-screen bg-gray-950 p-6">
        {/* Header */}
        <div className="mb-8 max-w-full">
          <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
            <span>💡</span>
            Idea Kanban Board
          </h1>
          <p className="text-gray-400 text-sm">
            Drag and drop cards across columns to move ideas through the workflow
          </p>
        </div>

        {/* Columns container with smooth scrolling */}
        <div className="overflow-x-auto pb-6">
          <div className="flex gap-4 min-w-max">
            {STATUSES.map(({ status, label, color }) => (
              <KanbanColumn
                key={status}
                status={status}
                label={label}
                color={color}
                ideas={getDisplayIdeas(status)}
                isLoading={isLoading}
                onCardClick={handleCardClick}
              />
            ))}
          </div>
        </div>

        {/* Status indicator */}
        {isLoading && (
          <div className="fixed bottom-4 right-4 bg-cyan-900/20 border border-cyan-500/50 rounded-lg px-4 py-2">
            <p className="text-cyan-300 text-sm flex items-center gap-2">
              <span className="animate-spin">⏳</span>
              Loading ideas...
            </p>
          </div>
        )}
      </div>

      {/* Drag overlay for visual feedback */}
      <DragOverlay>
        {draggedCardId ? (
          <div className="bg-gray-900 border-2 border-cyan-400 rounded-lg p-4 shadow-2xl shadow-cyan-500/60 cursor-grabbing max-w-xs">
            <p className="text-white text-sm font-semibold">
              {allIdeas.find((idea) => idea.id === draggedCardId)?.title ||
                'Moving...'}
            </p>
            <p className="text-gray-400 text-xs mt-1">Release to drop</p>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};
