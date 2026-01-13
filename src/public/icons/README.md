# PWA Icons Setup

## Quick Setup - Option 1: Use Icon Generator

1. Open `/public/icons/generate-icons.html` in your browser
2. Download all the generated icon files (8 sizes)
3. Place them in this `/public/icons/` directory
4. Done! Your PWA icons are ready

## Required Icon Sizes

The following icon files are needed for full PWA support:

- `icon-72x72.png` - Small Android icon
- `icon-96x96.png` - Android icon
- `icon-128x128.png` - Standard icon
- `icon-144x144.png` - Windows tile
- `icon-152x152.png` - iOS icon
- `icon-192x192.png` - Android icon (standard)
- `icon-384x384.png` - Large Android icon
- `icon-512x512.png` - Android splash screen

## Quick Setup - Option 2: Use Your Own Logo

If you have your own logo/icon:

1. Prepare a square image (ideally 1024x1024px)
2. Use a tool like:
   - **Online**: https://www.pwabuilder.com/imageGenerator
   - **Online**: https://realfavicongenerator.net/
   - **Software**: GIMP, Photoshop, or Figma
3. Export in all required sizes listed above
4. Place PNG files in this directory

## Quick Setup - Option 3: Use Placeholder (Temporary)

For testing, you can use a single icon for all sizes:

1. Create or download a 512x512 icon
2. Copy it and rename to all required sizes
3. Replace later with properly sized icons

## Icon Design Tips

- **Keep it simple**: Icons should be recognizable at small sizes
- **Use solid colors**: Avoid gradients at very small sizes
- **Safe zone**: Keep important elements in center 80% of canvas
- **Maskable icons**: For Android adaptive icons, use 192x192 and 512x512 with safe zone
- **Test on devices**: Check how icons look on actual phones and tablets

## Verifying Your Icons

1. After adding icons, open the app in Chrome
2. Open DevTools (F12)
3. Go to "Application" tab → "Manifest"
4. Check if all icons load correctly
5. Try installing the PWA to your home screen

## Current Status

⚠️ **Action Required**: Icon files need to be added to this directory for the PWA to work properly.

The manifest is configured and ready - just add the icon files!
