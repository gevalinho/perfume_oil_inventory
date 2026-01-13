# How to Fix Cache Issues

If you're seeing the error "useAuth must be used within an AuthProvider", this is caused by browser caching of old JavaScript files.

## Quick Fix - Hard Refresh

### Windows/Linux
Press: **Ctrl + Shift + R** or **Ctrl + F5**

### Mac
Press: **Cmd + Shift + R**

### Alternative - Clear Cache Manually

1. **Chrome/Edge:**
   - Press F12 to open DevTools
   - Right-click the refresh button
   - Select "Empty Cache and Hard Reload"

2. **Firefox:**
   - Press Ctrl+Shift+Delete (Cmd+Shift+Delete on Mac)
   - Select "Cache" and "Cookies"
   - Click "Clear Now"
   - Refresh the page

3. **Safari:**
   - Press Cmd+Option+E to empty caches
   - Refresh the page

## If Hard Refresh Doesn't Work

### Step 1: Clear All Browser Data
1. Open browser settings
2. Find "Clear browsing data" or "Privacy"
3. Select:
   - Cached images and files
   - Cookies and site data
4. Clear data for "All time"
5. Close and reopen browser
6. Visit the app again

### Step 2: Try Incognito/Private Mode
1. Open an incognito/private window
2. Navigate to your app
3. This bypasses all cache

### Step 3: Try Different Browser
- If Chrome doesn't work, try Firefox or Safari
- This confirms it's a cache issue

## For Developers

If you're developing and see this error:

1. **Stop the dev server** (Ctrl+C)
2. **Clear node_modules/.vite cache**:
   ```bash
   rm -rf node_modules/.vite
   # or on Windows:
   rmdir /s /q node_modules\.vite
   ```
3. **Restart dev server**:
   ```bash
   npm run dev
   ```
4. **Hard refresh browser** (Ctrl+Shift+R)

## After Deployment

After deploying to Sevalla:

1. Wait 30-60 seconds for deployment to complete
2. Hard refresh browser (Ctrl+Shift+R)
3. If still seeing old version, clear browser cache completely

## Technical Explanation

The error occurs because:
1. Your browser cached the old version of the app (without auth)
2. The old JavaScript tries to use the `useAuth` hook
3. But the old version didn't have the `AuthProvider` wrapper
4. This causes the error

The fix:
- Hard refresh forces browser to download new JavaScript
- New JavaScript has both `AuthProvider` AND `useAuth` working together

## Verification

After clearing cache, you should see:
✅ Login page appears
✅ No console errors
✅ Can sign up/sign in
✅ App loads properly after login

If you still see errors after trying all steps above, there may be a different issue. Check browser console for new error messages.
