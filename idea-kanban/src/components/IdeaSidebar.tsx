/**
 * IdeaSidebar Component
 * Slides in from left with animation
 * Shows 10 most recent ideas with clickable list
 * "New Idea" button opens form modal
 * Recent ideas list updates after creating
 * Can toggle collapsed/expanded
 * Sticky on desktop, full-screen on mobile
 * Includes export functionality
 */

import React, { useState } from 'react';
import clsx from 'clsx';
import { useAllIdeas } from '../hooks/useAllIdeas';
import { Idea } from '../types';
import { ExportButton } from './ExportButton';

interface IdeaSidebarProps {
  onIdeaClick?: (idea: Idea) => void;
  onNewIdeaClick?: () => void;
}

export const IdeaSidebar: React.FC<IdeaSidebarProps> = ({ onIdeaClick, onNewIdeaClick }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { data: allIdeas = [], isLoading } = useAllIdeas();

  // Get 10 most recent ideas
  const recentIdeas = allIdeas.slice(0, 10);

  return (
    <>
      {/* Sidebar Container */}
      <div
        className={clsx(
          'fixed md:sticky md:top-0 left-0 top-0 h-screen z-40',
          'bg-gray-900 border-r border-gray-800',
          'transition-all duration-300 ease-in-out',
          'md:translate-x-0',
          isCollapsed ? 'w-16' : 'w-64',
          !isCollapsed && 'shadow-xl shadow-cyan-500/5'
        )}
      >
        {/* Header */}
        <div className="h-16 px-4 border-b border-gray-800 flex items-center justify-between">
          {!isCollapsed && (
            <h2 className="text-lg font-bold text-cyan-400">Ideas</h2>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className={clsx(
              'p-2 rounded-lg hover:bg-gray-800 transition-colors duration-200',
              'text-gray-400 hover:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500'
            )}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!isCollapsed}
          >
            {isCollapsed ? '→' : '←'}
          </button>
        </div>

        {/* New Idea Button */}
        <div className={clsx('px-4 py-3', !isCollapsed && 'border-b border-gray-800')}>
          <button
            onClick={onNewIdeaClick}
            className={clsx(
              'w-full py-2 px-3 rounded-lg font-medium transition-all duration-200',
              'bg-cyan-600 text-white hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-gray-900',
              'flex items-center justify-center gap-2',
              isCollapsed && 'px-2'
            )}
            title="Create a new idea (Cmd/Ctrl + N)"
            aria-label="Create a new idea"
          >
            <span className="text-lg" aria-hidden="true">+</span>
            {!isCollapsed && 'New Idea'}
          </button>
        </div>

        {/* Recent Ideas List */}
        <div className="flex-1 overflow-y-auto">
          {!isCollapsed && (
            <div className="px-2 py-3">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-2 mb-3">
                Recent
              </p>

              {isLoading ? (
                // Loading skeleton
                <div className="space-y-2">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="h-12 bg-gray-800 rounded-lg animate-pulse" />
                  ))}
                </div>
              ) : recentIdeas.length > 0 ? (
                <div className="space-y-1">
                  {recentIdeas.map((idea) => (
                    <button
                      key={idea.id}
                      onClick={() => onIdeaClick?.(idea)}
                      className={clsx(
                        'w-full text-left px-3 py-2 rounded-lg transition-all duration-200',
                        'hover:bg-gray-800 hover:text-cyan-300',
                        'border border-transparent hover:border-cyan-500/30',
                        'text-sm text-gray-300 overflow-hidden',
                        'focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-gray-900'
                      )}
                      title={idea.title}
                      aria-label={`${idea.title} - ${idea.status}`}
                    >
                      {/* Idea title - truncated */}
                      <p className="font-medium truncate text-gray-100">{idea.title}</p>

                      {/* Idea meta - small */}
                      <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                        <span className="inline-block w-2 h-2 rounded-full bg-cyan-500/50" aria-hidden="true" />
                        {idea.status}
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="px-2 py-6 text-center">
                  <p className="text-sm text-gray-500">No ideas yet</p>
                  <p className="text-xs text-gray-600 mt-2">Click "New Idea" to get started</p>
                </div>
              )}
            </div>
          )}

          {/* Collapsed view - show icons */}
          {isCollapsed && recentIdeas.length > 0 && (
            <div className="flex flex-col items-center gap-2 py-3">
              {recentIdeas.slice(0, 5).map((idea) => (
                <button
                  key={idea.id}
                  onClick={() => onIdeaClick?.(idea)}
                  className={clsx(
                    'w-12 h-12 rounded-lg flex items-center justify-center',
                    'bg-gray-800 hover:bg-cyan-600/30 transition-all duration-200',
                    'border border-gray-700 hover:border-cyan-500',
                    'text-xs font-bold text-gray-400 hover:text-cyan-300',
                    'overflow-hidden focus:outline-none focus:ring-2 focus:ring-cyan-500'
                  )}
                  title={idea.title}
                  aria-label={idea.title}
                >
                  {idea.title.charAt(0).toUpperCase()}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer - Stats and Export */}
        {!isCollapsed && (
          <div className="border-t border-gray-800 px-4 py-3 space-y-3">
            <div className="text-xs text-gray-500 flex justify-between items-center">
              <span>{allIdeas.length} total ideas</span>
              <span className="inline-block w-2 h-2 rounded-full bg-green-500" aria-hidden="true" />
            </div>
            <ExportButton ideas={allIdeas} className="w-full text-sm" />
          </div>
        )}
      </div>

      {/* Mobile overlay - click to close sidebar */}
      {!isCollapsed && (
        <div
          className="fixed inset-0 bg-black/50 md:hidden z-30"
          onClick={() => setIsCollapsed(true)}
        />
      )}
    </>
  );
};
