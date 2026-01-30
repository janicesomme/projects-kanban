# Architecture Guide

Technical architecture and component structure of the Idea Kanban Board.

## Table of Contents
1. [System Architecture](#system-architecture)
2. [Component Structure](#component-structure)
3. [Data Flow](#data-flow)
4. [State Management](#state-management)
5. [Database Schema](#database-schema)
6. [API Integration](#api-integration)
7. [Performance Considerations](#performance-considerations)

---

## System Architecture

### High-Level Overview

```
┌─────────────────────────────────────────────┐
│           Browser / Client Side             │
├─────────────────────────────────────────────┤
│                                             │
│  React Application (Vite)                   │
│  ├─ Components (TSX)                        │
│  ├─ Hooks (Custom)                          │
│  ├─ State (React Query)                     │
│  └─ Styling (Tailwind CSS)                  │
│                                             │
└─────────────┬───────────────────────────────┘
              │
              │ HTTPS REST API
              │
┌─────────────▼───────────────────────────────┐
│        Supabase (PostgreSQL)                │
├─────────────────────────────────────────────┤
│                                             │
│  Database Tables:                           │
│  ├─ ideas (core data)                       │
│  ├─ idea_tags (tagging system)              │
│  ├─ idea_tools (tool associations)          │
│  └─ idea_links (idea relationships)         │
│                                             │
└─────────────────────────────────────────────┘
```

### Key Technologies

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend Framework** | React 18 + TypeScript | UI components and state |
| **Build Tool** | Vite 7 | Fast development and production builds |
| **Styling** | Tailwind CSS 4 | Responsive dark theme |
| **Form Management** | React Hook Form + Zod | Form handling and validation |
| **Server State** | React Query (TanStack) | Database state management and caching |
| **Drag-Drop** | @dnd-kit | Kanban board interactions |
| **Database** | Supabase (PostgreSQL) | Data persistence |
| **Diagrams** | Mermaid.js | Client-side diagram rendering |
| **HTTP Client** | Supabase JS SDK | REST API calls |

---

## Component Structure

### Directory Layout

```
src/
├── components/                 # React components
│   ├── KanbanBoard.tsx        # Main 7-column layout
│   ├── IdeaCard.tsx           # Individual idea card
│   ├── IdeaForm.tsx           # Create/edit form
│   ├── IdeaFormModal.tsx      # Form modal wrapper
│   ├── IdeaDetailView.tsx     # Side panel detail view
│   ├── IdeaSidebar.tsx        # Left sidebar with recent list
│   ├── ExportButton.tsx       # Export to JSON/CSV
│   ├── MermaidDiagram.tsx     # Diagram renderer
│   ├── Toast.tsx              # Toast notifications
│   └── IdeaCard.tsx.bak       # Backup
│
├── hooks/                      # Custom React hooks
│   ├── useAllIdeas.ts         # Fetch all ideas
│   ├── useIdeasByStatus.ts    # Fetch ideas filtered by status
│   ├── useIdeaMutations.ts    # CRUD operations
│   └── useKeyboardShortcuts.ts # Keyboard shortcuts
│
├── lib/                        # Utilities and setup
│   ├── supabase.ts            # Supabase client initialization
│   └── validation.ts          # Zod schemas (if extracted)
│
├── types/                      # TypeScript type definitions
│   └── index.ts               # All type definitions
│
├── App.jsx                     # Root component
├── main.jsx                    # React DOM mount
├── index.css                   # Global styles
└── App.css                     # App-specific styles
```

### Component Responsibilities

#### KanbanBoard.tsx
**Purpose:** Main workspace showing all 7 columns

**Key Features:**
- Displays all ideas organized by status
- Implements drag-and-drop with @dnd-kit
- Optimistic UI updates
- Responsive column layout

**Props:**
```typescript
interface KanbanBoardProps {
  onIdeaClick?: (idea: Idea) => void;
}
```

**State:**
- `optimisticUpdates`: Temporary status changes during drag
- `draggedCardId`: Currently dragged idea ID

---

#### IdeaCard.tsx
**Purpose:** Individual idea card display

**Key Features:**
- Shows idea title, status, tags
- Clickable to open detail view
- Loading skeleton state
- Responsive sizing

**Props:**
```typescript
interface IdeaCardProps {
  idea: Idea;
  onClick?: () => void;
  isLoading?: boolean;
}
```

---

#### IdeaForm.tsx
**Purpose:** Form for creating and editing ideas

**Key Features:**
- All idea fields with validation
- Radio buttons for complexity, source
- Multi-select checkboxes for tools
- Real-time validation with Zod
- Uses React Hook Form for state

**Props:**
```typescript
interface IdeaFormProps {
  idea?: Idea;  // If provided, form is edit mode
  onSuccess?: () => void;
  onCancel?: () => void;
}
```

**Form Fields:**
- Title, Description (required)
- Problem, Beneficiary (optional)
- Excitement Level (1-5 stars)
- Complexity, Source, Diagram Type (selects)
- Tools (multi-select checkboxes)

---

#### IdeaDetailView.tsx
**Purpose:** Side panel showing full idea details

**Key Features:**
- Slides in from right
- Shows all idea metadata
- Tag management (add/remove)
- Related ideas list
- Edit mode toggle
- Timestamps

**Props:**
```typescript
interface IdeaDetailViewProps {
  idea: Idea | null;
  isOpen: boolean;
  onClose: () => void;
  onRelatedIdeaClick?: (idea: Idea) => void;
}
```

---

#### IdeaSidebar.tsx
**Purpose:** Left sidebar with recent ideas and controls

**Key Features:**
- Shows 10 most recent ideas
- "New Idea" button
- Collapse/expand toggle
- Export button
- Responsive mobile overlay

**Props:**
```typescript
interface IdeaSidebarProps {
  onIdeaClick?: (idea: Idea) => void;
  onNewIdeaClick?: () => void;
}
```

---

#### ExportButton.tsx
**Purpose:** Export ideas to JSON or CSV

**Key Features:**
- Format selection (JSON/CSV)
- Preview dialog
- Proper escaping and formatting
- Filename with date stamp

**Props:**
```typescript
interface ExportButtonProps {
  ideas: Idea[];
  className?: string;
}
```

---

#### Toast.tsx
**Purpose:** Toast notification system

**Key Features:**
- Success, error, info message types
- Auto-dismiss after 3 seconds
- Stacked notifications
- useToast hook for triggering

**Methods:**
```typescript
const { addToast } = useToast();
addToast('Message', 'success' | 'error' | 'info');
```

---

## Data Flow

### Fetch Data Flow

```
1. Component mounts
   ↓
2. useAllIdeas() hook runs
   ↓
3. React Query checks cache
   ↓
4. If not cached: useQuery runs queryFn
   ↓
5. Supabase SDK makes HTTP request
   ↓
6. Supabase returns data
   ↓
7. React Query caches result
   ↓
8. Component re-renders with data
   ↓
9. Data displayed on screen
```

### Create/Update Data Flow (Optimistic Update Pattern)

```
1. User submits form
   ↓
2. Component calls useIdeaMutations().createIdea()
   ↓
3. Optimistic: UI updates immediately
   ↓
4. Mutation: API request sent to Supabase
   ↓
5. Supabase validates and saves
   ↓
6. If success:
   - Cache invalidated
   - All queries refetch
   - UI confirms change
   ↓
7. If error:
   - UI reverts optimistic update
   - Error toast shown
```

### Drag-Drop Data Flow

```
1. User drags idea from column A to column B
   ↓
2. onDragEnd triggered
   ↓
3. Optimistic: Update local state immediately
   ↓
4. useIdeaMutations().updateIdeaStatus() called
   ↓
5. API request sent to Supabase
   ↓
6. Database updated
   ↓
7. Query cache invalidated
   ↓
8. Ideas refetched (if needed)
   ↓
9. If error during API call:
   - Revert to previous status
   - Show error toast
```

---

## State Management

### React Query Setup

In `App.jsx`:
```typescript
const queryClient = new QueryClient()

<QueryClientProvider client={queryClient}>
  {/* App content */}
</QueryClientProvider>
```

### Query Keys

Central cache keys for data:

| Key | Purpose | Refetch When |
|-----|---------|--------------|
| `['all-ideas']` | All ideas with relations | After create/update/delete |
| `['ideas-by-status', status]` | Ideas filtered by status | Status filter changes |

### Local Component State

Each component manages its own UI state:

```typescript
// KanbanBoard
const [optimisticUpdates, setOptimisticUpdates] = useState({})
const [draggedCardId, setDraggedCardId] = useState(null)

// IdeaDetailView
const [isEditMode, setIsEditMode] = useState(false)

// IdeaSidebar
const [isCollapsed, setIsCollapsed] = useState(false)
```

### React Hook Form State

Form state is isolated to IdeaForm:

```typescript
const {
  register,      // Register input fields
  control,       // For complex inputs
  watch,         // Watch field values
  formState,     // Validation errors, submitting state
  handleSubmit,  // Submit handler with validation
} = useForm<IdeaFormSchema>({
  resolver: zodResolver(ideaFormSchema),
  defaultValues: {...}
})
```

---

## Database Schema

### Tables

#### `ideas` (Core Table)

```sql
CREATE TABLE ideas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(200) NOT NULL,
  description VARCHAR(2000) NOT NULL,
  problem VARCHAR(500),
  beneficiary VARCHAR(500),
  status VARCHAR(50) NOT NULL DEFAULT 'spark',
  excitement_level INTEGER CHECK (excitement_level >= 1 AND excitement_level <= 5),
  complexity VARCHAR(50) NOT NULL,
  source VARCHAR(50) NOT NULL,
  diagram_type VARCHAR(50) NOT NULL DEFAULT 'none',
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);
```

#### `idea_tags` (Many-to-Many)

```sql
CREATE TABLE idea_tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idea_id UUID NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
  tag VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT now(),
  UNIQUE(idea_id, tag)  -- Prevent duplicate tags on same idea
);
```

#### `idea_tools` (Many-to-Many)

```sql
CREATE TABLE idea_tools (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idea_id UUID NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
  tool VARCHAR(50) NOT NULL,
  created_at TIMESTAMP DEFAULT now(),
  UNIQUE(idea_id, tool)  -- Prevent duplicate tools
);
```

#### `idea_links` (Many-to-Many)

```sql
CREATE TABLE idea_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idea_id_from UUID NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
  idea_id_to UUID NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
  link_type VARCHAR(50) NOT NULL,  -- 'related', 'builds_on', 'combines_with'
  created_at TIMESTAMP DEFAULT now()
);
```

### Relationships

```
ideas (1)
├── idea_tags (many) - Tagging
├── idea_tools (many) - Tool associations
└── idea_links (many) - Relationships to other ideas
```

---

## API Integration

### Supabase Client Setup

In `lib/supabase.ts`:
```typescript
import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)
```

### Query Examples

**Fetch All Ideas with Relations:**
```typescript
const { data, error } = await supabase
  .from('ideas')
  .select(`
    *,
    idea_tags(tag),
    idea_tools(tool),
    idea_links(link_type, idea_id_to)
  `)
  .order('created_at', { ascending: false })
```

**Create Idea with Tags:**
```typescript
// 1. Insert idea
const { data: idea } = await supabase
  .from('ideas')
  .insert([{ title, description, ...other }])
  .select()
  .single()

// 2. Insert tags
await supabase
  .from('idea_tags')
  .insert(tags.map(tag => ({ idea_id: idea.id, tag })))
```

**Update Idea Status:**
```typescript
await supabase
  .from('ideas')
  .update({ status: 'exploring', updated_at: new Date().toISOString() })
  .eq('id', ideaId)
```

### Error Handling

```typescript
try {
  const { data, error } = await supabase
    .from('ideas')
    .select('*')

  if (error) throw error
  return data
} catch (error) {
  console.error('Supabase error:', error.message)
  throw new Error(`Failed to fetch ideas: ${error.message}`)
}
```

---

## Performance Considerations

### Client-Side Optimization

**Code Splitting:**
- Components loaded on-demand
- Heavy libraries (Mermaid) lazy-loaded

**Caching:**
- React Query caches API responses
- Stale data: 5 minutes (configurable)
- Cache invalidation on mutations

**Lazy Loading:**
```typescript
const MermaidDiagram = lazy(() => import('./components/MermaidDiagram'))
```

### Database Optimization

**Indexes:**
```sql
CREATE INDEX ideas_status_idx ON ideas(status);
CREATE INDEX idea_tags_idea_id_idx ON idea_tags(idea_id);
CREATE INDEX idea_tools_idea_id_idx ON idea_tools(idea_id);
```

**Query Optimization:**
- Fetch relations in single query (select *)
- Limit to necessary fields
- Order by created_at for pagination

### Bundle Size

Target: < 400KB (gzipped)

```
Main JS:   ~120KB gzipped
Mermaid:   ~50KB gzipped
CSS:       ~8KB gzipped
Other:     ~50KB gzipped
────────────────────
Total:     ~228KB gzipped
```

### Network Optimization

**CORS:**
- Supabase handles CORS from browser
- No proxy needed

**Caching Headers:**
- Static assets: 30 days
- HTML: No cache (always fresh)

---

## Deployment Architecture

### Development

```
Local Machine
├─ npm run dev
├─ http://localhost:5173
└─ Hot Module Replacement (HMR)
```

### Production (Vercel)

```
GitHub
├─ Push to main
│
Vercel CI/CD
├─ npm run build
├─ Output: dist/
│
Vercel CDN
├─ Global edge network
├─ Instant cache invalidation
└─ HTTPS, HTTP/2
```

### Supabase (Database)

```
Supabase Cloud
├─ PostgreSQL Database
├─ REST API
├─ Realtime (available but unused)
└─ Authentication (disabled - single user)
```

---

## Future Architecture Improvements

### Authentication (Multi-User)

```
Current: No auth
├─ RLS disabled
├─ Single user assumption
└─ Public anon key

Future:
├─ Supabase Auth enabled
├─ RLS policies per user
├─ JWT tokens
└─ Protected API routes
```

### Real-Time Collaboration

```
Current: REST API polling
├─ Query cache invalidation
└─ Optimistic updates

Future: WebSockets
├─ Supabase Realtime
├─ Live cursor positions
├─ Conflict resolution
└─ Instant sync across users
```

### Analytics

```
Current: None

Future: Vercel Analytics
├─ Web Vitals
├─ Page performance
├─ User device info
└─ Error tracking (Sentry)
```

---

*Last updated: 2025-01-30*
