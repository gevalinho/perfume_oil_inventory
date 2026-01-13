# PWA Installation Guide

## What is a Progressive Web App (PWA)?

Your Perfume Inventory Manager is now a Progressive Web App! This means you can:

✅ **Install it like a native app** on your phone, tablet, or computer  
✅ **Access it offline** - work without internet connection  
✅ **Get app-like experience** - no browser UI, runs in its own window  
✅ **Add to home screen** - launch with one tap  
✅ **Faster loading** - cached assets load instantly  
✅ **Auto updates** - always get the latest version  

---

## Installing on Mobile Devices

### iOS (iPhone/iPad)

1. **Open in Safari** (PWAs only work in Safari on iOS)
   - Navigate to your app URL

2. **Tap the Share button** (square with arrow pointing up)
   - Located at the bottom of the screen (iPhone) or top (iPad)

3. **Scroll down and tap "Add to Home Screen"**
   - You may need to scroll through the share menu

4. **Customize the name** (optional)
   - Default: "Perfume Inv"
   - Tap "Add" in the top right

5. **Launch the app**
   - Find the icon on your home screen
   - Tap to open - runs like a native app!

**iOS Tips:**
- 🚫 **Chrome/Firefox won't work** - Safari only on iOS
- 📱 **Works on iPhone and iPad** (iOS 11.3+)
- 🔄 **Updates automatically** when you launch

---

### Android (Phone/Tablet)

#### Method 1: In-App Prompt (Easiest)

1. **Open the app in Chrome**
   - Navigate to your app URL

2. **Wait for the install banner**
   - After 10 seconds, a banner appears at the bottom
   - Shows "Install App" with download icon

3. **Tap "Install"**
   - Chrome will show an installation prompt
   - Tap "Install" to confirm

4. **Launch the app**
   - Icon appears on your home screen
   - Tap to open

#### Method 2: Chrome Menu

1. **Open the app in Chrome**

2. **Tap the three-dot menu** (⋮)
   - Located in the top-right corner

3. **Tap "Install app" or "Add to Home screen"**
   - Option appears if app is installable

4. **Confirm installation**
   - Tap "Install" when prompted

5. **Find and launch**
   - Check your app drawer or home screen

**Android Tips:**
- ✅ **Best in Chrome** - Recommended browser
- ✅ **Also works** in Edge, Samsung Internet, Firefox
- 🎯 **Appears in app drawer** with other apps
- 🔔 **Can enable notifications** (future feature)

---

## Installing on Desktop/Laptop

### Windows (Chrome/Edge)

1. **Open the app in Chrome or Edge**
   - Navigate to your app URL

2. **Look for the install icon**
   - Install icon (⊕ or computer icon) appears in address bar
   - Usually on the right side

3. **Click the install icon**
   - Or click the three-dot menu → "Install [App Name]"

4. **Confirm installation**
   - Click "Install" in the popup

5. **Launch the app**
   - Opens in its own window (no browser UI)
   - Pinned to taskbar or Start menu
   - Press Windows key and type "Perfume" to find it

**Windows Shortcuts:**
- **Unpin:** Right-click icon → "Unpin from taskbar"
- **Uninstall:** Settings → Apps → Find app → Uninstall

---

### macOS (Chrome/Edge/Safari)

1. **Open the app in Chrome, Edge, or Safari**
   - Navigate to your app URL

2. **Install via browser**
   
   **Chrome/Edge:**
   - Click install icon in address bar
   - Or: Menu (⋮) → "Install Perfume Inventory Manager"
   
   **Safari:**
   - File menu → "Add to Dock"

3. **Confirm installation**
   - Click "Install"

4. **Launch the app**
   - Check Applications folder or Dock
   - Command+Space → type "Perfume" → Enter

**macOS Tips:**
- 🖥️ **Runs in separate window** - no browser chrome
- 📌 **Add to Dock** for quick access
- ⌘Q **Quit with Command+Q** like other Mac apps

---

### Linux (Chrome/Chromium/Edge)

1. **Open in Chrome, Chromium, or Edge**

2. **Click install icon in address bar**
   - Or: Menu → "Install Perfume Inventory Manager"

3. **Confirm installation**

4. **Launch**
   - Find in application menu
   - Or search for "Perfume"

---

## Verifying Installation

### How to tell if it's installed correctly:

✅ **No browser UI** - No address bar, no bookmarks bar  
✅ **Own window** - Runs separately from browser  
✅ **App icon** - Shows perfume bottle icon (when added)  
✅ **Title bar** shows "Perfume Inventory Manager"  
✅ **Can pin to taskbar/dock** like other apps  

### If you see browser UI, you're not using the installed version!
- Close the browser tab
- Launch from home screen/app menu instead

---

## Using Offline

### What works offline:
✅ View cached inventory data  
✅ Navigate between tabs  
✅ UI remains responsive  

### What requires internet:
❌ Fetching new data from server  
❌ Saving changes (dispense, add inventory)  
❌ Zoho Books integration  
❌ Authentication (first time)  

### Offline Strategy:
1. **Open the app while online first** - caches essential files
2. **View data offline** - previously loaded data visible
3. **Changes sync when back online** (future feature)

---

## Updating the PWA

### Automatic Updates

The app checks for updates automatically:

1. **On launch** - Checks for new version
2. **In background** - Periodically checks while open
3. **New version found** - Downloads in background
4. **Prompts to refresh** - Shows update notification

### Manual Update

**If app seems outdated:**

1. **Close the app completely**
2. **Reopen the app**
3. **Or clear cache:**
   - Android: Settings → Apps → Perfume Inventory → Clear cache
   - iOS: Delete and reinstall
   - Desktop: Browser settings → Clear site data

---

## Troubleshooting

### "Install" option doesn't appear

**Possible reasons:**
- ❌ Already installed - check home screen/app menu
- ❌ Wrong browser - use Chrome on Android, Safari on iOS
- ❌ Not HTTPS - PWAs require secure connection
- ❌ Icons missing - app needs icons to be installable

**Solutions:**
1. Check if already installed
2. Try a different browser (Chrome recommended)
3. Ensure URL starts with `https://`
4. Contact admin to add PWA icons

---

### App won't load offline

**Solutions:**
1. Must open online at least once first
2. Clear cache and reload while online
3. Check service worker status:
   - Desktop: DevTools (F12) → Application → Service Workers
   - Should show "Activated and running"

---

### Can't uninstall

**Android:**
- Settings → Apps → Perfume Inventory Manager → Uninstall
- Or: Long-press icon → App info → Uninstall

**iOS:**
- Long-press icon → Remove App → Delete

**Windows:**
- Settings → Apps → Find "Perfume Inventory Manager" → Uninstall
- Or: Right-click icon → Uninstall

**macOS:**
- Drag app from Applications to Trash
- Or: Chrome → Settings → Apps → Manage apps → Uninstall

---

### Install banner dismissed accidentally

**Android:**
- Banner won't show again for 7 days
- Use Chrome menu → "Install app" instead

**To reset:**
- Clear browser data for the site
- Banner will appear again on next visit

---

## Features Coming Soon

🔜 **Push notifications** - Get alerts for low stock  
🔜 **Background sync** - Save changes offline, sync when online  
🔜 **App shortcuts** - Jump directly to Dispense or Invoices  
🔜 **Share target** - Share invoices from other apps  

---

## Benefits of Using the Installed PWA

### Performance
- ⚡ **Faster startup** - Cached assets load instantly
- 🚀 **Smoother animations** - Native-like performance
- 💾 **Less data usage** - Only fetches new data

### User Experience
- 📱 **Full screen** - More space for your inventory
- 🎯 **Quick access** - One tap from home screen
- 🔔 **Can enable notifications** (when implemented)
- 💼 **Professional look** - Runs like a native app

### Productivity
- ⚙️ **Always available** - Launch instantly
- 📊 **Work offline** - View data without internet
- 🔄 **Auto updates** - Always latest version
- 🖥️ **Multi-window** - Open alongside other apps

---

## System Requirements

### Minimum Requirements

**iOS:**
- iOS 11.3 or later
- Safari browser required

**Android:**
- Android 5.0 (Lollipop) or later
- Chrome 40+ (Chrome 80+ recommended)

**Windows:**
- Windows 7 or later
- Chrome 70+ or Edge 79+

**macOS:**
- macOS 10.13 or later
- Chrome 70+, Edge 79+, or Safari 11.1+

**Linux:**
- Any modern Linux distribution
- Chrome 70+ or Chromium 70+

---

## Support

**Need help installing?**
1. Check the troubleshooting section above
2. Ensure you meet system requirements
3. Try a different browser (Chrome recommended)
4. Contact your system administrator

**Report issues:**
- Check browser console (F12) for errors
- Note: Device type, browser version, error messages
- Provide screenshots if possible

---

**Enjoy your installed Perfume Inventory Manager PWA!** 🎉

Last updated: January 2026 | App Version 5.2.0
