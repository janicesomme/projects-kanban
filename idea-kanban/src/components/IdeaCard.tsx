/**
 * IdeaCard Component
 * Displays an individual idea as a draggable card on the Kanban board
 * Shows title, description, excitement level (stars), and complexity
 * Provides hover effects and visual feedback
 */

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import clsx from 'clsx';
import { Idea } from '../types';

interface IdeaCardProps {
  idea: Idea;
  onClick?: () => void;
  isLoading?: boolean;
}

/**
 * Skeleton loading state for IdeaCard
 */
const IdeaCardSkeleton: React.FC = () => (
  <div className="bg-gray-900 border border-gray-800 rounded-lg p-4 space-y-3 animate-pulse">
    <div className="h-4 bg-gray-800 rounded w-3/4" />
    <div className="space-y-2">
      <div className="h-3 bg-gray-800 rounded w-full" />
      <div className="h-3 bg-gray-800 rounded w-5/6" />
    </div>
    <div className="flex justify-between items-center pt-2">
      <div className="h-5 bg-gray-800 rounded w-16" />
      <div className="h-6 bg-gray-800 rounded-full w-12" />
    </div>
  </div>
);

/**
 * Star rating display component
 */
const StarRating: React.FC<{ level: number }> = ({ level }) => (
  <div className="flex gap-0.5">
    {[1, 2, 3, 4, 5].map((i) => (
      <span
        key={i}
        className={clsx(
          'text-sm',
          i <= level ? 'text-yellow-400' : 'text-gray-700'
        )}
      >
        ★
      </span>
    ))}
  </div>
);

/**
 * Complexity badge component
 */
const ComplexityBadge: React.FC<{ complexity: string }> = ({ complexity }) => {
  const styles = {
    quick: 'bg-green-900/30 text-green-400 border-green-700/50',
    medium: 'bg-yellow-900/30 text-yellow-400 border-yellow-700/50',
    big: 'bg-red-900/30 text-red-400 border-red-700/50',
  };

  const label = {
    quick: 'Quick',
    medium: 'Medium',
    big: 'Big',
  };

  return (
    <span
      className={clsx(
        'px-2.5 py-1 rounded-full text-xs font-medium border',
        styles[complexity as keyof typeof styles]
      )}
    >
      {label[complexity as keyof typeof label]}
    </span>
  );
n/**
 * Source icon component (US-020)
 */
const SourceIcon: React.FC<{ source: string }> = ({ source }) => {
  const icons: Record<string, string> = {
    claude: 'C',
    chatgpt: 'G',
    client: '💼',
    shower: '💡',
    other: '?',
  };
  return (
    <span
      className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gray-700 border border-gray-600 text-xs font-bold text-gray-300"
      title={source}
    >
      {icons[source] || '?'}
    </span>
  );
};

};

/**
 * Tool icons display
 */
const ToolIcons: React.FC<{ tools: string[] }> = ({ tools }) => {
  if (!tools || tools.length === 0) return null;

  const toolEmojis: Record<string, string> = {
    n8n: '🔄',
    supabase: '🐘',
    claude_api: '🤖',
    lovable: '💕',
    other: '🔧',
  };

  return (
    <div className="flex gap-1.5 flex-wrap">
      {tools.slice(0, 3).map((tool) => (
        <span
          key={tool}
          className="text-sm"
          title={tool}
        >
          {toolEmojis[tool] || toolEmojis.other}
        </span>
      ))}
      {tools.length > 3 && (
        <span className="text-xs text-gray-500">+{tools.length - 3}</span>
      )}
    </div>
  );
};

/**
 * Main IdeaCard component
 */
export const IdeaCard: React.FC<IdeaCardProps> = ({
  idea,
  onClick,
  isLoading = false,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: idea.id });

  if (isLoading) {
    return <IdeaCardSkeleton />;
  }

  const toolNames = idea.idea_tools?.map((t) => t.tool) || [];

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onClick}
      className={clsx(
        'bg-gray-900 border border-gray-800 rounded-lg p-4 cursor-grab',
        'hover:border-cyan-500/50 hover:shadow-lg hover:shadow-cyan-500/10',
        'transition-all duration-200',
        'active:cursor-grabbing',
        isDragging && 'opacity-50 shadow-lg shadow-cyan-500/20'
      )}
    >
      {/* Title */}
      <h3 className="text-white font-semibold text-sm mb-2 line-clamp-2 hover:text-cyan-300 transition-colors">
        {idea.title}
      </h3>

      {/* Description */}
      <p className="text-gray-400 text-xs mb-3 line-clamp-2">
        {idea.description}
      </p>

      {/* Metadata row */}
      <div className="flex justify-between items-start gap-2 mb-3">
        <StarRating level={idea.excitement_level} />
        <ComplexityBadge complexity={idea.complexity} />
      </div>

      {/* Tools and source (US-020) */}
      <div className="flex justify-between items-center pt-2 border-t border-gray-800">
        <ToolIcons tools={toolNames} />
        <SourceIcon source={idea.source} />
      </div>
    </div>
  );
};
