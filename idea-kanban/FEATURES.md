# Features Guide

Comprehensive guide to all features in the Idea Kanban Board with usage examples.

## Table of Contents
1. [Core Kanban Board](#core-kanban-board)
2. [Idea Capture](#idea-capture)
3. [Idea Management](#idea-management)
4. [Discovery & Search](#discovery--search)
5. [Export & Backup](#export--backup)
6. [Keyboard Shortcuts](#keyboard-shortcuts)
7. [Accessibility](#accessibility)

---

## Core Kanban Board

### Overview

The Kanban board is the main workspace for visualizing ideas through a 7-stage workflow pipeline.

### The 7 Workflow Stages

| Stage | Emoji | Meaning | Next Stage |
|-------|-------|---------|-----------|
| **Spark** | ✨ | New raw ideas just captured | Exploring |
| **Exploring** | 🔍 | Ideas being researched & validated | Designing |
| **Designing** | 🎨 | Creating plans, wireframes, specs | Building |
| **Building** | 🔨 | Active development in progress | Testing |
| **Testing** | 🧪 | Quality assurance & refinement | Live |
| **Live** | 🚀 | Deployed to production | Archived |
| **Archived** | 📦 | Completed, obsolete, or abandoned | — |

### Using the Board

#### 1. View Your Ideas

On page load, the board automatically displays all your ideas organized by status:

```
✨ Spark         🔍 Exploring      🎨 Designing
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│ Idea 1       │ │ Idea 3       │ │ Idea 5       │
│ (2 tags)     │ │ (3 tools)    │ │ (Big)        │
├──────────────┤ │              │ │              │
│ Idea 2       │ │              │ └──────────────┘
│ (Quick)      │ │              │
└──────────────┘ └──────────────┘

🔨 Building       🧪 Testing       🚀 Live        📦 Archived
[...]            [...]            [...]          [...]
```

#### 2. Move Ideas Between Stages

**Drag and Drop:**
1. Click and hold an idea card
2. Drag to the desired column
3. Drop to save

Changes are instantly synced to the database.

**Example:** Moving an idea from "Spark" to "Exploring":
```
Before:          After:
✨ Spark         ✨ Spark
├─ My Idea       ├─ Another Idea
├─ Another...    └─ ...

🔍 Exploring     🔍 Exploring
└─ ...           ├─ My Idea
                 └─ ...
```

#### 3. Responsive Layout

- **Desktop:** All 7 columns visible side-by-side
- **Tablet:** Horizontal scroll to view all columns
- **Mobile:** Vertical scroll, columns stack

---

## Idea Capture

### Creating New Ideas

#### Method 1: Sidebar Button

1. Click the **"New Idea"** button in the left sidebar
2. Modal opens with the form
3. Fill out the idea details
4. Click "Create Idea"

#### Method 2: Keyboard Shortcut

Press **Cmd/Ctrl + N** to instantly open the new idea form.

### Idea Form Fields

#### Required Fields

**Title** (required, max 200 characters)
- What is your idea called?
- Example: "API Design Tool for N8N"

**Description** (required, max 2000 characters)
- Detailed explanation of the idea
- What does it do? Why is it valuable?
- Example: "A visual tool for designing N8N workflows, with drag-drop interface and instant preview"

#### Optional Fields

**Problem** (optional, max 500 characters)
- What problem does this solve?
- Example: "N8N workflows are hard to design - no visual representation"

**Beneficiary** (optional, max 500 characters)
- Who benefits from this?
- Example: "N8N users and workflow designers"

#### Metadata Fields

**Excitement Level** (1-5 stars)
- How excited are you about this idea?
- 5 stars: "I can't wait to build this"
- 1 star: "Interesting but low priority"

**Complexity**
- **Quick:** Less than 1 hour to implement
- **Medium:** Less than 1 week
- **Big:** More than 1 week

**Source** (where did the idea come from?)
- Claude: From Claude conversations
- ChatGPT: From ChatGPT discussions
- Client: From a client request
- Shower: From shower thoughts
- Other: Random ideas

**Diagram Type** (for planning)
- Flowchart: Process flows and workflows
- Architecture: System design diagrams
- PPTX: Presentation slides
- Mind Map: Brainstorm visualizations
- Sequence: Sequence diagrams
- None: No diagram needed

**Tools** (multi-select)
- n8n: If this uses n8n
- Supabase: If this uses Supabase
- Claude API: If this uses Claude API
- Lovable: If this uses Lovable
- Other: Third-party tools

### Form Validation

The form validates in real-time:

```
❌ Title is required
❌ Description must be at least 1 character
❌ Excitement level must be 1-5

✓ All fields valid
→ "Create Idea" button becomes enabled
```

### Example: Creating an Idea

```
Title: "AI Training Platform"
Description: "An online platform for teaching AI concepts with interactive modules"
Problem: "Most AI courses are passive - lacking hands-on practice"
Beneficiary: "Students, professionals, lifelong learners"
Excitement: ⭐⭐⭐⭐ (4/5)
Complexity: Big (> 1 week)
Source: Claude
Diagram: Architecture
Tools: Supabase, Claude API
```

Click "Create Idea" → Idea appears in "Spark" column → Success toast confirms

---

## Idea Management

### Viewing Idea Details

#### Click to Open Detail View

1. Click any idea card on the board
2. Detail panel slides in from the right
3. Full idea information displayed

#### Detail Panel Components

**Status Badge**
- Shows current stage: Spark, Exploring, etc.
- Use board drag-drop to change status

**Description**
- Full idea description (up to 2000 characters)
- Formatted with line breaks

**Metadata Grid**
- Excitement Level: Star rating (1-5)
- Complexity: Quick/Medium/Big
- Source: Where the idea came from
- Diagram Type: Type of diagram needed

**Problem & Beneficiary** (if filled)
- Shows the problem statement
- Shows the beneficiary description

**Tools** (if selected)
- Shows all selected tools with emojis
- Example: 🤖 Claude API, 🐘 Supabase, etc.

**Tags** (if any)
- All tags associated with the idea
- Can add/remove tags

**Related Ideas**
- Ideas linked to this idea
- Click to jump to related idea

**Timestamps**
- Created date
- Last updated date (if different from created)

**Action Buttons**
- Edit: Open form to modify idea
- Promote: Future feature for special handling

### Editing Ideas

#### Open Edit Mode

1. Open an idea's detail view
2. Click the "Edit" button
3. Form loads with current values
4. Modify any field
5. Click "Update Idea"

#### Edit Example

Original idea:
```
Title: "API Tool"
Status: Spark
Excitement: 3 stars
```

Edit to:
```
Title: "API Design Tool for N8N"
Status: Exploring
Excitement: 4 stars
```

Click "Update Idea" → Changes saved → Status updates → Success notification

### Managing Tags

Tags help categorize ideas across multiple dimensions.

#### Add a Tag

1. Open idea detail view
2. Scroll to "Tags" section
3. Type a tag name in the input
4. Either press Enter or click "Add"
5. Tag appears above input field

#### Tag Suggestions

As you type, suggestions appear based on:
- Existing tags from all ideas
- Partial matches to your input

Example:
```
Input: "api"
Suggestions:
├─ api-design
├─ api-integration
└─ api-server
```

Click a suggestion to add it instantly.

#### Remove a Tag

1. Find the tag you want to remove
2. Click the "×" button next to it
3. Tag is removed instantly

#### Common Tags

```
Technical:
├─ api-design
├─ database-schema
├─ frontend
├─ backend
└─ devops

Feature Requests:
├─ user-requested
├─ client-requirement
├─ feature-request
└─ enhancement

Status:
├─ blocked
├─ on-hold
├─ in-progress
└─ ready-to-ship

Priority:
├─ high-impact
├─ low-effort
└─ high-impact-low-effort
```

### Linking Ideas

Ideas can be linked to show relationships.

#### Link Types

1. **Related** - Ideas are conceptually related
2. **Builds On** - One idea extends another
3. **Combines With** - Two ideas work together

#### View Linked Ideas

In the detail panel, "Related Ideas" section shows:
- Ideas linked TO this idea
- Shows idea title and status
- Click to jump to that idea

#### Future: Creating Links

(Currently viewing only - linking via UI coming soon)

---

## Discovery & Search

### Search (Cmd/Ctrl + K)

Quickly find ideas by pressing **Cmd/Ctrl + K** (Command on Mac, Ctrl on Windows/Linux)

Search matches against:
- Idea titles
- Descriptions
- Problem statements

Example searches:
```
"api" → Finds all ideas with "api" in title/desc
"database" → Finds database-related ideas
"claude" → Finds Claude-related ideas
```

### Filter by Status

Filter ideas by their current status:

```
Status Filter:
☐ Spark
☐ Exploring
☑ Designing (only show designing ideas)
☐ Building
☐ Testing
☐ Live
☐ Archived
```

### Filter by Tools

Filter ideas by which tools they use:

```
Tools Filter:
☐ n8n
☑ Supabase (only show Supabase ideas)
☑ Claude API (only show Claude API ideas)
☐ Lovable
☐ Other
```

Result shows ideas using AT LEAST ONE selected tool.

### Filter by Complexity

Filter by implementation complexity:

```
Complexity Filter:
☐ Quick (< 1 hour)
☑ Medium (< 1 week)
☐ Big (> 1 week)
```

Only shows medium-complexity ideas.

### Combine Filters

Filters work together with AND logic:

```
Status: [Designing, Building]
Tools: [Claude API]
Complexity: [Medium]

Result: Ideas that are:
✓ In Designing OR Building
✓ AND use Claude API
✓ AND are Medium complexity
```

---

## Export & Backup

### Export Ideas

#### Open Export Dialog

1. Click "Export" button in sidebar footer
2. Select format: JSON or CSV
3. Preview sample data
4. Click "Download"

#### Export Formats

**JSON Format**
- Pretty-printed (human-readable)
- Valid JSON syntax
- Includes all fields
- Easy to re-import or process
- Filename: `ideas-2025-01-30.json`

Example:
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "title": "API Design Tool",
    "description": "Visual tool for designing APIs",
    "status": "spark",
    "complexity": "medium",
    "excitement_level": 4,
    "source": "claude",
    "tools": "claude_api, supabase",
    "tags": "api-design, developer-tools",
    "created_at": "2025-01-30T10:00:00Z",
    "updated_at": "2025-01-30T10:00:00Z"
  },
  {
    "id": "...",
    ...
  }
]
```

**CSV Format**
- Tab-separated values
- Compatible with Excel, Google Sheets
- All fields included
- Filename: `ideas-2025-01-30.csv`

Example:
```
ID                                    Title           Status    Tools
550e8400-e29b-41d4-a716-446655440000 API Design Tool spark     claude_api, supabase
...
```

#### Use Cases

**Backup:**
```bash
# Download monthly backup
Ideas → Export → JSON → Save to computer
```

**Analysis:**
```bash
# Import into Excel/Sheets
Download CSV → Open in Excel → Pivot tables → Charts
```

**Sharing:**
```bash
# Share idea list with team
Export JSON → Email → Share on Google Drive
```

**Custom Processing:**
```bash
# Analyze with scripts
Download JSON → node analyze.js → Generate reports
```

---

## Keyboard Shortcuts

Speed up your workflow with keyboard shortcuts:

| Shortcut | Action | Works When |
|----------|--------|-----------|
| **Cmd/Ctrl + N** | Create new idea | Anytime (opens form) |
| **Cmd/Ctrl + K** | Search ideas | Anytime (opens search) |
| **Esc** | Close modals | Modal is open |
| **Tab** | Next form field | In form input |
| **Shift + Tab** | Previous form field | In form input |
| **Enter** | Submit form | In form (when valid) |
| **Enter** | Add tag | In tag input field |

### Keyboard Workflow Example

```
1. Press Cmd/Ctrl + N
   → Form opens

2. Type "API Tool"
   → Tab key moves to Description

3. Type "A tool for designing APIs"
   → Tab through remaining fields
   → Tab to "Create Idea" button

4. Press Enter
   → Idea created
   → Form closes automatically

5. Press Esc
   → (Already closed, no effect)
```

---

## Accessibility

The app is fully accessible to users with disabilities.

### Screen Reader Support

All interactive elements have:
- ARIA labels describing their function
- Semantic HTML (buttons, links, headings)
- Focus indicators visible

### Keyboard Navigation

Use **Tab** to navigate between all interactive elements:

```
1. Tab: Sidebar → Main board → Detail panel → Buttons
2. Shift+Tab: Navigate backwards
3. Enter: Activate buttons and links
4. Space: Toggle checkboxes
5. Arrow keys: Within select dropdowns
```

### Visual Indicators

All buttons and form fields show:
- Focus ring (cyan border when focused)
- Hover state (color change)
- Disabled state (reduced opacity)
- Error state (red border with message)

### Color Contrast

All text meets WCAG AAA standards:
- Minimum 7:1 contrast ratio
- Works for colorblind users
- Dark theme reduces eye strain

### Form Accessibility

Forms include:
- Proper `<label>` elements
- Error messages linked to fields
- Required field indicators
- Validation feedback

Example:
```
Label: "Title *"
↓
Input field with focus ring
↓
Error: "Title is required"
```

---

## Pro Tips

### Workflow Optimization

**Create Rapidly:**
1. Cmd/Ctrl + N
2. Type title, Tab
3. Type description, Tab through rest
4. Press Enter
5. Repeat for multiple ideas

**Bulk Organization:**
1. Create 5-10 ideas rapidly
2. Drag them to appropriate columns
3. Come back later to add tags
4. Export for sharing

### Using Complexity for Prioritization

**Quick Ideas:**
- Small improvements
- Bug fixes
- Quick wins
- Do first

**Medium Ideas:**
- Features
- Integrations
- Standard projects

**Big Ideas:**
- Major features
- New products
- Long-term projects
- Plan carefully

### Using Tools for Discovery

**By Tool:**
```
Show me all ideas using:
├─ Supabase → Backend project ideas
├─ Claude API → AI integration ideas
├─ Lovable → Web design ideas
└─ n8n → Automation ideas
```

### Archiving Old Ideas

When ideas are complete or obsolete:
1. Open the idea detail
2. Drag to "Archived" column
3. Or set status to "Archived" in edit mode

Archived ideas:
- Still searchable
- Can be revisited anytime
- Won't clutter active columns
- Can be exported for reference

---

*Last updated: 2025-01-30*
