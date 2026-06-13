import { Router } from "express";
import bcrypt from "bcryptjs";
import { db, usersTable } from "@workspace/db";
import { eq, ilike, and, SQL, count } from "drizzle-orm";
import { requireAuth, requireRole, type AuthenticatedRequest } from "../middlewares/auth";
import { logActivity } from "../lib/activityHelper";

const router = Router();

const SAFE_FIELDS = {
  id: usersTable.id,
  name: usersTable.name,
  email: usersTable.email,
  role: usersTable.role,
  avatar: usersTable.avatar,
  phone: usersTable.phone,
  isActive: usersTable.isActive,
  createdAt: usersTable.createdAt,
  updatedAt: usersTable.updatedAt,
};

// GET /api/users
router.get("/users", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const query = req.query as Record<string, string | string[]>;
    const { search, role, page = "1", limit = "20" } = query;
    const pageNum = Math.max(1, parseInt(Array.isArray(page) ? page[0] : (page as string)));
    const limitNum = Math.min(100, Math.max(1, parseInt(Array.isArray(limit) ? limit[0] : (limit as string))));
    const offset = (pageNum - 1) * limitNum;
    const searchStr = Array.isArray(search) ? search[0] : (search as string);
    const roleStr = Array.isArray(role) ? role[0] : (role as string);

    const conditions: SQL[] = [];
    if (searchStr) conditions.push(ilike(usersTable.name, `%${searchStr}%`));
    if (roleStr) conditions.push(eq(usersTable.role, roleStr));

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const [{ total }] = await db.select({ total: count() }).from(usersTable).where(where);
    const data = await db.select(SAFE_FIELDS).from(usersTable).where(where).limit(limitNum).offset(offset).orderBy(usersTable.createdAt);

    return res.json({ data, total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) });
  } catch (err) {
    req.log.error(err, "list users error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

// GET /api/users/:id
router.get("/users/:id", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const [user] = await db.select(SAFE_FIELDS).from(usersTable).where(eq(usersTable.id, id)).limit(1);
    if (!user) return res.status(404).json({ message: "User not found" });
    return res.json(user);
  } catch (err) {
    req.log.error(err, "get user error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

// PUT /api/users/:id
router.put("/users/:id", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const { name, email, role, phone, avatar, isActive, password } = req.body;

    const updates: Record<string, unknown> = {};
    if (name !== undefined) updates.name = name;
    if (email !== undefined) updates.email = email;
    if (role !== undefined) updates.role = role;
    if (phone !== undefined) updates.phone = phone;
    if (avatar !== undefined) updates.avatar = avatar;
    if (isActive !== undefined) updates.isActive = isActive;
    if (password) updates.password = await bcrypt.hash(password, 12);

    const [updated] = await db.update(usersTable).set(updates).where(eq(usersTable.id, id)).returning();
    if (!updated) return res.status(404).json({ message: "User not found" });

    await logActivity(req.userId!, "update", "user", `Updated user ${updated.name}`, id);

    const safeUser = { id: updated.id, name: updated.name, email: updated.email, role: updated.role, avatar: updated.avatar, phone: updated.phone, isActive: updated.isActive, createdAt: updated.createdAt, updatedAt: updated.updatedAt };
    return res.json(safeUser);
  } catch (err) {
    req.log.error(err, "update user error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

// DELETE /api/users/:id
router.delete("/users/:id", requireAuth, requireRole("admin"), async (req: AuthenticatedRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const [deleted] = await db.delete(usersTable).where(eq(usersTable.id, id)).returning({ name: usersTable.name });
    if (!deleted) return res.status(404).json({ message: "User not found" });
    await logActivity(req.userId!, "delete", "user", `Deleted user ${deleted.name}`, id);
    return res.json({ message: "User deleted" });
  } catch (err) {
    req.log.error(err, "delete user error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
