import { Router } from "express";
import { User, Notification, ActivityLog, Lead, Customer, Task } from "../lib/mongodb";
import { requireAuth, type AuthenticatedRequest } from "../middlewares/auth";

const router = Router();

// Middleware to check if user is admin
const requireAdmin = async (req: AuthenticatedRequest, res: any, next: any) => {
  try {
    const user = await User.findById(req.userId);
    if (!user || user.role !== "admin") {
      req.log.warn({ userId: req.userId }, "❌ Unauthorized admin access attempt");
      return res.status(403).json({ message: "Admin access required" });
    }
    next();
  } catch (err) {
    req.log.error(err, "❌ Admin middleware error");
    return res.status(500).json({ message: "Internal server error" });
  }
};

// Apply admin middleware to all admin routes
router.use(requireAuth, requireAdmin);

// GET /api/admin/dashboard - Admin dashboard stats
router.get("/admin/dashboard", async (req: AuthenticatedRequest, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });
    const totalLeads = await Lead.countDocuments();
    const totalCustomers = await Customer.countDocuments();
    const totalTasks = await Task.countDocuments();
    const completedTasks = await Task.countDocuments({ status: "completed" });
    
    // Get recent activities
    const recentActivities = await ActivityLog.find()
      .populate("userId", "name email")
      .sort({ createdAt: -1 })
      .limit(10);
    
    // Get admin count
    const adminCount = await User.countDocuments({ role: "admin" });
    const managerCount = await User.countDocuments({ role: "manager" });
    const executiveCount = await User.countDocuments({ role: "sales_executive" });
    
    // Get lead status breakdown
    const leadsByStatus = await Lead.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);
    
    // Get task status breakdown
    const tasksByStatus = await Task.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    res.json({
      stats: {
        totalUsers,
        activeUsers,
        inactiveUsers: totalUsers - activeUsers,
        totalLeads,
        totalCustomers,
        totalTasks,
        completedTasks,
        pendingTasks: totalTasks - completedTasks,
      },
      roles: {
        admin: adminCount,
        manager: managerCount,
        executive: executiveCount,
      },
      leadsByStatus,
      tasksByStatus,
      recentActivities,
    });
  } catch (err) {
    req.log.error(err, "❌ Dashboard error");
    res.status(500).json({ message: "Internal server error" });
  }
});

// GET /api/admin/users - Get all users
router.get("/admin/users", async (req: AuthenticatedRequest, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;
    const search = req.query.search as string;
    const role = req.query.role as string;

    let filter: any = {};
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }
    if (role) {
      filter.role = role;
    }

    const total = await User.countDocuments(filter);
    const users = await User.find(filter)
      .select("-password")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    req.log.error(err, "❌ Get users error");
    res.status(500).json({ message: "Internal server error" });
  }
});

// PUT /api/admin/users/:id - Update user
router.put("/admin/users/:id", async (req: AuthenticatedRequest, res) => {
  try {
    const { id } = req.params;
    const { name, email, role, isActive, phone } = req.body;

    const user = await User.findByIdAndUpdate(
      id,
      { name, email: email?.toLowerCase(), role, isActive, phone },
      { new: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    req.log.info({ userId: id, adminId: req.userId }, "👤 User updated by admin");
    res.json(user);
  } catch (err) {
    req.log.error(err, "❌ Update user error");
    res.status(500).json({ message: "Internal server error" });
  }
});

// DELETE /api/admin/users/:id - Deactivate user (soft delete)
router.delete("/admin/users/:id", async (req: AuthenticatedRequest, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    await ActivityLog.create({
      userId: req.userId,
      action: "user_deactivated",
      entityType: "user",
      entityId: id,
      description: `Admin deactivated user ${user.email}`,
    });

    req.log.info({ userId: id, adminId: req.userId }, "🔒 User deactivated by admin");
    res.json({ message: "User deactivated successfully" });
  } catch (err) {
    req.log.error(err, "❌ Delete user error");
    res.status(500).json({ message: "Internal server error" });
  }
});

// POST /api/admin/users/:id/reactivate - Reactivate user
router.post("/admin/users/:id/reactivate", async (req: AuthenticatedRequest, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByIdAndUpdate(
      id,
      { isActive: true },
      { new: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    await ActivityLog.create({
      userId: req.userId,
      action: "user_reactivated",
      entityType: "user",
      entityId: id,
      description: `Admin reactivated user ${user.email}`,
    });

    req.log.info({ userId: id, adminId: req.userId }, "✅ User reactivated by admin");
    res.json(user);
  } catch (err) {
    req.log.error(err, "❌ Reactivate user error");
    res.status(500).json({ message: "Internal server error" });
  }
});

// GET /api/admin/activity-logs - Get all activity logs
router.get("/admin/activity-logs", async (req: AuthenticatedRequest, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;
    const action = req.query.action as string;

    let filter: any = {};
    if (action) {
      filter.action = action;
    }

    const total = await ActivityLog.countDocuments(filter);
    const logs = await ActivityLog.find(filter)
      .populate("userId", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      logs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    req.log.error(err, "❌ Get activity logs error");
    res.status(500).json({ message: "Internal server error" });
  }
});

// POST /api/admin/notifications/broadcast - Send notification to users
router.post("/admin/notifications/broadcast", async (req: AuthenticatedRequest, res) => {
  try {
    const { title, message, userIds, role } = req.body;

    if (!title || !message) {
      return res.status(400).json({ message: "Title and message are required" });
    }

    let targetUsers = [];
    
    if (userIds && userIds.length > 0) {
      targetUsers = await User.find({ _id: { $in: userIds }, isActive: true });
    } else if (role) {
      targetUsers = await User.find({ role, isActive: true });
    } else {
      targetUsers = await User.find({ isActive: true });
    }

    const notifications = await Notification.insertMany(
      targetUsers.map(user => ({
        userId: user._id,
        title,
        message,
        type: "admin_broadcast",
        isRead: false,
      }))
    );

    await ActivityLog.create({
      userId: req.userId,
      action: "broadcast_notification",
      entityType: "notification",
      description: `Admin sent broadcast notification to ${targetUsers.length} users`,
    });

    req.log.info({ adminId: req.userId, count: notifications.length }, "📢 Broadcast notification sent");
    res.json({
      message: `Notification sent to ${targetUsers.length} users`,
      notificationsSent: notifications.length,
    });
  } catch (err) {
    req.log.error(err, "❌ Broadcast notification error");
    res.status(500).json({ message: "Internal server error" });
  }
});

// GET /api/admin/reports - Get admin reports
router.get("/admin/reports", async (req: AuthenticatedRequest, res) => {
  try {
    const reportType = req.query.type as string;

    let report: any = {};

    if (!reportType || reportType === "user_performance") {
      const userPerformance = await User.aggregate([
        {
          $lookup: {
            from: "leads",
            localField: "_id",
            foreignField: "assignedTo",
            as: "leads",
          },
        },
        {
          $lookup: {
            from: "tasks",
            localField: "_id",
            foreignField: "assignedTo",
            as: "tasks",
          },
        },
        {
          $project: {
            name: 1,
            email: 1,
            role: 1,
            leadsCount: { $size: "$leads" },
            tasksCount: { $size: "$tasks" },
            createdAt: 1,
          },
        },
      ]);
      report.userPerformance = userPerformance;
    }

    if (!reportType || reportType === "sales_pipeline") {
      const salesPipeline = await Lead.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
            totalValue: { $sum: "$value" },
          },
        },
      ]);
      report.salesPipeline = salesPipeline;
    }

    if (!reportType || reportType === "customer_summary") {
      const totalCustomers = await Customer.countDocuments();
      const customersByCity = await Customer.aggregate([
        { $group: { _id: "$city", count: { $sum: 1 } } },
      ]);
      report.customerSummary = { totalCustomers, byCity: customersByCity };
    }

    res.json(report);
  } catch (err) {
    req.log.error(err, "❌ Reports error");
    res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
