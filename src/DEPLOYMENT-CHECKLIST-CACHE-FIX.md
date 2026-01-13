# ✅ Cache Fix Deployment Checklist

Use this checklist to ensure a smooth deployment of the cache fix.

---

## Pre-Deployment Checklist

### Code Review
- [ ] All version numbers updated to `2.1.0-cache-fix`:
  - [ ] `/index.html` → CURRENT_VERSION
  - [ ] `/components/CacheWarning.tsx` → currentVersion
  - [ ] `/public/sw.js` → CACHE_VERSION
- [ ] `.htaccess` file exists in `/public` folder
- [ ] Build scripts updated to copy `.htaccess`
- [ ] All changes committed to version control

### Testing
- [ ] Test in Chrome (desktop)
- [ ] Test in Firefox (desktop)
- [ ] Test in Safari (desktop)
- [ ] Test in Edge (desktop)
- [ ] Test on mobile (Chrome Android / Safari iOS)
- [ ] Test in incognito/private mode
- [ ] Verify console shows: `✅ Running version: 2.1.0-cache-fix`
- [ ] Verify login works correctly
- [ ] Verify dashboard loads

### Documentation
- [ ] `CACHE-FIX-DEPLOYMENT.md` complete
- [ ] `CACHE-FIX-QUICK-REFERENCE.md` available
- [ ] `USER-CACHE-HELP.md` ready to share
- [ ] `CACHE-FIX-SUMMARY.md` reviewed

---

## Build Checklist

### Build Process
- [ ] Open terminal/command prompt
- [ ] Navigate to project directory
- [ ] Run build script:
  - [ ] Windows: `.\build-for-sevalla.bat`
  - [ ] Mac/Linux: `./build-for-sevalla.sh`
- [ ] Build completes successfully (no errors)
- [ ] `dist` folder created

### Build Verification
- [ ] `dist` folder contains:
  - [ ] `index.html`
  - [ ] `.htaccess`
  - [ ] `assets` folder with hashed filenames
  - [ ] `deployment-info.txt`
- [ ] Check file sizes are reasonable
- [ ] Verify `.htaccess` content is correct
- [ ] JavaScript files have content hashes in names
  - Example: `main-a1b2c3.js` (not just `main.js`)

---

## Deployment Checklist

### Backup Current Version
- [ ] Download current `dist` folder from Sevalla
- [ ] Save as `dist-backup-YYYYMMDD`
- [ ] Store in safe location (local + cloud)
- [ ] Document current version number

### Upload to Sevalla
- [ ] Connect to Sevalla via FTP/SFTP/File Manager
- [ ] Navigate to web root (e.g., `public_html`)
- [ ] Delete all old files EXCEPT:
  - [ ] Any `.env` or config files
  - [ ] Any user-uploaded content (if applicable)
- [ ] Upload entire `dist` folder contents
- [ ] Verify `.htaccess` uploaded successfully
- [ ] Verify all `assets` folder files uploaded
- [ ] Check file permissions:
  - [ ] Files: 644 (rw-r--r--)
  - [ ] Directories: 755 (rwxr-xr-x)

### Server Configuration
- [ ] Verify Apache `mod_rewrite` is enabled
- [ ] Test `.htaccess` is being read (no 500 errors)
- [ ] Check server has PHP (if needed for any backend)
- [ ] Verify Supabase connection (environment variables)
- [ ] Clear any server-side caches:
  - [ ] Apache cache (if enabled)
  - [ ] CDN cache (if using Cloudflare, etc.)
  - [ ] PHP OPcache (if applicable)

---

## Post-Deployment Checklist

### Immediate Testing (Within 5 Minutes)
- [ ] Open app in fresh browser (or incognito)
- [ ] Check if site loads
- [ ] Open browser console (F12)
- [ ] Verify console shows: `✅ Running version: 2.1.0-cache-fix`
- [ ] Test login functionality
- [ ] Test main features:
  - [ ] Bulk inventory view
  - [ ] Container inventory view
  - [ ] Dispense form
  - [ ] Transaction history
  - [ ] Zoho integration settings
- [ ] Check for JavaScript errors in console
- [ ] Verify no 404 errors for assets

### Cache Testing (Within 15 Minutes)
- [ ] Test with existing user account (cached)
- [ ] Verify cache warning banner appears
- [ ] Verify auto-refresh countdown works
- [ ] Verify "Refresh Now" button works
- [ ] After refresh, verify app works correctly
- [ ] Test in multiple browsers
- [ ] Test on mobile devices

### Performance Testing
- [ ] Check page load time (should be < 3 seconds)
- [ ] Verify images load correctly
- [ ] Test on slow connection (throttle network in DevTools)
- [ ] Check if offline mode shows appropriate message

### User Experience Testing
- [ ] Navigation works (all tabs/sections)
- [ ] Buttons respond correctly
- [ ] Forms submit properly
- [ ] Modals open/close correctly
- [ ] Responsive design works on mobile
- [ ] No visual glitches or layout issues

---

## Monitoring Checklist (First 24 Hours)

### Error Monitoring
- [ ] Monitor browser console errors
- [ ] Check server error logs
- [ ] Monitor Supabase error logs
- [ ] Track authentication failures
- [ ] Watch for 404 errors

### User Monitoring
- [ ] Monitor support tickets/emails
- [ ] Track user login attempts
- [ ] Measure successful logins
- [ ] Count cache warning dismissals
- [ ] Monitor version adoption rate

### Performance Monitoring
- [ ] Track page load times
- [ ] Monitor server response times
- [ ] Check bandwidth usage
- [ ] Verify API response times

---

## User Communication Checklist

### Pre-Deployment
- [ ] Draft user announcement
- [ ] Schedule maintenance window (if needed)
- [ ] Notify key stakeholders
- [ ] Prepare support team

### Post-Deployment
- [ ] Send user announcement:
  ```
  Subject: System Update - Please Refresh Your Browser
  
  We've deployed an important update to fix login issues.
  
  If you see any errors:
  - Windows/Linux: Press Ctrl+Shift+R
  - Mac: Press Cmd+Shift+R
  - Mobile: Clear browser cache
  
  You only need to do this once.
  ```
- [ ] Share `USER-CACHE-HELP.md` with support team
- [ ] Update internal documentation
- [ ] Post in team communication channels

### Support Preparation
- [ ] Train support team on cache fix
- [ ] Share quick reference guide
- [ ] Prepare response templates
- [ ] Set up monitoring dashboard

---

## Rollback Checklist (If Needed)

### Symptoms Requiring Rollback
- [ ] Site completely broken (won't load)
- [ ] Critical functionality not working
- [ ] Data loss or corruption
- [ ] Security vulnerability discovered
- [ ] Unable to login (all users)

### Rollback Process
- [ ] Restore backup `dist` folder
- [ ] Upload to Sevalla
- [ ] Verify old version works
- [ ] Notify users
- [ ] Investigate issue
- [ ] Fix and re-deploy when ready

### Post-Rollback
- [ ] Document what went wrong
- [ ] Identify root cause
- [ ] Test fix thoroughly
- [ ] Update checklist based on learnings

---

## Success Criteria

### Deployment is Successful When:
- ✅ Site loads without errors
- ✅ Login works for all users
- ✅ Console shows new version number
- ✅ Cache warning appears for old users
- ✅ No critical bugs reported
- ✅ All features functional
- ✅ Mobile works correctly
- ✅ Performance acceptable

### Can Close Deployment When:
- ✅ 24 hours with no critical issues
- ✅ >90% users on new version
- ✅ No support tickets about cache
- ✅ All metrics green
- ✅ Team confirms stability

---

## Final Sign-Off

### Deployment Completed By:
- **Name**: ____________________
- **Date**: ____________________
- **Time**: ____________________
- **Version Deployed**: 2.1.0-cache-fix

### Verification Completed By:
- **Name**: ____________________
- **Date**: ____________________
- **Status**: ☐ Pass ☐ Fail

### Issues Encountered:
```
[List any issues here]
```

### Resolution:
```
[Describe how issues were resolved]
```

### Notes:
```
[Any additional notes or observations]
```

---

## Quick Reference

### If Something Goes Wrong:

1. **Site won't load**: Check `.htaccess` file
2. **404 errors**: Verify all files uploaded
3. **Login fails**: Check Supabase credentials
4. **Cache issues persist**: Verify version numbers
5. **Mobile broken**: Test responsive design
6. **Performance slow**: Check file sizes

### Emergency Contacts:
- **Technical Lead**: ____________________
- **DevOps**: ____________________
- **Support Lead**: ____________________
- **Product Owner**: ____________________

### Important Files:
- Build output: `/dist`
- Backup location: `/dist-backup-YYYYMMDD`
- Logs: Browser console + Server logs
- Documentation: `/CACHE-FIX-DEPLOYMENT.md`

---

**Print this checklist and keep it handy during deployment!**

**Version**: 2.1.0-cache-fix  
**Last Updated**: January 2, 2026  
**Status**: ✅ Ready for Use
