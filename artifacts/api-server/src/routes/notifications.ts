import { Router } from "express";
import { db, notificationsTable } from "@workspace/db";
import { eq, and, count } from "drizzle-orm";
import { requireAuth, type AuthenticatedRequest } from "../middlewares/auth";

const router = Router();

// GET /api/notifications
router.get("/notifications", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const query = req.query as Record<string, string | string[]>;
    const { page = "1", limit = "20", unreadOnly } = query;
    const pageNum = Math.max(1, parseInt(Array.isArray(page) ? page[0] : (page as string)));
    const limitNum = Math.min(100, Math.max(1, parseInt(Array.isArray(limit) ? limit[0] : (limit as string))));
    const offset = (pageNum - 1) * limitNum;
    const unreadOnlyStr = Array.isArray(unreadOnly) ? unreadOnly[0] : (unreadOnly as string);

    const baseWhere = eq(notificationsTable.userId, req.userId!);
    const where = unreadOnlyStr === "true"
      ? and(baseWhere, eq(notificationsTable.isRead, false))
      : baseWhere;

    const [{ total }] = await db.select({ total: count() }).from(notificationsTable).where(where);
    const [{ unreadCount }] = await db.select({ unreadCount: count() }).from(notificationsTable).where(and(eq(notificationsTable.userId, req.userId!), eq(notificationsTable.isRead, false)));

    const data = await db.select().from(notificationsTable).where(where).limit(limitNum).offset(offset).orderBy(notificationsTable.createdAt);

    return res.json({ data, total, unreadCount, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) });
  } catch (err) {
    req.log.error(err, "list notifications error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

// PUT /api/notifications/:id/read
router.put("/notifications/:id/read", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const [updated] = await db.update(notificationsTable).set({ isRead: true })
      .where(and(eq(notificationsTable.id, id), eq(notificationsTable.userId, req.userId!))).returning();
    if (!updated) return res.status(404).json({ message: "Notification not found" });
    return res.json(updated);
  } catch (err) {
    req.log.error(err, "mark notification read error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

// PUT /api/notifications/read-all
router.put("/notifications/read-all", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    await db.update(notificationsTable).set({ isRead: true }).where(eq(notificationsTable.userId, req.userId!));
    return res.json({ message: "All notifications marked as read" });
  } catch (err) {
    req.log.error(err, "mark all notifications read error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

// DELETE /api/notifications/:id
router.delete("/notifications/:id", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const [deleted] = await db.delete(notificationsTable)
      .where(and(eq(notificationsTable.id, id), eq(notificationsTable.userId, req.userId!))).returning();
    if (!deleted) return res.status(404).json({ message: "Notification not found" });
    return res.json({ message: "Notification deleted" });
  } catch (err) {
    req.log.error(err, "delete notification error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
