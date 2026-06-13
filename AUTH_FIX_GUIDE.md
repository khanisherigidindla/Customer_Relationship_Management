# ✅ AUTHENTICATION FIX GUIDE

## What Was Fixed ✅

1. **API Base URL Configuration** - Frontend now properly connects to backend at `http://localhost:3000`
2. **Environment Variable** - Added `VITE_API_URL=http://localhost:3000` to `.env.local`
3. **Auth Token Retrieval** - Frontend properly sends JWT tokens with API requests
4. **App.tsx Setup** - Configured API client with base URL and auth token getter

---

## 📋 STEP-BY-STEP TESTING

### Step 1: Kill and Restart Frontend

The frontend needs to be restarted to pick up the new environment variables.

**Kill the old frontend terminal** (if running):
```bash
# Find and kill the frontend process
# OR just stop it in VS Code terminal
```

**Start the frontend again:**
```bash
pnpm --filter @workspace/crm run dev
```

**Expected output:**
```
VITE v7.3.2 ready in 1090 ms

Local: http://localhost:5173/
```

### Step 2: Verify Backend is Running

Make sure backend is still running on port 3000:
```bash
pnpm --filter @workspace/api-server run start
```

**Expected output:**
```
Connected to MongoDB mongoUri: mongodb://localhost:27017/Nexus_DB
Server listening port: 3000
```

### Step 3: Test Registration

1. **Open browser**: http://localhost:5173
2. **Click "Create one"** or navigate to `/register`
3. **Fill in the form**:
   - Name: `Test User`
   - Email: `test@example.com`
   - Phone: `+1-555-0100` (optional)
   - Role: `Sales Executive`
   - Password: `Password123!`
4. **Click "Create account"**

**Expected result:**
- ✅ Toast message appears: "Account created! Welcome to NexusCRM."
- ✅ You are redirected to `/dashboard`
- ✅ User data appears in MongoDB

**Verify in MongoDB:**
```bash
mongosh
use Nexus_DB
db.users.find()
```

You should see your user with an ObjectId, hashed password, and timestamps.

### Step 4: Test Login/Logout

1. **Logout** (click profile icon → logout)
2. **Go to login page**: http://localhost:5173/login
3. **Enter credentials**:
   - Email: `test@example.com`
   - Password: `Password123!`
4. **Click "Sign in"**

**Expected result:**
- ✅ Toast message: "Welcome back! You are now logged in."
- ✅ Dashboard loads
- ✅ User info shows in navbar

### Step 5: Verify MongoDB Data

```bash
mongosh
use Nexus_DB

# Check users collection
db.users.find()

# Check activity logs
db.activitylogs.find()

# Check if both login and register activities are logged
```

---

## 🐛 TROUBLESHOOTING

### Issue: "Registration failed" with no message

**Cause**: API not responding or network error

**Solution**:
1. Check backend is running on port 3000
2. Check browser console (F12 → Console tab)
3. Look for CORS or connection errors

### Issue: "Email already registered"

**Solution**:
1. Use a different email address
2. OR check MongoDB and delete the user:
   ```bash
   db.users.deleteOne({ email: "test@example.com" })
   ```

### Issue: "Invalid credentials" on login

**Possible causes**:
1. Wrong email or password
2. User not created yet
3. User was deleted from MongoDB

**Solution**:
1. Re-register a new user
2. Check user exists: `db.users.find({ email: "test@example.com" })`

### Issue: Stuck on loading screen

**Cause**: Frontend can't connect to backend

**Solution**:
1. Verify `VITE_API_URL` in `.env.local` is set to `http://localhost:3000`
2. Restart frontend: Kill terminal and run again
3. Check backend is running
4. Check firewall isn't blocking port 3000

---

## 🔍 DEBUGGING CHECKLIST

- [ ] Backend running on port 3000
- [ ] Frontend running on port 5173
- [ ] MongoDB running locally
- [ ] `.env.local` has `VITE_API_URL=http://localhost:3000`
- [ ] Frontend console has no errors (F12 → Console)
- [ ] Network requests show correct API URLs (F12 → Network)
- [ ] API responses include `accessToken`, `refreshToken`, and `user` object

---

## 📊 Expected Data Flow

```
1. User enters email/password in register form
   ↓
2. Frontend calls POST /api/auth/register
   ↓
3. Backend validates, hashes password, saves to MongoDB
   ↓
4. Backend returns { accessToken, refreshToken, user }
   ↓
5. Frontend stores tokens in localStorage
   ↓
6. Frontend sets Authorization header for future requests
   ↓
7. User redirected to dashboard
```

---

## ✅ FINAL VERIFICATION

Once everything is working, you should be able to:

1. ✅ **Register** → Data saved in MongoDB
2. ✅ **Login** → Tokens received and stored
3. ✅ **View Dashboard** → Authenticated user can access protected routes
4. ✅ **Logout** → Tokens cleared from localStorage
5. ✅ **Login Again** → New tokens issued

---

## 🚀 WHAT'S NEXT

After verifying authentication is working:

1. Update remaining CRUD routes (leads, customers, tasks, users, etc.)
2. Test all API endpoints
3. Verify data is properly stored in MongoDB
4. Deploy to production

---

**Questions?** Check the browser console (F12) for specific error messages.
