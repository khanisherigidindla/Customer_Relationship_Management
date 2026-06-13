import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User, ActivityLog } from "../lib/mongodb";
import { generateTokens, requireAuth, type AuthenticatedRequest } from "../middlewares/auth";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET ?? process.env.SESSION_SECRET ?? "nexuscrm-secret-key";

// Safe user object for responses
function getSafeUser(user: any) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    phone: user.phone,
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

// POST /api/auth/register
router.post("/auth/register", async (req, res) => {
  try {
    const { name, email, password, role = "sales_executive", phone } = req.body;
    
    req.log.info({ email, name }, "📝 Registration attempt");
    
    if (!name || !email || !password) {
      req.log.warn({ name, email }, "❌ Missing required fields");
      return res.status(400).json({ message: "Name, email, and password are required" });
    }
    if (password.length < 8) {
      req.log.warn({ email }, "❌ Password too short");
      return res.status(400).json({ message: "Password must be at least 8 characters" });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      req.log.warn({ email }, "❌ Email already registered");
      return res.status(409).json({ message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    req.log.debug({ email }, "🔐 Password hashed successfully");
    
    const user = new User({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: role || "sales_executive",
      phone: phone || null,
      isActive: true,
    });

    await user.save();
    req.log.info({ userId: user._id, email }, "✅ User saved to MongoDB");

    const { accessToken, refreshToken } = generateTokens(user._id.toString(), user.role);
    
    // Log activity
    await ActivityLog.create({
      userId: user._id,
      action: "register",
      entityType: "user",
      description: `${name} registered`,
    });
    req.log.info({ userId: user._id }, "✅ Registration activity logged");

    const safeUser = getSafeUser(user);
    req.log.info({ userId: user._id, email }, "✅ Registration successful");
    return res.status(201).json({ accessToken, refreshToken, user: safeUser });
  } catch (err) {
    req.log.error(err, "❌ Register error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

// POST /api/auth/login
router.post("/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    
    req.log.info({ email }, "🔑 Login attempt");
    
    if (!email || !password) {
      req.log.warn({ email }, "❌ Missing email or password");
      return res.status(400).json({ message: "Email and password are required" });
    }

    // Check if admin credentials match
    const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin12@gmail.com";
    const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin@123";
    
    if (email.toLowerCase() === ADMIN_EMAIL.toLowerCase() && password === ADMIN_PASSWORD) {
      req.log.info({ email }, "🔑 Admin login attempt - checking/creating admin user");
      
      // Find or create admin user
      let adminUser = await User.findOne({ email: ADMIN_EMAIL.toLowerCase(), role: "admin" });
      
      if (!adminUser) {
        req.log.info({ email }, "👤 Creating default admin user");
        const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);
        adminUser = new User({
          name: "Administrator",
          email: ADMIN_EMAIL.toLowerCase(),
          password: hashedPassword,
          role: "admin",
          isActive: true,
        });
        await adminUser.save();
        req.log.info({ adminId: adminUser._id }, "✅ Admin user created");
      }
      
      const { accessToken, refreshToken } = generateTokens(adminUser._id.toString(), "admin");
      
      // Log admin activity
      await ActivityLog.create({
        userId: adminUser._id,
        action: "admin_login",
        entityType: "user",
        description: "Admin logged in",
      });
      
      const safeUser = getSafeUser(adminUser);
      req.log.info({ adminId: adminUser._id, email }, "✅ Admin login successful");
      return res.json({ accessToken, refreshToken, user: safeUser });
    }

    // Regular user login
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      req.log.warn({ email }, "❌ User not found in MongoDB");
      return res.status(401).json({ message: "Invalid credentials" });
    }
    
    if (!user.isActive) {
      req.log.warn({ email, userId: user._id }, "❌ User is inactive");
      return res.status(401).json({ message: "Invalid credentials" });
    }
    
    req.log.debug({ email, userId: user._id }, "✅ User found in MongoDB");

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      req.log.warn({ email, userId: user._id }, "❌ Password mismatch");
      return res.status(401).json({ message: "Invalid credentials" });
    }
    
    req.log.debug({ email, userId: user._id }, "✅ Password verified");

    const { accessToken, refreshToken } = generateTokens(user._id.toString(), user.role);
    
    // Log activity
    await ActivityLog.create({
      userId: user._id,
      action: "login",
      entityType: "user",
      description: `${user.name} logged in`,
    });
    req.log.info({ userId: user._id, email }, "✅ Login activity logged");

    const safeUser = getSafeUser(user);
    req.log.info({ userId: user._id, email, name: user.name }, "✅ Login successful");
    return res.json({ accessToken, refreshToken, user: safeUser });
  } catch (err) {
    req.log.error(err, "❌ Login error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

// POST /api/auth/logout
router.post("/auth/logout", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.userId;
    const user = await User.findById(userId);
    
    if (user) {
      await ActivityLog.create({
        userId: user._id,
        action: "logout",
        entityType: "user",
        description: "User logged out",
      });
    }
    
    return res.json({ message: "Logged out" });
  } catch (err) {
    req.log.error(err, "logout error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

// POST /api/auth/refresh-token
router.post("/auth/refresh-token", async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ message: "Refresh token required" });

    const payload = jwt.verify(refreshToken, JWT_SECRET) as { userId: string; role: string; type: string };
    if (payload.type !== "refresh") return res.status(401).json({ message: "Invalid token type" });

    const user = await User.findById(payload.userId);
    if (!user || !user.isActive) return res.status(401).json({ message: "User not found" });

    const tokens = generateTokens(user._id.toString(), user.role);
    return res.json({ ...tokens, user: getSafeUser(user) });
  } catch {
    return res.status(401).json({ message: "Invalid or expired refresh token" });
  }
});

// POST /api/auth/forgot-password
router.post("/auth/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email required" });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.json({ message: "If that email exists, a reset link has been sent" });

    const token = jwt.sign({ userId: user._id.toString() }, JWT_SECRET, { expiresIn: "1h" });
    const expires = new Date(Date.now() + 3600000);

    user.resetPasswordToken = token;
    user.resetPasswordExpires = expires;
    await user.save();

    // In production, send email. For now, return token in response for testing.
    return res.json({ message: "Password reset token generated", token });
  } catch (err) {
    req.log.error(err, "forgot password error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

// POST /api/auth/reset-password
router.post("/auth/reset-password", async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) return res.status(400).json({ message: "Token and password required" });
    if (password.length < 8) return res.status(400).json({ message: "Password must be at least 8 characters" });

    let payload: { userId: string };
    try {
      payload = jwt.verify(token, JWT_SECRET) as { userId: string };
    } catch {
      return res.status(400).json({ message: "Invalid or expired reset token" });
    }

    const user = await User.findById(payload.userId);
    if (!user || user.resetPasswordToken !== token) {
      return res.status(400).json({ message: "Invalid reset token" });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    user.password = hashedPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    return res.json({ message: "Password reset successfully" });
  } catch (err) {
    req.log.error(err, "reset password error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

// GET /api/auth/me
router.get("/auth/me", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: "User not found" });
    return res.json(getSafeUser(user));
  } catch (err) {
    req.log.error(err, "get me error");
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
