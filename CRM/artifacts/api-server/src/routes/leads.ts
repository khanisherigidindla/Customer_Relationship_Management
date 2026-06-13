import { Router } from "express";
import { db, leadsTable, usersTable } from "@workspace/db";
import { eq, ilike, and, SQL, count, asc, desc } from "drizzle-orm";
import { requireAuth, type AuthenticatedRequest } from "../middlewares/auth";
import { logActivity, createNotification } from "../lib/activityHelper";

const router = Router();

async function enrichLead(lead: Record<string, unknown>) {
  const result: Record<string, unknown> = { ...lead };
  result.value = lead.value != null ? parseFloat(lead.value as string) : null;
  if (lead.assignedTo) {
    const [u] = await db.select({ id: usersTable.id, name: usersTable.name, email: usersTable.email, role: usersTable.role, avatar: usersTable.avatar, phone: usersTable.phone, isActive: usersTable.isActive, createdAt: usersTable.createdAt, updatedAt: usersTable.updatedAt }).from(usersTable).where(eq(usersTable.id, lead.assignedTo as number)).limit(1);
    result.assignedUser = u ?? null;
  } else {
    result.assignedUser = null;
  }
  if (lead.createdBy) {
    const [u] = await db.select({ id: usersTable.id, name: usersTable.name, email: usersTable.email, role: usersTable.role, avatar: usersTable.avatar, phone: usersTable.phone, isActive: usersTable.isActive, createdAt: usersTable.createdAt, updatedAt: usersTable.updatedAt }).from(usersTable).where(eq(usersTable.id, lead.createdBy as number)).limit(1);
    result.createdByUser = u ?? null;
  } else {
    result.createdByUser = null;
  }
  return result;
}

// GET /api/leads
router.get("/leads", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const query = req.query as Record<string, string | string[]>;
    const { search, status, source, assignedTo, page = "1", limit = "20", sortBy = "createdAt", sortOrder = "desc" } = query;
    const pageNum = Math.max(1, parseInt(Array.isArray(page) ? page[0] : (page as string)));
    const limitNum = Math.min(100, Math.max(1, parseInt(Array.isArray(limit) ? limit[0] : (limit as string))));
    const offset = (pageNum - 1) * limitNum;
    const searchStr = Array.isArray(search) ? search[0] : (search as string);
    const statusStr = Array.isArray(status) ? status[0] : (status as string);
    const sourceStr = Array.isArray(source) ? source[0] : (source as string);
    const assignedToStr = Array.isArray(assignedTo) ? assignedTo[0] : (assignedTo as string);
    const sortByStr = Array.isArray(sortBy) ? sortBy[0] : (sortBy as string);
    const sortOrderStr = Array.isArray(sortOrder) ? sortOrder[0] : (sortOrder as string);

    const conditions: SQL[] = [];
    if (searchStr) conditions.push(ilike(leadsTable.name, `%${searchStr}%`));
    if (statusStr) conditions.push(eq(leadsTable.status, statusStr));
    if (sourceStr) conditions.push(eq(leadsTable.source, sourceStr));
    if (assignedToStr) conditions.push(eq(leadsTable.assignedTo, parseInt(assignedToStr)));

    const where = conditions.length > 0 ? and(...conditions) : undefined;
    const [{ total }] = await db.select({ total: count() }).from(leadsTable).where(where);

    const allowedSorts: Record<string, any> = { createdAt: leadsTable.createdAt, name: leadsTable.name, updatedAt: leadsTable.updatedAt };
    const sortCol = allowedSorts[sortByStr] ?? leadsTable.createdAt;
    const orderFn = sortOrderStr === "asc" ? asc : desc;

    const rows = await db.select().from(leadsTable).where(where).limit(limitNum).offset(offset).orderBy(orderFn(sortCol));
    const data = await Promise.all(rows.map(enrichLead));

    return res.json({ data, total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) });
  } catch (err) {
    req.log.error(err, "list leads error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

// POST /api/leads
router.post("/leads", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const { name, email, phone, company, status = "new", source, notes, value, assignedTo } = req.body;
    if (!name) return res.status(400).json({ message: "Name is required" });

    const [lead] = await db.insert(leadsTable).values({
      name, email: email ?? null, phone: phone ?? null, company: company ?? null,
      status, source: source ?? null, notes: notes ?? null,
      value: value != null ? String(value) : null,
      assignedTo: assignedTo ?? null,
      createdBy: req.userId!,
    }).returning();

    await logActivity(req.userId!, "create", "lead", `Created lead ${name}`, lead.id);

    if (assignedTo && assignedTo !== req.userId) {
      await createNotification(assignedTo, "Lead Assigned", `You have been assigned lead: ${name}`, "lead_assigned", "lead", lead.id);
    }

    return res.status(201).json(await enrichLead(lead as unknown as Record<string, unknown>));
  } catch (err) {
    req.log.error(err, "create lead error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

// GET /api/leads/stats/by-status
router.get("/leads/stats/by-status", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const statuses = ["new", "contacted", "qualified", "proposal_sent", "negotiation", "won", "lost"];
    const result = await Promise.all(statuses.map(async (status) => {
      const [{ total }] = await db.select({ total: count() }).from(leadsTable).where(eq(leadsTable.status, status));
      return { status, count: total, label: status.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase()) };
    }));
    return res.json(result);
  } catch (err) {
    req.log.error(err, "lead stats error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

// GET /api/leads/:id
router.get("/leads/:id", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const [lead] = await db.select().from(leadsTable).where(eq(leadsTable.id, id)).limit(1);
    if (!lead) return res.status(404).json({ message: "Lead not found" });
    return res.json(await enrichLead(lead as unknown as Record<string, unknown>));
  } catch (err) {
    req.log.error(err, "get lead error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

// PUT /api/leads/:id
router.put("/leads/:id", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const { name, email, phone, company, status, source, notes, value, assignedTo } = req.body;

    const updates: Record<string, unknown> = {};
    if (name !== undefined) updates.name = name;
    if (email !== undefined) updates.email = email;
    if (phone !== undefined) updates.phone = phone;
    if (company !== undefined) updates.company = company;
    if (status !== undefined) updates.status = status;
    if (source !== undefined) updates.source = source;
    if (notes !== undefined) updates.notes = notes;
    if (value !== undefined) updates.value = value != null ? String(value) : null;
    if (assignedTo !== undefined) updates.assignedTo = assignedTo;

    const [updated] = await db.update(leadsTable).set(updates).where(eq(leadsTable.id, id)).returning();
    if (!updated) return res.status(404).json({ message: "Lead not found" });

    await logActivity(req.userId!, "update", "lead", `Updated lead ${updated.name}`, id);

    if (assignedTo && assignedTo !== req.userId) {
      await createNotification(assignedTo, "Lead Assigned", `You have been assigned lead: ${updated.name}`, "lead_assigned", "lead", id);
    }

    return res.json(await enrichLead(updated as unknown as Record<string, unknown>));
  } catch (err) {
    req.log.error(err, "update lead error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

// DELETE /api/leads/:id
router.delete("/leads/:id", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const [deleted] = await db.delete(leadsTable).where(eq(leadsTable.id, id)).returning({ name: leadsTable.name });
    if (!deleted) return res.status(404).json({ message: "Lead not found" });
    await logActivity(req.userId!, "delete", "lead", `Deleted lead ${deleted.name}`, id);
    return res.json({ message: "Lead deleted" });
  } catch (err) {
    req.log.error(err, "delete lead error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
