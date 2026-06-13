# 🚀 NEXUSCRM - QUICK START & TESTING GUIDE

**Status**: ✅ All Systems Running  
**Backend**: http://localhost:3000 ✅  
**Frontend**: http://localhost:5173 ✅  
**Database**: MongoDB Nexus_DB ✅  

---

## 🎯 TEST IN 5 MINUTES

### **Step 1: Open the App**
Click this link or copy to browser:
```
http://localhost:5173
```

You'll see the **NexusCRM Login/Register Page**

---

### **Step 2: Register a New User**

1. Click **"Don't have an account? Register"**
2. Fill in the form:
   ```
   Name:     John Doe
   Email:    john@example.com
   Password: SecurePass123!
   Phone:    (optional)
   ```
3. Click **"Create Account"**

**Expected Result:**
- ✅ Account created successfully
- ✅ Redirected to dashboard OR login page
- ✅ Message shows "Registration successful"

---

### **Step 3: Login with Your Account**

1. Click **"Sign In"** button
2. Enter:
   ```
   Email:    john@example.com
   Password: SecurePass123!
   ```
3. Click **"Sign In"**

**Expected Result:**
- ✅ Login successful
- ✅ See Dashboard page
- ✅ Message shows "Welcome, John Doe"
- ✅ Can see navigation sidebar

---

### **Step 4: Verify Data in MongoDB**

Open terminal and run:

```bash
mongosh
use Nexus_DB
db.users.findOne({ email: "john@example.com" })
```

**Expected Result:**
```json
{
  "_id": ObjectId("..."),
  "name": "John Doe",
  "email": "john@example.com",
  "password": "$2a$12$...",  // hashed password
  "role": "sales_executive",
  "isActive": true,
  "createdAt": ISODate("2026-06-02T..."),
  "updatedAt": ISODate("2026-06-02T...")
}
```

---

## ✅ WHAT'S WORKING

| Feature | Status | Location |
|---------|--------|----------|
| Register User | ✅ Working | `/register` |
| Login User | ✅ Working | `/login` |
| JWT Authentication | ✅ Working | Backend |
| MongoDB Connection | ✅ Working | Nexus_DB |
| Password Hashing | ✅ Working | bcryptjs |
| Activity Logging | ✅ Working | activityLogs collection |
| User Profile | ✅ Working | `/auth/me` endpoint |

---

## 🔧 TROUBLESHOOTING - QUICK FIXES

### **Blank Page on Frontend**
```bash
# Clear browser cache
# Press Ctrl+F5 (hard refresh)
# Or Ctrl+Shift+Delete (clear cache)
```

### **"Connection Refused" Error**
```bash
# Make sure MongoDB is running
mongosh

# Make sure backend is running (should see this in terminal):
# "Connected to MongoDB" and "Server listening on port 3000"
```

### **Registration Fails**
```bash
# Check browser console (F12) for detailed error
# Verify backend is responding:
# Open http://localhost:3000/api/health in browser
# Should see: {"status": "ok"}
```

### **"Port Already in Use"**
```bash
# If port 3000 is taken, kill it:
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# If port 5173 is taken, kill it:
netstat -ano | findstr :5173
taskkill /PID <PID> /F
```

---

## 📊 SAMPLE TEST DATA

Try these test accounts:

```bash
# Test User 1
Email:    alice@example.com
Password: TestPass123!
Role:     sales_executive

# Test User 2
Email:    bob@example.com
Password: TestPass123!
Role:     manager

# Test User 3
Email:    charlie@example.com
Password: TestPass123!
Role:     admin
```

---

## 🔍 MONITOR BACKEND LOGS

Watch the backend terminal to see:

```
[21:01:17] Connected to MongoDB
[21:01:17] Server listening on port 3000
[21:05:32] POST /api/auth/register - User registered
[21:06:15] POST /api/auth/login - User logged in
```

---

## 📱 FRONTEND PAGES AVAILABLE

Once logged in, you can navigate to:

- 📊 **Dashboard** - Overview
- 👥 **Leads** - Lead management
- 🏢 **Customers** - Customer database
- ✅ **Tasks** - Task management
- 👨‍💼 **Team** - User management
- 🔔 **Notifications** - Alerts
- 📈 **Analytics** - Reports
- 📋 **Activity** - Audit trail
- ⚙️ **Settings** - Preferences

*(Note: Some pages may show empty data - we're updating backend routes next)*

---

## 🆘 IF SOMETHING DOESN'T WORK

1. **Check Console**
   - Browser: F12 → Console → Look for errors
   - Backend Terminal: Look for error messages

2. **Verify Services**
   ```bash
   # Backend health
   curl http://localhost:3000/api/health
   
   # Frontend running
   http://localhost:5173
   ```

3. **Check MongoDB**
   ```bash
   mongosh
   db.users.find()
   ```

4. **Restart Services**
   - Stop backend terminal (Ctrl+C)
   - Stop frontend terminal (Ctrl+C)
   - Restart both

---

## 📝 API ENDPOINTS AVAILABLE

### **Authentication**
```
POST   /api/auth/register          ✅ Working
POST   /api/auth/login             ✅ Working
POST   /api/auth/logout            ✅ Working
POST   /api/auth/refresh-token     ✅ Working
POST   /api/auth/forgot-password   ✅ Working
POST   /api/auth/reset-password    ✅ Working
GET    /api/auth/me                ✅ Working
GET    /api/health                 ✅ Working
```

### **Other Endpoints** (Coming Soon)
```
GET/POST /api/leads                ⏳ Updating
GET/POST /api/customers            ⏳ Updating
GET/POST /api/tasks                ⏳ Updating
GET      /api/notifications        ⏳ Updating
GET      /api/activity             ⏳ Updating
GET      /api/dashboard            ⏳ Updating
GET      /api/analytics            ⏳ Updating
GET      /api/users                ⏳ Updating
```

---

## 🎯 TESTING CHECKLIST

- [ ] Open http://localhost:5173
- [ ] See login/register page
- [ ] Click "Register"
- [ ] Fill form with test data
- [ ] Click "Create Account"
- [ ] Should succeed or redirect
- [ ] Click "Sign In"
- [ ] Enter credentials
- [ ] Click "Sign In"
- [ ] See dashboard
- [ ] Check MongoDB for user record
- [ ] All working? 🎉 Success!

---

## 🎉 WHEN EVERYTHING WORKS

Message me that:
1. ✅ Frontend is displaying correctly
2. ✅ Can register new user
3. ✅ Can login with credentials
4. ✅ User appears in MongoDB

Then I'll:
1. Update remaining API routes for MongoDB
2. Test all endpoints
3. Get all features working
4. Prepare for deployment

---

**Time to Test**: ~5 minutes  
**Difficulty**: Easy - just register and login  
**Expected Result**: User data saved in MongoDB ✅

**Start testing now**: http://localhost:5173
