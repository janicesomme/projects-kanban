/**
 * useKeyboardShortcuts Hook
 * Provides keyboard shortcuts for the application:
 * - Cmd/Ctrl + K: Open search/discovery
 * - Cmd/Ctrl + N: New idea form
 * - Escape: Close modals/detail view
 * - Tab: Navigate between form fields (native browser behavior)
 *
 * All shortcuts follow OS conventions and work cross-platform.
 */

import { useEffect } from 'react';

interface KeyboardShortcutsConfig {
  onSearchOpen?: () => void;
  onNewIdeaOpen?: () => void;
  onEscapePress?: () => void;
}

export const useKeyboardShortcuts = (config: KeyboardShortcutsConfig) => {
  const { onSearchOpen, onNewIdeaOpen, onEscapePress } = config;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Don't handle shortcuts if user is typing in an input or textarea
      // and it's not a global shortcut
      const target = event.target as HTMLElement;
      const isInputElement =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.contentEditable === 'true';

      // Cmd/Ctrl + K: Open search/discovery
      if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
        event.preventDefault();
        onSearchOpen?.();
      }

      // Cmd/Ctrl + N: New idea form (even if in input, can be interrupted with Escape)
      if ((event.metaKey || event.ctrlKey) && event.key === 'n') {
        event.preventDefault();
        onNewIdeaOpen?.();
      }

      // Escape: Close modals/detail view
      // Works even if focus is in input
      if (event.key === 'Escape') {
        onEscapePress?.();
      }

      // Tab: Navigate between form fields (native browser behavior)
      // No need to handle - browser handles this automatically
      // Just ensure all interactive elements have proper tabIndex
    };

    window.addEventListener('keydown', handleKeyDown, true);

    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [onSearchOpen, onNewIdeaOpen, onEscapePress]);
};
