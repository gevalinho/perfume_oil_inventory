# Authentication Quick Start

## 🔐 New User Setup (First Time)

1. Visit your application URL
2. Click **"Don't have an account? Sign up"**
3. Fill in the form:
   - **Name**: Your full name
   - **Email**: Your work email
   - **Password**: At least 6 characters
4. Click **"Create Account"**
5. ✅ You're automatically logged in!

---

## 🚪 Existing User Login

1. Visit your application URL
2. Enter your **email** and **password**
3. Click **"Sign In"**
4. ✅ Access granted!

---

## 🚫 Sign Out

1. Click your **name** in the top-right corner
2. Click **"Sign Out"** button
3. Confirm logout
4. ✅ Signed out safely

---

## 👥 Managing Team Accounts

### Add New Team Member
1. Share the application URL with them
2. They click "Sign Up" and create their account
3. ✅ Ready to use immediately

### View All Users (Admin)
1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Navigate to **Authentication → Users**
4. See all registered accounts

### Reset Someone's Password
1. Supabase Dashboard → Authentication → Users
2. Find the user
3. Click **"..."** → **"Reset Password"**
4. Send reset link to user

---

## 🔧 Common Issues

| Problem | Solution |
|---------|----------|
| "Invalid email or password" | Check spelling and caps lock |
| "Failed to sign up" | Email may already exist |
| Logged out unexpectedly | Session expired (7 days) |
| Can't see login page | Clear browser cache |

---

## 🛡️ Security Features

✅ Passwords are encrypted (bcrypt)  
✅ Sessions expire after 7 days  
✅ HTTPS only (SSL required)  
✅ No email verification needed (auto-confirmed)

---

## 📋 First Login Checklist

After creating your first account:

- [ ] Logged in successfully
- [ ] Name appears in header
- [ ] Can access all tabs
- [ ] Can sign out and back in
- [ ] Configure Zoho settings
- [ ] Add first inventory item

---

## 📞 Need Help?

**Can't log in?**
- Verify email is correct (case-sensitive)
- Check password (minimum 6 characters)
- Try different browser

**Forgot password?**
- Contact administrator to reset
- Or access Supabase Dashboard directly

**Account issues?**
- See full documentation: `AUTH-GUIDE.md`

---

## 🎯 Quick Tips

💡 **Use strong passwords** - Mix letters, numbers, symbols  
💡 **Each person gets own account** - Don't share credentials  
💡 **Sessions persist** - Stay logged in across browser restarts  
💡 **Sign out on shared PCs** - Always logout when done  

---

**Your inventory system is secure! 🔐**

For detailed authentication documentation, see `AUTH-GUIDE.md`
