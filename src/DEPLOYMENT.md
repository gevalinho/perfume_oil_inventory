# Sevalla Deployment Configuration

This application is configured for deployment on Sevalla hosting.

## Deployment Steps

### 1. Build the Application

```bash
npm install
npm run build
```

This will create a `dist` folder with all the production files.

### 2. Deploy to Sevalla

#### Option A: Using FTP/SFTP
1. Connect to your Sevalla account via FTP/SFTP
2. Upload all files from the `dist` folder to your public_html or web root directory
3. Ensure the `.htaccess` file is uploaded to enable proper routing

#### Option B: Using Git Deployment (if enabled on Sevalla)
1. Push your code to your Git repository
2. In Sevalla control panel, connect your repository
3. Set build command: `npm run build`
4. Set output directory: `dist`
5. Deploy

### 3. Configure Environment Variables (Supabase)

Your Supabase configuration is already set in `/utils/supabase/info.tsx`. The app will work out of the box with the configured Supabase instance.

### 4. Verify Deployment

After deployment, visit your domain and verify:
- [ ] Application loads correctly
- [ ] All tabs work (Bulk Inventory, Containers, Dispense, Invoice Sync, History, Settings)
- [ ] Supabase connection works
- [ ] Routing works when refreshing pages

## File Structure for Sevalla

```
public_html/
├── assets/           # JS and CSS bundles
├── index.html        # Main HTML file
├── .htaccess         # Apache rewrite rules (IMPORTANT!)
└── (other static files)
```

## Important Notes

1. **Apache Configuration**: The `.htaccess` file is crucial for React Router to work. Make sure it's uploaded to your web root.

2. **Node.js Version**: If using Node.js hosting on Sevalla, ensure Node.js 18+ is selected in your control panel.

3. **Environment Variables**: No additional environment variables needed on the frontend. Supabase keys are already configured.

4. **API Endpoints**: Your Supabase backend is hosted separately and accessed via HTTPS.

## Troubleshooting

### Issue: 404 errors on page refresh
**Solution**: Ensure `.htaccess` file is in your web root and mod_rewrite is enabled.

### Issue: Assets not loading
**Solution**: Check that all files from `dist` folder are uploaded, including the `assets` directory.

### Issue: CORS errors
**Solution**: Verify the CORS headers in `.htaccess` are properly configured.

### Issue: White screen or blank page
**Solution**: 
1. Check browser console for errors
2. Verify Supabase connection in `/utils/supabase/info.tsx`
3. Ensure all dependencies were installed before build

## Build Configuration

The application uses:
- **Build Tool**: Vite
- **Framework**: React + TypeScript
- **Styling**: Tailwind CSS v4
- **Backend**: Supabase (hosted separately)

## Production Optimizations

The build includes:
- ✅ Code splitting
- ✅ Tree shaking
- ✅ Minification
- ✅ Asset optimization
- ✅ Vendor chunk separation

## Support

For Sevalla-specific hosting issues, contact Sevalla support.
For application issues, refer to the main README.md.
