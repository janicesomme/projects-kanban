# Testing Guide

Complete testing procedures for all features of the Idea Kanban Board.

## Table of Contents
1. [Setup for Testing](#setup-for-testing)
2. [Core Feature Tests](#core-feature-tests)
3. [Accessibility Tests](#accessibility-tests)
4. [Keyboard Shortcuts Tests](#keyboard-shortcuts-tests)
5. [Export Tests](#export-tests)
6. [Browser Compatibility Tests](#browser-compatibility-tests)
7. [Performance Tests](#performance-tests)
8. [Production Build Tests](#production-build-tests)
9. [Test Checklist](#test-checklist)

---

## Setup for Testing

### Prerequisites

1. **Supabase Project Active:**
   - [app.supabase.com](https://app.supabase.com)
   - Project should be "Active" (not paused)

2. **Environment Variables Set:**
   ```bash
   cat .env.local
   # Should show VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
   ```

3. **Dependencies Installed:**
   ```bash
   npm install
   ```

4. **Dev Server Running:**
   ```bash
   npm run dev
   # Should show: http://localhost:5173
   ```

### Generate Test Data

In browser console (F12 → Console):

```javascript
// Import test data generator
import { generateTestIdeas } from './src/utils/testData.ts'

// Generate 20 test ideas
await generateTestIdeas(20)

// You should see:
// ✓ Created idea 1: "API Design Tool" (spark)
// ✓ Created idea 2: "AI Training Platform" (exploring)
// ... and so on
// ✅ Successfully created 20 test ideas!
```

Refresh the page to see ideas appear in the Kanban board.

---

## Core Feature Tests

### Test 1: Board Loads Correctly

**Steps:**
1. Visit http://localhost:5173
2. Wait for page to fully load
3. Observe the board

**Expected Results:**
- ✓ All 7 columns visible (or scrollable on mobile)
- ✓ Column headers show emoji and name
- ✓ Column headers show idea count
- ✓ Ideas display as cards with title visible
- ✓ No console errors (F12 → Console)
- ✓ Sidebar shows "Recent" section with 10 ideas
- ✓ Sidebar shows "Total ideas" count at bottom
- ✓ Export button visible in sidebar

**Testing Commands:**
```javascript
// Check how many ideas loaded
document.querySelectorAll('[class*="bg-gray-900"]').length  // Should be > 0

// Check columns
document.querySelectorAll('[class*="min-w"]').length  // Should be 7 columns
```

---

### Test 2: Create New Idea

**Steps:**
1. Click "New Idea" button in sidebar (or press Cmd/Ctrl + N)
2. Modal opens with form
3. Fill fields:
   - Title: "Test Idea"
   - Description: "This is a test idea for validation"
   - Problem: "Test problem"
   - Beneficiary: "Test user"
   - Excitement Level: 4 stars
   - Complexity: Medium
   - Source: Claude
   - Diagram Type: Flowchart
   - Tools: Select Supabase + Claude API
4. Click "Create Idea"

**Expected Results:**
- ✓ Form validates (no submit if fields empty)
- ✓ Success toast shows "Idea created successfully"
- ✓ Modal closes
- ✓ New idea appears in "Spark" column
- ✓ New idea shows in sidebar recent list
- ✓ Total ideas count increases

**Manual Check:**
- Supabase Dashboard → ideas table
- New row should exist with your data

---

### Test 3: Drag and Drop Ideas

**Steps:**
1. Find an idea in "Spark" column
2. Click and hold the card
3. Drag to "Exploring" column
4. Release to drop

**Expected Results:**
- ✓ Card moves to new column
- ✓ Status badge updates (if visible)
- ✓ Supabase table updates (verify in Dashboard)
- ✓ Column counts update
- ✓ Drag preview shows during drag
- ✓ Works with multiple drags in sequence
- ✓ Can drag backward (Exploring → Spark)

**Test Variations:**
- Drag from first column to last column
- Drag from last column back to first
- Drag between middle columns
- Drag same idea multiple times rapidly

---

### Test 4: View Idea Details

**Steps:**
1. Click any idea card
2. Detail panel opens from right

**Expected Results:**
- ✓ Panel slides in from right with animation
- ✓ Shows idea title as heading
- ✓ Shows all metadata:
  - Status badge with color
  - Full description
  - Excitement level (stars)
  - Complexity badge
  - Source
  - Diagram type
  - Problem statement
  - Beneficiary
  - Tools with emojis
  - Tags
  - Related ideas (if any)
  - Timestamps
- ✓ Edit button visible
- ✓ Close button (X) visible
- ✓ Can scroll within panel

**Test Variations:**
- Click different ideas
- Ideas with/without optional fields
- Ideas with/without tags
- Ideas with/without tools

---

### Test 5: Edit Idea

**Steps:**
1. Open idea detail (click a card)
2. Click "Edit" button
3. Form opens with current values
4. Change title to "Updated Title"
5. Click "Update Idea"

**Expected Results:**
- ✓ Form shows current values
- ✓ Can modify any field
- ✓ Success toast shows "Idea updated"
- ✓ Detail panel updates title
- ✓ Board card updates if visible
- ✓ Changes sync to Supabase

---

### Test 6: Manage Tags

**Steps:**
1. Open idea detail
2. Scroll to Tags section
3. Type "test-tag"
4. Press Enter or click "Add"

**Expected Results:**
- ✓ Tag appears below input field
- ✓ Can see all current tags
- ✓ Suggestions appear while typing
- ✓ Can add multiple tags
- ✓ Tags persist (reload page, still there)

**Remove Tag:**
1. Click "×" button on a tag
2. Tag disappears

**Expected Results:**
- ✓ Tag removed immediately
- ✓ Changes sync to database
- ✓ When you click idea again, tag is gone

---

## Accessibility Tests

### Test 7: Keyboard Navigation

**Steps:**
1. Press Tab repeatedly
2. Observe focus order

**Expected Results:**
- ✓ Focus ring (cyan border) visible on focused element
- ✓ Sidebar buttons are focusable
- ✓ Main board columns are reachable
- ✓ All buttons have focus indicator
- ✓ Can Tab through form fields

**Tab Order Should Be:**
1. Sidebar toggle button
2. New Idea button
3. Recent ideas buttons
4. Main board cards
5. Buttons in detail panel

---

### Test 8: Semantic HTML & ARIA Labels

**Steps:**
1. Press F12 → Inspector
2. Check HTML structure
3. Look for proper elements

**Expected Results:**
- ✓ Main content in `<main>` tag
- ✓ Navigation in `<nav>` tag
- ✓ Buttons are `<button>` elements
- ✓ Form fields are `<input>` or `<select>`
- ✓ ARIA labels on icon buttons:
  ```html
  <button aria-label="Close modal">✕</button>
  ```
- ✓ Modals have `role="dialog"` and `aria-modal="true"`

---

### Test 9: Focus Indicators

**Steps:**
1. Click anywhere on page
2. Press Tab to navigate
3. Observe each focused element

**Expected Results:**
- ✓ Every interactive element shows focus ring
- ✓ Focus ring is cyan color
- ✓ Focus ring is visible on dark background
- ✓ Contrast is at least 3:1
- ✓ Can see which element has focus

---

### Test 10: Screen Reader Test

**Steps:**
1. Turn on screen reader:
   - **Mac:** Cmd + F5 (VoiceOver)
   - **Windows:** Narrator or NVDA
   - **Chrome:** Install ChromeVox extension
2. Navigate app with Tab key
3. Listen to announcements

**Expected Results:**
- ✓ Button labels are spoken
- ✓ Form field labels are spoken
- ✓ Idea titles are announced
- ✓ Modal type is announced ("dialog")
- ✓ Status updates are announced

---

## Keyboard Shortcuts Tests

### Test 11: Cmd/Ctrl + N (New Idea)

**Steps:**
1. Press Cmd/Ctrl + N anywhere on page
2. Observe form modal

**Expected Results:**
- ✓ Modal opens instantly
- ✓ Works from any page location
- ✓ Works in sidebar, board, detail view
- ✓ Focus moves to first form field
- ✓ Can type immediately
- ✓ Pressing Escape closes form

---

### Test 12: Cmd/Ctrl + K (Search)

**Status:** Not yet implemented in UI
**Note:** Add this feature in future update

---

### Test 13: Escape Key (Close Modals)

**Steps:**
1. Open idea detail view
2. Press Escape

**Expected Results:**
- ✓ Detail panel closes
- ✓ Idea is deselected

**Steps:**
1. Open new idea form (Cmd/Ctrl + N)
2. Press Escape

**Expected Results:**
- ✓ Form modal closes
- ✓ Form data is cleared
- ✓ Can open form again

---

### Test 14: Tab Key (Form Navigation)

**Steps:**
1. Open new idea form (Cmd/Ctrl + N)
2. Press Tab repeatedly

**Expected Results:**
- ✓ Focus moves to next field
- ✓ Shift+Tab moves to previous field
- ✓ Can navigate entire form with Tab
- ✓ Tab to buttons works
- ✓ Tab order is logical (top to bottom)

---

### Test 15: Enter Key (Submit Form)

**Steps:**
1. Open new idea form
2. Fill all required fields
3. Press Tab to "Create Idea" button
4. Press Enter

**Expected Results:**
- ✓ Form submits
- ✓ Idea created
- ✓ Modal closes

**Also test:**
- Enter in tag input adds tag
- Enter in search filters results

---

## Export Tests

### Test 16: Export to JSON

**Steps:**
1. Click "Export" button in sidebar
2. Select "JSON" format (default)
3. Review preview
4. Click "Download JSON"

**Expected Results:**
- ✓ Dialog opens with format options
- ✓ JSON format is selected
- ✓ Preview shows sample data (first 3 ideas)
- ✓ Preview is formatted/indented
- ✓ File downloads with name: `ideas-2025-01-30.json`
- ✓ File is valid JSON (can parse it)

**Verify File Content:**
```bash
# Open downloaded file
cat ~/Downloads/ideas-2025-01-30.json | jq '.[0]' | head -20

# Should show:
# {
#   "id": "550e8400-...",
#   "title": "API Design Tool",
#   "description": "A visual tool...",
#   "status": "spark",
#   ...
# }
```

---

### Test 17: Export to CSV

**Steps:**
1. Click "Export" button
2. Select "CSV" format
3. Review preview (shows tab-separated sample)
4. Click "Download CSV"

**Expected Results:**
- ✓ CSV format option visible
- ✓ Preview shows tab-separated data
- ✓ File downloads as `ideas-2025-01-30.csv`
- ✓ File opens in Excel/Sheets

**Verify in Excel:**
1. Open downloaded CSV file
2. Should see columns: Title, Status, Tools, Tags, etc.
3. Each idea is a row
4. Values are properly escaped

---

### Test 18: Export with Varied Data

**Steps:**
1. Create 3 ideas with different data:
   - Idea with no tags
   - Idea with special characters in title
   - Idea with commas in description
2. Export to JSON and CSV
3. Verify both files work

**Expected Results:**
- ✓ JSON is valid even with special characters
- ✓ CSV escapes special characters properly
- ✓ Commas in fields don't break CSV format
- ✓ Both formats include all fields

---

## Browser Compatibility Tests

### Test 19: Chrome Latest

**Steps:**
1. Open http://localhost:5173 in Chrome
2. Test all features

**Expected Results:**
- ✓ Page loads completely
- ✓ Drag-drop works smoothly
- ✓ All styling looks correct
- ✓ No console errors
- ✓ Keyboard shortcuts work
- ✓ Touch gestures work (if trackpad available)

---

### Test 20: Firefox Latest

**Steps:**
1. Open http://localhost:5173 in Firefox
2. Test all features

**Expected Results:**
- ✓ Same as Chrome
- ✓ All colors look good

---

### Test 21: Safari (if on Mac)

**Steps:**
1. Open http://localhost:5173 in Safari
2. Test core features

**Expected Results:**
- ✓ Page loads (may be slightly slower)
- ✓ Drag-drop works
- ✓ Forms work
- ✓ No styling issues

---

### Test 22: Mobile Browser (iPhone/Android)

**Steps:**
1. Open app on mobile device (or DevTools device mode)
2. Test touch interactions

**Expected Results:**
- ✓ Sidebar collapses on small screens
- ✓ Board columns are scrollable horizontally
- ✓ Tap ideas to open detail view
- ✓ Touch drag-drop works
- ✓ Forms are usable (fields are big enough)
- ✓ Buttons are tap-able (no hover needed)
- ✓ Text is readable without zooming

---

## Performance Tests

### Test 23: Bundle Size

**Steps:**
```bash
npm run build
ls -lah dist/
```

**Expected Results:**
- ✓ Total size < 400KB
- ✓ JavaScript < 200KB gzipped
- ✓ CSS < 50KB gzipped
- ✓ HTML < 10KB

**Check sizes:**
```bash
# Output should show:
# index.html           0.46 kB
# assets/index-*.css   9.80 kB
# assets/index-*.js    582.84 kB (uncompressed, ~170KB gzipped)
```

---

### Test 24: Load Time

**Steps:**
1. Open DevTools (F12 → Network)
2. Reload page (Cmd/Ctrl + R)
3. Observe timing

**Expected Results:**
- ✓ Initial load < 2 seconds
- ✓ Interactive content < 3 seconds
- ✓ All resources loaded < 5 seconds

**Check specific metrics:**
```javascript
// In browser console:
window.performance.timing.loadEventEnd - window.performance.timing.navigationStart
// Should be < 3000 (milliseconds)
```

---

### Test 25: Drag-Drop Performance

**Steps:**
1. Generate 100 ideas (test data)
2. Open DevTools → Performance
3. Start recording
4. Drag idea between columns
5. Stop recording

**Expected Results:**
- ✓ Drag starts instantly (< 100ms)
- ✓ Drop completes < 500ms
- ✓ No frame drops during drag
- ✓ FPS stays > 60 during interaction

---

## Production Build Tests

### Test 26: Production Build Locally

**Steps:**
```bash
npm run build
npm run preview
# Visit http://localhost:4173
```

**Expected Results:**
- ✓ Page loads and looks identical to dev
- ✓ All features work
- ✓ No console errors
- ✓ Keyboard shortcuts work
- ✓ Drag-drop works smoothly

---

### Test 27: Environment Variables in Production

**Steps:**
1. Run production build
2. Open DevTools → Network
3. Check all requests

**Expected Results:**
- ✓ Requests go to Supabase (correct domain)
- ✓ No sensitive URLs in console logs
- ✓ .env secrets not exposed in:
  - JavaScript files
  - Network requests (URLs)
  - Console logs
  - source maps

---

### Test 28: Vercel Preview Deployment

**Steps:**
1. Push code to GitHub:
   ```bash
   git add .
   git commit -m "Polish and deployment"
   git push origin main
   ```
2. Vercel automatically deploys
3. Visit preview URL from Vercel

**Expected Results:**
- ✓ Build succeeds (check Vercel logs)
- ✓ Preview URL is accessible
- ✓ All features work on preview
- ✓ Environment variables work
- ✓ Can create ideas
- ✓ Drag-drop works
- ✓ Export works

---

## Test Checklist

### Core Features
- [ ] Board loads with all 7 columns
- [ ] Create new idea (form validation works)
- [ ] Drag-drop ideas between columns
- [ ] View idea details
- [ ] Edit idea
- [ ] Manage tags (add/remove)
- [ ] Delete idea (optional feature)

### Keyboard Shortcuts
- [ ] Cmd/Ctrl + N opens form
- [ ] Escape closes modals
- [ ] Tab navigates between fields
- [ ] Enter submits form

### Accessibility
- [ ] Keyboard navigation works (Tab key)
- [ ] Focus indicators visible
- [ ] ARIA labels present
- [ ] Semantic HTML used
- [ ] Color contrast sufficient

### Export
- [ ] Export to JSON works
- [ ] Export to CSV works
- [ ] Downloaded files are valid
- [ ] Files can be opened in Excel

### Browser Compatibility
- [ ] Works in Chrome
- [ ] Works in Firefox
- [ ] Works in Safari
- [ ] Works on mobile (responsive)
- [ ] Touch interactions work

### Performance
- [ ] Bundle size < 400KB
- [ ] Initial load < 3 seconds
- [ ] Drag-drop smooth (60 FPS)
- [ ] No console errors
- [ ] Secrets not exposed

### Production Build
- [ ] `npm run build` succeeds
- [ ] `npm run preview` works
- [ ] Production matches development
- [ ] Environment variables configured
- [ ] Vercel deployment works

---

## Final Sign-Off

When all tests pass, the app is production-ready!

✅ **Ready to Deploy:**
- All core features working
- No console errors
- Accessibility verified
- Performance optimized
- Documentation complete
- Production build tested

🚀 **Deploy to Vercel:**
```bash
git push origin main
# Vercel automatically deploys
# Visit your production domain
```

---

*Last updated: 2025-01-30*
