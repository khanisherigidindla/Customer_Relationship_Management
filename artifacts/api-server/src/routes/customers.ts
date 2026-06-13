import { Router } from "express";
import { db, customersTable, usersTable } from "@workspace/db";
import { eq, ilike, and, SQL, count } from "drizzle-orm";
import { requireAuth, type AuthenticatedRequest } from "../middlewares/auth";
import { logActivity } from "../lib/activityHelper";

const router = Router();

async function enrichCustomer(customer: Record<string, unknown>) {
  const result: Record<string, unknown> = { ...customer };
  result.revenue = customer.revenue != null ? parseFloat(customer.revenue as string) : null;
  if (customer.assignedManager) {
    const [u] = await db.select({ id: usersTable.id, name: usersTable.name, email: usersTable.email, role: usersTable.role, avatar: usersTable.avatar, phone: usersTable.phone, isActive: usersTable.isActive, createdAt: usersTable.createdAt, updatedAt: usersTable.updatedAt }).from(usersTable).where(eq(usersTable.id, customer.assignedManager as number)).limit(1);
    result.assignedManagerUser = u ?? null;
  } else {
    result.assignedManagerUser = null;
  }
  return result;
}

// GET /api/customers
router.get("/customers", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const query = req.query as Record<string, string | string[]>;
    const { search, industry, assignedManager, page = "1", limit = "20" } = query;
    const pageNum = Math.max(1, parseInt(Array.isArray(page) ? page[0] : (page as string)));
    const limitNum = Math.min(100, Math.max(1, parseInt(Array.isArray(limit) ? limit[0] : (limit as string))));
    const offset = (pageNum - 1) * limitNum;
    const searchStr = Array.isArray(search) ? search[0] : (search as string);
    const industryStr = Array.isArray(industry) ? industry[0] : (industry as string);
    const assignedManagerStr = Array.isArray(assignedManager) ? assignedManager[0] : (assignedManager as string);

    const conditions: SQL[] = [];
    if (searchStr) conditions.push(ilike(customersTable.customerName, `%${searchStr}%`));
    if (industryStr) conditions.push(eq(customersTable.industry, industryStr));
    if (assignedManagerStr) conditions.push(eq(customersTable.assignedManager, parseInt(assignedManagerStr)));

    const where = conditions.length > 0 ? and(...conditions) : undefined;
    const [{ total }] = await db.select({ total: count() }).from(customersTable).where(where);
    const rows = await db.select().from(customersTable).where(where).limit(limitNum).offset(offset).orderBy(customersTable.createdAt);
    const data = await Promise.all(rows.map(r => enrichCustomer(r as unknown as Record<string, unknown>)));

    return res.json({ data, total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) });
  } catch (err) {
    req.log.error(err, "list customers error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

// POST /api/customers
router.post("/customers", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const { customerName, company, email, phone, address, industry, notes, revenue, assignedManager } = req.body;
    if (!customerName) return res.status(400).json({ message: "Customer name is required" });

    const [customer] = await db.insert(customersTable).values({
      customerName, company: company ?? null, email: email ?? null, phone: phone ?? null,
      address: address ?? null, industry: industry ?? null, notes: notes ?? null,
      revenue: revenue != null ? String(revenue) : null,
      assignedManager: assignedManager ?? null,
    }).returning();

    await logActivity(req.userId!, "create", "customer", `Created customer ${customerName}`, customer.id);
    return res.status(201).json(await enrichCustomer(customer as unknown as Record<string, unknown>));
  } catch (err) {
    req.log.error(err, "create customer error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

// GET /api/customers/:id
router.get("/customers/:id", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const [customer] = await db.select().from(customersTable).where(eq(customersTable.id, id)).limit(1);
    if (!customer) return res.status(404).json({ message: "Customer not found" });
    return res.json(await enrichCustomer(customer as unknown as Record<string, unknown>));
  } catch (err) {
    req.log.error(err, "get customer error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

// PUT /api/customers/:id
router.put("/customers/:id", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const { customerName, company, email, phone, address, industry, notes, revenue, assignedManager } = req.body;

    const updates: Record<string, unknown> = {};
    if (customerName !== undefined) updates.customerName = customerName;
    if (company !== undefined) updates.company = company;
    if (email !== undefined) updates.email = email;
    if (phone !== undefined) updates.phone = phone;
    if (address !== undefined) updates.address = address;
    if (industry !== undefined) updates.industry = industry;
    if (notes !== undefined) updates.notes = notes;
    if (revenue !== undefined) updates.revenue = revenue != null ? String(revenue) : null;
    if (assignedManager !== undefined) updates.assignedManager = assignedManager;

    const [updated] = await db.update(customersTable).set(updates).where(eq(customersTable.id, id)).returning();
    if (!updated) return res.status(404).json({ message: "Customer not found" });

    await logActivity(req.userId!, "update", "customer", `Updated customer ${updated.customerName}`, id);
    return res.json(await enrichCustomer(updated as unknown as Record<string, unknown>));
  } catch (err) {
    req.log.error(err, "update customer error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

// DELETE /api/customers/:id
router.delete("/customers/:id", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const [deleted] = await db.delete(customersTable).where(eq(customersTable.id, id)).returning({ name: customersTable.customerName });
    if (!deleted) return res.status(404).json({ message: "Customer not found" });
    await logActivity(req.userId!, "delete", "customer", `Deleted customer ${deleted.name}`, id);
    return res.json({ message: "Customer deleted" });
  } catch (err) {
    req.log.error(err, "delete customer error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

// POST /api/customers/:id/notes
router.post("/customers/:id/notes", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const { note } = req.body;
    if (!note) return res.status(400).json({ message: "Note content required" });

    const [existing] = await db.select().from(customersTable).where(eq(customersTable.id, id)).limit(1);
    if (!existing) return res.status(404).json({ message: "Customer not found" });

    const newNotes = existing.notes ? `${existing.notes}\n\n${note}` : note;
    const [updated] = await db.update(customersTable).set({ notes: newNotes }).where(eq(customersTable.id, id)).returning();

    await logActivity(req.userId!, "note", "customer", `Added note to customer ${existing.customerName}`, id);
    return res.status(201).json(await enrichCustomer(updated as unknown as Record<string, unknown>));
  } catch (err) {
    req.log.error(err, "add note error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
