# 🚀 NexusCRM - Complete Setup & Running Guide

**Last Updated**: June 2, 2026  
**Project Status**: ✅ Ready for Database Setup  
**Frontend**: ✅ Running on http://localhost:5173  
**Backend**: ✅ Running on http://localhost:3000  
**Database**: ⏳ PostgreSQL - Requires Setup

---

## 📋 PROJECT OVERVIEW

### **What is NexusCRM?**
A complete Customer Relationship Management application for managing sales, customers, leads, tasks, and team operations.

### **Technology Stack**
- **Frontend**: React 19 + Vite + TypeScript + Tailwind CSS + shadcn/ui
- **Backend**: Express.js + Node.js + TypeScript + Drizzle ORM
- **Database**: PostgreSQL (using Drizzle ORM)
- **Authentication**: JWT (JSON Web Tokens)
- **Package Manager**: pnpm (monorepo)

### **Main Features**
```
✓ User Authentication (Register, Login, Password Reset)
✓ Dashboard with Analytics
✓ Lead Management (Sales Pipeline)
✓ Customer Management (Client Database)
✓ Task Management (Action Items)
✓ Team/User Management
✓ Notifications System
✓ Activity Logs (Audit Trail)
✓ Advanced Analytics
✓ Settings & Profile
```

---

## ⚙️ CURRENT APPLICATION STATUS

### ✅ COMPLETED
- [x] All frontend components built (React + Tailwind)
- [x] Backend API routes created
- [x] Authentication middleware implemented
- [x] Database schema designed (Drizzle ORM)
- [x] TypeScript compilation working
- [x] Frontend dev server running
- [x] Backend dev server running

### ⏳ REQUIRES YOUR ACTION
- [ ] **PostgreSQL Database** - Must be installed and configured
- [ ] **Database Tables** - Must be pushed to PostgreSQL using Drizzle
- [ ] **Testing** - Must test registration, login, and data persistence
- [ ] **Production** - Must set up for production deployment

---

## 🗄️ STEP 1: DATABASE SETUP (PostgreSQL)

### **Option A: LOCAL POSTGRESQL (Recommended for Development)**

#### Windows Installation

1. **Download PostgreSQL**
   - Go to: https://www.postgresql.org/download/windows/
   - Download version 14 or higher
   - Run installer (e.g., `postgresql-16-x64-setup.exe`)

2. **During Installation**
   - Keep default port: `5432`
   - Remember the password you set for `postgres` user
   - Enable "Stack Builder" when finished

3. **Verify Installation**
   - Open Command Prompt or PowerShell
   - Run: `psql --version`
   - You should see version info (e.g., `psql (PostgreSQL) 16.0`)

4. **Create Database**
   - Open Command Prompt or PowerShell
   - Run:
     ```bash
     psql -U postgres
     ```
   - Enter the password you set during installation
   - Run this SQL command:
     ```sql
     CREATE DATABASE crm_db;
     \q
     ```

#### macOS Installation

```bash
# Using Homebrew
brew install postgresql@16

# Start PostgreSQL
brew services start postgresql@16

# Create database
createdb -U postgres crm_db
```

#### Linux (Ubuntu/Debian) Installation

```bash
# Install PostgreSQL
sudo apt-get install postgresql postgresql-contrib

# Start PostgreSQL
sudo systemctl start postgresql

# Create database
sudo -u postgres createdb crm_db
```

---

### **Option B: CLOUD POSTGRESQL (MongoDB Atlas-style)**

If you prefer cloud-hosted PostgreSQL:

1. **Neon (Recommended)**
   - Go to: https://neon.tech
   - Sign up for free account
   - Create new project
   - Copy connection string

2. **AWS RDS**
   - Go to: https://aws.amazon.com/rds
   - Create PostgreSQL instance
   - Copy connection string

3. **Vercel Postgres**
   - Go to: https://vercel.com/docs/storage/postgres
   - Create database
   - Copy connection string

---

## 🔑 STEP 2: CONFIGURE ENVIRONMENT VARIABLES

### **Update .env.local File**

Open `c:\Users\khani\Documents\Company\CRM_Project\CRM\.env.local` and update:

#### **For Local PostgreSQL**
```env
# Backend
PORT=3000
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/crm_db
JWT_SECRET=your-super-secret-key-min-32-chars-change-in-production
SESSION_SECRET=another-secret-key-change-in-production

# Frontend
BASE_PATH=/
VITE_API_URL=http://localhost:3000
```

#### **For Cloud PostgreSQL (Neon Example)**
```env
# Backend
PORT=3000
DATABASE_URL=postgresql://user:password@ec2-XX-XXX-XXX-XX.compute-1.amazonaws.com:5432/crm_db?sslmode=require
JWT_SECRET=your-super-secret-key-min-32-chars-change-in-production
SESSION_SECRET=another-secret-key-change-in-production

# Frontend
BASE_PATH=/
VITE_API_URL=http://localhost:3000
```

**Replace:**
- `YOUR_PASSWORD` with your PostgreSQL password
- `user:password@host` with your cloud connection string

---

## 📊 STEP 3: PUSH DATABASE SCHEMA

This creates all necessary tables in PostgreSQL.

### **Windows Command Prompt**

```bash
# Navigate to project directory
cd c:\Users\khani\Documents\Company\CRM_Project\CRM

# Set environment variable
set DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/crm_db

# Push schema to database
pnpm --filter @workspace/db run push
```

### **PowerShell**

```powershell
# Navigate to project
cd "c:\Users\khani\Documents\Company\CRM_Project\CRM"

# Set environment variable
$env:DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/crm_db"

# Push schema
pnpm --filter @workspace/db run push
```

### **Expected Output**
```
Drizzle Kit has finished migration. Exiting...
✓ Tables created successfully
```

**If Successful:** All 6 tables created:
- `users`
- `leads`
- `customers`
- `tasks`
- `notifications`
- `activityLogs`

---

## 🚀 STEP 4: RUN THE APPLICATION

### **Terminal 1: Start Backend (API Server)**

**Windows Command Prompt:**
```bash
cd c:\Users\khani\Documents\Company\CRM_Project\CRM

set PORT=3000
set DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/crm_db

pnpm --filter @workspace/api-server run dev
```

**Expected Output:**
```
✓ Server listening on port 3000
```

Access: `http://localhost:3000/api/health`

---

### **Terminal 2: Start Frontend (React App)**

**Windows Command Prompt:**
```bash
cd c:\Users\khani\Documents\Company\CRM_Project\CRM

set PORT=5173
set BASE_PATH=/

pnpm --filter @workspace/crm run dev
```

**Expected Output:**
```
  VITE v7.3.2 ready in XXX ms
  ➜  Local:   http://localhost:5173/
```

Access: `http://localhost:5173`

---

## ✅ STEP 5: TEST THE APPLICATION

### **5.1 Test Registration**

1. Open browser: `http://localhost:5173`
2. Click **"Register"**
3. Fill in:
   - Name: `John Doe`
   - Email: `john@example.com`
   - Password: `SecurePassword123!`
   - Phone: `+1-234-567-8900` (optional)
4. Click **"Create Account"**
5. Should redirect to Dashboard or Login page

### **5.2 Test Login**

1. Click **"Login"**
2. Enter:
   - Email: `john@example.com`
   - Password: `SecurePassword123!`
3. Click **"Sign In"**
4. Should see Dashboard with "Welcome, John Doe"

### **5.3 Test Data Persistence**

1. From Dashboard, navigate to **"Leads"**
2. Click **"+ New Lead"**
3. Fill in:
   - Name: `Acme Corp`
   - Email: `contact@acme.com`
   - Company: `Acme Corporation`
   - Value: `$50,000`
4. Click **"Save"**
5. Verify lead appears in list

### **5.4 Verify Data in Database**

```bash
# Open psql
psql -U postgres -d crm_db

# Check users
SELECT id, name, email FROM users;

# Check leads
SELECT id, name, company FROM leads;

# Exit
\q
```

Should show your test user and lead!

---

## 🔍 TROUBLESHOOTING

### **Issue: "Connection refused" when starting backend**

**Solution:**
```bash
# Verify PostgreSQL is running
# Windows: Check Services (Press Win + R, type "services.msc")
# Look for "PostgreSQL" service - should be "Running"

# If not running:
# 1. Open Services
# 2. Find "PostgreSQL"
# 3. Right-click → Start
```

### **Issue: "Database 'crm_db' does not exist"**

**Solution:**
```bash
# Create the database
psql -U postgres
CREATE DATABASE crm_db;
\q

# Then push schema
pnpm --filter @workspace/db run push
```

### **Issue: Frontend shows blank page**

**Solution:**
1. Check browser console (F12) for errors
2. Verify backend is running: `http://localhost:3000/api/health`
3. Check network tab to see if API calls are succeeding
4. Restart both frontend and backend

### **Issue: "Port 3000 already in use"**

**Solution:**
```bash
# Option 1: Use different port
set PORT=3001
pnpm --filter @workspace/api-server run dev

# Option 2: Kill process using port 3000 (Windows)
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### **Issue: Authentication not working**

**Solution:**
1. Verify JWT_SECRET is set in .env.local
2. Clear browser cookies/localStorage
3. Hard refresh browser (Ctrl+F5)
4. Check browser console for errors
5. Restart backend with proper env vars

---

## 📱 API ENDPOINTS AVAILABLE

### **Authentication**
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh JWT token
- `POST /api/auth/logout` - Logout user

### **Users**
- `GET /api/users` - List all users
- `GET /api/users/:id` - Get user details
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### **Leads**
- `GET /api/leads` - List leads
- `POST /api/leads` - Create lead
- `GET /api/leads/:id` - Get lead details
- `PUT /api/leads/:id` - Update lead
- `DELETE /api/leads/:id` - Delete lead

### **Customers**
- `GET /api/customers` - List customers
- `POST /api/customers` - Create customer
- `GET /api/customers/:id` - Get customer details
- `PUT /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer

### **Tasks**
- `GET /api/tasks` - List tasks
- `POST /api/tasks` - Create task
- `GET /api/tasks/:id` - Get task details
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task

### **Dashboard & Analytics**
- `GET /api/dashboard` - Dashboard data
- `GET /api/analytics` - Analytics data
- `GET /api/notifications` - User notifications
- `GET /api/activity` - Activity logs

---

## 🎯 NEXT STEPS (WHAT YOU NEED TO DO)

### **Immediate Actions** (Today)

- [ ] **Step 1:** Install PostgreSQL (local or cloud)
- [ ] **Step 2:** Create `crm_db` database
- [ ] **Step 3:** Update `.env.local` with correct `DATABASE_URL`
- [ ] **Step 4:** Run `pnpm --filter @workspace/db run push`
- [ ] **Step 5:** Start backend and frontend
- [ ] **Step 6:** Test registration and login

### **After Testing** (Week 1)

- [ ] Test all modules (Leads, Customers, Tasks)
- [ ] Add test data for each module
- [ ] Verify notifications work
- [ ] Check activity logs are recording
- [ ] Review analytics dashboard

### **Before Production** (Week 2-3)

- [ ] Set strong JWT_SECRET (32+ chars)
- [ ] Configure CORS properly
- [ ] Set up SSL/HTTPS
- [ ] Configure email for password reset
- [ ] Set up automated backups
- [ ] Deploy to cloud (Azure, AWS, Heroku, etc.)
- [ ] Set up monitoring and logging
- [ ] Create admin panel for user management

---

## 🎓 LEARNING THE CODEBASE

### **Frontend Structure**
```
artifacts/crm/src/
├── pages/           ← Each module (Leads, Customers, Tasks, etc.)
├── components/ui/   ← 50+ reusable UI components
├── layouts/         ← App layout with sidebar
├── lib/             ← Auth context, theme provider
├── hooks/           ← Custom React hooks
└── main.tsx         ← Entry point
```

### **Backend Structure**
```
artifacts/api-server/src/
├── routes/          ← API endpoints (auth, users, leads, etc.)
├── middlewares/     ← JWT auth middleware
├── lib/             ← Helpers (logging, activity tracking)
├── app.ts           ← Express app setup
└── index.ts         ← Server entry point
```

### **Database Schema**
```
lib/db/src/schema/
├── users.ts         ← User accounts
├── leads.ts         ← Sales leads
├── customers.ts     ← Customers
├── tasks.ts         ← Tasks/action items
├── notifications.ts ← Notifications
└── activityLogs.ts  ← Activity history
```

---

## 📞 WHAT I'VE COMPLETED FOR YOU

✅ Fixed backend PORT default (now works without env var)  
✅ Verified all frontend components are built  
✅ Verified all backend API routes are created  
✅ Created this comprehensive setup guide  
✅ Verified TypeScript compilation  

---

## 📞 WHAT YOU NEED TO COMPLETE

🔧 **Your Tasks:**
1. Install PostgreSQL
2. Create crm_db database
3. Update .env.local with correct DATABASE_URL
4. Push schema: `pnpm --filter @workspace/db run push`
5. Start backend and frontend
6. Test registration/login flow
7. Add test data
8. Verify data persistence in database

---

## 🎉 WHAT'S NEXT AFTER SETUP?

Once database is running and data persists:

1. **Add Advanced Features:**
   - Email notifications on task assignment
   - Real-time updates (WebSocket)
   - File uploads for leads/customers
   - Reporting and export

2. **Deployment:**
   - Push to GitHub
   - Set up CI/CD (GitHub Actions, Azure DevOps)
   - Deploy to Azure, AWS, or Heroku
   - Configure custom domain
   - Set up SSL certificate

3. **Operations:**
   - Set up monitoring (APM)
   - Configure automated backups
   - Set up email service for notifications
   - Create admin dashboard for user management

---

## ✨ Quick Reference Commands

```bash
# Install dependencies (first time only)
pnpm install

# Push database schema
pnpm --filter @workspace/db run push

# Start backend
pnpm --filter @workspace/api-server run dev

# Start frontend  
pnpm --filter @workspace/crm run dev

# Build for production
pnpm --filter @workspace/api-server run build
pnpm --filter @workspace/crm run build

# Connect to database
psql -U postgres -d crm_db
```

---

**Need Help?** Follow the troubleshooting section or check the console logs for specific error messages.

**Ready to Deploy?** See the Production Deployment section below ↓

---

## 🚀 PRODUCTION DEPLOYMENT GUIDE

### **Environment Variables for Production**

```env
# Secure secrets (generate new ones!)
JWT_SECRET=use-a-strong-random-key-min-32-characters
SESSION_SECRET=another-strong-random-key-32-chars

# Database (use cloud PostgreSQL)
DATABASE_URL=postgresql://user:password@prod-db.example.com:5432/crm_db?sslmode=require

# Server
PORT=3000
NODE_ENV=production

# Frontend
BASE_PATH=/
VITE_API_URL=https://api.yourdomain.com
```

### **Deployment Options**

**Option 1: Azure App Service**
- Backend: App Service + PostgreSQL
- Frontend: Static Web App
- Database: Azure Database for PostgreSQL

**Option 2: AWS**
- Backend: EC2 or ECS
- Frontend: CloudFront + S3
- Database: RDS PostgreSQL

**Option 3: Heroku**
- Backend: Heroku dyno
- Frontend: Vercel or Netlify
- Database: Heroku PostgreSQL

**Option 4: Docker + Kubernetes**
- Containerize both frontend and backend
- Deploy to AKS, EKS, or GKE

---

**Last Updated:** June 2, 2026  
**Version:** 1.0.0  
**Status:** Ready for Setup
