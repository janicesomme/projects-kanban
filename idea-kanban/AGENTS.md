# Agent Knowledge Base: Personal Idea Kanban Board

## Project Patterns

### Technology Stack
- **Frontend:** React 18 + Vite + Tailwind CSS
- **Database:** Supabase (PostgreSQL) - single-user mode (RLS disabled)
- **Drag-Drop:** @dnd-kit/core + @dnd-kit/utilities
- **Forms:** React Hook Form + Zod validation
- **State Management:** React Query (TanStack Query) for server state
- **Diagrams:** Mermaid.js (client-side)
- **Export:** JSON + CSV
- **Deployment:** Vercel

### Project Structure
```
idea-kanban/
├── src/
│   ├── components/
│   │   ├── KanbanBoard.tsx         # Main 7-column layout
│   │   ├── IdeaCard.tsx            # Card display
│   │   ├── IdeaForm.tsx            # New/edit form
│   │   ├── IdeaDetailView.tsx      # Modal detail view
│   │   ├── DiscoveryPanel.tsx      # Search/filter
│   │   ├── IdeaSidebar.tsx         # Sidebar + recent list
│   │   └── MermaidDiagram.tsx      # Diagram renderer
│   ├── hooks/
│   │   ├── useAllIdeas.ts
│   │   ├── useIdeasByStatus.ts
│   │   └── useIdeaMutations.ts     # CRUD functions
│   ├── lib/
│   │   ├── supabase.ts             # Client init
│   │   └── validation.ts           # Zod schemas
│   ├── types/
│   │   └── index.ts                # TypeScript types
│   └── App.tsx
├── .env.local                       # Supabase credentials
├── tailwind.config.js               # Dark mode config
├── vite.config.ts
└── package.json
```

### Naming Conventions
- **Database tables:** snake_case (ideas, idea_tags, idea_links, idea_tools)
- **Database columns:** snake_case (idea_id, created_at, excitement_level)
- **React components:** PascalCase (KanbanBoard, IdeaCard)
- **Hook functions:** camelCase starting with 'use' (useAllIdeas, useIdeaMutations)
- **Utility functions:** camelCase (createIdea, updateIdeaStatus)
- **Enums:** UPPER_SNAKE_CASE (IDEA_STATUS, COMPLEXITY_LEVEL)

### Status Flow
```
spark → exploring → designing → building → testing → live → archived
```
Only forward movement is typical, but users can move ideas backward too.

### Complexity Levels
- quick: Quick win, <1 hour
- medium: Medium build, <1 week
- big: Big project, >1 week

### Excitement Level
1-5 stars, stored as integer 1-5 in database

---

## CRITICAL Markers System

# CRITICAL: Single-user mode - RLS is DISABLED
All tables are readable/writable without authentication. This is intentional for internal use.

# CRITICAL: UUIDs are required for all id columns
Use `gen_random_uuid()` as default in SQL schema. Never use sequential IDs.

# CRITICAL: Timestamps use UTC with `now()` default
All `created_at` and `updated_at` columns must have `DEFAULT now()` in SQL.

# CRITICAL: Foreign keys reference by UUID
Ensure idea_id in related tables matches the UUID type in ideas table.

# CRITICAL: Status updates must be atomic
Never split a status update across multiple operations - always update in single transaction.

# CRITICAL: Optimistic updates in UI
Update the UI immediately when dragging cards, then sync with Supabase. Don't wait for response.

# CRITICAL: Environment variables must have VITE_ prefix
Vite only exposes variables prefixed with VITE_ to the browser. No secrets.

# CRITICAL: React Query cache invalidation
After mutations (create/update/delete), invalidate the queryKey so data refetches.

# CRITICAL: Tag deduplication
Use upsert logic (INSERT ... ON CONFLICT) to prevent duplicate tags on same idea.

# CRITICAL: Diagram type validation
Only accept: flowchart, architecture, pptx, mind_map, sequence, none (case-insensitive).

# CRITICAL: Link type validation
Only accept: related, builds_on, combines_with (case-insensitive).

---

## Common Gotchas

### Supabase

- RLS is DISABLED, so `.select()` queries work without authentication
- `.from('table')` returns a QueryBuilder, must call `.data` to get results
- Timestamp `updated_at` won't auto-update on UPDATE - must explicitly set it
- Foreign key constraints prevent deletion of ideas with tags/links - delete related first or use cascade
- The anon key is public - it's fine, there's no auth anyway
- Webhook URLs are different in development vs. production (not applicable here, but keep in mind for future)

### React Query

- After creating an idea, must invalidate `'all-ideas'` query key so sidebar updates
- By default, cached data is stale for 5 minutes - won't auto-refetch unless specifically triggered
- Keys must be serializable (strings/arrays only, not objects)
- Mutations need `.mutateAsync()` for error handling, not just `.mutate()`

### Drag-Drop (@dnd-kit)

- Every draggable and droppable needs a unique `id` (string) - UUID works great
- Column IDs should match status names exactly (e.g., "spark", "exploring")
- Dragging fires event on drop, not during drag - update state in `onDragEnd`
- Animations work with CSS transitions, not JavaScript animations
- Drag overlay prevents clicks on dragged item - use `<DragOverlay>` component

### Forms (React Hook Form)

- `.register()` and `.watch()` for controlled components
- Validation errors go in `formState.errors` - check before rendering
- `handleSubmit()` validates before calling submit handler
- File uploads not supported - stick to text fields
- Multi-select fields need value as array, not comma-separated string

### Tailwind Dark Mode

- Configured in `tailwind.config.js` with `darkMode: 'class'`
- Apply `dark:` prefix to all dark mode styles
- Set `class="dark"` on root HTML or body element
- Color palette: use `gray-950` for darkest, `cyan-500` for neon cyan

### Mermaid

- Diagrams render client-side, not server-side - bigger bundles
- Mermaid syntax is strict - validate with Mermaid Live Editor before saving as template
- Diagrams in SVG format - use `mermaid-react` package for easier integration
- Themes can be dark or light - no custom theme override needed for this project

---

## Reusable Patterns

### Pattern: Fetch All Ideas with Relations

```typescript
// In useAllIdeas hook
const { data: ideas } = useQuery({
  queryKey: ['all-ideas'],
  queryFn: async () => {
    const { data, error } = await supabase
      .from('ideas')
      .select(`
        *,
        idea_tags(tag),
        idea_tools(tool),
        idea_links(link_type, idea_id_to)
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }
});
```

When to use: Whenever you need full idea data with all relationships. Caches automatically.

---

### Pattern: Optimistic Update on Drag

```typescript
// In KanbanBoard component
const handleDragEnd = (event) => {
  const { active, over } = event;
  const ideaId = active.id;
  const newStatus = over.id; // Column ID = status

  // Optimistic update: update UI immediately
  setIdeas(prev => prev.map(idea =>
    idea.id === ideaId ? { ...idea, status: newStatus } : idea
  ));

  // Sync with Supabase in background
  updateIdeaStatus(ideaId, newStatus).catch(error => {
    // If fails, revert UI
    queryClient.invalidateQueries({ queryKey: ['all-ideas'] });
  });
};
```

When to use: Any user interaction that should feel instant. Don't wait for DB confirmation.

---

### Pattern: Create Idea with Related Data

```typescript
// In useIdeaMutations hook
const createIdeaMutation = useMutation({
  mutationFn: async (formData) => {
    // 1. Insert idea
    const { data: newIdea, error: ideaError } = await supabase
      .from('ideas')
      .insert([{
        title: formData.title,
        description: formData.description,
        status: 'spark', // All new ideas start as spark
        // ... other fields
      }])
      .select()
      .single();

    if (ideaError) throw ideaError;

    // 2. Insert tools
    if (formData.tools?.length > 0) {
      const toolRecords = formData.tools.map(tool => ({
        idea_id: newIdea.id,
        tool: tool
      }));
      const { error: toolsError } = await supabase
        .from('idea_tools')
        .insert(toolRecords);
      if (toolsError) throw toolsError;
    }

    return newIdea;
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['all-ideas'] });
  }
});
```

When to use: Creating an idea with multiple tags/tools. Insert parent first, then children.

---

### Pattern: Zod Schema with Enum Validation

```typescript
// In lib/validation.ts
import { z } from 'zod';

export const IdeaFormSchema = z.object({
  title: z.string().min(1, 'Title required').max(200),
  description: z.string().min(1, 'Description required').max(500),
  problem: z.string().optional(),
  beneficiary: z.string().optional(),
  excitement_level: z.number().min(1).max(5),
  complexity: z.enum(['quick', 'medium', 'big']),
  source: z.enum(['claude', 'chatgpt', 'client', 'shower', 'other']),
  diagram_type: z.enum(['flowchart', 'architecture', 'pptx', 'mind_map', 'sequence', 'none']),
  tools: z.array(z.enum(['n8n', 'supabase', 'claude_api', 'lovable', 'other']))
});

type IdeaFormData = z.infer<typeof IdeaFormSchema>;
```

When to use: Any form validation. Combines runtime + TypeScript validation.

---

### Pattern: Search with Multiple Filters

```typescript
// In DiscoveryPanel component
const filteredIdeas = ideas.filter(idea => {
  // Text search: match title, description, problem
  if (searchQuery) {
    const query = searchQuery.toLowerCase();
    const matches =
      idea.title.toLowerCase().includes(query) ||
      idea.description.toLowerCase().includes(query) ||
      idea.problem?.toLowerCase().includes(query);
    if (!matches) return false;
  }

  // Status filter: multi-select
  if (selectedStatuses.length > 0 && !selectedStatuses.includes(idea.status)) {
    return false;
  }

  // Tools filter: idea must have at least one selected tool
  if (selectedTools.length > 0) {
    const ideaTools = idea.idea_tools.map(t => t.tool);
    const hasToolMatch = selectedTools.some(tool => ideaTools.includes(tool));
    if (!hasToolMatch) return false;
  }

  // Complexity filter
  if (selectedComplexity && idea.complexity !== selectedComplexity) {
    return false;
  }

  return true;
});
```

When to use: Discovery/search functionality. Chain filters with AND logic.

---

### Pattern: Export to JSON

```typescript
// In DiscoveryPanel component
const handleExport = (format: 'json' | 'csv') => {
  const exportData = ideas.map(idea => ({
    id: idea.id,
    title: idea.title,
    description: idea.description,
    status: idea.status,
    complexity: idea.complexity,
    excitement_level: idea.excitement_level,
    tools: idea.idea_tools.map(t => t.tool).join(', '),
    tags: idea.idea_tags.map(t => t.tag).join(', '),
    created_at: idea.created_at
  }));

  if (format === 'json') {
    const json = JSON.stringify(exportData, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ideas-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  }
};
```

When to use: Export functionality. Handle both JSON and CSV.

---

### Pattern: Keyboard Shortcuts

```typescript
// In App.tsx or custom hook
useEffect(() => {
  const handleKeyDown = (e: KeyboardEvent) => {
    // Cmd/Ctrl + K: Open search
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      setSearchOpen(true);
    }

    // Cmd/Ctrl + N: New idea
    if ((e.metaKey || e.ctrlKey) && e.key === 'n') {
      e.preventDefault();
      setFormOpen(true);
    }

    // Escape: Close modals
    if (e.key === 'Escape') {
      setSearchOpen(false);
      setFormOpen(false);
      setDetailOpen(false);
    }
  };

  window.addEventListener('keydown', handleKeyDown);
  return () => window.removeEventListener('keydown', handleKeyDown);
}, []);
```

When to use: Any keyboard-driven feature. Always preventDefault() for common shortcuts.

---

## Validation Commands for Quick Testing

### Create Test Ideas
```javascript
// In browser console after loading app
const testIdeas = [
  { title: "API Design Tool", complexity: "quick", excitement_level: 5 },
  { title: "AI Training Course", complexity: "big", excitement_level: 4 },
  { title: "Bug Fix for Dashboard", complexity: "medium", excitement_level: 2 }
];

testIdeas.forEach(idea =>
  createIdea({
    ...idea,
    description: "Test description",
    problem: "Test problem",
    beneficiary: "Test user",
    source: "test",
    diagram_type: "none"
  })
);
```

### Drag Test
1. Create 3 ideas
2. Load Kanban board
3. Drag idea from Spark → Exploring
4. Check Supabase: `SELECT id, title, status FROM ideas;`
5. Verify status changed to "exploring"

### Filter Test
1. Create ideas with different complexities
2. Open Discovery panel
3. Select "medium" complexity
4. Verify only medium ideas show
5. Add status filter "designing"
6. Verify results match both filters

### Export Test
1. Create 5 ideas
2. Click "Export Ideas"
3. Select JSON
4. Download file
5. Open file - verify valid JSON

---

## Recovery Hints for Common Issues

### Idea doesn't update after drag
- Check Supabase connection in console
- Verify mutation error in React Query DevTools
- Check status value matches enum (spark/exploring/designing/etc.)
- Check idea_id exists in database

### Form validation errors not showing
- Check Zod schema matches form fields
- Verify `formState.errors` is being read
- Check field `name` attribute matches schema key
- Check React Hook Form is properly installed

### Ideas not loading on page refresh
- Check React Query cache settings
- Verify Supabase query in console
- Check browser Network tab - request succeeds?
- Verify `.select()` query has all necessary fields

### Drag-drop not working
- Check @dnd-kit installed: `npm ls @dnd-kit/core`
- Verify all draggables have unique `id`
- Verify all droppables have ID matching status
- Check `onDragEnd` handler is attached
- Open DevTools - any JS errors?

### Keyboard shortcuts not working
- Check event listeners added in useEffect
- Verify `preventDefault()` called
- Check component focuses event listener
- Test in console: `window.addEventListener('keydown', ...)`

### Dark mode colors not showing
- Check `class="dark"` on root element
- Verify Tailwind config has `darkMode: 'class'`
- Check color classes use `dark:` prefix
- Clear browser cache
- Test in incognito window

---

## Future Enhancement Hooks

These are not in scope for MVP, but note where they could fit:

- **AI Idea Suggestions:** Claude API prompt: "Suggest ideas that combine [tool1] and [tool2]"
- **Idea Templates:** Pre-filled forms for common idea types (Feature, Bug Fix, Learning, Integration)
- **Time Tracking:** Add `time_spent` and `hours_worked` fields to track project time
- **Idea Import:** CSV/Notion import for bulk loading ideas
- **Real-time Collaboration:** Add auth + websockets for multi-user mode
- **Idea Rating:** Let ideas be rated by others (requires multi-user)
- **Archive Cleanup:** Auto-move old archived ideas to cold storage
- **Analytics Dashboard:** Show idea throughput, average complexity, tools used most

---

*Updated by RALPH as patterns emerge during implementation.*
