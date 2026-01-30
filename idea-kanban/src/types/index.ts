/**
 * Core TypeScript types for the Idea Kanban Board application
 * Single source of truth for data models and database schema types
 */

// Status enum - represents the workflow stages
export type IdeaStatus = 'spark' | 'exploring' | 'designing' | 'building' | 'testing' | 'live' | 'archived';

// Complexity levels
export type ComplexityLevel = 'quick' | 'medium' | 'big';

// Excitement level (1-5 stars)
export type ExcitementLevel = 1 | 2 | 3 | 4 | 5;

// Idea source
export type IdeaSource = 'claude' | 'chatgpt' | 'client' | 'shower' | 'other';

// Diagram types
export type DiagramType = 'flowchart' | 'architecture' | 'pptx' | 'mind_map' | 'sequence' | 'none';

// Link types for connecting ideas
export type LinkType = 'related' | 'builds_on' | 'combines_with';

// Tools enum
export type ToolName = 'n8n' | 'supabase' | 'claude_api' | 'lovable' | 'other';

/**
 * Main Idea domain model
 * Represents a single idea in the system
 */
export interface Idea {
  id: string; // UUID
  title: string;
  description: string;
  problem?: string | null;
  beneficiary?: string | null;
  excitement_level: ExcitementLevel;
  complexity: ComplexityLevel;
  source: IdeaSource;
  diagram_type: DiagramType;
  status: IdeaStatus;
  created_at: string; // ISO 8601 timestamp
  updated_at: string; // ISO 8601 timestamp
  // Relations (populated by queries)
  idea_tags?: IdeaTag[];
  idea_tools?: IdeaTool[];
  idea_links?: IdeaLink[];
}

/**
 * Idea Tag - simple text tagging for organization
 */
export interface IdeaTag {
  id: string; // UUID
  idea_id: string; // UUID, foreign key to ideas
  tag: string; // Simple text tag
  created_at?: string;
}

/**
 * Idea Tool - tools/services used for an idea
 */
export interface IdeaTool {
  id: string; // UUID
  idea_id: string; // UUID, foreign key to ideas
  tool: ToolName;
  created_at?: string;
}

/**
 * Idea Link - connections between ideas
 * Represents a directional relationship from idea_id_from to idea_id_to
 */
export interface IdeaLink {
  id: string; // UUID
  idea_id_from: string; // UUID, foreign key to ideas
  idea_id_to: string; // UUID, foreign key to ideas
  link_type: LinkType;
  created_at?: string;
}

/**
 * Idea with fully populated relations
 * Used by queries that fetch complete idea data
 */
export interface IdeaWithRelations extends Idea {
  idea_tags: IdeaTag[];
  idea_tools: IdeaTool[];
  idea_links: IdeaLink[];
}

/**
 * Form input data for creating ideas
 * Omits generated fields (id, created_at, updated_at)
 */
export interface IdeaFormData {
  title: string;
  description: string;
  problem?: string;
  beneficiary?: string;
  excitement_level: ExcitementLevel;
  complexity: ComplexityLevel;
  source: IdeaSource;
  diagram_type: DiagramType;
  tools?: ToolName[];
  tags?: string[];
}

/**
 * Partial update data for ideas
 * Allows updating any subset of idea fields
 */
export interface IdeaUpdateData {
  title?: string;
  description?: string;
  problem?: string | null;
  beneficiary?: string | null;
  excitement_level?: ExcitementLevel;
  complexity?: ComplexityLevel;
  source?: IdeaSource;
  diagram_type?: DiagramType;
  status?: IdeaStatus;
  updated_at?: string;
}

/**
 * Supabase error response
 */
export interface SupabaseError {
  code: string;
  message: string;
  details?: string;
  hint?: string;
}
