import { Router } from "express";
import { db, activityLogsTable, usersTable } from "@workspace/db";
import { eq, ilike, and, SQL, count } from "drizzle-orm";
import { requireAuth, type AuthenticatedRequest } from "../middlewares/auth";

const router = Router();

// GET /api/activity

router.get("/activity", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const { search, entityType, userId, page = "1", limit = "30" } = req.query as Record<string, string>;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, parseInt(limit));
    const offset = (pageNum - 1) * limitNum;

    const conditions: SQL[] = [];
    if (search) conditions.push(ilike(activityLogsTable.description, `%${search}%`));
    if (entityType) conditions.push(eq(activityLogsTable.entityType, entityType));
    if (userId) conditions.push(eq(activityLogsTable.userId, parseInt(userId)));

    const where = conditions.length > 0 ? and(...conditions) : undefined;
    const [{ total }] = await db.select({ total: count() }).from(activityLogsTable).where(where);
    const logs = await db.select().from(activityLogsTable).where(where).limit(limitNum).offset(offset).orderBy(activityLogsTable.createdAt);
    
    const data = await Promise.all(logs.map(async (log) => {
      let user = null;
      if (log.userId) {
        const [u] = await db.select({ id: usersTable.id, name: usersTable.name, email: usersTable.email, role: usersTable.role, avatar: usersTable.avatar, phone: usersTable.phone, isActive: usersTable.isActive, createdAt: usersTable.createdAt, updatedAt: usersTable.updatedAt }).from(usersTable).where(eq(usersTable.id, log.userId)).limit(1);
        user = u ?? null;
      }

      return { ...log, user };
    }));
    return res.json({ data, total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) });
  } catch (err) {
    req.log.error(err, "list activity error");
    return res.status(500).json({ message: "Internal server error" });
  }
});


export default router;