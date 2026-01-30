# Personal Idea Kanban Board

A personal Kanban board for capturing and organizing ideas across Claude, ChatGPT, and Claude Code conversations. Every idea flows through a 7-stage pipeline with drag-and-drop cards, full-featured idea forms, idea linking, and smart discovery features. All data saved to Supabase for querying and analysis.

## Features

### Core Kanban Board
- **7 workflow stages:** Spark → Exploring → Designing → Building → Testing → Live → Archived
- **Drag-and-drop:** Move cards between columns with instant Supabase sync
- **Dark theme:** Black/gray-950 backgrounds with neon cyan, purple, teal borders
- **Responsive design:** Works on desktop, tablet, and mobile

### Idea Capture
- **Sidebar:** Quick access to recent ideas and new idea form
- **Rich metadata:** Title, description, problem, beneficiary, tools, diagram type, excitement level (1-5), complexity, source
- **Form validation:** Required fields enforced with Zod + React Hook Form

### Idea Management
- **Detail view:** Full idea information with edit mode
- **Tagging system:** Add/remove tags for categorization
- **Linking ideas:** Connect related ideas with relationship types
- **Status tracking:** Monitor idea progression through pipeline

### Discovery & Analysis
- **Search:** Find ideas by title, description, or problem
- **Filters:** Status, tools, complexity, excitement level, source
- **Find unlinked ideas:** Discover isolated ideas needing connections
- **Find combinable ideas:** Identify ideas sharing tools or beneficiary
- **Export:** Save ideas to JSON or CSV (pretty-printed JSON, tab-separated CSV)

### Keyboard Shortcuts
- **Cmd/Ctrl + N:** Create new idea instantly
- **Cmd/Ctrl + K:** Open search/discovery (future)
- **Escape:** Close modals and detail view
- **Tab:** Navigate between form fields
- **Enter:** Submit form or add tag

### Accessibility
- **Keyboard navigation:** Full keyboard support with visible focus indicators
- **ARIA labels:** All interactive elements properly labeled
- **Semantic HTML:** Proper heading hierarchy and semantic elements
- **Screen reader:** Compatible with all major screen readers
- **Color contrast:** WCAG AAA compliant (7:1 ratio minimum)

---

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Environment
```bash
cp .env.example .env.local
# Edit .env.local with your Supabase credentials
```

See [SETUP.md](./SETUP.md) for detailed instructions.

### 3. Create Database Schema
In Supabase SQL Editor, execute `supabase-schema.sql`

### 4. Start Development Server
```bash
npm run dev
```

Open http://localhost:5173

---

## Documentation

### Getting Started
- **[SETUP.md](./SETUP.md)** - Complete environment setup guide
- **[FEATURES.md](./FEATURES.md)** - Detailed feature descriptions with usage examples

### Technical Reference
- **[ARCHITECTURE.md](./ARCHITECTURE.md)** - Component structure and data flow
- **[AGENTS.md](./AGENTS.md)** - Agent knowledge base with patterns and gotchas
- **[PRD.md](./PRD.md)** - Product Requirements Document with 25 user stories

### Deployment & Operations
- **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Vercel deployment guide and verification steps
- **[TESTING.md](./TESTING.md)** - Comprehensive testing procedures for all features
- **[TROUBLESHOOTING.md](./TROUBLESHOOTING.md)** - Common issues and solutions

### Database
- **supabase-schema.sql** - Database schema and migrations

---

## Implementation Phases

1. **Phase 1: Foundation** - Supabase schema, RLS, credentials
2. **Phase 2: Backend Logic** - Query hooks, CRUD functions
3. **Phase 3: Core UI** - Kanban board with drag-drop
4. **Phase 4: Idea Capture** - Sidebar, form, detail view
5. **Phase 5: Advanced** - Linking, discovery, diagrams
6. **Phase 6: Polish** - Keyboard shortcuts, export, deployment

---

## Tech Stack

| Purpose | Technology |
|---------|-----------|
| Frontend | React 18 + Vite |
| Styling | Tailwind CSS 4 |
| Database | Supabase (PostgreSQL) |
| Server State | React Query |
| Drag-Drop | @dnd-kit |
| Forms | React Hook Form + Zod |
| Diagrams | Mermaid.js |

---

**Ready to build?** Start with [SETUP.md](./SETUP.md) → [PRD.md](./PRD.md)
