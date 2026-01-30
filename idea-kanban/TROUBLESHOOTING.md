# Troubleshooting Guide

Common issues and solutions for the Idea Kanban Board.

## Table of Contents
1. [Development Issues](#development-issues)
2. [Database Issues](#database-issues)
3. [Drag-Drop Issues](#drag-drop-issues)
4. [Form Issues](#form-issues)
5. [Performance Issues](#performance-issues)
6. [Deployment Issues](#deployment-issues)
7. [Browser Compatibility](#browser-compatibility)

---

## Development Issues

### Issue: Dependencies not installing

**Symptoms:**
```
npm ERR! code ERESOLVE
npm ERR! ERESOLVE unable to resolve dependency tree
```

**Solution:**

```bash
# Option 1: Force install (if compatible)
npm install --legacy-peer-deps

# Option 2: Clean install
rm -rf node_modules package-lock.json
npm install

# Option 3: Use npm v7+ (should work without flag)
npm --version  # Check version, update if < 7
npm install
```

---

### Issue: Port 5173 already in use

**Symptoms:**
```
Error: EADDRINUSE: address already in use :::5173
```

**Solution:**

```bash
# Option 1: Kill process using port 5173
# On macOS/Linux:
lsof -i :5173
kill -9 <PID>

# On Windows:
netstat -ano | findstr :5173
taskkill /PID <PID> /F

# Option 2: Use different port
npm run dev -- --port 3000
# Then visit http://localhost:3000
```

---

### Issue: Vite HMR not connecting

**Symptoms:**
```
[vite] failed to fetch dynamic import
[vite] aborting reload
Cannot find module
```

**Solution:**

```bash
# Clear Vite cache
rm -rf node_modules/.vite

# Restart dev server
npm run dev

# If still failing, check if running behind proxy:
# Edit vite.config.js
export default defineConfig({
  plugins: [react()],
  server: {
    hmr: {
      protocol: 'ws',
      host: 'localhost',
      port: 5173
    }
  }
})
```

---

## Database Issues

### Issue: Supabase connection fails

**Symptoms:**
```
Error: Unable to connect to Supabase
Network error: 503 Service Unavailable
```

**Solution:**

1. **Check Supabase Status:**
   - Visit [status.supabase.io](https://status.supabase.io)
   - Confirm service is online

2. **Verify Credentials:**
   ```bash
   # Check .env.local
   cat .env.local

   # Should show:
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
   ```

3. **Validate URL Format:**
   ```
   ✓ https://your-project.supabase.co (correct)
   ✗ https://your-project.supabase.co/ (trailing slash - wrong)
   ✗ your-project.supabase.co (missing https - wrong)
   ```

4. **Check API Keys:**
   - Go to Supabase → Settings → API
   - Copy fresh credentials
   - Update .env.local
   - Restart dev server: `npm run dev`

---

### Issue: Ideas don't persist

**Symptoms:**
- Create idea, page refreshes, idea disappears
- Changes don't sync to database
- Supabase console shows no new rows

**Solution:**

1. **Verify RLS is disabled:**
   ```sql
   -- In Supabase SQL Editor
   SELECT tablename FROM pg_tables
   WHERE schemaname = 'public' AND tablename LIKE 'idea%';

   -- Check RLS status:
   SELECT tablename, rowsecurity
   FROM pg_tables
   WHERE schemaname = 'public';

   -- If rowsecurity = true, disable:
   ALTER TABLE ideas DISABLE ROW LEVEL SECURITY;
   ALTER TABLE idea_tags DISABLE ROW LEVEL SECURITY;
   ALTER TABLE idea_tools DISABLE ROW LEVEL SECURITY;
   ALTER TABLE idea_links DISABLE ROW LEVEL SECURITY;
   ```

2. **Verify Schema Exists:**
   ```sql
   -- Check tables exist
   SELECT * FROM ideas LIMIT 1;

   -- If error: "relation 'ideas' does not exist"
   -- Run supabase-schema.sql in SQL Editor
   ```

3. **Check Insert Permissions:**
   ```bash
   # In browser console while app is open
   const { data, error } = await supabase
     .from('ideas')
     .insert([{ title: 'Test', description: 'Test', ... }])

   console.log(error)  // Will show permission error
   ```

---

### Issue: Orphaned records (ideas without tags/tools)

**Symptoms:**
- Ideas created but tags/tools missing
- Some fields null when they shouldn't be

**Solution:**

```sql
-- Find ideas without tools
SELECT id, title FROM ideas
WHERE id NOT IN (SELECT DISTINCT idea_id FROM idea_tools)
AND status = 'spark';

-- Manually add missing tools
INSERT INTO idea_tools (idea_id, tool)
VALUES ('550e8400-e29b-41d4-a716-446655440000', 'supabase');

-- Delete orphaned related ideas
DELETE FROM idea_links
WHERE idea_id_to NOT IN (SELECT id FROM ideas);
```

---

## Drag-Drop Issues

### Issue: Drag-drop doesn't work

**Symptoms:**
- Cards don't move when dragged
- Status doesn't change
- No visual feedback during drag

**Solution:**

1. **Check @dnd-kit Installation:**
   ```bash
   npm ls @dnd-kit/core
   npm ls @dnd-kit/sortable

   # Should show versions, not "npm ERR!"
   # If missing:
   npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
   ```

2. **Verify Element IDs:**
   In browser console:
   ```javascript
   // All ideas should have unique IDs
   document.querySelectorAll('[data-draggable-id]').length

   // Should return number of ideas (not 0)
   ```

3. **Check Event Listener:**
   In `KanbanBoard.tsx`, verify `onDragEnd` handler exists:
   ```typescript
   <DndContext onDragEnd={handleDragEnd}>
     {/* columns */}
   </DndContext>
   ```

4. **Test with Simple Idea:**
   1. Create new idea with title "Drag Test"
   2. Try dragging slowly
   3. Check console for errors: `F12 → Console`

---

### Issue: Drag preview looks wrong

**Symptoms:**
- Dragged card appears duplicated
- Preview is transparent
- No cursor feedback

**Solution:**

Check `DragOverlay` component in KanbanBoard:

```typescript
<DragOverlay>
  {draggedCardId && (
    <IdeaCard
      idea={allIdeas.find(idea => idea.id === draggedCardId)}
    />
  )}
</DragOverlay>
```

Should be inside `DndContext` but outside columns.

---

## Form Issues

### Issue: Form validation not working

**Symptoms:**
- Can submit invalid form
- Error messages don't show
- Required fields not enforced

**Solution:**

1. **Check Zod Schema:**
   In `IdeaForm.tsx`:
   ```typescript
   // Verify schema matches form fields
   const ideaFormSchema = z.object({
     title: z.string().min(1),  // Title required
     description: z.string().min(1),  // Description required
     // ... all fields
   })
   ```

2. **Verify Hook Form Setup:**
   ```typescript
   const { formState: { errors } } = useForm({
     resolver: zodResolver(ideaFormSchema),
   })

   // Use errors to show messages:
   {errors.title && <p>{errors.title.message}</p>}
   ```

3. **Test Validation:**
   In browser console:
   ```javascript
   // Manually validate
   await ideaFormSchema.parseAsync({
     title: '',  // Empty - should fail
     description: 'Test'
   })
   // Should throw validation error
   ```

---

### Issue: Form doesn't submit

**Symptoms:**
- Click "Create Idea" but nothing happens
- No error message
- Form stays open

**Solution:**

1. **Check Console for Errors:**
   - Press F12
   - Go to Console tab
   - Look for red error messages
   - If error, fix it

2. **Verify Form Submission:**
   ```typescript
   // In IdeaForm.tsx
   const onSubmit = async (data) => {
     console.log('Form submitted:', data)
     // ... mutation code
   }

   // Should log when you click submit
   ```

3. **Check Required Fields:**
   All required fields (marked with *) must be filled:
   - Title (required)
   - Description (required)
   - Others are optional

4. **Check Toast System:**
   Success/error messages show in top-right corner
   - If not visible, Toast.tsx might have issue
   - Check browser console for toast errors

---

### Issue: File upload not working

**Symptoms:**
- No file input field in form
- Can't attach images/documents

**Current Limitation:**
File uploads are not supported in this version. Use external links instead:

```
Problem: "Use this diagram for reference"
Problem Link: https://example.com/diagram.png
```

---

## Performance Issues

### Issue: App loads slowly

**Symptoms:**
- White screen for 3+ seconds
- Ideas list takes long to appear
- Drag-drop is sluggish

**Solution:**

1. **Check Network:**
   - Press F12 → Network
   - Reload page
   - Check JavaScript bundle size
   - Target: < 200KB gzipped

2. **Analyze Bundle:**
   ```bash
   # Install analyzer
   npm install -D rollup-plugin-visualizer

   # Run build with analysis
   npm run build

   # Check dist/stats.html
   ```

3. **Check Database Queries:**
   - Supabase → Database → Logs
   - Look for slow queries
   - Consider adding indexes

4. **Clear Browser Cache:**
   ```bash
   # Hard refresh (clears cache)
   Cmd/Ctrl + Shift + R (or Cmd/Ctrl + F5)
   ```

---

### Issue: Drag-drop is laggy

**Symptoms:**
- Dragging feels sluggish
- Animations stutter
- Cards don't update instantly

**Solution:**

1. **Check React DevTools:**
   - Install React DevTools extension
   - Check for unnecessary re-renders
   - Each drag shouldn't re-render all cards

2. **Verify Optimistic Updates:**
   - UI should update instantly on drag
   - Database sync happens in background
   - If slow, optimistic update code issue

3. **Reduce Animation Duration:**
   In `KanbanBoard.tsx`:
   ```typescript
   className="transition-all duration-100"  // Faster (was 200)
   ```

---

### Issue: Memory leak with many ideas

**Symptoms:**
- App gets slower over time
- Browser uses 500MB+ memory
- Crashes with 1000+ ideas

**Solution:**

1. **Enable Virtual Scrolling (Future Enhancement):**
   - Only render visible ideas
   - Use `react-window` library
   - Handles 10,000+ ideas smoothly

2. **Archive Old Ideas:**
   - Move completed ideas to "Archived"
   - Reduces active ideas on screen

3. **Clear React Query Cache:**
   ```typescript
   // In component
   const queryClient = useQueryClient()

   // When needed:
   queryClient.clear()
   ```

---

## Deployment Issues

### Issue: Vercel build fails

**Symptoms:**
```
Build failed:
npm ERR! code ERESOLVE
```

**Solution:**

In `vercel.json`:
```json
{
  "buildCommand": "npm install --legacy-peer-deps && npm run build"
}
```

Or in `package.json`:
```json
{
  "scripts": {
    "build": "npm install --legacy-peer-deps && vite build"
  }
}
```

---

### Issue: Production blank page

**Symptoms:**
- Visit production URL
- White/blank page
- No errors in console

**Solution:**

1. **Check Build Output:**
   - Vercel Dashboard → Deployments
   - Click Latest deployment
   - Check "Build Logs" for errors

2. **Verify Environment Variables:**
   - Vercel → Project Settings → Environment Variables
   - Confirm `VITE_SUPABASE_URL` is set
   - Confirm `VITE_SUPABASE_ANON_KEY` is set

3. **Test Locally:**
   ```bash
   npm run build
   npm run preview

   # Visit http://localhost:4173
   # Should work exactly like production
   ```

4. **Check index.html:**
   ```bash
   # Verify dist/index.html exists and is valid
   ls -la dist/index.html

   # Should be > 1KB (not empty)
   ```

---

### Issue: CORS errors in production

**Symptoms:**
```
Access to XMLHttpRequest blocked by CORS policy
```

**Solution:**

This shouldn't happen with Supabase, but if it does:

1. **Check Supabase URL:**
   - Must be exact project URL
   - No custom domain issues

2. **Add CORS Headers:**
   In `vercel.json`:
   ```json
   {
     "headers": [
       {
         "source": "/api/(.*)",
         "headers": [
           {
             "key": "Access-Control-Allow-Origin",
             "value": "*"
           }
         ]
       }
     ]
   }
   ```

---

### Issue: Database unreachable from Vercel

**Symptoms:**
```
Error: connect ETIMEDOUT
Error: connect ECONNREFUSED
```

**Solution:**

1. **Check Supabase Project:**
   - Log in to [app.supabase.com](https://app.supabase.com)
   - Confirm project is "Active"
   - Not "Paused" (free tier pauses after 7 days inactivity)

2. **Verify Network Access:**
   - Supabase → Settings → Network
   - IP restrictions: None (default)
   - Vercel can access from anywhere

3. **Test Connection:**
   In production site console:
   ```javascript
   const { data, error } = await supabase.from('ideas').select('*')
   console.log(error)  // Will show actual error
   ```

---

## Browser Compatibility

### Issue: App doesn't work in Safari

**Symptoms:**
- Blank page in Safari
- Styling broken
- Drag-drop doesn't work

**Solution:**

1. **Check Safari Version:**
   - Should be Safari 14+ (2020 or later)
   - Older versions don't support ES2020

2. **Check Tailwind CSS:**
   - Vercel should transpile automatically
   - If not, add to `vite.config.js`:
   ```typescript
   export default defineConfig({
     optimizeDeps: {
       esbuildOptions: {
         target: 'es2020'
       }
     }
   })
   ```

3. **Test Drag-Drop:**
   - @dnd-kit requires touch events
   - Safari 14+ supports PointerEvents
   - Should work, if not check console

---

### Issue: Mobile layout broken

**Symptoms:**
- Sidebar overlaps content
- Text too small
- Buttons unreachable

**Solution:**

1. **Check Viewport Meta:**
   In `index.html`:
   ```html
   <meta name="viewport" content="width=device-width, initial-scale=1.0">
   ```

2. **Test Responsive:**
   ```bash
   F12 → Toggle Device Toolbar
   Test at 375px width (iPhone)
   Test at 768px width (iPad)
   ```

3. **Common Mobile Issues:**
   - Sidebar should collapse on mobile
   - Columns should scroll horizontally
   - Touch drag-drop should work (not click)

---

### Issue: Dark mode not working

**Symptoms:**
- Light gray background
- Colors wrong
- Text hard to read

**Solution:**

1. **Check Tailwind Config:**
   In `tailwind.config.js`:
   ```javascript
   export default {
     darkMode: 'class',
     // ... other config
   }
   ```

2. **Check HTML Element:**
   The `dark` class must be on `<html>` or `<body>`:
   ```html
   <html class="dark">
     <!-- or -->
   <body class="dark">
   ```

3. **Force Dark Mode for Testing:**
   In browser console:
   ```javascript
   document.documentElement.classList.add('dark')
   ```

---

## Still Having Issues?

### Debug Checklist

- [ ] Checked browser console (F12 → Console) for errors
- [ ] Restarted dev server: `npm run dev`
- [ ] Cleared browser cache: Cmd/Ctrl + Shift + R
- [ ] Verified environment variables in `.env.local`
- [ ] Checked Supabase project is active
- [ ] Verified network requests in Network tab
- [ ] Tested on different browser
- [ ] Tried on mobile device
- [ ] Read error messages carefully

### Getting Help

1. **Check logs:**
   - Browser console: F12 → Console
   - Dev server: Terminal where `npm run dev` runs
   - Vercel: Dashboard → Deployments → Build Logs
   - Supabase: Database → Logs

2. **Create minimal reproduction:**
   - Isolate which feature is broken
   - Create new idea with minimal data
   - Test just drag-drop
   - etc.

3. **Collect information:**
   - Browser and version
   - OS (Windows/Mac/Linux)
   - Error message (exact)
   - Steps to reproduce
   - Screenshots

---

*Last updated: 2025-01-30*
