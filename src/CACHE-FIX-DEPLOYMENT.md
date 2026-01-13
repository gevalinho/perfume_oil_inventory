# Cache Fix Deployment Guide

## Problem Summary
Users were experiencing the error **"useAuth must be used within an AuthProvider"** because their browsers were serving old cached JavaScript files instead of the new authentication-enabled code. This required manual hard refresh (Ctrl+Shift+R) to resolve.

## Solution Implemented

We've implemented a **comprehensive cache busting strategy** with multiple layers of protection:

### 1. **Version-Based Cache Clearing** (index.html)
- Bumped version to `2.1.0-cache-fix`
- Automatically detects version mismatches
- Clears all browser caches when version changes
- Unregisters old service workers
- Forces hard reload automatically

### 2. **Content Hash in Filenames** (vite.config.ts)
- All JavaScript and CSS files now include content hashes in filenames
- Example: `main-abc123.js` instead of `main.js`
- Browser automatically requests new files when content changes
- No manual clearing needed for future updates

### 3. **Apache Cache Headers** (.htaccess)
- HTML, JS, CSS files: **No caching** (always fresh)
- Static assets (images, fonts): **1 week cache** (performance)
- Proper SPA routing for React
- Security headers included

### 4. **Enhanced Service Worker** (sw.js)
- Aggressively clears old caches on install
- Network-first strategy (no stale files)
- Notifies clients when updates are available
- Temporary disabled in index.html to fix current issue

### 5. **Visual Cache Warning** (CacheWarning.tsx)
- Prominent warning banner when version mismatch detected
- 10-second countdown with auto-refresh
- Clear instructions for manual refresh
- Shows the exact error users might see

## Deployment Steps

### Step 1: Build the Application
```bash
# On Windows
.\build-for-sevalla.bat

# On Mac/Linux
chmod +x build-for-sevalla.sh
./build-for-sevalla.sh
```

### Step 2: Deploy to Sevalla

1. **Upload the entire `dist` folder** to your Sevalla public directory
2. **Ensure .htaccess is uploaded** (in dist folder after build)
3. **Verify file permissions** are correct (644 for files, 755 for directories)

### Step 3: Clear Server-Side Caches (Important!)

If Sevalla has any server-side caching:
```bash
# Via SSH or control panel
# Clear any CDN cache
# Clear any server-side cache
# Restart Apache if possible
```

### Step 4: Test the Deployment

1. **First-time visitors**: Should work immediately
2. **Existing users with cache**: 
   - Will see the cache warning banner
   - Auto-refresh after 10 seconds
   - OR manually press Ctrl+Shift+R

### Step 5: Monitor Console Logs

Users should see in browser console:
```
⚠️ VERSION CHANGE DETECTED!
Old version: 2.0.0-auth New version: 2.1.0-cache-fix
🔄 CLEARING ALL CACHES...
Deleted cache: perfume-inventory-v2.0.0-auth
Unregistered service worker
🔄 FORCING HARD RELOAD...
```

Then after reload:
```
✅ Running version: 2.1.0-cache-fix
```

## What Changed

### Files Modified:
1. `/index.html` - Version bump + cache clearing logic
2. `/vite.config.ts` - Content hash in filenames
3. `/components/CacheWarning.tsx` - Enhanced warning UI
4. `/public/sw.js` - Aggressive cache clearing

### Files Created:
1. `/public/.htaccess` - Apache cache headers

## How It Works Now

### For New Users:
1. Browser downloads fresh files (no cache)
2. App loads with authentication working
3. Version stored in localStorage

### For Existing Users (First Visit After Update):
1. Browser loads index.html (no cache due to meta tags)
2. JavaScript detects version mismatch (2.0.0-auth → 2.1.0-cache-fix)
3. All caches cleared automatically
4. Service workers unregistered
5. Page auto-reloads with fresh code
6. Cache warning banner appears as backup
7. User sees working app

### For All Future Updates:
1. Content hash in filenames means browsers automatically fetch new files
2. No manual refresh needed
3. Version system provides extra safety

## Verification Steps

After deployment, verify:

- [ ] index.html shows version 2.1.0-cache-fix in console
- [ ] .htaccess file is present in deployed dist folder
- [ ] JavaScript files have hashes in names (e.g., main-abc123.js)
- [ ] Login page loads without errors
- [ ] No "useAuth must be used within an AuthProvider" errors
- [ ] Cache warning appears for users with old version
- [ ] Console logs show cache clearing activity

## User Communication

**Email/Announcement Template:**

> **System Update Notice**
> 
> We've deployed an important update to fix login issues. If you encounter any problems:
> 
> 1. **The app will automatically refresh** - wait 10 seconds
> 2. **Or manually refresh**: Press Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
> 3. **On mobile**: Clear browser cache in settings
> 
> You only need to do this once. Future updates will apply automatically.

## Troubleshooting

### If users still see the error:

1. **Hard refresh not working?**
   - Try in incognito/private mode
   - Clear all browser data for the site
   - Try a different browser

2. **Mobile users?**
   - Android Chrome: Settings → Privacy → Clear browsing data
   - iOS Safari: Settings → Safari → Clear History and Website Data

3. **Corporate networks?**
   - May have proxy caching
   - Contact IT to clear proxy cache
   - Try from home network

4. **Still not working?**
   - Check browser console for errors
   - Verify .htaccess is working (check response headers)
   - Ensure all files uploaded correctly

## Future Updates

When making future changes:

1. **Bump version number** in:
   - index.html (CURRENT_VERSION)
   - components/CacheWarning.tsx (currentVersion)
   - public/sw.js (CACHE_VERSION)

2. **Build and deploy** normally - content hashes handle the rest

3. **Users will automatically get updates** without manual intervention

## Technical Details

### Cache Strategy:
- **HTML**: No cache (always fresh)
- **JS/CSS**: No cache + content hash in filename
- **Images/Fonts**: 1 week cache (performance)
- **API Calls**: Never cached

### Browser Compatibility:
- ✅ Chrome/Edge (Desktop & Mobile)
- ✅ Firefox (Desktop & Mobile)
- ✅ Safari (Desktop & Mobile)
- ✅ Opera
- ⚠️ IE11 (not supported due to modern JS)

## Rollback Plan

If something goes wrong:

1. Keep a backup of previous `dist` folder
2. Upload previous version
3. Users may need to manually refresh once more
4. Fix issue and re-deploy

## Success Metrics

Monitor for:
- ✅ No more "useAuth" errors in error logs
- ✅ Successful logins increasing
- ✅ No support tickets about cache issues
- ✅ Console logs showing version updates

## Questions?

Common questions:

**Q: Why disable service worker in index.html?**
A: Temporary measure to prevent any caching during the transition. Can re-enable later.

**Q: Will this affect performance?**
A: Minimal impact. Only HTML/JS/CSS aren't cached. Images and fonts still cached.

**Q: Do I need to do this for every update?**
A: No! Just bump the version numbers. Content hashes handle the rest.

**Q: What about CDN caching?**
A: Content hashes in filenames solve CDN caching automatically.

---

**Last Updated**: January 2, 2026  
**Version**: 2.1.0-cache-fix  
**Status**: ✅ Ready for Deployment
