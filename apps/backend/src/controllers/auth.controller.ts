import bcrypt from "bcrypt";
import { Request, Response } from "express";
import { prisma } from "../config/prisma";
import { AuthRequest } from "../middleware/auth.middleware";
import { signToken } from "../utils/jwt";

const serializeUser = (user: any) => ({
  id: user.id,
  fullName: user.fullName,
  email: user.email,
  phone: user.phone,
  role: user.role,
  trustScore: user.trustScore,
  avatarUrl: user.avatarUrl,
  isFrozen: user.isFrozen,
});

const roleHome: Record<string, string> = {
  ADMIN: "/dashboard",
  LOAN_OFFICER: "/dashboard",
  BORROWER: "/dashboard",
};

export const register = async (req: Request, res: Response) => {
  try {
    const { fullName, email, phone, nationalId, gender, address, employmentStatus, incomeLevel, password, role = "BORROWER" } = req.body;
    if (!fullName || !password || (!email && !phone)) {
      return res.status(400).json({ message: "Full name, password and email or phone are required" });
    }

    const existing = await prisma.user.findFirst({ where: { OR: [{ email }, { phone }, { nationalId }] } });
    if (existing) return res.status(409).json({ message: "User already exists" });

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: {
        fullName,
        email: email || `${phone}@savocash.local`,
        phone,
        nationalId,
        gender,
        physicalAddress: address,
        employmentStatus,
        incomeLevel,
        passwordHash,
        role,
        isPhoneVerified: Boolean(phone),
      },
    });

    await prisma.activityLog.create({ data: { userId: user.id, activity: "USER_REGISTERED", entityType: "USER", entityId: user.id } });

    const token = signToken({ id: user.id, role: user.role, email: user.email });
    res.status(201).json({ token, user: serializeUser(user), roleHome: roleHome[user.role] || "/dashboard" });
  } catch {
    res.status(503).json({ message: "Database unavailable. Check DATABASE_URL and PostgreSQL credentials." });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { identifier, email, phone, password } = req.body;
    const loginKey = (identifier || email || phone || "").toString().trim();
    if (!loginKey || !password) return res.status(400).json({ message: "Identifier and password are required" });

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: loginKey.toLowerCase() }, { phone: loginKey }],
      },
    });

    if (!user) return res.status(401).json({ message: "Invalid credentials" });
    if (user.isFrozen) return res.status(403).json({ message: "Account is temporarily frozen" });

    const ok = await bcrypt.compare(password, user.passwordHash);

    if (!ok) {
      await prisma.user.update({ where: { id: user.id }, data: { failedLoginAttempts: { increment: 1 } } });
      await prisma.auditLog.create({
        data: {
          userId: user.id,
          action: "FAILED_LOGIN",
          ipAddress: req.ip,
          metadata: { loginKey },
        },
      });
      return res.status(401).json({ message: "Invalid credentials" });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date(), failedLoginAttempts: 0 },
    });

    await prisma.activityLog.create({
      data: {
        userId: user.id,
        activity: "LOGIN_SUCCESS",
        entityType: "SESSION",
        metadata: { loginKey },
      },
    });

    const token = signToken({ id: user.id, role: user.role, email: user.email });
    res.json({ token, user: serializeUser(user), roleHome: roleHome[user.role] || "/dashboard" });
  } catch {
    res.status(503).json({ message: "Database unavailable. Check DATABASE_URL and PostgreSQL credentials." });
  }
};

export const me = async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
    if (!user) return res.status(401).json({ message: "Session expired" });
    res.json({ user: serializeUser(user), roleHome: roleHome[user.role] || "/dashboard" });
  } catch {
    res.status(503).json({ message: "Database unavailable. Check DATABASE_URL and PostgreSQL credentials." });
  }
};

export const forgotPassword = async (req: Request, res: Response) => {
  res.json({ message: `Password reset workflow queued for ${req.body.email || req.body.phone}` });
};
