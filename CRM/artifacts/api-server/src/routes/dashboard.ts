import { Router } from "express";
import { db, leadsTable, customersTable, tasksTable, activityLogsTable, usersTable } from "@workspace/db";
import { eq, count, gte, sum, and } from "drizzle-orm";
import { requireAuth, type AuthenticatedRequest } from "../middlewares/auth";

const router = Router();

// GET /api/dashboard/stats
router.get("/dashboard/stats", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [[{ totalLeads }], [{ totalCustomers }], [{ totalTasks }], [{ tasksPending }], [{ tasksOverdue }], [{ wonLeads }], revenueResult, [{ newLeadsThisMonth }], [{ newCustomersThisMonth }]] = await Promise.all([
      db.select({ totalLeads: count() }).from(leadsTable),
      db.select({ totalCustomers: count() }).from(customersTable),
      db.select({ totalTasks: count() }).from(tasksTable),
      db.select({ tasksPending: count() }).from(tasksTable).where(eq(tasksTable.status, "pending")),
      db.select({ tasksOverdue: count() }).from(tasksTable).where(eq(tasksTable.status, "overdue")),
      db.select({ wonLeads: count() }).from(leadsTable).where(eq(leadsTable.status, "won")),
      db.select({ totalRevenue: sum(customersTable.revenue) }).from(customersTable),
      db.select({ newLeadsThisMonth: count() }).from(leadsTable).where(gte(leadsTable.createdAt, startOfMonth)),
      db.select({ newCustomersThisMonth: count() }).from(customersTable).where(gte(customersTable.createdAt, startOfMonth)),
    ]);

    const totalRevenue = parseFloat(String(revenueResult[0]?.totalRevenue ?? "0")) || 0;
    const conversionRate = totalLeads > 0 ? Math.round((wonLeads / totalLeads) * 100 * 10) / 10 : 0;

    return res.json({
      totalLeads,
      totalCustomers,
      totalTasks,
      tasksPending,
      tasksOverdue,
      wonLeads,
      totalRevenue,
      conversionRate,
      newLeadsThisMonth,
      newCustomersThisMonth,
    });
  } catch (err) {
    req.log.error(err, "dashboard stats error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

// GET /api/dashboard/recent-activities
router.get("/dashboard/recent-activities", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const limit = parseInt((req.query.limit as string) ?? "10");
    const logs = await db.select().from(activityLogsTable).limit(Math.min(50, limit)).orderBy(activityLogsTable.createdAt);

    const data = await Promise.all(logs.map(async (log) => {
      let user = null;
      if (log.userId) {
        const [u] = await db.select({ id: usersTable.id, name: usersTable.name, email: usersTable.email, role: usersTable.role, avatar: usersTable.avatar, phone: usersTable.phone, isActive: usersTable.isActive, createdAt: usersTable.createdAt, updatedAt: usersTable.updatedAt }).from(usersTable).where(eq(usersTable.id, log.userId)).limit(1);
        user = u ?? null;
      }
      return { ...log, user };
    }));

    return res.json(data);
  } catch (err) {
    req.log.error(err, "recent activities error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

// GET /api/dashboard/upcoming-tasks
router.get("/dashboard/upcoming-tasks", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const limit = parseInt((req.query.limit as string) ?? "5");
    const now = new Date();

    const tasks = await db.select().from(tasksTable)
      .where(and(gte(tasksTable.dueDate, now), eq(tasksTable.status, "pending")))
      .limit(Math.min(20, limit))
      .orderBy(tasksTable.dueDate);

    const data = await Promise.all(tasks.map(async (task) => {
      let assignedUser = null;
      if (task.assignedTo) {
        const [u] = await db.select({ id: usersTable.id, name: usersTable.name, email: usersTable.email, role: usersTable.role, avatar: usersTable.avatar, phone: usersTable.phone, isActive: usersTable.isActive, createdAt: usersTable.createdAt, updatedAt: usersTable.updatedAt }).from(usersTable).where(eq(usersTable.id, task.assignedTo)).limit(1);
        assignedUser = u ?? null;
      }
      return { ...task, assignedUser };
    }));

    return res.json(data);
  } catch (err) {
    req.log.error(err, "upcoming tasks error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
