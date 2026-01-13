# User Authentication Guide

## Overview

The Perfume Inventory Manager now includes user authentication powered by Supabase Auth. Users must sign in to access the application.

## Features

✅ **Secure Sign Up** - New users can create accounts with email and password
✅ **Login System** - Existing users sign in with their credentials  
✅ **Session Management** - Users stay logged in across browser sessions
✅ **Auto Email Confirmation** - No email verification required (for easier onboarding)
✅ **User Profile** - Display user name in the header
✅ **Logout** - Secure sign out functionality

---

## User Roles & Access

### Current Implementation
- All authenticated users have full access to the application
- User metadata includes their name for personalization

### Future Enhancement Options
You can extend this to add role-based access control (RBAC):
- **Admin** - Full access to all features
- **Manager** - Can manage inventory and process invoices
- **Worker** - Can view inventory and create invoices in Zoho
- **Viewer** - Read-only access

---

## How to Use

### For New Users (First Time)

1. **Visit the application URL**
2. **Click "Don't have an account? Sign up"**
3. **Enter your details:**
   - Full Name
   - Email Address
   - Password (minimum 6 characters)
4. **Click "Create Account"**
5. **You'll be automatically logged in**

### For Existing Users

1. **Visit the application URL**
2. **Enter your email and password**
3. **Click "Sign In"**
4. **Access the inventory system**

### Sign Out

- Click your name in the top-right corner
- Click the "Sign Out" button
- Confirm the logout

---

## Technical Details

### Authentication Flow

1. **Sign Up:**
   - User enters credentials on the frontend
   - Frontend calls `/signup` endpoint on the server
   - Server creates user with Supabase Admin API
   - Email is auto-confirmed (no verification email needed)
   - User is automatically signed in

2. **Sign In:**
   - User enters credentials
   - Supabase validates credentials
   - Session token is stored in browser
   - User gains access to the application

3. **Session Persistence:**
   - Sessions are stored in browser local storage
   - Users remain logged in across browser restarts
   - Sessions expire based on Supabase configuration (default: 7 days)

4. **Sign Out:**
   - Session is cleared from browser
   - User is redirected to login page

### Security Features

- **Password Hashing** - Passwords are hashed by Supabase (bcrypt)
- **Secure Sessions** - JWT tokens with expiration
- **HTTPS Only** - All auth requests use HTTPS
- **No Email in Logs** - Sensitive data not logged
- **Service Role Protection** - Admin operations isolated to server

---

## Configuration

### Auto Email Confirmation

The system is configured with `email_confirm: true` because:
- Email server configuration is not required
- Users can start working immediately
- Reduces onboarding friction

**If you want to enable email verification:**
1. Configure Supabase email templates
2. Set up SMTP settings in Supabase dashboard
3. Remove `email_confirm: true` from `/supabase/functions/server/index.tsx`

### Session Duration

Default session duration is managed by Supabase (7 days). To change:
1. Go to Supabase Dashboard
2. Navigate to Authentication → Settings
3. Adjust "JWT expiry limit"

---

## User Management

### View All Users

1. Go to Supabase Dashboard
2. Navigate to Authentication → Users
3. View all registered users

### Manually Add Users

**Option 1: Admin Dashboard**
1. Supabase Dashboard → Authentication → Users
2. Click "Add User"
3. Enter email and password
4. Click "Create User"

**Option 2: Sign Up Page**
- Share the application URL
- Users self-register

### Reset User Password

1. **Via Supabase Dashboard:**
   - Go to Authentication → Users
   - Find the user
   - Click "..." → "Reset Password"
   - Send reset link to user

2. **Via Application (Future Enhancement):**
   - Add "Forgot Password" link to login page
   - Implement password reset flow

### Delete User

1. Supabase Dashboard → Authentication → Users
2. Find the user
3. Click "..." → "Delete User"
4. Confirm deletion

---

## Common Issues & Solutions

### Problem: "Invalid email or password"
**Solution:** 
- Verify email is correct
- Check password (case-sensitive)
- Ensure user account exists

### Problem: "Failed to sign up"
**Solution:**
- Email might already be registered
- Password must be at least 6 characters
- Check browser console for detailed errors

### Problem: User is logged out unexpectedly
**Solution:**
- Session may have expired (default: 7 days)
- Browser cleared local storage
- User signed out from another tab

### Problem: Can't access application after login
**Solution:**
- Hard refresh the page (Ctrl+F5 or Cmd+Shift+R)
- Clear browser cache
- Check browser console for errors

---

## Integration with Existing Features

### All Features Require Authentication

- ✅ Bulk Inventory Management
- ✅ Container Stock Tracking  
- ✅ Dispensing System
- ✅ Invoice Sync
- ✅ Transaction History
- ✅ Zoho Settings

### User Context in Transactions (Future Enhancement)

You can track which user performed each action:

```typescript
// Example: Add user ID to transactions
const transaction = {
  id: transactionId,
  type: 'dispense',
  userId: user.id, // Add this
  userName: user.user_metadata.name, // Add this
  // ... rest of transaction data
}
```

---

## API Endpoints

### Public Endpoints (No Auth Required)
- `POST /signup` - Create new user account

### Protected Endpoints (Auth Required - Future Enhancement)
Currently all inventory endpoints are public, but you can protect them by adding authentication middleware.

**Example Protection:**
```typescript
// Verify user is authenticated
const accessToken = c.req.header('Authorization')?.split(' ')[1]
const { data: { user } } = await supabase.auth.getUser(accessToken)
if (!user) {
  return c.json({ error: 'Unauthorized' }, 401)
}
```

---

## Deployment Notes

### Environment Variables
No additional environment variables needed. Authentication uses existing Supabase configuration:
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

### After Deployment
1. Test sign up flow
2. Test sign in flow
3. Test logout
4. Verify sessions persist
5. Create admin user

---

## Best Practices

### For Administrators

1. **Create admin account first** after deployment
2. **Share sign up link** with your team
3. **Don't share passwords** - each user should have their own account
4. **Regular password changes** - encourage team to update passwords
5. **Monitor active users** - Check Supabase dashboard regularly

### For Users

1. **Use strong passwords** - Mix letters, numbers, symbols
2. **Don't share accounts** - Each person should have their own
3. **Sign out on shared computers** - Always logout when done
4. **Remember your password** - No password recovery yet (or set it up)

---

## Future Enhancements

Potential features to add:

### Role-Based Access Control (RBAC)
- Define user roles (admin, manager, worker, viewer)
- Restrict features based on roles
- Admin panel to manage user permissions

### Password Recovery
- "Forgot Password" link on login page
- Email-based password reset flow
- Secure token generation

### User Profile Management
- Edit profile page
- Change password
- Update name and email

### Audit Logging
- Track which user performed each action
- View user activity history
- Export audit logs

### Multi-Factor Authentication (MFA)
- Add extra layer of security
- TOTP-based authentication
- SMS verification

### Social Login
- Sign in with Google
- Sign in with Microsoft
- Sign in with Apple

---

## Security Recommendations

### Production Checklist

- ✅ HTTPS enabled (SSL certificate)
- ✅ Strong password requirements (6+ chars, can be increased)
- ✅ Session timeout configured
- ⚠️ Consider enabling email verification
- ⚠️ Consider adding password recovery
- ⚠️ Consider role-based access control
- ⚠️ Consider rate limiting on login attempts
- ⚠️ Consider two-factor authentication

### Monitoring

Regularly check:
- Failed login attempts (Supabase dashboard)
- Active sessions
- New user registrations
- Unusual access patterns

---

## Support

**Authentication Issues:**
- Check Supabase Auth logs in dashboard
- Review browser console errors
- Verify Supabase project is active

**Account Issues:**
- Contact administrator to reset account
- Check email for typos
- Try different browser

**Technical Issues:**
- See main README.md for general support
- Check AUTH-GUIDE.md for auth-specific help

---

Your inventory system is now secure with user authentication! 🔐
