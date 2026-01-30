/**
 * IdeaDetailView Component
 * Modal/drawer component that opens on card click
 * Displays all idea fields with edit mode
 * Shows related ideas from idea_links
 * Tag management with add/remove functionality
 */

import React, { useState } from 'react';
import clsx from 'clsx';
import { Idea } from '../types';
import { useIdeaMutations } from '../hooks/useIdeaMutations';
import { useAllIdeas } from '../hooks/useAllIdeas';
import { useToast } from './Toast';
import { IdeaForm } from './IdeaForm';

interface IdeaDetailViewProps {
  idea: Idea | null;
  isOpen: boolean;
  onClose: () => void;
  onRelatedIdeaClick?: (idea: Idea) => void;
}

const StarRating: React.FC<{ level: number }> = ({ level }) => (
  <div className="flex gap-0.5">
    {[1, 2, 3, 4, 5].map((i) => (
      <span
        key={i}
        className={clsx(
          'text-lg',
          i <= level ? 'text-yellow-400' : 'text-gray-700'
        )}
      >
        ★
      </span>
    ))}
  </div>
);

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
        'px-3 py-1 rounded-full text-xs font-medium border',
        styles[complexity as keyof typeof styles]
      )}
    >
      {label[complexity as keyof typeof label]}
    </span>
  );
};

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const colors: Record<string, string> = {
    spark: 'bg-purple-900/30 text-purple-300 border-purple-700/50',
    exploring: 'bg-blue-900/30 text-blue-300 border-blue-700/50',
    designing: 'bg-cyan-900/30 text-cyan-300 border-cyan-700/50',
    building: 'bg-orange-900/30 text-orange-300 border-orange-700/50',
    testing: 'bg-pink-900/30 text-pink-300 border-pink-700/50',
    live: 'bg-green-900/30 text-green-300 border-green-700/50',
    archived: 'bg-gray-900/30 text-gray-300 border-gray-700/50',
  };

  return (
    <span
      className={clsx(
        'px-3 py-1 rounded-full text-xs font-medium border uppercase tracking-wide',
        colors[status] || colors.spark
      )}
    >
      {status}
    </span>
  );
};

const TagInput: React.FC<{
  ideaId: string;
  currentTags: string[];
  allTags: string[];
  onTagAdded: () => void;
}> = ({ ideaId, currentTags, allTags, onTagAdded }) => {
  const [input, setInput] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const { addTagToIdea, removeTagFromIdea } = useIdeaMutations();
  const { addToast } = useToast();

  const suggestions = allTags.filter(
    (tag) => !currentTags.includes(tag) && tag.toLowerCase().includes(input.toLowerCase())
  );

  const handleAddTag = async (tag: string) => {
    if (!tag.trim()) {
      addToast('Tag cannot be empty', 'error');
      return;
    }

    try {
      await addTagToIdea.mutateAsync({ ideaId, tag: tag.trim() });
      setInput('');
      setShowSuggestions(false);
      onTagAdded();
      addToast('Tag added', 'success');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to add tag';
      addToast(message, 'error');
    }
  };

  const handleRemoveTag = async (tag: string) => {
    try {
      await removeTagFromIdea.mutateAsync({ ideaId, tag });
      onTagAdded();
      addToast('Tag removed', 'success');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to remove tag';
      addToast(message, 'error');
    }
  };

  return (
    <div className="space-y-3">
      {/* Current Tags */}
      {currentTags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {currentTags.map((tag) => (
            <div
              key={tag}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-500/50 text-cyan-300 text-sm"
            >
              {tag}
              <button
                onClick={() => handleRemoveTag(tag)}
                className="text-cyan-400 hover:text-cyan-200 transition-colors"
                title="Remove tag"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Tag Input */}
      <div className="relative">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setShowSuggestions(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && input.trim()) {
                e.preventDefault();
                handleAddTag(input);
              }
            }}
            placeholder="Add tag..."
            className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-600 text-sm focus:outline-none focus:border-cyan-500"
          />
          <button
            onClick={() => handleAddTag(input)}
            disabled={!input.trim()}
            className="px-3 py-2 bg-cyan-600 text-white rounded-lg text-sm font-medium hover:bg-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Add
          </button>
        </div>

        {/* Suggestions */}
        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-gray-800 border border-gray-700 rounded-lg shadow-lg z-10">
            {suggestions.map((tag) => (
              <button
                key={tag}
                onClick={() => handleAddTag(tag)}
                className="w-full text-left px-3 py-2 hover:bg-gray-700 text-sm text-gray-300 border-b border-gray-700 last:border-b-0 transition-colors"
              >
                {tag}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const IdeaDetailView: React.FC<IdeaDetailViewProps> = ({
  idea,
  isOpen,
  onClose,
  onRelatedIdeaClick,
}) => {
  const [isEditMode, setIsEditMode] = useState(false);
  const { data: allIdeas = [] } = useAllIdeas();
  const { addToast } = useToast();

  // Handle Escape key to close detail view
  React.useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!idea) return null;

  // Get all unique tags from all ideas for suggestions
  const allTags = Array.from(
    new Set(allIdeas.flatMap((i) => i.idea_tags?.map((t) => t.tag) || []))
  );

  // Get related ideas from idea_links
  const relatedIdeas = (idea.idea_links || [])
    .map((link) => allIdeas.find((i) => i.id === link.idea_id_to))
    .filter((i): i is Idea => i !== undefined);

  const toolEmojis: Record<string, string> = {
    n8n: '🔄',
    supabase: '🐘',
    claude_api: '🤖',
    lovable: '💕',
    other: '🔧',
  };

  return (
    <>
      {/* Modal Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 transition-opacity duration-200"
          onClick={onClose}
          role="presentation"
          aria-hidden="true"
        />
      )}

      {/* Modal Container */}
      <div
        className={clsx(
          'fixed right-0 top-0 h-screen w-full md:w-96 bg-gray-900 z-50',
          'transform transition-transform duration-300 ease-in-out',
          'overflow-y-auto border-l border-gray-800',
          isOpen ? 'translate-x-0' : 'translate-x-full'
        )}
        role="dialog"
        aria-modal="true"
        aria-labelledby="idea-detail-title"
      >
        {isOpen && (
          <>
            {/* Header */}
            <div className="sticky top-0 bg-gray-900 border-b border-gray-800 px-6 py-4 flex items-center justify-between">
              <h2 id="idea-detail-title" className="text-lg font-bold text-white truncate">
                {isEditMode ? 'Edit Idea' : idea.title}
              </h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-800 rounded-lg transition-colors text-gray-400 hover:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-gray-900"
                aria-label="Close detail view"
                title="Close detail view (Esc)"
              >
                ✕
              </button>
            </div>

            {/* Content */}
            <div className="px-6 py-6">
              {isEditMode ? (
                // Edit Mode - Form
                <IdeaForm
                  idea={idea}
                  onSuccess={() => {
                    setIsEditMode(false);
                    addToast('Idea updated', 'success');
                  }}
                  onCancel={() => setIsEditMode(false)}
                />
              ) : (
                // View Mode - Display
                <div className="space-y-6">
                  {/* Status */}
                  <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                      Status
                    </p>
                    <StatusBadge status={idea.status} />
                  </div>

                  {/* Description */}
                  <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                      Description
                    </p>
                    <p className="text-sm text-gray-300 leading-relaxed">{idea.description}</p>
                  </div>

                  {/* Metadata Grid */}
                  <div className="grid grid-cols-2 gap-4">
                    {/* Excitement Level */}
                    <div>
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                        Excitement
                      </p>
                      <StarRating level={idea.excitement_level} />
                    </div>

                    {/* Complexity */}
                    <div>
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                        Complexity
                      </p>
                      <ComplexityBadge complexity={idea.complexity} />
                    </div>

                    {/* Source */}
                    <div>
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                        Source
                      </p>
                      <p className="text-sm text-gray-300 capitalize">{idea.source}</p>
                    </div>

                    {/* Diagram Type */}
                    <div>
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                        Diagram
                      </p>
                      <p className="text-sm text-gray-300 capitalize">{idea.diagram_type}</p>
                    </div>
                  </div>

                  {/* Problem & Beneficiary */}
                  {(idea.problem || idea.beneficiary) && (
                    <div className="space-y-3">
                      {idea.problem && (
                        <div>
                          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                            Problem
                          </p>
                          <p className="text-sm text-gray-300">{idea.problem}</p>
                        </div>
                      )}
                      {idea.beneficiary && (
                        <div>
                          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                            Beneficiary
                          </p>
                          <p className="text-sm text-gray-300">{idea.beneficiary}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Tools */}
                  {idea.idea_tools && idea.idea_tools.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                        Tools
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {idea.idea_tools.map((tool) => (
                          <div
                            key={tool.id}
                            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-500/50 text-cyan-300 text-sm"
                          >
                            <span>{toolEmojis[tool.tool] || '🔧'}</span>
                            {tool.tool.replace(/_/g, ' ')}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Tags */}
                  <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                      Tags
                    </p>
                    <TagInput
                      ideaId={idea.id}
                      currentTags={idea.idea_tags?.map((t) => t.tag) || []}
                      allTags={allTags}
                      onTagAdded={() => {
                        // Trigger refresh by invalidating queries (handled by mutations)
                      }}
                    />
                  </div>

                  {/* Related Ideas */}
                  {relatedIdeas.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                        Related Ideas
                      </p>
                      <div className="space-y-2">
                        {relatedIdeas.map((related) => (
                          <button
                            key={related.id}
                            onClick={() => onRelatedIdeaClick?.(related)}
                            className="w-full text-left px-3 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-cyan-500/50 transition-all duration-200"
                          >
                            <p className="text-sm font-medium text-cyan-300 truncate">
                              {related.title}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">{related.status}</p>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Created Date */}
                  <div className="pt-4 border-t border-gray-800">
                    <p className="text-xs text-gray-600">
                      Created {new Date(idea.created_at).toLocaleDateString()}
                    </p>
                    {idea.updated_at !== idea.created_at && (
                      <p className="text-xs text-gray-600">
                        Updated {new Date(idea.updated_at).toLocaleDateString()}
                      </p>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-4 border-t border-gray-800">
                    <button
                      onClick={() => setIsEditMode(true)}
                      className="flex-1 px-3 py-2 rounded-lg bg-cyan-600 text-white font-medium hover:bg-cyan-700 transition-colors text-sm"
                    >
                      Edit
                    </button>
                    <button
                      className="flex-1 px-3 py-2 rounded-lg bg-gray-800 text-gray-300 font-medium hover:bg-gray-700 transition-colors text-sm"
                      title="Feature coming soon"
                    >
                      Promote →
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
};
