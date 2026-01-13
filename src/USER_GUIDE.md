# Perfume Inventory Manager - Complete User Guide

## Table of Contents
1. [Getting Started](#getting-started)
2. [Dashboard Overview](#dashboard-overview)
3. [Managing Bulk Inventory](#managing-bulk-inventory)
4. [Managing Container Inventory](#managing-container-inventory)
5. [Dispensing Process](#dispensing-process)
6. [Invoice Syncing with Zoho Books](#invoice-syncing-with-zoho-books)
7. [Transaction History](#transaction-history)
8. [Zoho Integration Setup](#zoho-integration-setup)
9. [Best Practices](#best-practices)
10. [Troubleshooting](#troubleshooting)

---

## Getting Started

### Creating Your Account

1. **Navigate to the Application**
   - Open the application URL in your web browser
   - You'll see the login/signup screen

2. **Sign Up (First Time Users)**
   - Click the "Sign Up" tab
   - Enter your full name
   - Provide a valid email address
   - Create a secure password (minimum 6 characters)
   - Click "Sign Up"
   - You'll be automatically logged in

3. **Sign In (Returning Users)**
   - Enter your registered email
   - Enter your password
   - Click "Sign In"
   - Your session will be saved for future visits

### Navigating the Interface

Once logged in, you'll see:
- **Header Bar**: Shows app title and your user profile with Sign Out button
- **Navigation Tabs**: Six main sections accessible via tabs
- **Main Content Area**: Displays content for the selected tab

---

## Dashboard Overview

The application has 6 main sections:

| Tab | Icon | Purpose |
|-----|------|---------|
| **Bulk Inventory** | 📦 Package | Manage large bulk purchases (in KG) |
| **Containers** | 🗄️ Archive | Track smaller containers (100ML-1KG) |
| **Dispense** | ⚗️ Flask | Record dispensing from bulk to containers |
| **Invoices** | 📄 File Text | Sync with Zoho Books invoices |
| **History** | 📋 Clipboard List | View all transactions |
| **Settings** | ⚙️ Settings | Configure Zoho integration |

---

## Managing Bulk Inventory

### What is Bulk Inventory?

Bulk inventory represents your large wholesale purchases of perfumes, typically measured in kilograms. These are the source materials you'll dispense into smaller containers.

### Adding Bulk Inventory

1. **Navigate to Bulk Inventory Tab**
   - Click the "Bulk Inventory" tab (first tab)

2. **Click "Add Bulk Item"**
   - A form will appear with the following fields:

   | Field | Description | Example |
   |-------|-------------|---------|
   | **Perfume Name** | Name of the perfume/fragrance | Rose Essential Oil |
   | **Quantity (KG)** | Amount purchased in kilograms | 100 |
   | **Price per KG** | Cost per kilogram | 150.00 |
   | **Supplier** | Vendor/supplier name | Fragrance Wholesale Ltd |
   | **Batch Number** | Unique identifier for this purchase | BATCH-2026-001 |

3. **Fill in All Required Fields**
   - All fields are mandatory
   - Use decimal points for precise quantities (e.g., 25.5 KG)
   - Price should include decimals (e.g., 149.99)

4. **Click "Add Item"**
   - The item will be added to your inventory
   - The form will close automatically
   - Your new item appears in the list below

### Understanding the Inventory Display

**Desktop View (Table Format):**
- Name, Current/Original quantity, Price per KG, Total Value
- Supplier, Batch Number, Status indicator
- Visual progress bar showing remaining quantity
- Actions (Delete button)

**Mobile View (Card Format):**
- Each item shown as a card
- All information stacked vertically
- Progress bar showing stock level
- Color-coded status badges

### Status Indicators

| Status | Color | Meaning |
|--------|-------|---------|
| **Good Stock** | Green | >50% remaining |
| **Low Stock** | Yellow | 25-50% remaining |
| **Critical** | Red | <25% remaining |
| **Empty** | Gray | 0% remaining |

### Deleting Bulk Items

1. Find the item you want to remove
2. Click the trash icon (🗑️) in the Actions column
3. Confirm deletion when prompted
4. **Note**: This permanently removes the item and cannot be undone

---

## Managing Container Inventory

### What are Containers?

Containers represent smaller units (100ML, 250ML, 500ML, 1KG) that you fill from bulk inventory. These are what you sell to customers.

### Adding Container Stock

1. **Navigate to Containers Tab**
   - Click the "Containers" tab (second tab)

2. **Click "Add Container"**
   - A form will appear with fields:

   | Field | Description | Example |
   |-------|-------------|---------|
   | **Perfume Name** | Name matching bulk inventory | Rose Essential Oil |
   | **Container Size** | Size of container | 250ML |
   | **Quantity** | Number of empty containers | 50 |
   | **Price per Unit** | Selling price per container | 25.00 |

3. **Available Container Sizes:**
   - 100ML (0.1 KG)
   - 250ML (0.25 KG)
   - 500ML (0.5 KG)
   - 1KG (1.0 KG)

4. **Click "Add Container"**
   - Container stock is added to inventory
   - Initially shows as "Empty" (0 filled)

### Understanding Container Display

Each container entry shows:
- **Perfume Name & Size**: What's in the container and how much
- **Filled/Total Quantity**: How many are filled vs total available
- **Fill Percentage**: Visual progress bar
- **Price per Unit**: Your selling price
- **Total Value**: Filled quantity × price
- **Status Badge**: Empty, Low Stock, or In Stock

### Deleting Containers

1. Click the trash icon (🗑️) next to the container
2. Confirm deletion
3. **Warning**: Only delete if you're sure - cannot be undone

---

## Dispensing Process

### What is Dispensing?

Dispensing is the process of transferring perfume from bulk inventory into smaller containers. This is the core workflow of your business.

### How to Dispense

1. **Navigate to Dispense Tab**
   - Click the "Dispense" tab (third tab)

2. **Select Source (Bulk Item)**
   - Click the dropdown under "From Bulk Inventory"
   - Choose which bulk item you're dispensing from
   - You'll see: Name, Batch number, Available quantity

3. **Select Destination (Container)**
   - Click the dropdown under "To Container"
   - Choose which container size to fill
   - You'll see: Name, Size, Available empty containers

4. **Enter Quantity**
   - Specify how many containers to fill
   - The system validates:
     - ✅ Enough bulk inventory available
     - ✅ Enough empty containers available
   - You'll see a real-time calculation of KG required

5. **Review the Summary**
   - **Containers to Fill**: Number you entered
   - **Bulk Required**: Calculated KG needed
   - **Remaining Bulk**: What's left after dispensing
   - **Available Empty**: How many empties you have

6. **Click "Dispense"**
   - If successful, you'll see a confirmation
   - Bulk inventory decreases
   - Container filled count increases
   - Transaction is logged in history

### Example Dispensing Workflow

**Scenario**: Fill 20 containers of 250ML Rose Essential Oil

1. Select "Rose Essential Oil - BATCH-2026-001" (has 50 KG available)
2. Select "Rose Essential Oil - 250ML" (has 50 empty containers)
3. Enter "20" in quantity field
4. Review: Will use 5 KG, leaving 45 KG bulk, 30 empties remaining
5. Click "Dispense"
6. ✅ Complete: 20 containers now filled and ready to sell

### Important Notes

- ⚠️ **Cannot exceed bulk inventory**: You can't dispense more than you have
- ⚠️ **Cannot exceed empty containers**: You can't fill containers you don't have
- 💡 **Accurate conversions**: System automatically converts ML to KG
- 📊 **Instant updates**: All inventory updates in real-time

---

## Invoice Syncing with Zoho Books

### What is Invoice Syncing?

This feature allows you to import invoices from Zoho Books, automatically reducing your container inventory when products are sold. This eliminates double-entry and keeps your inventory accurate.

### Prerequisites

Before using this feature:
1. You must have a Zoho Books account
2. You must configure Zoho integration (see [Zoho Integration Setup](#zoho-integration-setup))
3. Your Zoho invoices must include item names matching your container inventory

### How to Sync Invoices

1. **Navigate to Invoices Tab**
   - Click the "Invoices" tab (fourth tab)

2. **View Unsynced Invoices**
   - The system automatically fetches recent invoices from Zoho
   - You'll see a list of unsynced invoices with:
     - Invoice number
     - Customer name
     - Date
     - Total amount
     - Number of line items

3. **Review Invoice Details**
   - Each invoice shows its line items
   - Items matching your inventory are highlighted
   - Quantities that will be deducted are shown

4. **Sync Individual Invoice**
   - Click "Sync" button next to an invoice
   - The system will:
     - Match line items to your container inventory
     - Deduct quantities from filled containers
     - Mark invoice as synced in your system
     - Create transaction history records

5. **View Synced Invoices**
   - Synced invoices move to "Previously Synced" section
   - Shows sync date and status
   - Cannot be synced again (prevents duplicate deductions)

### Invoice Matching Logic

The system matches Zoho invoice items to your containers by:
1. **Exact name matching**: Item name must match perfume name
2. **Size extraction**: Detects size from item name (e.g., "Rose Oil 250ML")
3. **Quantity deduction**: Reduces filled container count

**Example Invoice Item Matching:**

| Zoho Invoice Item | Matches Container | Qty Deducted |
|-------------------|-------------------|--------------|
| Rose Essential Oil 250ML | Rose Essential Oil - 250ML | Yes |
| Rose Essential Oil - 100ML | Rose Essential Oil - 100ML | Yes |
| Rose Oil (250) | Rose Essential Oil - 250ML | Partial* |
| Lavender 500ML | Lavender Essential Oil - 500ML | Yes |

*Requires exact name match for best results

### Troubleshooting Invoice Sync

**Problem**: Invoice items not matching containers
- **Solution**: Ensure item names in Zoho exactly match perfume names in your inventory
- **Tip**: Use consistent naming conventions

**Problem**: "Insufficient inventory" error
- **Solution**: You don't have enough filled containers to fulfill the invoice
- **Action**: Check container inventory and dispense more if needed

**Problem**: Invoice already synced
- **Solution**: Each invoice can only be synced once
- **Check**: Look in "Previously Synced" section

---

## Transaction History

### What is Transaction History?

A complete log of all inventory movements in your system. Every dispense operation and invoice sync creates a transaction record.

### Viewing History

1. **Navigate to History Tab**
   - Click the "History" tab (fifth tab)

2. **Understanding Transaction Types**

   **Dispense Transactions** (Blue badge):
   - Shows bulk to container transfers
   - Displays: Perfume name, Quantity dispensed, Container size
   - Includes batch number from source bulk item

   **Invoice Sync Transactions** (Green badge):
   - Shows customer sales
   - Displays: Invoice number, Customer name, Items sold
   - Includes date and total amount

3. **Transaction Details**

   Each transaction shows:
   - **Type Badge**: Dispense or Invoice (color-coded)
   - **Primary Info**: Perfume name or invoice number
   - **Secondary Info**: Quantities, sizes, customer details
   - **Timestamp**: Date and time of transaction
   - **Additional Context**: Batch numbers, amounts, etc.

4. **Desktop vs Mobile Display**

   **Desktop (Table)**:
   - All information in columns
   - Easy to scan multiple transactions
   - Sortable by date (newest first)

   **Mobile (Cards)**:
   - Stacked card layout
   - All info visible in each card
   - Scroll-friendly format

### Using History for Business Insights

**Track Dispensing Patterns:**
- See which products you dispense most frequently
- Identify batch numbers used
- Monitor dispensing dates

**Monitor Sales:**
- Review customer purchase history
- See which products sell fastest
- Track invoice sync dates

**Audit Trail:**
- Complete record of all inventory changes
- Timestamps for accountability
- Troubleshoot inventory discrepancies

### Example History View

```
[DISPENSE] Rose Essential Oil
50 containers of 250ML | Batch: BATCH-2026-001
2 minutes ago

[INVOICE] INV-2026-001 - John's Perfume Shop
Rose Essential Oil 250ML (×10), Lavender 100ML (×5)
1 hour ago | Total: $450.00

[DISPENSE] Lavender Essential Oil
100 containers of 100ML | Batch: BATCH-2026-002
3 hours ago
```

---

## Zoho Integration Setup

### Why Connect Zoho Books?

Connecting Zoho Books enables automatic invoice syncing, eliminating manual inventory updates when you make sales.

### Getting Zoho API Credentials

1. **Log into Zoho Books**
   - Go to [https://books.zoho.com](https://books.zoho.com)

2. **Access API Settings**
   - Click Settings (gear icon) → Developer Space → API
   - Or navigate to: Settings → Integration → Zoho API

3. **Generate Client Credentials**
   - Click "Register Client" or "New Client"
   - Choose "Server-based Applications"
   - Fill in:
     - Client Name: "Perfume Inventory Manager"
     - Homepage URL: Your app URL
     - Redirect URI: Your app URL + "/settings"
   - Click "Create"

4. **Save Your Credentials**
   - Copy **Client ID**
   - Copy **Client Secret**
   - Keep these secure - you'll need them next

5. **Get Organization ID**
   - In Zoho Books, go to Settings → Organization
   - Your Organization ID is shown in the URL or settings
   - It's usually a long numeric string

### Configuring Integration in App

1. **Navigate to Settings Tab**
   - Click the "Settings" tab (sixth tab)

2. **Enter Zoho Credentials**
   - Paste **Client ID** in first field
   - Paste **Client Secret** in second field
   - Paste **Organization ID** in third field

3. **Authorize Connection**
   - Click "Authorize Zoho Books"
   - You'll be redirected to Zoho
   - Log in if prompted
   - Click "Accept" to grant permissions
   - You'll be redirected back to the app

4. **Verify Connection**
   - Status should show "Connected"
   - You'll see your Zoho organization name
   - Token expiration date displayed

5. **Test Connection**
   - Go to Invoices tab
   - Try fetching invoices
   - If invoices appear, connection is successful

### Managing Your Connection

**Refresh Token:**
- Tokens expire after a period (usually 1 hour)
- Click "Refresh Token" in Settings to renew
- System may auto-refresh in future updates

**Disconnect:**
- Click "Disconnect" to remove authorization
- This doesn't delete your credentials in Zoho
- You can reconnect anytime

**Troubleshooting Connection:**
- Verify all three credentials are correct
- Check Organization ID matches your Zoho Books org
- Ensure you granted all permissions during authorization
- Try disconnecting and reconnecting

---

## Best Practices

### Inventory Management

1. **Regular Bulk Inventory Audits**
   - Physically count bulk inventory monthly
   - Update quantities if discrepancies found
   - Check for expired or damaged products

2. **Container Stock Management**
   - Order empty containers before running out
   - Keep buffer stock of popular sizes
   - Track reorder points for each size

3. **Consistent Naming**
   - Use identical names across bulk and containers
   - Follow a naming convention: "[Product Name]"
   - Example: "Rose Essential Oil" (not "Rose Oil" or "Essential Rose")

4. **Batch Number System**
   - Use consistent format: BATCH-YYYY-###
   - Include purchase date in batch number
   - Track batch numbers for quality control

### Dispensing Workflow

1. **Dispense in Batches**
   - Fill containers in bulk when possible
   - More efficient than one-by-one filling
   - Reduces data entry time

2. **Quality Checks**
   - Verify bulk inventory before dispensing
   - Check container cleanliness
   - Label filled containers with batch numbers

3. **Immediate Recording**
   - Record dispensing transactions immediately
   - Don't wait until end of day
   - Maintains accurate real-time inventory

### Invoice Syncing

1. **Daily Sync Schedule**
   - Check for new invoices daily
   - Sync immediately after creating invoices in Zoho
   - Prevents inventory drift

2. **Verify Before Syncing**
   - Review invoice items match your inventory
   - Check quantities are correct
   - Ensure customer names are accurate

3. **Handle Mismatches Promptly**
   - If items don't match, update naming in Zoho or app
   - Create containers for new products before syncing
   - Contact customers if quantities seem incorrect

### Data Backup

1. **Regular Exports** (Future Feature)
   - Export transaction history monthly
   - Save bulk inventory snapshots
   - Keep records outside the system

2. **Screenshot Important Data**
   - Take screenshots of summary views
   - Document major transactions
   - Useful for accounting and audits

### Security

1. **Secure Your Account**
   - Use a strong, unique password
   - Don't share login credentials
   - Sign out when not using the app

2. **Protect Zoho Credentials**
   - Never share Client ID/Secret
   - Store securely (password manager)
   - Regenerate if compromised

3. **Monitor Access**
   - Review transaction history regularly
   - Check for unexpected changes
   - Report suspicious activity immediately

---

## Troubleshooting

### Login Issues

**Problem**: "Invalid credentials" error
- **Solution**: Double-check email and password
- **Reset**: Use "Forgot Password" if available
- **Clear Cache**: Try clearing browser cache

**Problem**: Page keeps reloading
- **Solution**: Clear browser cache completely
- **Try**: Incognito/private browsing mode
- **Update**: Ensure you're on latest version

**Problem**: "Must be used within AuthProvider" error
- **Solution**: Refresh the page
- **Fixed**: This was resolved in v5.0.0

### Bulk Inventory Issues

**Problem**: Can't add bulk item
- **Check**: All fields are filled correctly
- **Verify**: Numeric fields have valid numbers
- **Format**: Use decimal point (.) not comma (,)

**Problem**: Item not appearing in list
- **Solution**: Refresh the page
- **Check**: Scroll down - item may be at bottom
- **Server**: Verify server connection is working

**Problem**: Wrong quantity showing
- **Solution**: Delete and re-add item
- **Alternative**: Check if dispensing transactions affected it
- **Audit**: Compare with physical inventory

### Container Issues

**Problem**: Container not appearing in Dispense dropdown
- **Check**: Container name matches bulk item exactly
- **Verify**: Container has empty units available
- **Refresh**: Reload the page

**Problem**: Filled count incorrect
- **Solution**: Check transaction history for dispenses
- **Verify**: Review invoice syncs that may have deducted
- **Fix**: Delete and recreate container if needed

### Dispensing Issues

**Problem**: "Insufficient bulk inventory" error
- **Solution**: Check bulk item has enough quantity
- **Calculate**: Container qty × size = KG needed
- **Add**: Purchase more bulk inventory if depleted

**Problem**: "Insufficient empty containers" error
- **Solution**: Add more container stock
- **Reduce**: Try dispensing fewer containers
- **Check**: Verify container inventory accuracy

**Problem**: Dispense button not working
- **Check**: All fields are filled
- **Verify**: Quantities are valid numbers
- **Connection**: Ensure server is responding

### Zoho Integration Issues

**Problem**: "Authorization failed"
- **Solution**: Re-enter Client ID, Secret, Organization ID
- **Verify**: Credentials are correct in Zoho
- **Try**: Disconnect and reconnect

**Problem**: No invoices appearing
- **Check**: Date range includes recent invoices
- **Verify**: Invoices exist in Zoho Books
- **Status**: Ensure invoices are approved/finalized in Zoho

**Problem**: Invoice items not matching
- **Solution**: Standardize product names
- **Fix**: Edit item names in Zoho to match containers
- **Format**: Include size in item name (e.g., "Rose Oil 250ML")

**Problem**: Token expired
- **Solution**: Go to Settings tab
- **Click**: "Refresh Token" button
- **Reauthorize**: May need to authorize again

### Performance Issues

**Problem**: App loading slowly
- **Check**: Internet connection speed
- **Clear**: Browser cache and cookies
- **Try**: Different browser

**Problem**: Tabs not switching
- **Solution**: Refresh the page
- **Clear**: Browser cache
- **Update**: Ensure latest version (check version in console)

### Mobile Issues

**Problem**: Interface looks broken on mobile
- **Check**: You're on version 5.1.0 or later
- **Refresh**: Hard refresh (pull down to refresh)
- **Clear**: Mobile browser cache

**Problem**: Can't tap buttons
- **Zoom**: Zoom out if interface is too large
- **Size**: Ensure using responsive design (v5.1.0+)
- **Browser**: Try different mobile browser

### Data Loss Prevention

**Problem**: Worried about losing data
- **Export**: Take screenshots regularly (until export feature added)
- **Backup**: Keep separate records in spreadsheet
- **Sync**: Zoho Books has your invoice backup

**Problem**: Accidentally deleted item
- **Solution**: Unfortunately, cannot be undone
- **Re-add**: Manually recreate the item
- **Prevention**: Double-check before deleting

### Getting Help

If issues persist:

1. **Check Browser Console**
   - Press F12 → Console tab
   - Look for red error messages
   - Take screenshot of errors

2. **Note Details**
   - What were you trying to do?
   - What happened instead?
   - When did it start?
   - Does it happen every time?

3. **Try Basic Fixes First**
   - Refresh page (Ctrl+R or Cmd+R)
   - Clear cache (Ctrl+Shift+Delete)
   - Try different browser
   - Check internet connection

4. **System Information**
   - Browser name and version
   - Operating system
   - App version (shown in browser console)
   - Mobile or desktop?

---

## Quick Reference

### Common Tasks Cheat Sheet

| Task | Steps |
|------|-------|
| Add bulk purchase | Bulk Inventory → Add Bulk Item → Fill form → Add Item |
| Add empty containers | Containers → Add Container → Fill form → Add Container |
| Fill containers | Dispense → Select bulk → Select container → Enter qty → Dispense |
| Sync invoice | Invoices → Find invoice → Click Sync |
| View sales history | History → Browse transactions |
| Connect Zoho | Settings → Enter credentials → Authorize |

### Keyboard Shortcuts

Currently no keyboard shortcuts available. May be added in future updates.

### Version History

- **v5.1.0** - Responsive mobile design
- **v5.0.0** - Fixed authentication issues
- **v4.x.x** - Core functionality complete
- **v3.x.x** - Zoho integration added
- **v2.x.x** - Dispensing workflow implemented
- **v1.x.x** - Initial release

### Support

For technical support or feature requests:
- Check this guide first
- Review troubleshooting section
- Contact your system administrator
- Check for app updates

---

**Last Updated**: January 2026  
**App Version**: 5.1.0  
**Guide Version**: 1.0

---

## Appendix: Understanding Units

### Volume to Weight Conversion

The app automatically converts container volumes (ML) to weight (KG) for bulk inventory deduction:

| Container Size | Weight in KG | Notes |
|----------------|--------------|-------|
| 100ML | 0.1 KG | Based on water density |
| 250ML | 0.25 KG | Approximate for most perfumes |
| 500ML | 0.5 KG | May vary slightly by product |
| 1KG | 1.0 KG | Direct weight measurement |

**Note**: Actual perfume density may vary. The app uses water density (1 ML = 0.001 KG) as standard. For precise inventory management with products of different densities, consider adjusting bulk quantities accordingly.

### Example Calculation

**Scenario**: Dispensing 40 containers of 250ML

- Container size: 250ML = 0.25 KG
- Quantity: 40 containers
- **Bulk required**: 40 × 0.25 = 10 KG

This ensures your bulk inventory accurately reflects the amount dispensed.

---

## Glossary

- **Bulk Inventory**: Large quantities of perfume purchased wholesale (measured in KG)
- **Container**: Smaller units for retail sale (100ML - 1KG)
- **Dispensing**: Process of transferring from bulk to containers
- **Filled Container**: Container that has been filled with product
- **Empty Container**: Container available to be filled
- **Batch Number**: Unique identifier for a bulk purchase
- **Invoice Sync**: Automatic deduction from container inventory based on Zoho invoices
- **Transaction**: Record of inventory movement (dispense or sale)
- **Zoho Books**: Cloud accounting software for invoicing
- **Organization ID**: Unique identifier for your Zoho Books account

---

**Thank you for using Perfume Inventory Manager!**  
Streamline your business, reduce errors, and focus on growing your perfume business.
