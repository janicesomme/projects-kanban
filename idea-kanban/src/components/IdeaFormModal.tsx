/**
 * IdeaFormModal Component
 * Modal wrapper for IdeaForm
 * Opens when "New Idea" button is clicked
 */

import React from 'react';
import clsx from 'clsx';
import { IdeaForm } from './IdeaForm';

interface IdeaFormModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const IdeaFormModal: React.FC<IdeaFormModalProps> = ({ isOpen, onClose }) => {
  // Handle Escape key to close modal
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
          'fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50',
          'w-full max-w-2xl max-h-[90vh] overflow-y-auto',
          'bg-gray-900 border border-gray-800 rounded-lg shadow-xl shadow-cyan-500/10',
          'transform transition-all duration-300 ease-in-out',
          isOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'
        )}
        role="dialog"
        aria-modal="true"
        aria-labelledby="idea-form-modal-title"
      >
        {/* Header */}
        <div className="sticky top-0 bg-gray-900 border-b border-gray-800 px-6 py-4 flex items-center justify-between">
          <h2 id="idea-form-modal-title" className="text-lg font-bold text-white">Create New Idea</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors text-gray-400 hover:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-gray-900 rounded-lg"
            aria-label="Close modal"
            title="Close modal (Esc)"
          >
            ✕
          </button>
        </div>

        {/* Form Content */}
        <div className="px-6 py-6">
          <IdeaForm
            onSuccess={onClose}
            onCancel={onClose}
          />
        </div>
      </div>
    </>
  );
};
