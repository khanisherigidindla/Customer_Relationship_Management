# MongoDB Schema for CRM Project

## Database Name
```
crm_db
```

## Collections & Schema Structure

### 1. **users** Collection
Store user accounts and authentication data.

```json
{
  "_id": ObjectId,
  "name": "string (required)",
  "email": "string (unique, required)",
  "password": "string (hashed, required)",
  "role": "string (default: 'sales_executive')",
  "phone": "string (optional)",
  "avatar": "string (URL, optional)",
  "isActive": "boolean (default: true)",
  "resetPasswordToken": "string (optional)",
  "resetPasswordExpires": "Date (optional)",
  "createdAt": "Date (auto: current time)",
  "updatedAt": "Date (auto: current time)"
}
```

**Indexes:**
```javascript
db.users.createIndex({ email: 1 }, { unique: true })
db.users.createIndex({ createdAt: 1 })
```

---

### 2. **leads** Collection
Store lead/prospect information.

```json
{
  "_id": ObjectId,
  "name": "string (required)",
  "email": "string (optional)",
  "phone": "string (optional)",
  "company": "string (optional)",
  "status": "string (default: 'new')",
  "source": "string (optional)",
  "notes": "string (optional)",
  "value": "Decimal (optional, sales value)",
  "assignedTo": "ObjectId (reference to users, optional)",
  "createdBy": "ObjectId (reference to users, optional)",
  "createdAt": "Date (auto)",
  "updatedAt": "Date (auto)"
}
```

**Indexes:**
```javascript
db.leads.createIndex({ email: 1 })
db.leads.createIndex({ status: 1 })
db.leads.createIndex({ assignedTo: 1 })
db.leads.createIndex({ createdAt: -1 })
```

**Status Values:**
- `new` - Fresh lead
- `contacted` - Initial contact made
- `qualified` - Qualified as potential customer
- `proposal` - Proposal sent
- `negotiation` - In negotiations
- `won` - Converted to customer
- `lost` - Lost opportunity

---

### 3. **customers** Collection
Store customer/client information.

```json
{
  "_id": ObjectId,
  "customerName": "string (required)",
  "company": "string (optional)",
  "email": "string (optional)",
  "phone": "string (optional)",
  "address": "string (optional)",
  "industry": "string (optional)",
  "notes": "string (optional)",
  "revenue": "Decimal (optional, annual revenue)",
  "assignedManager": "ObjectId (reference to users, optional)",
  "createdAt": "Date (auto)",
  "updatedAt": "Date (auto)"
}
```

**Indexes:**
```javascript
db.customers.createIndex({ email: 1 })
db.customers.createIndex({ assignedManager: 1 })
db.customers.createIndex({ createdAt: -1 })
```

---

### 4. **tasks** Collection
Store tasks and action items.

```json
{
  "_id": ObjectId,
  "title": "string (required)",
  "description": "string (optional)",
  "status": "string (default: 'pending')",
  "priority": "string (default: 'medium')",
  "dueDate": "Date (optional)",
  "assignedTo": "ObjectId (reference to users, optional)",
  "createdBy": "ObjectId (reference to users, optional)",
  "relatedLeadId": "ObjectId (reference to leads, optional)",
  "relatedCustomerId": "ObjectId (reference to customers, optional)",
  "createdAt": "Date (auto)",
  "updatedAt": "Date (auto)"
}
```

**Indexes:**
```javascript
db.tasks.createIndex({ status: 1 })
db.tasks.createIndex({ priority: 1 })
db.tasks.createIndex({ assignedTo: 1 })
db.tasks.createIndex({ dueDate: 1 })
db.tasks.createIndex({ createdAt: -1 })
```

**Status Values:**
- `pending` - Not started
- `in_progress` - Currently being worked on
- `completed` - Finished
- `on_hold` - Paused
- `cancelled` - Cancelled

**Priority Values:**
- `low` - Low priority
- `medium` - Medium priority
- `high` - High priority
- `urgent` - Urgent/Critical

---

### 5. **notifications** Collection
Store user notifications and alerts.

```json
{
  "_id": ObjectId,
  "userId": "ObjectId (reference to users, required, cascade delete)",
  "title": "string (required)",
  "message": "string (required)",
  "type": "string (default: 'system')",
  "isRead": "boolean (default: false)",
  "entityType": "string (optional - 'lead', 'customer', 'task')",
  "entityId": "ObjectId (optional - ID of related entity)",
  "createdAt": "Date (auto)"
}
```

**Indexes:**
```javascript
db.notifications.createIndex({ userId: 1, createdAt: -1 })
db.notifications.createIndex({ userId: 1, isRead: 1 })
db.notifications.createIndex({ createdAt: -1 })
```

**Type Values:**
- `system` - System messages
- `alert` - Alerts
- `info` - Information
- `warning` - Warnings
- `success` - Success messages

---

### 6. **activityLogs** Collection
Store activity/audit logs for tracking user actions.

```json
{
  "_id": ObjectId,
  "userId": "ObjectId (reference to users, optional)",
  "action": "string (required)",
  "entityType": "string (required - 'lead', 'customer', 'task', 'user')",
  "entityId": "ObjectId (optional - ID of entity acted upon)",
  "description": "string (required)",
  "createdAt": "Date (auto)"
}
```

**Indexes:**
```javascript
db.activityLogs.createIndex({ userId: 1, createdAt: -1 })
db.activityLogs.createIndex({ entityType: 1, entityId: 1 })
db.activityLogs.createIndex({ createdAt: -1 })
```

**Action Values:**
- `create` - Created new record
- `update` - Updated record
- `delete` - Deleted record
- `view` - Viewed record
- `export` - Exported data
- `login` - User login
- `logout` - User logout

---

## MongoDB Setup Instructions

### 1. Create Database
```javascript
use crm_db
```

### 2. Create Collections with Validation
```javascript
// Users Collection
db.createCollection("users", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["name", "email", "password"],
      properties: {
        _id: { bsonType: "objectId" },
        name: { bsonType: "string" },
        email: { bsonType: "string" },
        password: { bsonType: "string" },
        role: { bsonType: "string", enum: ["admin", "manager", "sales_executive"] },
        phone: { bsonType: "string" },
        avatar: { bsonType: "string" },
        isActive: { bsonType: "bool" },
        resetPasswordToken: { bsonType: "string" },
        resetPasswordExpires: { bsonType: "date" },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" }
      }
    }
  }
})

// Leads Collection
db.createCollection("leads")

// Customers Collection
db.createCollection("customers")

// Tasks Collection
db.createCollection("tasks")

// Notifications Collection
db.createCollection("notifications")

// Activity Logs Collection
db.createCollection("activityLogs")
```

### 3. Create Indexes
```javascript
// Users Indexes
db.users.createIndex({ email: 1 }, { unique: true })
db.users.createIndex({ createdAt: -1 })

// Leads Indexes
db.leads.createIndex({ email: 1 })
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
```

### 4. Verify Setup
```javascript
// List all collections
show collections

// Check indexes
db.users.getIndexes()
```

---

## Sample Data for Testing

### Sample User
```javascript
db.users.insertOne({
  name: "John Doe",
  email: "john@example.com",
  password: "$2a$10$...", // hashed password
  role: "sales_executive",
  phone: "+1-234-567-8900",
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
})
```

### Sample Lead
```javascript
db.leads.insertOne({
  name: "Acme Corp",
  email: "contact@acme.com",
  phone: "+1-555-1234",
  company: "Acme Corporation",
  status: "qualified",
  source: "website",
  notes: "Interested in enterprise package",
  value: 50000.00,
  assignedTo: ObjectId("..."), // user ID
  createdBy: ObjectId("..."),
  createdAt: new Date(),
  updatedAt: new Date()
})
```

### Sample Customer
```javascript
db.customers.insertOne({
  customerName: "Acme Inc",
  company: "Acme Incorporated",
  email: "customers@acme.com",
  phone: "+1-555-5555",
  address: "123 Business St, City, State 12345",
  industry: "Technology",
  revenue: 5000000.00,
  assignedManager: ObjectId("..."),
  createdAt: new Date(),
  updatedAt: new Date()
})
```

### Sample Task
```javascript
db.tasks.insertOne({
  title: "Follow up with Acme Corp",
  description: "Check on proposal sent last week",
  status: "pending",
  priority: "high",
  dueDate: new Date("2026-05-15"),
  assignedTo: ObjectId("..."),
  createdBy: ObjectId("..."),
  relatedLeadId: ObjectId("..."),
  createdAt: new Date(),
  updatedAt: new Date()
})
```

### Sample Notification
```javascript
db.notifications.insertOne({
  userId: ObjectId("..."),
  title: "Task Assigned",
  message: "You have been assigned a new task",
  type: "alert",
  isRead: false,
  entityType: "task",
  entityId: ObjectId("..."),
  createdAt: new Date()
})
```

### Sample Activity Log
```javascript
db.activityLogs.insertOne({
  userId: ObjectId("..."),
  action: "create",
  entityType: "lead",
  entityId: ObjectId("..."),
  description: "Created new lead: Acme Corp",
  createdAt: new Date()
})
```

---

## Connection String

Replace with your MongoDB connection details:

```
mongodb://localhost:27017/crm_db
// or for MongoDB Atlas:
mongodb+srv://username:password@cluster.mongodb.net/crm_db
```

---

## Summary

| Collection | Purpose | Key Fields |
|-----------|---------|-----------|
| **users** | User accounts | email (unique), role, password |
| **leads** | Lead prospects | status, assignedTo, value |
| **customers** | Active customers | customerName, assignedManager, revenue |
| **tasks** | Work tasks | status, priority, dueDate, assignedTo |
| **notifications** | User notifications | userId, isRead, entityType |
| **activityLogs** | Audit trail | action, entityType, description |

All relationships in MongoDB are handled by storing ObjectIds (foreign keys), making it easy to reference related documents.
