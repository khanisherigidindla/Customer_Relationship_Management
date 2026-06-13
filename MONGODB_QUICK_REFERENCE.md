# 🎯 CRM Project - Quick Reference & MongoDB Setup

## ✅ Services Running Right Now

```
BACKEND API       ✓ http://localhost:3000
FRONTEND APP      ✓ http://localhost:5173
MONGODB SETUP     ⏳ Ready (Instructions Below)
```

---

## 🌐 Access Application Now

Open this in your browser:
```
http://localhost:5173
```

---

## 📊 MongoDB Database & Collections to Create

### Database Name
```
crm_db
```

### Collections to Create
```
users
leads
customers
tasks
notifications
activityLogs
```

### Quick Setup (Copy & Paste into MongoDB)

Open MongoDB shell (`mongosh` or MongoDB Compass):

```javascript
// Use database
use crm_db

// Create all 6 collections
db.createCollection("users")
db.createCollection("leads")
db.createCollection("customers")
db.createCollection("tasks")
db.createCollection("notifications")
db.createCollection("activityLogs")

// Create indexes for better performance
db.users.createIndex({ email: 1 }, { unique: true })
db.leads.createIndex({ status: 1 })
db.customers.createIndex({ email: 1 })
db.tasks.createIndex({ status: 1 })
db.notifications.createIndex({ userId: 1, createdAt: -1 })
db.activityLogs.createIndex({ userId: 1, createdAt: -1 })

// Done! Verify:
show collections
```

---

## 📋 MongoDB Collection Schemas

### 1. users Collection
```javascript
{
  _id: ObjectId,
  name: "string",
  email: "string (unique)",
  password: "string (hashed)",
  role: "string", // "admin", "manager", "sales_executive"
  phone: "string",
  avatar: "string (URL)",
  isActive: true/false,
  resetPasswordToken: "string",
  resetPasswordExpires: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### 2. leads Collection
```javascript
{
  _id: ObjectId,
  name: "string",
  email: "string",
  phone: "string",
  company: "string",
  status: "string", // "new", "contacted", "qualified", "proposal", "won", "lost"
  source: "string", // "website", "email", "referral"
  notes: "string",
  value: Decimal, // Sales value
  assignedTo: ObjectId, // Reference to users
  createdBy: ObjectId, // Reference to users
  createdAt: Date,
  updatedAt: Date
}
```

### 3. customers Collection
```javascript
{
  _id: ObjectId,
  customerName: "string",
  company: "string",
  email: "string",
  phone: "string",
  address: "string",
  industry: "string",
  notes: "string",
  revenue: Decimal, // Annual revenue
  assignedManager: ObjectId, // Reference to users
  createdAt: Date,
  updatedAt: Date
}
```

### 4. tasks Collection
```javascript
{
  _id: ObjectId,
  title: "string",
  description: "string",
  status: "string", // "pending", "in_progress", "completed", "on_hold"
  priority: "string", // "low", "medium", "high", "urgent"
  dueDate: Date,
  assignedTo: ObjectId, // Reference to users
  createdBy: ObjectId, // Reference to users
  relatedLeadId: ObjectId, // Reference to leads
  relatedCustomerId: ObjectId, // Reference to customers
  createdAt: Date,
  updatedAt: Date
}
```

### 5. notifications Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId, // Reference to users
  title: "string",
  message: "string",
  type: "string", // "system", "alert", "info", "warning"
  isRead: true/false,
  entityType: "string", // "lead", "customer", "task"
  entityId: ObjectId,
  createdAt: Date
}
```

### 6. activityLogs Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId, // Reference to users
  action: "string", // "create", "update", "delete", "view"
  entityType: "string", // "lead", "customer", "task", "user"
  entityId: ObjectId,
  description: "string",
  createdAt: Date
}
```

---

## 🎨 Sample Data to Test

Once collections are created, you can insert test data:

```javascript
// Sample User
db.users.insertOne({
  name: "John Doe",
  email: "john@crm.com",
  password: "hashed_password_here",
  role: "sales_executive",
  phone: "+1-234-567-8900",
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
})

// Sample Lead
db.leads.insertOne({
  name: "Tech Corp",
  email: "contact@techcorp.com",
  phone: "+1-555-1234",
  company: "Tech Corporation",
  status: "new",
  source: "website",
  value: 50000,
  createdAt: new Date(),
  updatedAt: new Date()
})

// Sample Customer
db.customers.insertOne({
  customerName: "ABC Industries",
  company: "ABC Inc",
  email: "sales@abc.com",
  phone: "+1-555-5555",
  address: "123 Business Ave, City",
  industry: "Manufacturing",
  revenue: 5000000,
  createdAt: new Date(),
  updatedAt: new Date()
})

// Sample Task
db.tasks.insertOne({
  title: "Follow up with Tech Corp",
  description: "Send proposal and pricing",
  status: "pending",
  priority: "high",
  dueDate: new Date("2026-05-20"),
  createdAt: new Date(),
  updatedAt: new Date()
})
```

---

## 🔗 API Endpoints Available

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | User login |
| POST | `/api/auth/forgot-password` | Reset password |
| GET | `/api/users` | List users |
| GET | `/api/leads` | List leads |
| POST | `/api/leads` | Create lead |
| GET | `/api/customers` | List customers |
| POST | `/api/customers` | Create customer |
| GET | `/api/tasks` | List tasks |
| POST | `/api/tasks` | Create task |
| GET | `/api/notifications` | Get notifications |
| GET | `/api/dashboard` | Dashboard metrics |
| GET | `/api/analytics` | Analytics data |
| GET | `/api/activity` | Activity logs |
| GET | `/api/health` | Health check |

---

## 🚀 MongoDB Installation Options

### Option 1: Local Installation

**Windows:**
```
Download: https://www.mongodb.com/try/download/community
Install and run MongoDB service
```

**Mac:**
```bash
brew install mongodb-community
brew services start mongodb-community
mongosh
```

**Linux:**
```bash
# Follow: https://docs.mongodb.com/manual/installation/
sudo systemctl start mongod
mongosh
```

### Option 2: MongoDB Atlas (Cloud - Recommended for Testing)

1. Go to https://www.mongodb.com/cloud/atlas
2. Create free account
3. Create project and cluster
4. Get connection string: `mongodb+srv://user:pass@cluster.mongodb.net/crm_db`
5. Update .env.local with connection string

---

## 🔄 How to Reconnect If Services Stop

### Restart Backend
```powershell
cd c:\Users\khani\Documents\Company\CRM_Project\CRM\artifacts\api-server
$env:PORT=3000
$env:DATABASE_URL="mongodb://localhost:27017/crm_db"
pnpm run dev
```

### Restart Frontend
```powershell
cd c:\Users\khani\Documents\Company\CRM_Project\CRM\artifacts\crm
$env:PORT=5173
$env:BASE_PATH="/"
pnpm run dev
```

---

## 🎯 Step-by-Step MongoDB Setup

### Step 1: Install MongoDB
Choose Option 1 or 2 above based on your preference

### Step 2: Start MongoDB Service
Ensure MongoDB is running before next steps

### Step 3: Create Database and Collections
Open `mongosh` or MongoDB Compass and run the collection creation script above

### Step 4: Test Connection
Try to login at http://localhost:5173 - should work once everything is set up

### Step 5: Add Sample Data
Insert test data using the sample code above for testing

---

## 📝 Environment Variables

```env
# Backend
PORT=3000
DATABASE_URL=mongodb://localhost:27017/crm_db

# Frontend
PORT=5173
BASE_PATH=/
```

---

## 🗂️ Documentation Files

| File | Content |
|------|---------|
| `MONGODB_SCHEMA.md` | **DETAILED** MongoDB schema with all field descriptions |
| `MONGODB_SETUP_GUIDE.md` | **COMPLETE** setup guide with examples |
| `.env.local` | Environment configuration |
| `SETUP_GUIDE.md` | Original setup documentation |
| `RUNNING.md` | Service status and troubleshooting |

---

## ✅ Checklist Before Using Application

- [ ] MongoDB installed and running
- [ ] Database `crm_db` created
- [ ] All 6 collections created
- [ ] Indexes created
- [ ] Backend running on :3000
- [ ] Frontend running on :5173
- [ ] Can access http://localhost:5173
- [ ] MongoDB connection string verified

---

## 🎨 Using the CRM Application

Once everything is set up:

1. **Register/Login** - Create account at http://localhost:5173
2. **Dashboard** - View overview of sales pipeline
3. **Leads** - Add and manage leads
4. **Customers** - Manage customer relationships
5. **Tasks** - Create and track tasks
6. **Notifications** - Get alerts and updates
7. **Analytics** - View performance metrics

---

## 📞 Quick Troubleshooting

**Can't access http://localhost:5173?**
- Check if frontend terminal shows "ready in X ms"
- Verify port 5173 is available

**Backend API not responding?**
- Check backend terminal shows "Server listening on port 3000"
- Verify DATABASE_URL is set

**Can't login?**
- Register a new account first
- Check users collection in MongoDB

**Data not saving?**
- Verify MongoDB is connected
- Check DATABASE_URL in backend terminal
- Check browser console for errors (F12 → Console)

---

## 🎓 Quick Info

- **Frontend Framework**: React 19 + Vite
- **Backend Framework**: Express.js 5
- **Database**: MongoDB
- **ORM**: Drizzle (can be adapted for MongoDB)
- **Validation**: Zod
- **UI Components**: Radix UI + Shadcn/ui
- **Styling**: TailwindCSS

---

## 🚀 Your CRM is Ready!

```
Frontend: ✓ Running
Backend:  ✓ Running
Database: ⏳ Setup Required

Next: Follow MongoDB Setup Steps Above
```

Happy CRM-ing! 🎉
