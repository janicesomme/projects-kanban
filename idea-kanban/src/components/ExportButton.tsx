/**
 * ExportButton Component
 * Provides export functionality for ideas in JSON and CSV formats
 * Shows a preview dialog before download
 * Exports all fields: title, status, tools, tags, links, and metadata
 *
 * Features:
 * - JSON: Pretty-printed, fully valid JSON
 * - CSV: Tab-separated values for spreadsheet import
 * - Filename includes date: ideas-2025-01-30.json
 * - Preview dialog shows sample of data before download
 */

import React, { useState } from 'react';
import clsx from 'clsx';
import { Idea } from '../types';
import { useToast } from './Toast';

interface ExportButtonProps {
  ideas: Idea[];
  className?: string;
}

type ExportFormat = 'json' | 'csv';

export const ExportButton: React.FC<ExportButtonProps> = ({ ideas, className }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('json');
  const { addToast } = useToast();

  // Prepare export data
  const prepareExportData = () => {
    return ideas.map((idea) => ({
      id: idea.id,
      title: idea.title,
      description: idea.description,
      status: idea.status,
      complexity: idea.complexity,
      excitement_level: idea.excitement_level,
      source: idea.source,
      diagram_type: idea.diagram_type,
      problem: idea.problem || '',
      beneficiary: idea.beneficiary || '',
      tools: idea.idea_tools?.map((t) => t.tool).join(', ') || '',
      tags: idea.idea_tags?.map((t) => t.tag).join(', ') || '',
      links: idea.idea_links?.length || 0,
      created_at: idea.created_at,
      updated_at: idea.updated_at,
    }));
  };

  const generateFilename = () => {
    const today = new Date().toISOString().split('T')[0];
    return `ideas-${today}.${selectedFormat === 'json' ? 'json' : 'csv'}`;
  };

  const handleExportJSON = () => {
    try {
      const data = prepareExportData();
      const json = JSON.stringify(data, null, 2);
      const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = generateFilename();
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      addToast(`Exported ${ideas.length} ideas to JSON`, 'success');
      setIsOpen(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to export JSON';
      addToast(message, 'error');
    }
  };

  const handleExportCSV = () => {
    try {
      const data = prepareExportData();

      // CSV Header
      const headers = [
        'ID',
        'Title',
        'Description',
        'Status',
        'Complexity',
        'Excitement Level',
        'Source',
        'Diagram Type',
        'Problem',
        'Beneficiary',
        'Tools',
        'Tags',
        'Links',
        'Created At',
        'Updated At',
      ];

      // Escape CSV values
      const escapeCsvValue = (value: string | number) => {
        const str = String(value);
        if (str.includes(',') || str.includes('"') || str.includes('\n')) {
          return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
      };

      // CSV rows
      const rows = data.map((item) => [
        escapeCsvValue(item.id),
        escapeCsvValue(item.title),
        escapeCsvValue(item.description),
        escapeCsvValue(item.status),
        escapeCsvValue(item.complexity),
        escapeCsvValue(item.excitement_level),
        escapeCsvValue(item.source),
        escapeCsvValue(item.diagram_type),
        escapeCsvValue(item.problem),
        escapeCsvValue(item.beneficiary),
        escapeCsvValue(item.tools),
        escapeCsvValue(item.tags),
        escapeCsvValue(item.links),
        escapeCsvValue(item.created_at),
        escapeCsvValue(item.updated_at),
      ]);

      // Combine header and rows with tab separation
      const csv = [headers.join('\t'), ...rows.map((row) => row.join('\t'))].join('\n');

      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = generateFilename();
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      addToast(`Exported ${ideas.length} ideas to CSV`, 'success');
      setIsOpen(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to export CSV';
      addToast(message, 'error');
    }
  };

  const exportData = prepareExportData();
  const previewData = exportData.slice(0, 3); // Show first 3 ideas

  return (
    <>
      {/* Export Button */}
      <button
        onClick={() => setIsOpen(true)}
        disabled={ideas.length === 0}
        className={clsx(
          'px-4 py-2 rounded-lg font-medium transition-colors duration-200',
          'bg-cyan-600 text-white hover:bg-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed',
          'focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-gray-900',
          className
        )}
        aria-label="Export ideas"
        title="Export ideas to JSON or CSV"
      >
        Export ({ideas.length})
      </button>

      {/* Export Dialog */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 z-40 transition-opacity duration-200"
            onClick={() => setIsOpen(false)}
            role="presentation"
            aria-hidden="true"
          />

          {/* Modal */}
          <div
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-gray-900 border border-gray-800 rounded-lg shadow-xl shadow-cyan-500/10"
            role="dialog"
            aria-modal="true"
            aria-labelledby="export-modal-title"
          >
            {/* Header */}
            <div className="sticky top-0 bg-gray-900 border-b border-gray-800 px-6 py-4 flex items-center justify-between">
              <h2 id="export-modal-title" className="text-lg font-bold text-white">
                Export Ideas
              </h2>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 hover:bg-gray-800 rounded-lg transition-colors text-gray-400 hover:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                aria-label="Close export dialog"
              >
                ✕
              </button>
            </div>

            {/* Content */}
            <div className="px-6 py-6 space-y-6">
              {/* Format Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-200 mb-3">
                  Export Format
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {/* JSON Option */}
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="radio"
                      name="export-format"
                      value="json"
                      checked={selectedFormat === 'json'}
                      onChange={(e) => setSelectedFormat(e.target.value as ExportFormat)}
                      className="sr-only"
                    />
                    <div
                      className={clsx(
                        'flex-1 px-4 py-3 rounded-lg border text-center transition-all duration-200',
                        selectedFormat === 'json'
                          ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300'
                          : 'bg-gray-800 border-gray-700 text-gray-300 hover:border-gray-600'
                      )}
                    >
                      <div className="font-medium">JSON</div>
                      <div className="text-xs text-gray-500 mt-1">Pretty-printed</div>
                    </div>
                  </label>

                  {/* CSV Option */}
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="radio"
                      name="export-format"
                      value="csv"
                      checked={selectedFormat === 'csv'}
                      onChange={(e) => setSelectedFormat(e.target.value as ExportFormat)}
                      className="sr-only"
                    />
                    <div
                      className={clsx(
                        'flex-1 px-4 py-3 rounded-lg border text-center transition-all duration-200',
                        selectedFormat === 'csv'
                          ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300'
                          : 'bg-gray-800 border-gray-700 text-gray-300 hover:border-gray-600'
                      )}
                    >
                      <div className="font-medium">CSV</div>
                      <div className="text-xs text-gray-500 mt-1">Tab-separated</div>
                    </div>
                  </label>
                </div>
              </div>

              {/* Preview */}
              <div>
                <label className="block text-sm font-medium text-gray-200 mb-3">
                  Preview ({previewData.length} of {exportData.length} ideas)
                </label>
                <div className="bg-gray-800 rounded-lg p-4 max-h-48 overflow-y-auto">
                  {selectedFormat === 'json' ? (
                    <pre className="text-xs text-gray-300 font-mono whitespace-pre-wrap break-words">
                      {JSON.stringify(previewData, null, 2)}
                    </pre>
                  ) : (
                    <div className="text-xs text-gray-300 space-y-2">
                      {/* CSV Preview Header */}
                      <div className="font-mono text-cyan-400">
                        Title<span className="text-gray-600">\t</span>Status<span className="text-gray-600">\t</span>
                        Complexity...
                      </div>
                      {/* CSV Preview Rows */}
                      {previewData.map((item, idx) => (
                        <div key={idx} className="font-mono text-gray-400">
                          {item.title.substring(0, 20)}...<span className="text-gray-600">\t</span>
                          {item.status}...
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Info */}
              <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
                <p className="text-sm text-gray-300">
                  <span className="font-medium">Filename:</span> {generateFilename()}
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  All fields will be exported: title, description, status, tools, tags, and more.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 border-t border-gray-800 pt-6">
                <button
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 rounded-lg font-medium transition-colors duration-200 bg-gray-800 text-gray-300 hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  onClick={selectedFormat === 'json' ? handleExportJSON : handleExportCSV}
                  className="flex-1 px-4 py-2 rounded-lg font-medium transition-colors duration-200 bg-cyan-600 text-white hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                >
                  Download {selectedFormat.toUpperCase()}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
};
