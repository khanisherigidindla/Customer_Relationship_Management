import { Router } from "express";
import { db, leadsTable, customersTable, tasksTable, usersTable } from "@workspace/db";
import { eq, count, gte, sum, and } from "drizzle-orm";
import { requireAuth, type AuthenticatedRequest } from "../middlewares/auth";
import { sql } from "drizzle-orm";

const router = Router();

function getDateRange(period: string): Date {
  const now = new Date();
  switch (period) {
    case "week": return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    case "quarter": return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    case "year": return new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
    default: return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  }
}

function generateDates(period: string): string[] {
  const days = period === "week" ? 7 : period === "quarter" ? 12 : period === "year" ? 12 : 30;
  const isMonthly = period === "quarter" || period === "year";
  const dates: string[] = [];
  const now = new Date();

  if (isMonthly) {
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      dates.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
    }
  } else {
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      dates.push(d.toISOString().split("T")[0]);
    }
  }
  return dates;
}

// GET /api/analytics/leads-over-time
router.get("/analytics/leads-over-time", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const period = (req.query.period as string) ?? "month";
    const since = getDateRange(period);

    const rows = await db.select({
      date: sql<string>`to_char(${leadsTable.createdAt}, 'YYYY-MM-DD')`.as("date"),
      value: count(),
    }).from(leadsTable).where(gte(leadsTable.createdAt, since)).groupBy(sql`to_char(${leadsTable.createdAt}, 'YYYY-MM-DD')`).orderBy(sql`to_char(${leadsTable.createdAt}, 'YYYY-MM-DD')`);

    const map = Object.fromEntries(rows.map(r => [r.date, r.value]));
    const dates = generateDates(period);
    const data = dates.map(date => ({ date, value: map[date] ?? 0 }));

    return res.json(data);
  } catch (err) {
    req.log.error(err, "leads over time error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

// GET /api/analytics/revenue-over-time
router.get("/analytics/revenue-over-time", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const period = (req.query.period as string) ?? "month";
    const since = getDateRange(period);

    const rows = await db.select({
      date: sql<string>`to_char(${customersTable.createdAt}, 'YYYY-MM-DD')`.as("date"),
      value: sum(customersTable.revenue),
    }).from(customersTable).where(gte(customersTable.createdAt, since)).groupBy(sql`to_char(${customersTable.createdAt}, 'YYYY-MM-DD')`).orderBy(sql`to_char(${customersTable.createdAt}, 'YYYY-MM-DD')`);

    const map = Object.fromEntries(rows.map(r => [r.date, parseFloat(String(r.value ?? "0"))]));
    const dates = generateDates(period);
    const data = dates.map(date => ({ date, value: map[date] ?? 0 }));

    return res.json(data);
  } catch (err) {
    req.log.error(err, "revenue over time error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

// GET /api/analytics/conversion-funnel
router.get("/analytics/conversion-funnel", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const statuses = ["new", "contacted", "qualified", "proposal_sent", "negotiation", "won", "lost"];
    const [{ total }] = await db.select({ total: count() }).from(leadsTable);

    const stages = await Promise.all(statuses.map(async (status) => {
      const [{ cnt }] = await db.select({ cnt: count() }).from(leadsTable).where(eq(leadsTable.status, status));
      return {
        stage: status.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase()),
        count: cnt,
        percentage: total > 0 ? Math.round((cnt / total) * 100 * 10) / 10 : 0,
      };
    }));

    return res.json(stages);
  } catch (err) {
    req.log.error(err, "conversion funnel error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

// GET /api/analytics/team-performance
router.get("/analytics/team-performance", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const users = await db.select({ id: usersTable.id, name: usersTable.name }).from(usersTable).where(eq(usersTable.isActive, true));

    const data = await Promise.all(users.map(async (user) => {
      const [[{ leadsAssigned }], [{ leadsWon }], [{ tasksCompleted }]] = await Promise.all([
        db.select({ leadsAssigned: count() }).from(leadsTable).where(eq(leadsTable.assignedTo, user.id)),
        db.select({ leadsWon: count() }).from(leadsTable).where(and(eq(leadsTable.assignedTo, user.id), eq(leadsTable.status, "won"))),
        db.select({ tasksCompleted: count() }).from(tasksTable).where(and(eq(tasksTable.assignedTo, user.id), eq(tasksTable.status, "completed"))),
      ]);

      const conversionRate = leadsAssigned > 0 ? Math.round((leadsWon / leadsAssigned) * 100 * 10) / 10 : 0;
      return { userId: user.id, userName: user.name, leadsAssigned, leadsWon, tasksCompleted, conversionRate };
    }));

    return res.json(data);
  } catch (err) {
    req.log.error(err, "team performance error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

// GET /api/analytics/customer-by-industry
router.get("/analytics/customer-by-industry", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const rows = await db.select({
      status: customersTable.industry,
      count: count(),
    }).from(customersTable).groupBy(customersTable.industry).orderBy(count());

    const data = rows.map(r => ({
      status: r.status ?? "Unknown",
      count: r.count,
      label: r.status ?? "Unknown",
    }));

    return res.json(data);
  } catch (err) {
    req.log.error(err, "customers by industry error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
