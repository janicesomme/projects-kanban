# Setup Guide - Personal Idea Kanban Board

## Quick Start

### 1. Environment Setup

```bash
# Copy the example env file
cp .env.example .env.local

# Open .env.local and add your Supabase credentials:
# VITE_SUPABASE_URL=https://your-project.supabase.co
# VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 2. Get Supabase Credentials

1. Go to [supabase.com](https://supabase.com)
2. Create a new project (or use existing)
3. Go to **Settings > API**
4. Copy **Project URL** → `VITE_SUPABASE_URL`
5. Copy **Anon (public) Key** → `VITE_SUPABASE_ANON_KEY`
6. Paste into `.env.local`

### 3. Create Database Schema

1. In Supabase, go to **SQL Editor**
2. Click **New Query**
3. Copy the entire contents of `../supabase-schema.sql`
4. Paste into the query editor
5. Click **Execute** (or press `Ctrl+Enter`)
6. Wait for completion - you should see 4 tables created

### 4. Start Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

---

## Project Structure

```
idea-kanban/
├── src/
│   ├── components/          # React components (to be built per US stories)
│   │   └── App.jsx          # Main app component with React Query setup
│   ├── hooks/               # React hooks (to be built per US stories)
│   ├── lib/                 # Utilities and Supabase client (to be built)
│   ├── types/               # TypeScript type definitions (to be built)
│   ├── index.css            # Tailwind + global styles
│   └── main.jsx             # Entry point
├── public/                  # Static assets
├── .env.example             # Environment variable template
├── .env.local               # (Create this with your Supabase credentials)
├── tailwind.config.js       # Tailwind CSS configuration
├── vite.config.js           # Vite configuration
├── package.json             # Dependencies
└── dist/                    # Production build (generated)
```

---

## Available Commands

### Development
```bash
npm run dev       # Start dev server (http://localhost:5173)
npm run build     # Build for production
npm run preview   # Preview production build locally
npm run lint      # Run ESLint
```

### Testing
```bash
# (Test commands will be added as we build)
```

---

## Tech Stack

| Component | Package | Version |
|-----------|---------|---------|
| Frontend | React | 18.x |
| Build Tool | Vite | 7.x |
| CSS Framework | Tailwind CSS | 4.x |
| Database | Supabase | Latest |
| Drag-Drop | @dnd-kit | Latest |
| Forms | React Hook Form + Zod | Latest |
| State (Server) | @tanstack/react-query | Latest |
| Diagrams | Mermaid.js | Latest |

---

## Database Overview

### Tables Created

1. **ideas** - Core idea storage with metadata
   - Fields: title, description, problem, beneficiary, excitement_level, complexity, source, diagram_type, status, created_at, updated_at

2. **idea_tags** - Tags for categorizing ideas (many-to-many)
   - Fields: id, idea_id, tag, created_at

3. **idea_tools** - Tools needed for each idea (many-to-many)
   - Fields: id, idea_id, tool, created_at
   - Valid tools: n8n, supabase, claude_api, lovable, other

4. **idea_links** - Connections between related ideas (many-to-many)
   - Fields: id, idea_id_from, idea_id_to, link_type, created_at
   - Valid link types: related, builds_on, combines_with

### Helpful Views Created

- **idea_details** - All ideas with related data (tags, tools, links) as JSON
- **ideas_by_status** - Statistics by status
- **unlinked_ideas** - Ideas with no connections
- **combinable_ideas** - Ideas sharing tools or beneficiary

---

## Authentication & Security Note

**Single-user mode:** This project has RLS (Row Level Security) disabled for simplicity. All data is publicly readable/writable via the anon key. This is suitable for personal use only.

To enable auth later:
1. Enable RLS on tables in Supabase
2. Create policies for authenticated users
3. Add auth UI (Supabase Auth)
4. Update hooks to use authenticated client

---

## Troubleshooting

### Build fails with Tailwind errors
- Ensure PostCSS and Tailwind are installed: `npm ls tailwindcss postcss`
- Check `postcss.config.js` has `@tailwindcss/postcss` configured
- Delete `node_modules` and `package-lock.json`, then `npm install`

### Supabase connection fails
- Verify `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local`
- Check `.env.local` is NOT in git (should be in `.gitignore`)
- Verify Supabase project is active
- Try in incognito window to clear caches

### Dev server doesn't start
- Check port 5173 is not in use: `lsof -i :5173` (or `netstat` on Windows)
- Kill process on port 5173 if needed
- Try: `npm run dev -- --host`

### Database schema not created
- Go to Supabase SQL Editor > New Query
- Copy entire `supabase-schema.sql`
- Execute the query
- Check for error messages in output

---

## Next Steps

Follow the PRD.md for implementation phases:

1. **Phase 1: Foundation** - Verify Supabase schema (US-001, US-002, US-003)
2. **Phase 2: Backend Logic** - Build query/mutation hooks (US-004 through US-007)
3. **Phase 3: Core UI** - Kanban board with drag-drop (US-008 through US-011)
4. **Phase 4: Idea Capture** - Form and sidebar (US-012 through US-015)
5. **Phase 5: Advanced** - Linking, discovery, diagrams (US-016 through US-020)
6. **Phase 6: Polish** - Keyboard shortcuts, export, deployment (US-021 through US-025)

Each story is designed to be completable in one context window (~10 min of focused AI work).

---

## Useful Links

- [Supabase Documentation](https://supabase.com/docs)
- [React Query Documentation](https://tanstack.com/query/latest)
- [@dnd-kit Documentation](https://docs.dnd-kit.com/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [React Hook Form Documentation](https://react-hook-form.com/)
- [Zod Documentation](https://zod.dev/)
- [Mermaid Documentation](https://mermaid.js.org/)
