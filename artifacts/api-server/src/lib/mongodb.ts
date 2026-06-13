import mongoose from "mongoose";
import { logger } from "./logger";

export async function connectMongoDB() {
  try {
    const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/Nexus_DB";

    if (!mongoUri) {
      throw new Error("MONGODB_URI environment variable is not set");
    }

    await mongoose.connect(mongoUri);
    logger.info({ mongoUri: mongoUri.replace(/:[^@]*@/, ":***@") }, "Connected to MongoDB");

    return mongoose.connection;
  } catch (error) {
    logger.error({ error }, "Failed to connect to MongoDB");
    process.exit(1);
  }
}

// Define Mongoose Schemas for your collections
export const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["admin", "manager", "sales_executive"], default: "sales_executive" },
    phone: String,
    avatar: String,
    isActive: { type: Boolean, default: true },
    resetPasswordToken: String,
    resetPasswordExpires: Date,
  },
  { collection: "users", timestamps: true }
);

export const leadSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: String,
    phone: String,
    company: String,
    status: { type: String, enum: ["new", "contacted", "qualified", "proposal", "won", "lost"], default: "new" },
    source: String,
    notes: String,
    value: Number,
    assignedTo: mongoose.Schema.Types.ObjectId,
    createdBy: mongoose.Schema.Types.ObjectId,
  },
  { collection: "leads", timestamps: true }
);

export const customerSchema = new mongoose.Schema(
  {
    customerName: String,
    company: String,
    email: String,
    phone: String,
    address: String,
    city: String,
    state: String,
    zipCode: String,
    revenue: Number,
    assignedTo: mongoose.Schema.Types.ObjectId,
    notes: String,
  },
  { collection: "customers", timestamps: true }
);

export const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,
    status: { type: String, enum: ["pending", "in_progress", "completed", "cancelled"], default: "pending" },
    priority: { type: String, enum: ["low", "medium", "high", "urgent"], default: "medium" },
    dueDate: Date,
    assignedTo: mongoose.Schema.Types.ObjectId,
    leadId: mongoose.Schema.Types.ObjectId,
    customerId: mongoose.Schema.Types.ObjectId,
    relatedEntity: String,
    relatedEntityId: String,
  },
  { collection: "tasks", timestamps: true }
);

export const notificationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, required: true },
    title: String,
    message: String,
    type: String,
    isRead: { type: Boolean, default: false },
    actionUrl: String,
  },
  { collection: "notifications", timestamps: true }
);

export const activityLogSchema = new mongoose.Schema(
  {
    userId: mongoose.Schema.Types.ObjectId,
    action: String,
    entityType: String,
    entityId: String,
    description: String,
    details: mongoose.Schema.Types.Mixed,
  },
  { collection: "activityLogs", timestamps: true }
);

export const noteSchema = new mongoose.Schema(
  {
    content: String,
    userId: mongoose.Schema.Types.ObjectId,
    leadId: mongoose.Schema.Types.ObjectId,
    customerId: mongoose.Schema.Types.ObjectId,
    taskId: mongoose.Schema.Types.ObjectId,
  },
  { collection: "notes", timestamps: true }
);

export const roleSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    description: String,
    permissions: [String],
  },
  { collection: "roles", timestamps: true }
);

export const settingSchema = new mongoose.Schema(
  {
    userId: mongoose.Schema.Types.ObjectId,
    key: String,
    value: mongoose.Schema.Types.Mixed,
  },
  { collection: "settings", timestamps: true }
);

export const dashboardSchema = new mongoose.Schema(
  {
    userId: mongoose.Schema.Types.ObjectId,
    widgetConfig: mongoose.Schema.Types.Mixed,
  },
  { collection: "dashboards", timestamps: true }
);

// Export models
export const User = mongoose.model("User", userSchema);
export const Lead = mongoose.model("Lead", leadSchema);
export const Customer = mongoose.model("Customer", customerSchema);
export const Task = mongoose.model("Task", taskSchema);
export const Notification = mongoose.model("Notification", notificationSchema);
export const ActivityLog = mongoose.model("ActivityLog", activityLogSchema);
export const Note = mongoose.model("Note", noteSchema);
export const Role = mongoose.model("Role", roleSchema);
export const Setting = mongoose.model("Setting", settingSchema);
export const Dashboard = mongoose.model("Dashboard", dashboardSchema);
