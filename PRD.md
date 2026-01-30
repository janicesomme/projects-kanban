# PRD: Personal Idea Kanban Board

## Introduction

A personal Kanban board for capturing and organizing ideas across Claude, ChatGPT, and Claude Code conversations. Every idea flows through a 7-stage pipeline (Spark → Exploring → Designing → Building → Testing → Live → Archived), with drag-and-drop cards, full-featured idea forms, related idea linking, and smart discovery features. Everything saves to Supabase for querying and analysis.

**Business Value:** Centralized idea management with zero friction entry points. Discover patterns in ideas, identify combinable concepts, and track project progression from spark to launch.

## Goals

- Capture ideas with rich metadata (problem, beneficiary, tools, complexity, excitement)
- Organize ideas across 7 workflow stages with drag-drop synchronization
- Discover related ideas, unlinked ideas, and combinable concepts
- Link ideas together to build a knowledge graph
- Export ideas and diagrams for presentation
- Search and filter by status, tools, complexity, source

## Technical Stack

- **Frontend:** React 18 + Vite + Tailwind CSS (dark mode)
- **Database:** Supabase (PostgreSQL + RLS)
- **Drag-Drop:** @dnd-kit/core + @dnd-kit/utilities
- **Forms:** React Hook Form + Zod validation
- **Diagrams:** Mermaid.js (client-side templates)
- **Deployment:** Vercel

## User Stories

---

## Phase 1: Foundation [CHECKPOINT: FOUNDATION]

### US-001: Create Supabase Schema
**Estimated Iterations:** 1
**Points:** 5

**Description:** As a developer, I need the core database schema so ideas can be stored and queried.

**Acceptance Criteria:**
- [ ] Table `ideas` with: id, title, description, problem, beneficiary, excitement_level (1-5), complexity (quick/medium/big), source, diagram_type, status (spark/exploring/designing/building/testing/live/archived), created_at, updated_at
- [ ] Table `idea_tags` with: id, idea_id, tag (simple text tagging)
- [ ] Table `idea_links` with: id, idea_id_from, idea_id_to, link_type (related/builds_on/combines_with)
- [ ] Table `idea_tools` with: id, idea_id, tool (n8n, supabase, claude_api, lovable, other)
- [ ] # CRITICAL: RLS policies set to allow all reads/writes (single-user, no auth needed)
- [ ] All tables created successfully, no errors in Supabase

**Validation Commands:**
```sql
-- Level 1: Verify tables exist
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public' AND table_name IN ('ideas', 'idea_tags', 'idea_links', 'idea_tools')
ORDER BY table_name;
```

**If This Fails:**
- Check Supabase project is created and accessible
- Verify you're connected to the correct project
- Check SQL syntax in schema file

---

### US-002: Set Up RLS Policies & Indexes
**Estimated Iterations:** 1
**Points:** 3

**Description:** As a system, I need RLS policies and database indexes so queries are fast and data integrity is maintained.

**Acceptance Criteria:**
- [ ] # CRITICAL: RLS disabled on all tables (single-user mode - direct access)
- [ ] Indexes created on: ideas(status), ideas(created_at), idea_links(idea_id_from), idea_tags(idea_id)
- [ ] All policies applied without errors
- [ ] Query performance verified (test query completes in <100ms)

**Validation Commands:**
```sql
-- Level 1: Check indexes exist
SELECT indexname FROM pg_indexes
WHERE schemaname = 'public' AND tablename IN ('ideas', 'idea_tags', 'idea_links');

-- Level 2: Check RLS is disabled
SELECT tablename FROM pg_tables
WHERE schemaname = 'public' AND tablename IN ('ideas', 'idea_tags', 'idea_links', 'idea_tools');
```

**Known Gotchas:**
- # CRITICAL: RLS policies on foreign keys can break inserts - keep them permissive for single-user
- If creating indexes fails, ensure tables exist first (US-001 complete)

---

### US-003: Environment & Credentials Setup
**Estimated Iterations:** 1
**Points:** 2

**Description:** As a developer, I need environment variables configured so the app can connect to Supabase.

**Acceptance Criteria:**
- [ ] `.env.local` file created with: VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
- [ ] Supabase connection test passes (verify with simple query)
- [ ] `.env.local` added to `.gitignore`
- [ ] Environment variables accessible from React components

**Validation Commands:**
```bash
# Level 1: Verify .env.local exists
ls -la .env.local

# Level 2: Test connection (in React)
// Simple test in a component:
const { data } = await supabase.from('ideas').select('count', { count: 'exact', head: true });
console.log('Connection successful:', data);
```

**If This Fails:**
- Check Supabase URL matches your project
- Verify anon key is correct (get from Supabase dashboard > Settings > API)
- Check .env.local is not in git (run `git status` to verify)

---

⏸️ **CHECKPOINT: FOUNDATION** ⏸️

**Validation Gate Before Phase 2:**
- [ ] All tables created in Supabase
- [ ] RLS policies applied (single-user mode)
- [ ] Environment variables configured and tested

---

## Phase 2: Backend Logic [CHECKPOINT: BACKEND]

### US-004: Create Supabase Client & Query Hooks
**Estimated Iterations:** 1
**Points:** 3

**Description:** As a developer, I need reusable React hooks for querying ideas so components can access data cleanly.

**Acceptance Criteria:**
- [ ] `src/lib/supabase.ts` exports initialized Supabase client
- [ ] Hook `useAllIdeas()` returns all ideas with related tags/tools/links populated
- [ ] Hook `useIdeasByStatus(status)` filters ideas by column status
- [ ] Hooks properly handle loading/error states
- [ ] Hooks use React Query or SWR for caching

**Validation Commands:**
```bash
# Level 1: Syntax check
npm run lint src/lib/supabase.ts src/hooks/

# Level 2: Test hooks in console
// In a test component:
const { data: ideas, isLoading } = useAllIdeas();
console.log('Loaded', ideas.length, 'ideas');
```

**If This Fails:**
- Check Supabase client is initialized correctly
- Verify environment variables are loaded (check console)
- Check React Query/SWR is installed

---

### US-005: Create Idea Insert/Update Functions
**Estimated Iterations:** 1
**Points:** 3

**Description:** As a developer, I need functions to create and update ideas so the form can save data.

**Acceptance Criteria:**
- [ ] Function `createIdea(idea_data)` inserts new idea with all fields
- [ ] Function `updateIdea(id, updates)` updates existing idea fields
- [ ] Function `deleteIdea(id)` soft-deletes (moves to Archived)
- [ ] Functions validate required fields (title, description)
- [ ] Functions return the created/updated idea object
- [ ] # CRITICAL: IDs are UUIDs, not sequential

**Validation Commands:**
```javascript
// Level 2: Test create
const newIdea = await createIdea({
  title: "Test Idea",
  description: "Test description",
  problem: "Test problem",
  beneficiary: "Test beneficiary",
  excitement_level: 4,
  complexity: "medium",
  source: "test",
  diagram_type: "flowchart"
});
console.log('Created:', newIdea.id);

// Verify in Supabase
// SELECT * FROM ideas WHERE id = '[newIdea.id]';
```

**If This Fails:**
- Check table schema matches function parameters
- Verify timestamp fields have defaults in SQL
- Check for constraint violations

---

### US-006: Implement Drag-Drop Status Updates
**Estimated Iterations:** 1
**Points:** 5

**Description:** As a developer, I need the backend to support status updates when ideas are dragged between columns.

**Acceptance Criteria:**
- [ ] Function `updateIdeaStatus(idea_id, new_status)` updates status field
- [ ] Function validates new_status is one of: spark/exploring/designing/building/testing/live/archived
- [ ] Function updates `updated_at` timestamp
- [ ] Function returns the updated idea object
- [ ] # CRITICAL: Status changes are atomic (no partial updates)

**Validation Commands:**
```javascript
// Level 2: Test status update
const updated = await updateIdeaStatus(ideaId, 'designing');
console.log('New status:', updated.status);
// Verify: SELECT status FROM ideas WHERE id = '[ideaId]';
```

**If This Fails:**
- Check enum values match schema
- Verify idea_id exists before updating
- Check timestamp is updating correctly

---

### US-007: Create Tag/Tool/Link Management Functions
**Estimated Iterations:** 1
**Points:** 3

**Description:** As a developer, I need functions to manage related data (tags, tools, links) so ideas can be fully connected.

**Acceptance Criteria:**
- [ ] Function `addTagToIdea(idea_id, tag)` adds a tag
- [ ] Function `removeTagFromIdea(idea_id, tag)` removes a tag
- [ ] Function `addToolToIdea(idea_id, tool)` adds a tool
- [ ] Function `addIdeaLink(from_id, to_id, link_type)` creates a link
- [ ] Function `removeIdeaLink(link_id)` removes a link
- [ ] Functions handle duplicates gracefully (upsert for tools/tags)

**Validation Commands:**
```javascript
// Level 2: Test tag operations
await addTagToIdea(ideaId, 'automation');
let idea = await getIdeaWithRelations(ideaId);
console.log('Tags:', idea.idea_tags.map(t => t.tag));

// Test linking
await addIdeaLink(idea1Id, idea2Id, 'related');
// Verify: SELECT * FROM idea_links WHERE idea_id_from = '[idea1Id]';
```

**If This Fails:**
- Check foreign key constraints on idea_id
- Verify link_type enum is correct
- Check for constraint violations on duplicates

---

⏸️ **CHECKPOINT: BACKEND** ⏸️

**Validation Gate Before Phase 3:**
- [ ] All CRUD functions tested with sample data
- [ ] Status updates reflect in Supabase immediately
- [ ] Related data (tags/tools/links) populate correctly
- [ ] No console errors or warnings

---

## Phase 3: Core UI - Kanban Board [CHECKPOINT: UI_KANBAN]

### US-008: Create Layout & Basic Structure
**Estimated Iterations:** 1
**Points:** 3

**Description:** As a user, I need the main Kanban board layout so I can see all columns and cards.

**Acceptance Criteria:**
- [ ] Main component `<KanbanBoard />` renders 7 columns: Spark, Exploring, Designing, Building, Testing, Live, Archived
- [ ] Dark theme: black/gray-950 backgrounds with neon borders (cyan, purple, teal)
- [ ] Column headers styled with neon accent colors
- [ ] Layout is responsive (flexbox, wraps on mobile)
- [ ] No cards yet - just empty columns with placeholders

**Validation Commands:**
```bash
# Level 1: Component renders without errors
npm run dev
# Verify page loads, 7 columns visible

# Level 2: Visual inspection
# Check dark background (black/gray-950)
# Check neon borders visible
# Check columns are aligned
```

**If This Fails:**
- Check Tailwind CSS is installed and configured
- Verify dark mode is enabled in `tailwind.config.js`
- Check component imports are correct

---

### US-009: Add Drag-Drop to Kanban Board
**Estimated Iterations:** 1
**Points:** 5

**Description:** As a user, I need to drag cards between columns so I can update idea status visually.

**Acceptance Criteria:**
- [ ] @dnd-kit installed and configured
- [ ] Cards are draggable between columns
- [ ] Dropping a card triggers `updateIdeaStatus()` (from US-006)
- [ ] Visual feedback while dragging (opacity change, cursor changes)
- [ ] Dropped card updates in Supabase and UI re-renders
- [ ] # CRITICAL: Optimistic updates - UI updates before Supabase confirms

**Validation Commands:**
```bash
# Level 2: Interactive test
# 1. Load board with sample data
# 2. Drag a card from Spark to Exploring
# 3. Verify card moved in UI
# 4. Check Supabase: SELECT status FROM ideas WHERE title = 'test_idea';
# Expected: status = 'exploring'
```

**If This Fails:**
- Check @dnd-kit/core is installed: `npm ls @dnd-kit/core`
- Verify unique IDs on all droppable areas
- Check event handlers are attached to cards
- Check Supabase update function is being called

---

### US-010: Render Ideas as Cards on Board
**Estimated Iterations:** 1
**Points:** 3

**Description:** As a user, I need to see ideas as cards on the board so I can visually organize them.

**Acceptance Criteria:**
- [ ] Component `<IdeaCard />` displays: title, description, excitement_level (as stars), complexity (badge)
- [ ] Cards grouped under correct column based on status
- [ ] Cards have subtle hover effect (shadow, scale)
- [ ] Each card clickable to open detail view (US-013)
- [ ] Loading state shows skeleton cards while fetching
- [ ] Empty columns show helpful placeholder text

**Validation Commands:**
```bash
# Level 2: Render test
# 1. Load KanbanBoard with ideas
# 2. Verify all ideas appear in correct columns
# 3. Click on a card (should not error yet - detail view in US-013)
# 4. Hover over card - should show subtle effect
```

**If This Fails:**
- Check `useAllIdeas()` hook returns data
- Verify status mapping to columns is correct
- Check card component renders without errors
- Verify ideas have required fields (title, description)

---

### US-011: Add Idea Card Styling & Animations
**Estimated Iterations:** 1
**Points:** 2

**Description:** As a user, I need nice card styling so the board looks polished and professional.

**Acceptance Criteria:**
- [ ] Cards have rounded corners and subtle shadows
- [ ] Title in white/light text, description in gray
- [ ] Stars display excitement level (1-5)
- [ ] Complexity badge shows color: quick=green, medium=yellow, big=red
- [ ] Tool icons/badges display on card (compact)
- [ ] Source icon in corner (Claude, ChatGPT, etc.)
- [ ] Animations: smooth transitions on drag, hover effects

**Validation Commands:**
```bash
# Level 2: Visual inspection
# Check all styling against brief
# Verify dark theme consistency
# Test on different screen sizes
# Verify animations are smooth (no jank)
```

**If This Fails:**
- Check Tailwind classes applied correctly
- Verify dark mode colors in config
- Check custom CSS for conflicts
- Test in multiple browsers

---

⏸️ **CHECKPOINT: UI_KANBAN** ⏸️

**Validation Gate Before Phase 4:**
- [ ] 7 columns render correctly
- [ ] Ideas load and display in correct columns
- [ ] Drag-drop works and updates Supabase
- [ ] Cards styled with dark theme + neon
- [ ] No console errors

---

## Phase 4: Idea Capture [CHECKPOINT: IDEA_CAPTURE]

### US-012: Create Idea Capture Sidebar
**Estimated Iterations:** 1
**Points:** 3

**Description:** As a user, I need a sidebar to quickly access and create ideas so entry is frictionless.

**Acceptance Criteria:**
- [ ] Sidebar slides in from left (animated, smooth)
- [ ] Shows 10 most recent ideas (clickable list)
- [ ] "New Idea" button at top opens form
- [ ] Recent ideas list updates after creating new idea
- [ ] Sidebar can be collapsed/expanded with toggle button
- [ ] Sidebar sticky on desktop, full-screen on mobile

**Validation Commands:**
```bash
# Level 2: Interactive test
# 1. Click toggle to open sidebar
# 2. Verify sidebar slides in smoothly
# 3. Verify recent ideas list shows
# 4. Click "New Idea" - should open form (US-013)
# 5. Create new idea - should appear in recent list
```

**If This Fails:**
- Check animation transitions are defined
- Verify z-index is high enough to appear above board
- Check event handlers for toggle button
- Verify recent ideas query returns data

---

### US-013: Build Comprehensive Idea Form
**Estimated Iterations:** 1
**Points:** 5

**Description:** As a user, I need a form to capture all idea metadata so I can organize ideas effectively.

**Acceptance Criteria:**
- [ ] Form fields: title (required), description (required), problem, beneficiary, excitement_level (1-5 stars), complexity (radio: quick/medium/big), source (select: Claude/ChatGPT/Client/Shower/Other), diagram_type (select: Flowchart/Architecture/PPTX/Mind Map/Sequence/None)
- [ ] Multi-select for tools: n8n, Supabase, Claude API, Lovable, Other
- [ ] Form validation with clear error messages
- [ ] Submit button saves to Supabase via `createIdea()` (US-005)
- [ ] On success, clears form and shows success toast
- [ ] On error, shows error toast with message
- [ ] # CRITICAL: Form uses React Hook Form + Zod for type-safe validation

**Validation Commands:**
```bash
# Level 1: Syntax
npm run lint src/components/IdeaForm.tsx

# Level 2: Form submission test
# 1. Open form (empty fields)
# 2. Try submitting - should show validation errors
# 3. Fill all required fields
# 4. Submit - should save to Supabase
# 5. Verify in DB: SELECT * FROM ideas WHERE title = '[entered title]';
# 6. Verify toast shows success
```

**If This Fails:**
- Check React Hook Form is installed: `npm ls react-hook-form`
- Verify Zod schema matches form fields
- Check field names match schema
- Verify toast library is working
- Check `createIdea()` function is being called with correct data

---

### US-014: Create Idea Detail View
**Estimated Iterations:** 1
**Points:** 5

**Description:** As a user, I need to view and edit full idea details so I can manage the complete idea lifecycle.

**Acceptance Criteria:**
- [ ] Modal/drawer component shows when idea is clicked
- [ ] Displays all fields: title, description, problem, beneficiary, tools, diagram_type, excitement, complexity, source, status, created_at, updated_at
- [ ] Edit mode: click "Edit" to modify any field
- [ ] Save changes: click "Save" to update via `updateIdea()` (US-005)
- [ ] "Promote to Project" button (placeholder for now, no action)
- [ ] "Add Tag" field with autocomplete suggestions
- [ ] Shows related ideas (links from idea_links table)
- [ ] Dismiss/close button
- [ ] # CRITICAL: Changes save atomically (no partial updates)

**Validation Commands:**
```bash
# Level 2: Interactive test
# 1. Click on a card to open detail view
# 2. Verify all fields display correctly
# 3. Click "Edit"
# 4. Change title and description
# 5. Click "Save"
# 6. Verify in Supabase: SELECT * FROM ideas WHERE id = '[idea_id]';
# 7. Expected: fields match what was edited
```

**If This Fails:**
- Check modal/drawer component renders
- Verify all fields populated from idea object
- Check edit mode toggle works
- Verify `updateIdea()` is called with correct data
- Check modal closes on dismiss

---

### US-015: Add Tag Management to Detail View
**Estimated Iterations:** 1
**Points:** 2

**Description:** As a user, I need to add/remove tags so I can organize ideas with keywords.

**Acceptance Criteria:**
- [ ] Tag input field in detail view with + button to add
- [ ] Tags display as removable badges (click X to remove)
- [ ] Tag operations use `addTagToIdea()` and `removeTagFromIdea()` (US-007)
- [ ] Tag input auto-clears after adding
- [ ] No duplicate tags allowed
- [ ] Suggestions for existing tags (autocomplete)

**Validation Commands:**
```bash
# Level 2: Test tag operations
# 1. Open detail view
# 2. Type "automation" in tag field
# 3. Click + or press Enter
# 4. Verify tag appears as badge
# 5. Click X on badge to remove
# 6. Verify in DB: SELECT * FROM idea_tags WHERE idea_id = '[id]';
```

**If This Fails:**
- Check tag input component renders
- Verify `addTagToIdea()` and `removeTagFromIdea()` are called
- Check for duplicates before adding
- Verify DB operations work

---

⏸️ **CHECKPOINT: IDEA_CAPTURE** ⏸️

**Validation Gate Before Phase 5:**
- [ ] Sidebar renders and toggles correctly
- [ ] Form validates and saves ideas
- [ ] Detail view opens and edits work
- [ ] Tags add/remove correctly
- [ ] All changes sync with Supabase

---

## Phase 5: Advanced Features [CHECKPOINT: ADVANCED]

### US-016: Implement Idea Linking System
**Estimated Iterations:** 1
**Points:** 3

**Description:** As a user, I need to link related ideas so I can build a knowledge graph.

**Acceptance Criteria:**
- [ ] In detail view, "Link Ideas" section shows existing links
- [ ] "Add Link" opens a select dropdown to choose another idea
- [ ] Link type selector: related / builds_on / combines_with
- [ ] Link operations use `addIdeaLink()` and `removeIdeaLink()` (US-007)
- [ ] Linked ideas appear as clickable badges/cards
- [ ] Clicking linked idea opens its detail view
- [ ] No self-links allowed (can't link idea to itself)

**Validation Commands:**
```bash
# Level 2: Test linking
# 1. Open idea detail view
# 2. Click "Add Link"
# 3. Select another idea from dropdown
# 4. Choose link_type "related"
# 5. Verify link appears as badge
# 6. Click linked idea - should open its detail view
# 7. Verify in DB: SELECT * FROM idea_links WHERE idea_id_from = '[id]';
```

**If This Fails:**
- Check `addIdeaLink()` function returns link object
- Verify dropdown shows other ideas
- Check for self-link prevention
- Verify linked idea cards render
- Check navigation to linked idea works

---

### US-017: Create Discovery Panel - Search & Filter
**Estimated Iterations:** 1
**Points:** 5

**Description:** As a user, I need to search and filter ideas so I can find what I'm looking for quickly.

**Acceptance Criteria:**
- [ ] Discovery panel accessible from main nav
- [ ] Search by title, description, problem (full-text search)
- [ ] Filter by status (multi-select)
- [ ] Filter by tools (multi-select: n8n, Supabase, Claude API, Lovable, Other)
- [ ] Filter by complexity (quick/medium/big)
- [ ] Filter by excitement level (1-5 range slider)
- [ ] Filter by source (multi-select)
- [ ] Results display as list with columns: title, status, complexity, tools
- [ ] Clicking result opens detail view
- [ ] Filters are chainable (AND logic)

**Validation Commands:**
```bash
# Level 2: Test search & filters
# 1. Open Discovery panel
# 2. Search for "automation"
# 3. Verify results show ideas matching search
# 4. Filter by status "designing"
# 5. Filter by tool "n8n"
# 6. Verify results match all filters
# 7. Clear filters - all ideas return
```

**If This Fails:**
- Check search input captures text correctly
- Verify filter state updates on selection
- Check query logic applies all filters
- Verify results update when filters change
- Check sorting is consistent (by date, title)

---

### US-018: Add Discovery Features - Find Unlinked & Combinable Ideas
**Estimated Iterations:** 1
**Points:** 3

**Description:** As a user, I need to discover unlinked and combinable ideas so I can connect related concepts.

**Acceptance Criteria:**
- [ ] "Find Unlinked Ideas" button in discovery panel
- [ ] Shows ideas with 0 links (isolated ideas)
- [ ] "Find Combinable Ideas" button
- [ ] Shows ideas sharing same tools OR same beneficiary
- [ ] Results grouped by commonality (shared tool, shared beneficiary)
- [ ] Each result shows: idea title, shared property, idea status
- [ ] Clicking result opens detail view with link suggestion
- [ ] # CRITICAL: Combinable query is performant (uses indexed columns)

**Validation Commands:**
```bash
# Level 2: Test discovery features
# 1. Click "Find Unlinked Ideas"
# 2. Verify results show ideas with no links
# 3. Click "Find Combinable Ideas"
# 4. Verify results show ideas with shared tools/beneficiary
# 5. Verify results are grouped logically
```

**If This Fails:**
- Check links query returns correct data (idea_links table)
- Verify tools/beneficiary matching logic
- Check indexes on tools, beneficiary (from US-002)
- Verify results are grouped correctly

---

### US-019: Add Diagram Templates (Mermaid)
**Estimated Iterations:** 1
**Points:** 3

**Description:** As a user, I need diagram templates so I can visualize idea flow and architecture.

**Acceptance Criteria:**
- [ ] In detail view, if diagram_type is set, show "View Diagram Template" button
- [ ] Click button displays Mermaid diagram as preview (read-only)
- [ ] Templates:
  - Flowchart: basic swimlane-style template
  - Architecture: component boxes + connections
  - Mind Map: central idea with branches
  - Sequence: actor interactions over time
  - PPTX: slide outline (text template)
- [ ] Diagram has "Copy Template" button to copy Mermaid code
- [ ] Can paste code into Mermaid Live Editor
- [ ] Template includes placeholder text user can customize

**Validation Commands:**
```bash
# Level 2: Test diagram templates
# 1. Create idea with diagram_type = "flowchart"
# 2. Open detail view
# 3. Click "View Diagram Template"
# 4. Verify Mermaid diagram renders
# 5. Click "Copy Template"
# 6. Paste in Mermaid Live Editor (https://mermaid.live)
# 7. Verify it's valid Mermaid syntax
```

**If This Fails:**
- Check Mermaid is installed: `npm ls mermaid`
- Verify Mermaid diagram syntax is correct
- Check copy-to-clipboard function works
- Verify template text is selectable

---

### US-020: Add Source Icons & Complexity Badges
**Estimated Iterations:** 1
**Points:** 2

**Description:** As a user, I need visual indicators for source and complexity so I can quickly assess ideas.

**Acceptance Criteria:**
- [ ] Source icons: Claude (C), ChatGPT (G), Client (💼), Shower Thought (💡), Other (?)
- [ ] Complexity badges: Quick Win (green), Medium Build (yellow), Big Project (red)
- [ ] Icons/badges display on cards in Kanban and discovery results
- [ ] Hover over badge shows full text
- [ ] Consistent styling across all views

**Validation Commands:**
```bash
# Level 2: Visual inspection
# 1. Load Kanban board
# 2. Verify all cards show complexity badge with color
# 3. Verify source icon in corner
# 4. Hover over badge - tooltip shows full text
# 5. Check consistency across cards and list views
```

**If This Fails:**
- Check icon/badge components render
- Verify color mapping (complexity)
- Check tooltip library is working
- Verify styling consistent

---

⏸️ **CHECKPOINT: ADVANCED** ⏸️

**Validation Gate Before Phase 6:**
- [ ] Linking system works
- [ ] Search and filters functional
- [ ] Discovery features (unlinked, combinable) work
- [ ] Diagram templates render and copy
- [ ] Icons and badges display correctly

---

## Phase 6: Polish & Deployment [CHECKPOINT: DONE]

### US-021: Implement Keyboard Shortcuts & Accessibility
**Estimated Iterations:** 1
**Points:** 2

**Description:** As a power user, I need keyboard shortcuts so I can work faster without mouse.

**Acceptance Criteria:**
- [ ] Shortcuts:
  - `Cmd/Ctrl + K`: Open search/discovery
  - `Cmd/Ctrl + N`: New idea
  - `Escape`: Close modal/detail view
  - `Tab`: Navigate between form fields
- [ ] All interactive elements keyboard-accessible
- [ ] Focus indicators visible (outline on focus)
- [ ] Accessibility: ARIA labels on icons, semantic HTML

**Validation Commands:**
```bash
# Level 2: Test shortcuts
# 1. Press Cmd/Ctrl + K - search should open
# 2. Press Cmd/Ctrl + N - new idea form should open
# 3. Press Escape - modal should close
# 4. Tab through form - should navigate in order
```

**If This Fails:**
- Check event listeners for keyboard shortcuts
- Verify focus management in modals
- Check ARIA labels added to icon buttons
- Verify semantic HTML structure

---

### US-022: Add Export Functionality
**Estimated Iterations:** 1
**Points:** 2

**Description:** As a user, I need to export ideas so I can share or archive them.

**Acceptance Criteria:**
- [ ] "Export Ideas" button in discovery panel
- [ ] Export options: JSON, CSV
- [ ] Include all fields: title, description, status, tools, tags, links
- [ ] CSV includes one idea per row with tab-separated fields
- [ ] JSON is pretty-printed and valid
- [ ] Filename includes date: `ideas-2025-01-30.json`
- [ ] Dialog shows preview before download

**Validation Commands:**
```bash
# Level 2: Test export
# 1. Click "Export Ideas"
# 2. Select JSON format
# 3. Click preview
# 4. Verify all ideas included
# 5. Click download
# 6. Verify file saved with correct filename
# 7. Open file - verify valid JSON
```

**If This Fails:**
- Check export button click handler
- Verify data formatting (JSON/CSV)
- Check file download works
- Verify all fields included in export

---

### US-023: Setup Deployment to Vercel
**Estimated Iterations:** 1
**Points:** 3

**Description:** As a team, I need the app deployed so it's accessible from anywhere.

**Acceptance Criteria:**
- [ ] GitHub repo created and synced
- [ ] Vercel project created and connected to GitHub
- [ ] Environment variables (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY) configured in Vercel
- [ ] Deploy from main branch automatically
- [ ] Live URL accessible (https://[project].vercel.app)
- [ ] All features work on production
- [ ] # CRITICAL: Environment variables not visible in browser console

**Validation Commands:**
```bash
# Level 1: Check repo
git remote -v
# Should show GitHub origin

# Level 2: Deploy test
# Push to main branch
git add .
git commit -m "Deploy to Vercel"
git push origin main
# Monitor Vercel dashboard - should auto-deploy

# Level 3: Verify production
# Open https://[project].vercel.app
# Test: create idea, drag card, search filters
# Open DevTools - verify env vars NOT in window
```

**If This Fails:**
- Check GitHub credentials configured
- Verify Vercel project linked to correct repo
- Check environment variables in Vercel dashboard
- Verify deploy logs for build errors
- Check VITE_ prefix on env vars (required for Vite)

---

### US-024: Create Documentation & README
**Estimated Iterations:** 1
**Points:** 2

**Description:** As a new user, I need documentation so I understand how to use the system.

**Acceptance Criteria:**
- [ ] README.md: project description, features, tech stack, how to use
- [ ] SETUP.md: local development setup (clone, npm install, env vars, npm run dev)
- [ ] FEATURES.md: detailed feature descriptions with screenshots/GIFs
- [ ] ARCHITECTURE.md: database schema, API patterns, component structure
- [ ] TROUBLESHOOTING.md: common issues and solutions
- [ ] All docs have table of contents and clear sections

**Validation Commands:**
```bash
# Level 1: Check docs exist
ls -la *.md
# Should include: README.md, SETUP.md, FEATURES.md, ARCHITECTURE.md, TROUBLESHOOTING.md
```

**If This Fails:**
- Create missing doc files
- Ensure docs use clear headings and formatting
- Add images/diagrams where helpful
- Proofread for clarity

---

### US-025: Final Testing & Bug Fixes
**Estimated Iterations:** 1
**Points:** 3

**Description:** As QA, I need to test all features so the launch is smooth.

**Acceptance Criteria:**
- [ ] Create 20+ test ideas with varied data (all complexities, tools, sources)
- [ ] Test all drag-drop scenarios (across columns, multiple ideas)
- [ ] Test search with different queries (partial match, no match, special characters)
- [ ] Test filters (single filter, multiple filters, clear all)
- [ ] Test discovery features (unlinked, combinable)
- [ ] Test detail view: edit, save, add/remove tags, link ideas
- [ ] Test export (JSON, CSV)
- [ ] Test keyboard shortcuts
- [ ] Test responsive design (desktop, tablet, mobile)
- [ ] Test on multiple browsers (Chrome, Firefox, Safari)
- [ ] Fix any bugs found
- [ ] Verify console has no errors/warnings

**Validation Commands:**
```bash
# Level 3: Full integration test
# 1. Load app on desktop
# 2. Create 5 test ideas with different data
# 3. Drag ideas across columns
# 4. Open detail view, edit idea, add tags, link ideas
# 5. Use discovery: search, filter, find unlinked, find combinable
# 6. Export to JSON and CSV
# 7. Test on mobile/tablet
# 8. Open DevTools - verify no console errors
```

**If This Fails:**
- Record failing scenario
- Check console for error messages
- Verify bug in Supabase vs. frontend
- Create ticket for each bug
- Re-test after fix

---

⏸️ **CHECKPOINT: DONE** ⏸️

**Final Validation Gate:**
- [ ] All 25 stories completed
- [ ] Full end-to-end test passes
- [ ] Zero console errors
- [ ] Deployed to Vercel and live
- [ ] Documentation complete
- [ ] All features match brief

---

## Validation Strategy (Multi-Level)

### Level 1: Syntax & Style
```bash
npm run lint          # Check TypeScript + ESLint
npm run type-check   # Verify types
```

### Level 2: Unit Tests
Each story includes validation commands - run after completing that story.

### Level 3: Integration Tests
Run full end-to-end test (US-025) before marking complete.

---

## Non-Goals

- Real-time collaboration (single-user mode)
- Mobile app (responsive web only)
- Offline support (requires online connection)
- AI-powered idea suggestions (future enhancement)
- Integration with external note-taking apps (future enhancement)
- Permission levels/access control (no auth needed)

---

## Testing Strategy

**Sample Idea Data:**
```json
{
  "title": "Kanban for Ideas",
  "description": "Visual system for managing ideas",
  "problem": "Ideas scattered across conversations",
  "beneficiary": "Solo creators, makers",
  "excitement_level": 5,
  "complexity": "medium",
  "source": "shower_thought",
  "diagram_type": "flowchart",
  "tools": ["supabase", "claude_api"],
  "tags": ["organization", "productivity"]
}
```

**Test Scenarios:**
1. Empty board → Create idea → Appears in Spark column
2. Idea in Spark → Drag to Exploring → Status updates in Supabase
3. Detail view → Edit title → Save → Changes persist
4. Add tag → Refresh page → Tag still present
5. Link two ideas → View from either direction → Both directions visible
6. Search "automation" → Results only show matching ideas
7. Export JSON → Valid JSON with all ideas and relationships
8. Mobile view → All features accessible, responsive layout

---

## Dependencies

- React 18
- Vite
- Tailwind CSS 3
- Supabase JS client
- @dnd-kit (for drag-drop)
- React Hook Form
- Zod
- React Query (or SWR)
- Mermaid.js
- date-fns (for date formatting)
