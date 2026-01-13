# Zoho Books Integration Setup Guide

## 🎯 Overview

This guide will help you set up Zoho Books integration to automatically sync invoices with your inventory system.

**What this does:**
- ✅ Reads invoices from Zoho Books
- ✅ Automatically updates container inventory when invoices are processed
- ✅ Tracks which invoices have been synced
- ❌ Does NOT modify your Zoho Books data (read-only)

---

## 📋 Prerequisites

- Active Zoho Books account
- Organization set up in Zoho Books
- Admin access to Zoho API Console

---

## 🚀 Step-by-Step Setup

### Step 1: Create Zoho API Application

1. **Go to Zoho API Console**
   - Visit: https://api-console.zoho.com/

2. **Sign in** with your Zoho account

3. **Click "Add Client"**
   - Choose **"Server-based Applications"**

4. **Fill in Application Details:**
   - **Client Name:** `Perfume Inventory Manager` (or any name you prefer)
   - **Homepage URL:** Your app URL (e.g., `https://yourdomain.com`)
   - **Authorized Redirect URI:** `https://www.zoho.com/books`
   - Click **"CREATE"**

5. **Save Your Credentials:**
   - Copy the **Client ID** (starts with `1000.`)
   - Copy the **Client Secret**
   - Keep these safe - you'll need them later!

---

### Step 2: Generate Authorization Code

1. **Build Authorization URL**
   
   Replace `YOUR_CLIENT_ID` with your actual Client ID:
   
   ```
   https://accounts.zoho.com/oauth/v2/auth?scope=ZohoBooks.fullaccess.all&client_id=YOUR_CLIENT_ID&response_type=code&redirect_uri=https://www.zoho.com/books&access_type=offline
   ```

2. **Open this URL in your browser**
   - You'll be asked to authorize the application
   - Click **"Accept"**

3. **Get the Authorization Code**
   - After accepting, you'll be redirected to a URL like:
     ```
     https://www.zoho.com/books?code=1000.xxxxx.yyyyy&location=us&...
     ```
   - Copy the **code** parameter value (the part after `code=` and before `&`)
   - **Important:** This code expires in 10 minutes!

---

### Step 3: Exchange Code for Refresh Token

You need to make an API call to exchange the authorization code for a refresh token.

**Option A: Using cURL (Command Line)**

Replace the placeholders and run:

```bash
curl -X POST https://accounts.zoho.com/oauth/v2/token \
  -d "code=YOUR_AUTHORIZATION_CODE" \
  -d "client_id=YOUR_CLIENT_ID" \
  -d "client_secret=YOUR_CLIENT_SECRET" \
  -d "redirect_uri=https://www.zoho.com/books" \
  -d "grant_type=authorization_code"
```

**Option B: Using Postman**

1. Open Postman
2. Create new POST request to: `https://accounts.zoho.com/oauth/v2/token`
3. Set body type to: `x-www-form-urlencoded`
4. Add these parameters:
   - `code`: YOUR_AUTHORIZATION_CODE
   - `client_id`: YOUR_CLIENT_ID
   - `client_secret`: YOUR_CLIENT_SECRET
   - `redirect_uri`: https://www.zoho.com/books
   - `grant_type`: authorization_code
5. Click **Send**

**Option C: Using Browser Console**

1. Open your browser's Developer Console (F12)
2. Go to the Console tab
3. Paste and run this code (replace placeholders):

```javascript
fetch('https://accounts.zoho.com/oauth/v2/token', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({
    code: 'YOUR_AUTHORIZATION_CODE',
    client_id: 'YOUR_CLIENT_ID',
    client_secret: 'YOUR_CLIENT_SECRET',
    redirect_uri: 'https://www.zoho.com/books',
    grant_type: 'authorization_code'
  })
})
.then(r => r.json())
.then(data => console.log('Refresh Token:', data.refresh_token))
```

**Response:**
```json
{
  "access_token": "1000.xxxxx.yyyyy",
  "refresh_token": "1000.aaaaa.bbbbb",
  "expires_in": 3600,
  "token_type": "Bearer"
}
```

4. **Copy the `refresh_token` value** - This is what you need!

---

### Step 4: Find Your Organization ID

1. **Log into Zoho Books**
   - Go to: https://books.zoho.com

2. **Go to Settings**
   - Click the gear icon (⚙️) in the top right

3. **Navigate to Organization**
   - Settings → Organization Profile
   - Or Settings → Organization → Organization Details

4. **Copy the Organization ID**
   - It's usually a numeric value like `123456789`
   - Sometimes shown in the URL: `books.zoho.com/app/123456789#/...`

---

### Step 5: Configure in Your App

1. **Open your Perfume Inventory Manager**

2. **Go to Settings Tab** (⚙️)

3. **Enter Your Credentials:**
   - **Client ID:** From Step 1
   - **Client Secret:** From Step 1
   - **Refresh Token:** From Step 3
   - **Organization ID:** From Step 4

4. **Click "Save Configuration"**

5. **Success!** You should see a green confirmation message

---

## 🧪 Testing the Integration

### Test 1: Verify Configuration

1. Go to **Settings** tab
2. If configuration is saved, you should see:
   - Green checkmark next to "Update Configuration"
   - Success message at bottom

### Test 2: Fetch Invoices

1. Go to **Invoices** tab
2. Click **"Fetch New Invoices"**
3. You should see:
   - Recent invoices from Zoho Books appear in the table
   - Invoice numbers, customer names, dates, totals

### Test 3: Process an Invoice

1. Find an invoice in the list
2. Click **"Process Invoice"**
3. The system will:
   - Match invoice items to your containers
   - Deduct quantities from inventory
   - Show success message

---

## 🔧 Troubleshooting

### Error: "invalid_code"

**Problem:** Authorization code expired or already used

**Solutions:**
1. Authorization codes expire in 10 minutes
2. Generate a new code (Step 2)
3. Exchange it immediately (Step 3)
4. Each code can only be used once

---

### Error: "invalid_client"

**Problem:** Client ID or Client Secret is incorrect

**Solutions:**
1. Double-check you copied the correct Client ID
2. Verify Client Secret (no extra spaces)
3. Ensure you're using credentials from the same client

---

### Error: "Failed to get Zoho access token"

**Problem:** Refresh token is invalid or expired

**Solutions:**
1. Refresh tokens can expire after 6 months of inactivity
2. Generate a new authorization code (Step 2)
3. Get a new refresh token (Step 3)
4. Update configuration in Settings

---

### Error: "Organization not found"

**Problem:** Organization ID is incorrect

**Solutions:**
1. Verify Organization ID in Zoho Books settings
2. Make sure it's the numeric ID, not the name
3. Check if you have multiple organizations

---

### No Invoices Appearing

**Possible causes:**
1. **No invoices in date range** - Default is last 30 days
2. **Invoices not in correct status** - Must be sent, partially paid, or paid
3. **Wrong organization** - Check Organization ID

**Solutions:**
1. Create a test invoice in Zoho Books
2. Ensure invoice status is "Sent" or "Paid"
3. Verify you're using the correct organization

---

### Invoice Items Not Matching

**Problem:** Invoice processed but no containers updated

**Cause:** Item names in Zoho don't match container format

**Solution:**
Invoice items must follow this format in Zoho Books:
```
Perfume Name - SIZEML
```

**Examples:**
- ✅ `Rose Essential Oil - 100ML`
- ✅ `Lavender Dream - 250ML`
- ✅ `Jasmine Nights - 500ML`
- ❌ `Rose Oil` (missing size)
- ❌ `Lavender 250` (missing ML)
- ❌ `Jasmine-500ML` (wrong separator)

**How to fix:**
1. Update item names in Zoho Books to match format
2. Or update perfume names in your app to match Zoho
3. Re-fetch and process invoices

---

## 🔐 Security Best Practices

### Protect Your Credentials

1. **Never share:**
   - Client Secret
   - Refresh Token
   - Access Tokens

2. **Store securely:**
   - Credentials are encrypted in the database
   - Only accessible by authenticated users

3. **Regenerate if compromised:**
   - If credentials leak, regenerate them immediately
   - Delete old client in Zoho API Console
   - Create new client and get new tokens

### API Permissions

The integration requires:
- ✅ `ZohoBooks.fullaccess.all` scope
- This allows read and write access
- **Our app only uses read operations**
- Never writes back to Zoho Books

---

## 📊 Understanding the Workflow

### Normal Operation:

1. **Worker creates invoice** in Zoho Books (as usual)
2. **Admin opens Invoices tab** in Perfume Inventory Manager
3. **Clicks "Fetch New Invoices"** to retrieve from Zoho
4. **Reviews invoice** details and items
5. **Clicks "Process Invoice"** to update inventory
6. **System automatically:**
   - Matches invoice items to containers
   - Deducts sold quantities
   - Marks invoice as processed
   - Logs transaction in history

### What Gets Updated:

**In Your App:**
- ✅ Container filled quantities decrease
- ✅ Invoice marked as processed
- ✅ Transaction recorded in history

**In Zoho Books:**
- ❌ Nothing changes (read-only)

---

## 🎯 Tips for Success

### Naming Consistency

**Best Practice:** Use identical names in both systems

**In Zoho Books:**
```
Rose Essential Oil - 100ML
Rose Essential Oil - 250ML
Lavender Dream - 100ML
```

**In Your App:**
```
Bulk: Rose Essential Oil
Containers: 
  - Rose Essential Oil, 100ML
  - Rose Essential Oil, 250ML
```

### Regular Syncing

**Recommended schedule:**
- Daily: Check for new invoices
- Weekly: Review processed invoices
- Monthly: Audit inventory vs Zoho

### Invoice Statuses

**Sync these statuses:**
- ✅ Sent
- ✅ Partially Paid
- ✅ Paid

**Don't process:**
- ❌ Draft (not finalized)
- ❌ Void (cancelled)
- ❌ Overdue (wait for payment)

---

## 📞 Support Resources

**Zoho Documentation:**
- API Console: https://api-console.zoho.com/
- OAuth Setup: https://www.zoho.com/books/api/v3/oauth/
- API Reference: https://www.zoho.com/books/api/v3/

**Common Issues:**
1. Check browser console (F12) for error messages
2. Verify all credentials are correct
3. Ensure refresh token hasn't expired
4. Test with a simple invoice first

---

## ✅ Checklist

Before going live, verify:

- [ ] Client ID and Secret saved
- [ ] Refresh token generated and saved
- [ ] Organization ID correct
- [ ] Test invoice fetched successfully
- [ ] Test invoice processed correctly
- [ ] Container quantities updated
- [ ] Transaction logged in history
- [ ] Item naming format consistent
- [ ] Team trained on workflow

---

## 🚀 You're Ready!

Once all steps are complete:
1. Configuration is saved
2. Test invoice processed successfully
3. Team understands the workflow

Your Zoho Books integration is live! 🎉

---

**Last Updated:** January 2026  
**App Version:** 5.2.0-pwa  
**Integration:** Zoho Books API v3
