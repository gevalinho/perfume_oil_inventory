# Pre-Deployment Checklist for Sevalla

## Before Building

- [ ] All code changes committed
- [ ] Supabase credentials verified in `/utils/supabase/info.tsx`
- [ ] Tested locally with `npm run dev`
- [ ] No errors in browser console
- [ ] All features working correctly

## Build Process

- [ ] Run `npm install` (if dependencies changed)
- [ ] Run build script:
  - Windows: `build-for-sevalla.bat`
  - Mac/Linux: `./build-for-sevalla.sh`
  - Or: `npm run build:sevalla`
- [ ] Verify `dist` folder created
- [ ] Verify `.htaccess` file in `dist` folder
- [ ] Check `deployment-info.txt` in `dist` folder

## Upload to Sevalla

- [ ] FTP/SFTP credentials ready
- [ ] Connected to Sevalla server
- [ ] Navigated to `public_html` (or domain root)
- [ ] Backed up existing files (if updating)
- [ ] Uploaded all files from `dist` folder
- [ ] Verified `.htaccess` file uploaded
- [ ] Verified `index.html` uploaded
- [ ] Verified `assets` folder uploaded

## Post-Deployment Testing

### Basic Functionality
- [ ] Application loads at your domain
- [ ] No 404 errors
- [ ] No console errors (F12)
- [ ] CSS styles loading correctly

### Navigation
- [ ] Bulk Inventory tab works
- [ ] Containers tab works
- [ ] Dispense tab works
- [ ] Invoice Sync tab works
- [ ] History tab works
- [ ] Settings tab works

### Features
- [ ] Can add bulk inventory item
- [ ] Can view container inventory
- [ ] Can dispense to containers
- [ ] Can fetch Zoho invoices (if configured)
- [ ] Transaction history displays
- [ ] Can save Zoho settings

### Routing
- [ ] Page refresh works (no 404)
- [ ] Direct URL access works
- [ ] Back/forward browser buttons work

### Mobile Testing
- [ ] Loads on mobile device
- [ ] Touch interactions work
- [ ] Responsive layout displays correctly

## Zoho Integration (if using)

- [ ] Zoho credentials configured in app
- [ ] Can fetch invoices from Zoho Books
- [ ] Can process invoices
- [ ] Inventory updates correctly from invoices

## Performance

- [ ] Page loads in < 3 seconds
- [ ] No slow API requests
- [ ] Images load correctly
- [ ] No unnecessary console warnings

## Security

- [ ] HTTPS enabled (SSL certificate)
- [ ] No API keys visible in client code
- [ ] CORS working correctly
- [ ] Supabase RLS policies active

## Final Steps

- [ ] Clear browser cache and test again
- [ ] Test from different browser
- [ ] Test from different device
- [ ] Document any issues found
- [ ] Notify team of deployment

## Rollback Plan (if needed)

- [ ] Backup of previous version available
- [ ] Know how to restore from backup
- [ ] Supabase data not affected by rollback

---

## Quick Deploy Commands

**Build:**
```bash
npm run build:sevalla
```

**Files to Upload:**
All files from `dist/` folder including:
- index.html
- .htaccess
- assets/ folder
- Any other generated files

**Critical File:**
- `.htaccess` - Without this, routing won't work!

---

## Emergency Contacts

- Sevalla Support: https://sevalla.com/support
- Supabase Dashboard: https://supabase.com/dashboard
- Zoho API Console: https://api-console.zoho.com/

---

## Notes

Date: _______________
Deployed by: _______________
Version: _______________
Issues found: _______________
Resolution: _______________
