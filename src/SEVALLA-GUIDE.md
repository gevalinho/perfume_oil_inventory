# Sevalla Hosting Configuration Guide

## Quick Start

### Step 1: Build Your Application

**On Windows:**
```bash
build-for-sevalla.bat
```

**On Mac/Linux:**
```bash
chmod +x build-for-sevalla.sh
./build-for-sevalla.sh
```

**Or using npm:**
```bash
npm run build:sevalla
```

This creates a `dist` folder ready for deployment.

### Step 2: Upload to Sevalla

1. Log in to your Sevalla control panel
2. Navigate to File Manager or use FTP/SFTP client
3. Upload all files from the `dist` folder to your `public_html` directory
4. Ensure `.htaccess` file is uploaded (it's crucial for routing)

### Step 3: Test Your Deployment

Visit your domain - the application should load immediately!

---

## Sevalla-Specific Configuration

### Apache Configuration (.htaccess)

The `.htaccess` file is automatically created and handles:
- ✅ Single Page Application (SPA) routing
- ✅ CORS headers for API requests
- ✅ Asset caching
- ✅ Gzip compression
- ✅ Security headers

### Directory Structure on Sevalla

```
public_html/
├── assets/
│   ├── index-[hash].js      # Main JavaScript bundle
│   ├── index-[hash].css     # Styles
│   └── react-vendor-[hash].js
├── .htaccess                 # Apache configuration (IMPORTANT!)
├── index.html                # Entry point
└── deployment-info.txt       # Build information
```

---

## Using FTP/SFTP

### FTP Credentials
Get these from your Sevalla control panel:
- **Host:** ftp.yourdomain.com
- **Username:** Your FTP username
- **Password:** Your FTP password
- **Port:** 21 (FTP) or 22 (SFTP)

### Recommended FTP Clients
- **FileZilla** (Windows/Mac/Linux) - Free
- **Cyberduck** (Mac/Windows) - Free
- **WinSCP** (Windows) - Free

### Upload Steps
1. Connect to your Sevalla FTP
2. Navigate to `public_html` (or your domain's root folder)
3. Delete old files (if updating)
4. Upload all files from the `dist` folder
5. Verify `.htaccess` is present

---

## Using Git Deployment (if available)

If your Sevalla plan supports Git:

1. **Push to Repository:**
   ```bash
   git add .
   git commit -m "Deploy to Sevalla"
   git push origin main
   ```

2. **Configure in Sevalla:**
   - Build Command: `npm run build:sevalla`
   - Output Directory: `dist`
   - Node Version: 18.x or higher

---

## Environment Configuration

### Supabase (Already Configured)
Your Supabase connection is pre-configured in:
```
/utils/supabase/info.tsx
```

No additional environment variables are needed on Sevalla.

### Zoho Books Integration
Zoho API credentials are stored securely in your Supabase backend, not in environment variables.

---

## Troubleshooting

### Problem: "404 Not Found" on page refresh
**Cause:** `.htaccess` missing or mod_rewrite not enabled

**Solution:**
1. Ensure `.htaccess` is in your web root
2. Contact Sevalla support to verify mod_rewrite is enabled
3. Check file permissions (should be 644)

### Problem: Assets not loading (404 errors)
**Cause:** Incorrect base path or missing files

**Solution:**
1. Verify all files from `dist/assets` are uploaded
2. Check that file paths are correct
3. Clear browser cache

### Problem: White/blank screen
**Cause:** JavaScript errors or missing dependencies

**Solution:**
1. Open browser DevTools (F12) and check Console tab
2. Verify all files uploaded correctly
3. Try rebuilding: `npm run build:sevalla`

### Problem: CORS errors when accessing Supabase
**Cause:** CORS headers not properly set

**Solution:**
1. Verify `.htaccess` has CORS headers section
2. Check Supabase project settings allow your domain
3. Ensure Supabase URLs are correct in `/utils/supabase/info.tsx`

### Problem: Application loads but data doesn't save
**Cause:** Supabase connection issue

**Solution:**
1. Check browser Console for API errors
2. Verify Supabase project is active
3. Check Supabase service status
4. Verify API keys in `/utils/supabase/info.tsx`

---

## Performance Optimization

### Already Included:
- ✅ Code splitting
- ✅ Tree shaking
- ✅ Minification
- ✅ Gzip compression (via .htaccess)
- ✅ Browser caching (via .htaccess)
- ✅ Vendor chunking

### Additional Sevalla Optimizations:

1. **Enable CloudFlare** (if available in Sevalla)
   - Adds CDN caching
   - Improves global load times

2. **Enable OPcache** (for PHP - not needed for this app)

3. **Use HTTP/2** (usually enabled by default)

---

## Security Checklist

- ✅ HTTPS enabled (get free SSL from Sevalla)
- ✅ API keys stored in Supabase backend, not frontend
- ✅ CORS properly configured
- ✅ No sensitive data in client code
- ✅ Supabase Row Level Security enabled

---

## Updating Your Application

### When you make changes:

1. **Build new version:**
   ```bash
   npm run build:sevalla
   ```

2. **Upload to Sevalla:**
   - Delete old files in `public_html`
   - Upload new files from `dist`
   - Keep `.htaccess` if not changed

3. **Clear cache:**
   - Clear browser cache
   - If using CloudFlare, purge cache

### Zero-Downtime Updates:
1. Upload new files to a temporary directory (e.g., `public_html/new`)
2. Test at `yourdomain.com/new`
3. Once verified, move files to `public_html`

---

## Monitoring & Maintenance

### Check These Regularly:
- Application loads without errors
- All features work (inventory, invoices, etc.)
- Supabase connection is active
- No console errors in browser DevTools

### Sevalla Control Panel:
- Monitor disk space usage
- Check bandwidth usage
- Review access logs for errors
- Keep backups of your `dist` folder

---

## Support Resources

**Application Issues:**
- Check browser Console (F12 → Console tab)
- Review Network tab for failed requests
- Check Supabase logs

**Hosting Issues:**
- Sevalla Support: https://sevalla.com/support
- Check Sevalla status page
- Review Sevalla knowledge base

**Integration Issues:**
- Supabase Dashboard: Check logs and usage
- Zoho API Console: Verify credentials
- Check transaction history in the app

---

## Backup Strategy

### Before Each Update:
1. Download current `public_html` files
2. Keep a copy of your `dist` folder
3. Export Supabase data (if needed)

### Automated Backups:
- Use Sevalla's backup feature (if available)
- Set up daily/weekly backups
- Test restore process periodically

---

## Success Checklist

After deployment, verify:
- [ ] Application loads at your domain
- [ ] All navigation tabs work
- [ ] Can add bulk inventory
- [ ] Can create containers
- [ ] Can dispense from bulk to containers
- [ ] Invoice sync connects to Zoho
- [ ] Transaction history displays correctly
- [ ] No errors in browser Console
- [ ] Page refresh works correctly (routing)
- [ ] Mobile responsive design works

---

## Need Help?

1. **Review DEPLOYMENT.md** for general instructions
2. **Check browser Console** for JavaScript errors
3. **Review Sevalla documentation** for hosting-specific issues
4. **Test locally** with `npm run dev` to isolate issues

Your application is production-ready and optimized for Sevalla hosting! 🚀
