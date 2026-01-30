# JAWS Build Request: Idea Board

## What I Want

A personal Kanban board for organizing my ideas and projects across Claude, ChatGPT, and Claude Code conversations. Everything saved to Supabase so I can query it later.

## The System

**Kanban Board**
- Dark background (black/gray-950), neon-colored borders (cyan, purple, teal)
- Columns: Spark → Exploring → Designing → Building → Testing → Live → Archived
- Cards are draggable between columns
- When I move a card, it updates the status in Supabase

**Idea Capture Sidebar**
- Slides in from the left
- Quick list of recent ideas (clickable)
- "New Idea" button opens a form

**Idea Form Fields**
- Title (required)
- One-liner description (required)
- Problem it solves
- Who benefits
- Tools needed (multi-select: n8n, Supabase, Claude API, Lovable, Other)
- Diagram type (Flowchart, Architecture, PPTX, Mind Map, Sequence, None)
- Excitement level (1-5 stars)
- Complexity (Quick win / Medium build / Big project)
- Source (Claude chat, ChatGPT, Client call, Shower thought, Other)

**Idea Detail View**
- See all fields
- Edit mode
- "Promote to Project" button
- Link related ideas together
- Add tags

**Discovery Panel**
- Search by title, description, problem
- Filter by status, tools, complexity
- "Find Unlinked Ideas" button
- "Find Combinable Ideas" (same tools or beneficiary)

**Diagram Templates**
- When idea has a diagram type, show a Mermaid template they can copy

## Tech Stack
- React + Vite + Tailwind (dark mode)
- Supabase (PostgreSQL)
- @dnd-kit for drag-drop

## Instructions for Claude Code

1. Reference the JAWS system in this folder (ralph-jaws-v5.ps1)
2. Generate a PRD.md with tasks in JAWS format (### US-XX: with [ ] criteria, VERIFY, DONE, FILES)
3. Create AGENTS.md with patterns
4. Create the Supabase schema SQL
5. Build it using JAWS

I want to run JAWS and walk away. Come back to a working system.
