/**
 * IdeaForm Component
 * Comprehensive form for creating and editing ideas
 * Uses React Hook Form for form management and Zod for validation
 * Supports all idea fields with proper error messages
 */

import React, { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import clsx from 'clsx';
import { Idea, IdeaFormData, ComplexityLevel, ExcitementLevel, IdeaSource, DiagramType, ToolName } from '../types';
import { useIdeaMutations } from '../hooks/useIdeaMutations';
import { useToast } from './Toast';

/**
 * Zod schema for idea form validation
 */
const ideaFormSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must be 200 characters or less'),
  description: z.string().min(1, 'Description is required').max(2000, 'Description must be 2000 characters or less'),
  problem: z.string().max(500, 'Problem must be 500 characters or less').optional().or(z.literal('')),
  beneficiary: z.string().max(500, 'Beneficiary must be 500 characters or less').optional().or(z.literal('')),
  excitement_level: z.number().min(1).max(5, 'Excitement level must be 1-5'),
  complexity: z.enum(['quick', 'medium', 'big'] as const),
  source: z.enum(['claude', 'chatgpt', 'client', 'shower', 'other'] as const),
  diagram_type: z.enum(['flowchart', 'architecture', 'pptx', 'mind_map', 'sequence', 'none'] as const),
  tools: z.array(z.enum(['n8n', 'supabase', 'claude_api', 'lovable', 'other'] as const)).optional(),
});

type IdeaFormSchema = z.infer<typeof ideaFormSchema>;

interface IdeaFormProps {
  idea?: Idea; // If provided, form is in edit mode
  onSuccess?: () => void;
  onCancel?: () => void;
}

const COMPLEXITY_OPTIONS: { value: ComplexityLevel; label: string; description: string }[] = [
  { value: 'quick', label: 'Quick', description: 'Less than 1 hour' },
  { value: 'medium', label: 'Medium', description: 'Less than 1 week' },
  { value: 'big', label: 'Big', description: 'More than 1 week' },
];

const SOURCE_OPTIONS: { value: IdeaSource; label: string; emoji: string }[] = [
  { value: 'claude', label: 'Claude', emoji: '🤖' },
  { value: 'chatgpt', label: 'ChatGPT', emoji: '✨' },
  { value: 'client', label: 'Client', emoji: '👥' },
  { value: 'shower', label: 'Shower', emoji: '🚿' },
  { value: 'other', label: 'Other', emoji: '💡' },
];

const DIAGRAM_TYPE_OPTIONS: { value: DiagramType; label: string }[] = [
  { value: 'flowchart', label: 'Flowchart' },
  { value: 'architecture', label: 'Architecture' },
  { value: 'pptx', label: 'PPTX' },
  { value: 'mind_map', label: 'Mind Map' },
  { value: 'sequence', label: 'Sequence' },
  { value: 'none', label: 'None' },
];

const TOOL_OPTIONS: { value: ToolName; label: string; emoji: string }[] = [
  { value: 'n8n', label: 'n8n', emoji: '🔄' },
  { value: 'supabase', label: 'Supabase', emoji: '🐘' },
  { value: 'claude_api', label: 'Claude API', emoji: '🤖' },
  { value: 'lovable', label: 'Lovable', emoji: '💕' },
  { value: 'other', label: 'Other', emoji: '🔧' },
];

export const IdeaForm: React.FC<IdeaFormProps> = ({ idea, onSuccess, onCancel }) => {
  const isEditMode = !!idea;
  const { createIdea, updateIdea } = useIdeaMutations();
  const { addToast } = useToast();

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
    reset,
    setValue,
  } = useForm<IdeaFormSchema>({
    resolver: zodResolver(ideaFormSchema),
    defaultValues: idea
      ? {
          title: idea.title,
          description: idea.description,
          problem: idea.problem || '',
          beneficiary: idea.beneficiary || '',
          excitement_level: idea.excitement_level,
          complexity: idea.complexity,
          source: idea.source,
          diagram_type: idea.diagram_type,
          tools: idea.idea_tools?.map((t) => t.tool) || [],
        }
      : {
          excitement_level: 3,
          complexity: 'medium',
          source: 'claude',
          diagram_type: 'none',
          tools: [],
        },
  });

  const selectedTools = watch('tools') || [];
  const excitementLevel = watch('excitement_level');

  const onSubmit = async (data: IdeaFormSchema) => {
    try {
      if (isEditMode && idea) {
        // Update mode
        await updateIdea.mutateAsync({
          id: idea.id,
          updates: {
            title: data.title,
            description: data.description,
            problem: data.problem || null,
            beneficiary: data.beneficiary || null,
            excitement_level: data.excitement_level,
            complexity: data.complexity,
            source: data.source,
            diagram_type: data.diagram_type,
          },
        });
        addToast('Idea updated successfully', 'success');
      } else {
        // Create mode
        await createIdea.mutateAsync({
          title: data.title,
          description: data.description,
          problem: data.problem || undefined,
          beneficiary: data.beneficiary || undefined,
          excitement_level: data.excitement_level,
          complexity: data.complexity,
          source: data.source,
          diagram_type: data.diagram_type,
          tools: data.tools,
        });
        addToast('Idea created successfully', 'success');
        reset();
      }
      onSuccess?.();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to save idea';
      addToast(message, 'error');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Title Field */}
      <div>
        <label className="block text-sm font-medium text-gray-200 mb-2">
          Title <span className="text-red-500">*</span>
        </label>
        <input
          {...register('title')}
          type="text"
          placeholder="What's your idea?"
          className={clsx(
            'w-full px-4 py-2 bg-gray-900 border rounded-lg text-white placeholder-gray-600',
            'focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20',
            'transition-colors duration-200',
            errors.title ? 'border-red-500/50' : 'border-gray-700'
          )}
        />
        {errors.title && <p className="mt-1 text-sm text-red-400">{errors.title.message}</p>}
      </div>

      {/* Description Field */}
      <div>
        <label className="block text-sm font-medium text-gray-200 mb-2">
          Description <span className="text-red-500">*</span>
        </label>
        <textarea
          {...register('description')}
          placeholder="Describe your idea in detail..."
          rows={4}
          className={clsx(
            'w-full px-4 py-2 bg-gray-900 border rounded-lg text-white placeholder-gray-600',
            'focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20',
            'transition-colors duration-200 resize-none',
            errors.description ? 'border-red-500/50' : 'border-gray-700'
          )}
        />
        {errors.description && <p className="mt-1 text-sm text-red-400">{errors.description.message}</p>}
      </div>

      {/* Problem Field */}
      <div>
        <label className="block text-sm font-medium text-gray-200 mb-2">Problem</label>
        <input
          {...register('problem')}
          type="text"
          placeholder="What problem does this solve?"
          className={clsx(
            'w-full px-4 py-2 bg-gray-900 border rounded-lg text-white placeholder-gray-600',
            'focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20',
            'transition-colors duration-200',
            errors.problem ? 'border-red-500/50' : 'border-gray-700'
          )}
        />
        {errors.problem && <p className="mt-1 text-sm text-red-400">{errors.problem.message}</p>}
      </div>

      {/* Beneficiary Field */}
      <div>
        <label className="block text-sm font-medium text-gray-200 mb-2">Beneficiary</label>
        <input
          {...register('beneficiary')}
          type="text"
          placeholder="Who benefits from this?"
          className={clsx(
            'w-full px-4 py-2 bg-gray-900 border rounded-lg text-white placeholder-gray-600',
            'focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20',
            'transition-colors duration-200',
            errors.beneficiary ? 'border-red-500/50' : 'border-gray-700'
          )}
        />
        {errors.beneficiary && <p className="mt-1 text-sm text-red-400">{errors.beneficiary.message}</p>}
      </div>

      {/* Excitement Level */}
      <div>
        <label className="block text-sm font-medium text-gray-200 mb-3">
          Excitement Level: {excitementLevel}/5
        </label>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setValue('excitement_level', level as ExcitementLevel)}
              className={clsx(
                'flex-1 py-2 px-3 rounded-lg font-medium transition-all duration-200',
                excitementLevel === level
                  ? 'bg-yellow-500/30 border border-yellow-500 text-yellow-300'
                  : 'bg-gray-800 border border-gray-700 text-gray-400 hover:border-gray-600'
              )}
            >
              {'★'.repeat(level)}
            </button>
          ))}
        </div>
      </div>

      {/* Complexity */}
      <div>
        <label className="block text-sm font-medium text-gray-200 mb-3">Complexity</label>
        <div className="grid grid-cols-3 gap-3">
          {COMPLEXITY_OPTIONS.map((opt) => (
            <label key={opt.value} className="flex items-center cursor-pointer">
              <input
                {...register('complexity')}
                type="radio"
                value={opt.value}
                className="sr-only"
              />
              <div
                className={clsx(
                  'flex-1 px-3 py-2 rounded-lg border text-center text-sm transition-all duration-200',
                  watch('complexity') === opt.value
                    ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300'
                    : 'bg-gray-800 border-gray-700 text-gray-300 hover:border-gray-600'
                )}
              >
                <div className="font-medium">{opt.label}</div>
                <div className="text-xs text-gray-500">{opt.description}</div>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Source */}
      <div>
        <label className="block text-sm font-medium text-gray-200 mb-3">Source</label>
        <div className="grid grid-cols-5 gap-2">
          {SOURCE_OPTIONS.map((opt) => (
            <label key={opt.value} className="flex items-center cursor-pointer">
              <input
                {...register('source')}
                type="radio"
                value={opt.value}
                className="sr-only"
              />
              <div
                className={clsx(
                  'flex-1 px-2 py-2 rounded-lg border text-center transition-all duration-200',
                  watch('source') === opt.value
                    ? 'bg-cyan-500/20 border-cyan-500'
                    : 'bg-gray-800 border-gray-700 hover:border-gray-600'
                )}
              >
                <div className="text-lg">{opt.emoji}</div>
                <div className="text-xs text-gray-300 mt-1">{opt.label}</div>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Diagram Type */}
      <div>
        <label className="block text-sm font-medium text-gray-200 mb-3">Diagram Type</label>
        <select
          {...register('diagram_type')}
          className={clsx(
            'w-full px-4 py-2 bg-gray-900 border rounded-lg text-white',
            'focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20',
            'transition-colors duration-200',
            errors.diagram_type ? 'border-red-500/50' : 'border-gray-700'
          )}
        >
          {DIAGRAM_TYPE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Tools Multi-Select */}
      <div>
        <label className="block text-sm font-medium text-gray-200 mb-3">Tools</label>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {TOOL_OPTIONS.map((opt) => (
            <label key={opt.value} className="flex items-center cursor-pointer">
              <input
                {...register('tools')}
                type="checkbox"
                value={opt.value}
                className="sr-only"
              />
              <div
                className={clsx(
                  'flex-1 px-2 py-2 rounded-lg border text-center transition-all duration-200 flex flex-col items-center gap-1',
                  selectedTools.includes(opt.value)
                    ? 'bg-cyan-500/20 border-cyan-500'
                    : 'bg-gray-800 border-gray-700 hover:border-gray-600'
                )}
              >
                <div className="text-lg">{opt.emoji}</div>
                <div className="text-xs text-gray-300">{opt.label}</div>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 pt-6 border-t border-gray-800">
        <button
          type="button"
          onClick={onCancel}
          className={clsx(
            'px-4 py-2 rounded-lg font-medium transition-colors duration-200',
            'bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white'
          )}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className={clsx(
            'flex-1 px-4 py-2 rounded-lg font-medium transition-colors duration-200',
            'bg-cyan-600 text-white hover:bg-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed'
          )}
        >
          {isSubmitting ? 'Saving...' : isEditMode ? 'Update Idea' : 'Create Idea'}
        </button>
      </div>
    </form>
  );
};
