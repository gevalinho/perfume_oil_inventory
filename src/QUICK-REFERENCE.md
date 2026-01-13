# Sevalla Quick Reference Card

## 🚀 Deploy in 3 Steps

### 1️⃣ Build
```bash
npm run build:sevalla
```

### 2️⃣ Upload
Upload everything from `dist/` folder to `public_html/` on Sevalla

### 3️⃣ Test
Visit your domain - Done! ✅

---

## 📁 Critical Files

| File | Purpose | Must Upload? |
|------|---------|--------------|
| `.htaccess` | Enables SPA routing | ✅ YES! |
| `index.html` | Main entry point | ✅ YES |
| `assets/` folder | JS & CSS bundles | ✅ YES |

---

## 🔧 Build Commands

| Command | Description |
|---------|-------------|
| `npm run build:sevalla` | Build for Sevalla (with .htaccess) |
| `npm run build` | Standard build |
| `npm run dev` | Local development |
| `npm run preview` | Preview production build |

---

## 📋 FTP Upload Checklist

- [ ] Connect to Sevalla FTP
- [ ] Navigate to `public_html/`
- [ ] Delete old files (if updating)
- [ ] Upload all files from `dist/`
- [ ] Verify `.htaccess` uploaded
- [ ] Visit domain to test

---

## 🆘 Quick Troubleshooting

| Problem | Quick Fix |
|---------|-----------|
| 404 on refresh | Upload `.htaccess` to root |
| Blank page | Check Console (F12) for errors |
| Assets missing | Upload entire `assets/` folder |
| CORS errors | Verify `.htaccess` has CORS headers |

---

## 🔐 Sevalla FTP Access

Get from Sevalla control panel:
- **Host:** `ftp.yourdomain.com`
- **Username:** Your FTP username
- **Password:** Your FTP password
- **Port:** 21 (FTP) or 22 (SFTP)

---

## 📊 File Structure

```
public_html/
├── .htaccess              ⚠️ Must have!
├── index.html
├── assets/
│   ├── index-[hash].js
│   ├── index-[hash].css
│   └── react-vendor-[hash].js
└── deployment-info.txt
```

---

## ⚡ Quick Test After Deploy

✅ Application loads
✅ Navigation works
✅ Can add bulk inventory
✅ Page refresh works (no 404)
✅ No console errors

---

## 📞 Support Links

- **Sevalla:** https://sevalla.com/support
- **Full Guide:** See `SEVALLA-GUIDE.md`
- **Checklist:** See `DEPLOYMENT-CHECKLIST.md`

---

## 💡 Pro Tips

1. **Always backup** before updating
2. **Test locally first** with `npm run dev`
3. **Clear browser cache** after deploy
4. **Keep `.htaccess`** when updating files
5. **Use SFTP (port 22)** for secure uploads

---

## 🎯 Common Build Errors

**"Cannot find module"**
→ Run `npm install` first

**".htaccess not found in dist"**
→ Use `npm run build:sevalla` not `npm run build`

**"Permission denied"**
→ Check file permissions on Sevalla (644 for files)

---

## 📱 After Deployment

1. Test on desktop ✓
2. Test on mobile ✓
3. Test page refresh ✓
4. Configure Zoho ✓
5. Add test inventory ✓

---

**Need detailed help?** Read `SEVALLA-GUIDE.md`

**First time deploying?** Follow `DEPLOYMENT-CHECKLIST.md`
