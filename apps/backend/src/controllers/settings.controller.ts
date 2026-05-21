import { Response } from "express";
import { prisma } from "../config/prisma";
import { AuthRequest } from "../middleware/auth.middleware";

const DEFAULT_SETTINGS = {
  interestRateBase: 15,
  overduePenaltyRate: 2,
  graceDays: 3,
  remindersEnabled: true,
  darkModeDefault: true,
  languageDefault: "en",
  notificationTemplates: {
    approval: "Your loan has been approved.",
    rejection: "Your loan request was not approved.",
    reminder: "Your repayment is due soon.",
  },
};

export const getSettings = async (req: AuthRequest, res: Response) => {
  if (req.user!.role === "ADMIN") {
    const latest = await prisma.auditLog.findFirst({ where: { action: "SETTINGS_UPDATED" }, orderBy: { createdAt: "desc" } });
    return res.json(latest?.metadata || DEFAULT_SETTINGS);
  }

  const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
  res.json({
    fullName: user?.fullName,
    email: user?.email,
    phone: user?.phone,
    notificationPreferences: { inApp: true, sms: true, email: Boolean(user?.email) },
    darkMode: true,
    language: "en",
  });
};

export const updateSettings = async (req: AuthRequest, res: Response) => {
  if (req.user!.role === "ADMIN") {
    const payload = req.body || {};
    await prisma.auditLog.create({
      data: {
        userId: req.user!.id,
        action: "SETTINGS_UPDATED",
        metadata: payload,
        ipAddress: req.ip,
      },
    });
    return res.json({ ok: true });
  }

  const { fullName, email, phone } = req.body;
  const user = await prisma.user.update({ where: { id: req.user!.id }, data: { fullName, email, phone } });
  res.json({ id: user.id, fullName: user.fullName, email: user.email, phone: user.phone });
};
