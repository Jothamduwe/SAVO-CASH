import { Response } from "express";
import { prisma } from "../config/prisma";
import { AuthRequest } from "../middleware/auth.middleware";

export const createNotification = async (req: AuthRequest, res: Response) => {
  const { userIds, title, message, type = "ANNOUNCEMENT", channel = "IN_APP" } = req.body;
  const payload = userIds.map((id: string) => ({ userId: id, title, message, type, channel, deliveredAt: new Date() }));
  await prisma.notification.createMany({ data: payload });
  res.status(201).json({ created: payload.length });
};

export const listNotifications = async (req: AuthRequest, res: Response) => {
  const where = req.user!.role === "ADMIN" ? {} : { userId: req.user!.id };
  const data = await prisma.notification.findMany({ where, orderBy: { createdAt: "desc" } });
  res.json(data);
};

export const markRead = async (req: AuthRequest, res: Response) => {
  const data = await prisma.notification.update({ where: { id: req.params.id }, data: { isRead: true } });
  res.json(data);
};
