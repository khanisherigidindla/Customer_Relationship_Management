# MongoDB Setup - Database, Collections & Sample Data

## Connection String
```
mongodb://localhost:27017
```

---

## Database Name
```
crm_db
```

---

## Collections & Schema

### 1. **users** Collection

**Fields:**
```javascript
{
  _id: ObjectId,
  name: String (required),
  email: String (unique, required),
  password: String (hashed, required),
  role: String (default: "sales_executive"),
  phone: String,
  avatar: String,
  isActive: Boolean (default: true),
  resetPasswordToken: String,
  resetPasswordExpires: Date,
  createdAt: Date,
  updatedAt: Date
}
```

**Sample Document:**
```javascript
{
  _id: ObjectId("507f1f77bcf86cd799439011"),
  name: "John Smith",
  email: "john@crm.com",
  password: "$2a$10$...", // hashed password
  role: "sales_executive",
  phone: "+1-234-567-8900",
  avatar: "https://avatar.example.com/john.jpg",
  isActive: true,
  resetPasswordToken: null,
  resetPasswordExpires: null,
  createdAt: ISODate("2026-05-08T10:00:00Z"),
  updatedAt: ISODate("2026-05-08T10:00:00Z")
}
```

---

### 2. **leads** Collection

**Fields:**
```javascript
{
  _id: ObjectId,
  name: String (required),
  email: String,
  phone: String,
  company: String,
  status: String (default: "new"),
  source: String,
  notes: String,
  value: Number,
  assignedTo: ObjectId (reference to users),
  createdBy: ObjectId (reference to users),
  createdAt: Date,
  updatedAt: Date
}
```

**Status Values:**
- `new` - Fresh lead
- `contacted` - Initial contact made
- `qualified` - Qualified as potential customer
- `proposal` - Proposal sent
- `negotiation` - In negotiations
- `won` - Converted to customer
- `lost` - Lost opportunity

**Sample Document:**
```javascript
{
  _id: ObjectId("507f1f77bcf86cd799439012"),
  name: "Acme Corporation",
  email: "contact@acme.com",
  phone: "+1-555-1234",
  company: "Acme Corp",
  status: "qualified",
  source: "website",
  notes: "Interested in enterprise package, budget approved",
  value: 75000,
  assignedTo: ObjectId("507f1f77bcf86cd799439011"),
  createdBy: ObjectId("507f1f77bcf86cd799439011"),
  createdAt: ISODate("2026-05-08T10:15:00Z"),
  updatedAt: ISODate("2026-05-08T11:30:00Z")
}
```

---

### 3. **customers** Collection

**Fields:**
```javascript
{
  _id: ObjectId,
  customerName: String (required),
  company: String,
  email: String,
  phone: String,
  address: String,
  industry: String,
  notes: String,
  revenue: Number,
  assignedManager: ObjectId (reference to users),
  createdAt: Date,
  updatedAt: Date
}
```

**Sample Document:**
```javascript
{
  _id: ObjectId("507f1f77bcf86cd799439013"),
  customerName: "ABC Industries",
  company: "ABC Inc",
  email: "sales@abc.com",
  phone: "+1-555-5555",
  address: "123 Business Avenue, New York, NY 10001",
  industry: "Manufacturing",
  notes: "Long-term partner, excellent payment history",
  revenue: 5000000,
  assignedManager: ObjectId("507f1f77bcf86cd799439011"),
  createdAt: ISODate("2026-05-08T09:00:00Z"),
  updatedAt: ISODate("2026-05-08T10:00:00Z")
}
```

---

### 4. **tasks** Collection

**Fields:**
```javascript
{
  _id: ObjectId,
  title: String (required),
  description: String,
  status: String (default: "pending"),
  priority: String (default: "medium"),
  dueDate: Date,
  assignedTo: ObjectId (reference to users),
  createdBy: ObjectId (reference to users),
  relatedLeadId: ObjectId (reference to leads),
  relatedCustomerId: ObjectId (reference to customers),
  createdAt: Date,
  updatedAt: Date
}
```

**Status Values:**
- `pending` - Not started
- `in_progress` - Currently being worked on
- `completed` - Finished
- `on_hold` - Paused
- `cancelled` - Cancelled

**Priority Values:**
- `low`
- `medium`
- `high`
- `urgent`

**Sample Document:**
```javascript
{
  _id: ObjectId("507f1f77bcf86cd799439014"),
  title: "Follow up with Acme Corp",
  description: "Send proposal and discuss pricing options",
  status: "in_progress",
  priority: "high",
  dueDate: ISODate("2026-05-15T17:00:00Z"),
  assignedTo: ObjectId("507f1f77bcf86cd799439011"),
  createdBy: ObjectId("507f1f77bcf86cd799439011"),
  relatedLeadId: ObjectId("507f1f77bcf86cd799439012"),
  relatedCustomerId: null,
  createdAt: ISODate("2026-05-08T10:30:00Z"),
  updatedAt: ISODate("2026-05-08T11:00:00Z")
}
```

---

### 5. **notifications** Collection

**Fields:**
```javascript
{
  _id: ObjectId,
  userId: ObjectId (reference to users, required),
  title: String (required),
  message: String (required),
  type: String (default: "system"),
  isRead: Boolean (default: false),
  entityType: String,
  entityId: ObjectId,
  createdAt: Date
}
```

**Type Values:**
- `system` - System messages
- `alert` - Alerts
- `info` - Information
- `warning` - Warnings
- `success` - Success messages

**Sample Document:**
```javascript
{
  _id: ObjectId("507f1f77bcf86cd799439015"),
  userId: ObjectId("507f1f77bcf86cd799439011"),
  title: "Task Assigned",
  message: "You have been assigned a new task: Follow up with Acme Corp",
  type: "alert",
  isRead: false,
  entityType: "task",
  entityId: ObjectId("507f1f77bcf86cd799439014"),
  createdAt: ISODate("2026-05-08T10:30:00Z")
}
```

---

### 6. **activityLogs** Collection

**Fields:**
```javascript
{
  _id: ObjectId,
  userId: ObjectId (reference to users),
  action: String (required),
  entityType: String (required),
  entityId: ObjectId,
  description: String (required),
  createdAt: Date
}
```

**Action Values:**
- `create` - Created new record
- `update` - Updated record
- `delete` - Deleted record
- `view` - Viewed record
- `export` - Exported data
- `login` - User login
- `logout` - User logout

**Entity Types:**
- `lead`
- `customer`
- `task`
- `user`
- `notification`

**Sample Document:**
```javascript
{
  _id: ObjectId("507f1f77bcf86cd799439016"),
  userId: ObjectId("507f1f77bcf86cd799439011"),
  action: "create",
  entityType: "lead",
  entityId: ObjectId("507f1f77bcf86cd799439012"),
  description: "Created new lead: Acme Corporation",
  createdAt: ISODate("2026-05-08T10:15:00Z")
}
```

---

## Complete MongoDB Setup Script

Copy and paste this into `mongosh`:

```javascript
// ============================================
// MongoDB CRM Setup Script
// Database: crm_db
// ============================================

// Use database
use crm_db

// ============================================
// CREATE COLLECTIONS
// ============================================

db.createCollection("users")
db.createCollection("leads")
db.createCollection("customers")
db.createCollection("tasks")
db.createCollection("notifications")
db.createCollection("activityLogs")

// ============================================
// CREATE INDEXES
// ============================================

// Users Indexes
db.users.createIndex({ email: 1 }, { unique: true })
db.users.createIndex({ createdAt: -1 })

// Leads Indexes
db.leads.createIndex({ status: 1 })
db.leads.createIndex({ assignedTo: 1 })
db.leads.createIndex({ createdAt: -1 })

// Customers Indexes
db.customers.createIndex({ email: 1 })
db.customers.createIndex({ assignedManager: 1 })
db.customers.createIndex({ createdAt: -1 })

// Tasks Indexes
db.tasks.createIndex({ status: 1 })
db.tasks.createIndex({ priority: 1 })
db.tasks.createIndex({ assignedTo: 1 })
db.tasks.createIndex({ dueDate: 1 })
db.tasks.createIndex({ createdAt: -1 })

// Notifications Indexes
db.notifications.createIndex({ userId: 1, createdAt: -1 })
db.notifications.createIndex({ userId: 1, isRead: 1 })

// Activity Logs Indexes
db.activityLogs.createIndex({ userId: 1, createdAt: -1 })
db.activityLogs.createIndex({ entityType: 1, entityId: 1 })

// ============================================
// INSERT SAMPLE DATA
// ============================================

// Insert Sample User
db.users.insertOne({
  name: "John Smith",
  email: "john@crm.com",
  password: "$2a$10$n9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWdeS86E36P4/KFm", // hashed "password"
  role: "sales_executive",
  phone: "+1-234-567-8900",
  avatar: "https://avatar.example.com/john.jpg",
  isActive: true,
  resetPasswordToken: null,
  resetPasswordExpires: null,
  createdAt: new Date(),
  updatedAt: new Date()
})

// Get the user ID for references
const userId = db.users.findOne({ email: "john@crm.com" })._id

// Insert Sample Lead
db.leads.insertOne({
  name: "Acme Corporation",
  email: "contact@acme.com",
  phone: "+1-555-1234",
  company: "Acme Corp",
  status: "qualified",
  source: "website",
  notes: "Interested in enterprise package, budget approved",
  value: 75000,
  assignedTo: userId,
  createdBy: userId,
  createdAt: new Date(),
  updatedAt: new Date()
})

// Get the lead ID for references
const leadId = db.leads.findOne({ name: "Acme Corporation" })._id

// Insert Sample Customer
db.customers.insertOne({
  customerName: "ABC Industries",
  company: "ABC Inc",
  email: "sales@abc.com",
  phone: "+1-555-5555",
  address: "123 Business Avenue, New York, NY 10001",
  industry: "Manufacturing",
  notes: "Long-term partner, excellent payment history",
  revenue: 5000000,
  assignedManager: userId,
  createdAt: new Date(),
  updatedAt: new Date()
})

// Get the customer ID for references
const customerId = db.customers.findOne({ customerName: "ABC Industries" })._id

// Insert Sample Task
db.tasks.insertOne({
  title: "Follow up with Acme Corp",
  description: "Send proposal and discuss pricing options",
  status: "in_progress",
  priority: "high",
  dueDate: new Date(Date.now() + 7*24*60*60*1000), // 7 days from now
  assignedTo: userId,
  createdBy: userId,
  relatedLeadId: leadId,
  relatedCustomerId: null,
  createdAt: new Date(),
  updatedAt: new Date()
})

// Get the task ID for references
const taskId = db.tasks.findOne({ title: "Follow up with Acme Corp" })._id

// Insert Sample Notification
db.notifications.insertOne({
  userId: userId,
  title: "Task Assigned",
  message: "You have been assigned a new task: Follow up with Acme Corp",
  type: "alert",
  isRead: false,
  entityType: "task",
  entityId: taskId,
  createdAt: new Date()
})

// Insert Sample Activity Log
db.activityLogs.insertOne({
  userId: userId,
  action: "create",
  entityType: "lead",
  entityId: leadId,
  description: "Created new lead: Acme Corporation",
  createdAt: new Date()
})

// ============================================
// VERIFY SETUP
// ============================================

// Show all collections
show collections

// Count documents in each collection
db.users.countDocuments()
db.leads.countDocuments()
db.customers.countDocuments()
db.tasks.countDocuments()
db.notifications.countDocuments()
db.activityLogs.countDocuments()

// View all users
db.users.find()

// View all leads
db.leads.find()

// View all customers
db.customers.find()

// View all tasks
db.tasks.find()

// View all notifications
db.notifications.find()

// View all activity logs
db.activityLogs.find()
```

---

## Quick Summary Table

| Collection | Purpose | Key Fields | Count |
|-----------|---------|-----------|-------|
| **users** | User accounts | name, email, password, role | 1 |
| **leads** | Sales leads | name, status, value, assignedTo | 1 |
| **customers** | Customers | customerName, company, revenue | 1 |
| **tasks** | Tasks | title, status, priority, dueDate | 1 |
| **notifications** | Notifications | userId, title, message, isRead | 1 |
| **activityLogs** | Activity logs | userId, action, entityType | 1 |

---

## How to Use This

### Step 1: Start MongoDB
```bash
mongod
```

### Step 2: Open MongoDB Shell
```bash
mongosh
```

### Step 3: Copy & Paste the Setup Script
Paste the entire "Complete MongoDB Setup Script" into mongosh

### Step 4: Verify
Run these commands to verify:
```javascript
show collections
db.users.find()
db.leads.find()
```

### Step 5: Connection from Backend
Backend will connect using:
```
mongodb://localhost:27017/crm_db
```

---

## Database Statistics After Setup

```
Database: crm_db
Collections: 6
Total Documents: 6 (1 sample in each)
Indexes: 14
Total Size: ~50-100 KB (with samples)
```

---

## Important Notes

1. **Email Unique** - User emails must be unique (index enforced)
2. **ObjectIds** - Reference fields use MongoDB ObjectIds
3. **Dates** - All timestamps use ISODate format
4. **Hashed Passwords** - Passwords should be hashed (bcryptjs in backend)
5. **Foreign Keys** - Relationships via ObjectId references
6. **Cascading** - No automatic cascading, handled in application logic

---

## Relationships Diagram

```
users
  ├─→ leads (assignedTo, createdBy)
  ├─→ customers (assignedManager)
  ├─→ tasks (assignedTo, createdBy)
  └─→ notifications (userId)
  └─→ activityLogs (userId)

leads
  └─→ tasks (relatedLeadId)

customers
  └─→ tasks (relatedCustomerId)

tasks
  ├─→ leads (relatedLeadId)
  └─→ customers (relatedCustomerId)
```

---

## Next Steps

1. Copy the setup script above
2. Run in MongoDB shell
3. Verify collections and data
4. Backend will connect to this database
5. Frontend will interact via API
