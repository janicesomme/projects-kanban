-- Personal Idea Kanban Board - Supabase Schema
-- Execute this in Supabase SQL Editor (Database > SQL Editor > New Query)

-- ============================================================================
-- TABLE: ideas
-- Description: Core idea storage with all metadata
-- ============================================================================

CREATE TABLE IF NOT EXISTS ideas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(200) NOT NULL,
  description VARCHAR(500) NOT NULL,
  problem VARCHAR(500),
  beneficiary VARCHAR(200),
  excitement_level INT2 CHECK (excitement_level >= 1 AND excitement_level <= 5),
  complexity VARCHAR(50) NOT NULL CHECK (complexity IN ('quick', 'medium', 'big')),
  source VARCHAR(50) NOT NULL CHECK (source IN ('claude', 'chatgpt', 'client', 'shower', 'other')),
  diagram_type VARCHAR(50) NOT NULL DEFAULT 'none' CHECK (diagram_type IN ('flowchart', 'architecture', 'pptx', 'mind_map', 'sequence', 'none')),
  status VARCHAR(50) NOT NULL DEFAULT 'spark' CHECK (status IN ('spark', 'exploring', 'designing', 'building', 'testing', 'live', 'archived')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- ============================================================================
-- TABLE: idea_tags
-- Description: Simple tagging system for ideas (many-to-many: ideas <-> tags)
-- ============================================================================

CREATE TABLE IF NOT EXISTS idea_tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idea_id UUID NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
  tag VARCHAR(100) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(idea_id, tag)  -- Prevent duplicate tags on same idea
);

-- ============================================================================
-- TABLE: idea_tools
-- Description: Track which tools are needed for each idea (many-to-many: ideas <-> tools)
-- ============================================================================

CREATE TABLE IF NOT EXISTS idea_tools (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idea_id UUID NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
  tool VARCHAR(100) NOT NULL CHECK (tool IN ('n8n', 'supabase', 'claude_api', 'lovable', 'other')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(idea_id, tool)  -- Prevent duplicate tools on same idea
);

-- ============================================================================
-- TABLE: idea_links
-- Description: Connect related ideas (many-to-many: ideas <-> ideas with relationship type)
-- ============================================================================

CREATE TABLE IF NOT EXISTS idea_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idea_id_from UUID NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
  idea_id_to UUID NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
  link_type VARCHAR(50) NOT NULL CHECK (link_type IN ('related', 'builds_on', 'combines_with')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(idea_id_from, idea_id_to, link_type),  -- Prevent duplicate links
  CHECK (idea_id_from <> idea_id_to)  -- Prevent self-links
);

-- ============================================================================
-- INDEXES for Performance
-- ============================================================================

-- Index for filtering ideas by status (used in Kanban board)
CREATE INDEX IF NOT EXISTS idx_ideas_status ON ideas(status);

-- Index for sorting by creation date (most recent ideas)
CREATE INDEX IF NOT EXISTS idx_ideas_created_at ON ideas(created_at DESC);

-- Index for finding ideas by title search
CREATE INDEX IF NOT EXISTS idx_ideas_title ON ideas USING GIN (to_tsvector('english', title));

-- Index for finding ideas by description search
CREATE INDEX IF NOT EXISTS idx_ideas_description ON ideas USING GIN (to_tsvector('english', description));

-- Indexes for relationship lookups
CREATE INDEX IF NOT EXISTS idx_idea_tags_idea_id ON idea_tags(idea_id);
CREATE INDEX IF NOT EXISTS idx_idea_tools_idea_id ON idea_tools(idea_id);
CREATE INDEX IF NOT EXISTS idx_idea_links_from ON idea_links(idea_id_from);
CREATE INDEX IF NOT EXISTS idx_idea_links_to ON idea_links(idea_id_to);

-- ============================================================================
-- RLS (Row Level Security) DISABLED FOR SINGLE-USER MODE
-- ============================================================================

-- For single-user internal use, RLS is not needed
-- If you later want to enable auth:
-- 1. ALTER TABLE ideas ENABLE ROW LEVEL SECURITY;
-- 2. CREATE POLICY "Users can read all ideas" ON ideas FOR SELECT USING (true);
-- 3. CREATE POLICY "Users can insert their own ideas" ON ideas FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
-- etc...

-- ============================================================================
-- HELPER VIEWS (Optional - for easier querying)
-- ============================================================================

-- View: All ideas with their related data (tags, tools, links)
CREATE OR REPLACE VIEW idea_details AS
SELECT
  i.id,
  i.title,
  i.description,
  i.problem,
  i.beneficiary,
  i.excitement_level,
  i.complexity,
  i.source,
  i.diagram_type,
  i.status,
  i.created_at,
  i.updated_at,
  (SELECT json_agg(json_build_object('id', id, 'tag', tag))
   FROM idea_tags WHERE idea_id = i.id) AS tags,
  (SELECT json_agg(json_build_object('id', id, 'tool', tool))
   FROM idea_tools WHERE idea_id = i.id) AS tools,
  (SELECT json_agg(json_build_object('id', id, 'idea_id_to', idea_id_to, 'link_type', link_type))
   FROM idea_links WHERE idea_id_from = i.id) AS links
FROM ideas i;

-- View: Ideas grouped by status for dashboard
CREATE OR REPLACE VIEW ideas_by_status AS
SELECT
  status,
  COUNT(*) as idea_count,
  ROUND(AVG(excitement_level)::numeric, 2) as avg_excitement,
  COUNT(DISTINCT source) as source_count
FROM ideas
GROUP BY status
ORDER BY CASE status
  WHEN 'spark' THEN 1
  WHEN 'exploring' THEN 2
  WHEN 'designing' THEN 3
  WHEN 'building' THEN 4
  WHEN 'testing' THEN 5
  WHEN 'live' THEN 6
  WHEN 'archived' THEN 7
END;

-- View: Find unlinked ideas (ideas with no connections)
CREATE OR REPLACE VIEW unlinked_ideas AS
SELECT DISTINCT i.*
FROM ideas i
LEFT JOIN idea_links ON (i.id = idea_id_from OR i.id = idea_id_to)
WHERE idea_links.id IS NULL;

-- View: Ideas that could be combined (same tools or beneficiary)
CREATE OR REPLACE VIEW combinable_ideas AS
SELECT DISTINCT
  i1.id as idea_id_1,
  i1.title as title_1,
  i2.id as idea_id_2,
  i2.title as title_2,
  'shared_tools' as commonality_type,
  string_agg(DISTINCT t1.tool, ', ') as shared_items
FROM ideas i1
JOIN idea_tools t1 ON i1.id = t1.idea_id
JOIN idea_tools t2 ON t1.tool = t2.tool
JOIN ideas i2 ON t2.idea_id = i2.id
WHERE i1.id < i2.id
  AND NOT EXISTS (SELECT 1 FROM idea_links WHERE (idea_id_from = i1.id AND idea_id_to = i2.id) OR (idea_id_from = i2.id AND idea_id_to = i1.id))
GROUP BY i1.id, i1.title, i2.id, i2.title

UNION

SELECT DISTINCT
  i1.id as idea_id_1,
  i1.title as title_1,
  i2.id as idea_id_2,
  i2.title as title_2,
  'shared_beneficiary' as commonality_type,
  i1.beneficiary as shared_items
FROM ideas i1
JOIN ideas i2 ON i1.beneficiary = i2.beneficiary
WHERE i1.id < i2.id
  AND i1.beneficiary IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM idea_links WHERE (idea_id_from = i1.id AND idea_id_to = i2.id) OR (idea_id_from = i2.id AND idea_id_to = i1.id))
ORDER BY idea_id_1, idea_id_2;

-- ============================================================================
-- SAMPLE DATA (Optional - remove for production)
-- ============================================================================

-- Uncomment to populate with test data:
/*
INSERT INTO ideas (title, description, problem, beneficiary, excitement_level, complexity, source, diagram_type, status) VALUES
('Kanban Board for Ideas', 'Personal system for organizing ideas across platforms', 'Ideas scattered in different tools', 'Solo creators', 5, 'medium', 'shower', 'flowchart', 'spark'),
('AI Prompt Library', 'Categorized prompts for common tasks', 'Hard to find good prompts', 'Knowledge workers', 4, 'quick', 'claude', 'none', 'exploring'),
('Client Onboarding Workflow', 'Automated n8n workflow for new clients', 'Manual onboarding is slow', 'Service providers', 5, 'big', 'client', 'architecture', 'designing');

-- Insert tools for the first idea
INSERT INTO idea_tools (idea_id, tool) VALUES
((SELECT id FROM ideas WHERE title = 'Kanban Board for Ideas'), 'supabase'),
((SELECT id FROM ideas WHERE title = 'Kanban Board for Ideas'), 'claude_api');

-- Insert tags
INSERT INTO idea_tags (idea_id, tag) VALUES
((SELECT id FROM ideas WHERE title = 'Kanban Board for Ideas'), 'productivity'),
((SELECT id FROM ideas WHERE title = 'Kanban Board for Ideas'), 'organization');

-- Insert a link between first and second ideas
INSERT INTO idea_links (idea_id_from, idea_id_to, link_type) VALUES
((SELECT id FROM ideas WHERE title = 'Kanban Board for Ideas'), (SELECT id FROM ideas WHERE title = 'AI Prompt Library'), 'related');
*/

-- ============================================================================
-- VERIFICATION QUERIES
-- ============================================================================

-- Run these after creating schema to verify setup:

-- Check all tables created
-- SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';

-- Check all indexes created
-- SELECT indexname FROM pg_indexes WHERE schemaname = 'public';

-- Check foreign key constraints
-- SELECT constraint_name, table_name FROM information_schema.table_constraints
-- WHERE constraint_type = 'FOREIGN KEY' AND table_schema = 'public';

-- Check table structure (ideas table)
-- SELECT column_name, data_type, is_nullable, column_default
-- FROM information_schema.columns WHERE table_name = 'ideas';
