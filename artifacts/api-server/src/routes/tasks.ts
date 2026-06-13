import { Router } from "express";
import { db, tasksTable, usersTable } from "@workspace/db";
import { eq, ilike, and, SQL, count } from "drizzle-orm";
import { requireAuth, type AuthenticatedRequest } from "../middlewares/auth";
import { logActivity, createNotification } from "../lib/activityHelper";

const router = Router();

async function enrichTask(task: Record<string, unknown>) {
  const result: Record<string, unknown> = { ...task };
  if (task.assignedTo) {
    const [u] = await db.select({ id: usersTable.id, name: usersTable.name, email: usersTable.email, role: usersTable.role, avatar: usersTable.avatar, phone: usersTable.phone, isActive: usersTable.isActive, createdAt: usersTable.createdAt, updatedAt: usersTable.updatedAt }).from(usersTable).where(eq(usersTable.id, task.assignedTo as number)).limit(1);
    result.assignedUser = u ?? null;
  } else {
    result.assignedUser = null;
  }
  return result;
}

// GET /api/tasks
router.get("/tasks", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const query = req.query as Record<string, string | string[]>;
    const { search, status, assignedTo, priority, page = "1", limit = "50" } = query;
    const pageNum = Math.max(1, parseInt(Array.isArray(page) ? page[0] : (page as string)));
    const limitNum = Math.min(200, Math.max(1, parseInt(Array.isArray(limit) ? limit[0] : (limit as string))));
    const offset = (pageNum - 1) * limitNum;
    const searchStr = Array.isArray(search) ? search[0] : (search as string);
    const statusStr = Array.isArray(status) ? status[0] : (status as string);
    const assignedToStr = Array.isArray(assignedTo) ? assignedTo[0] : (assignedTo as string);
    const priorityStr = Array.isArray(priority) ? priority[0] : (priority as string);

    const conditions: SQL[] = [];
    if (searchStr) conditions.push(ilike(tasksTable.title, `%${searchStr}%`));
    if (statusStr) conditions.push(eq(tasksTable.status, statusStr));
    if (assignedToStr) conditions.push(eq(tasksTable.assignedTo, parseInt(assignedToStr)));
    if (priorityStr) conditions.push(eq(tasksTable.priority, priorityStr));

    const where = conditions.length > 0 ? and(...conditions) : undefined;
    const [{ total }] = await db.select({ total: count() }).from(tasksTable).where(where);
    const rows = await db.select().from(tasksTable).where(where).limit(limitNum).offset(offset).orderBy(tasksTable.createdAt);
    const data = await Promise.all(rows.map(r => enrichTask(r as unknown as Record<string, unknown>)));

    return res.json({ data, total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) });
  } catch (err) {
    req.log.error(err, "list tasks error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

// POST /api/tasks
router.post("/tasks", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const { title, description, status = "pending", priority = "medium", dueDate, assignedTo, relatedLeadId, relatedCustomerId } = req.body;
    if (!title) return res.status(400).json({ message: "Title is required" });

    const [task] = await db.insert(tasksTable).values({
      title, description: description ?? null, status, priority,
      dueDate: dueDate ? new Date(dueDate) : null,
      assignedTo: assignedTo ?? null,
      createdBy: req.userId!,
      relatedLeadId: relatedLeadId ?? null,
      relatedCustomerId: relatedCustomerId ?? null,
    }).returning();

    await logActivity(req.userId!, "create", "task", `Created task: ${title}`, task.id);

    if (assignedTo && assignedTo !== req.userId) {
      await createNotification(assignedTo, "Task Assigned", `You have been assigned task: ${title}`, "task_assigned", "task", task.id);
    }

    return res.status(201).json(await enrichTask(task as unknown as Record<string, unknown>));
  } catch (err) {
    req.log.error(err, "create task error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

// GET /api/tasks/:id
router.get("/tasks/:id", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const [task] = await db.select().from(tasksTable).where(eq(tasksTable.id, id)).limit(1);
    if (!task) return res.status(404).json({ message: "Task not found" });
    return res.json(await enrichTask(task as unknown as Record<string, unknown>));
  } catch (err) {
    req.log.error(err, "get task error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

// PUT /api/tasks/:id
router.put("/tasks/:id", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const { title, description, status, priority, dueDate, assignedTo, relatedLeadId, relatedCustomerId } = req.body;

    const updates: Record<string, unknown> = {};
    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (status !== undefined) updates.status = status;
    if (priority !== undefined) updates.priority = priority;
    if (dueDate !== undefined) updates.dueDate = dueDate ? new Date(dueDate) : null;
    if (assignedTo !== undefined) updates.assignedTo = assignedTo;
    if (relatedLeadId !== undefined) updates.relatedLeadId = relatedLeadId;
    if (relatedCustomerId !== undefined) updates.relatedCustomerId = relatedCustomerId;

    const [updated] = await db.update(tasksTable).set(updates).where(eq(tasksTable.id, id)).returning();
    if (!updated) return res.status(404).json({ message: "Task not found" });

    await logActivity(req.userId!, "update", "task", `Updated task: ${updated.title}`, id);

    if (assignedTo && assignedTo !== req.userId) {
      await createNotification(assignedTo, "Task Assigned", `You have been assigned task: ${updated.title}`, "task_assigned", "task", id);
    }

    return res.json(await enrichTask(updated as unknown as Record<string, unknown>));
  } catch (err) {
    req.log.error(err, "update task error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

// DELETE /api/tasks/:id
router.delete("/tasks/:id", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const [deleted] = await db.delete(tasksTable).where(eq(tasksTable.id, id)).returning({ title: tasksTable.title });
    if (!deleted) return res.status(404).json({ message: "Task not found" });
    await logActivity(req.userId!, "delete", "task", `Deleted task: ${deleted.title}`, id);
    return res.json({ message: "Task deleted" });
  } catch (err) {
    req.log.error(err, "delete task error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
