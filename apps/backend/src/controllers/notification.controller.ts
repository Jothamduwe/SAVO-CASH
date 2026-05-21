import { Response } from "express";
import { prisma } from "../config/prisma";
import { emitRealtimeEvent } from "../config/socket";
import { AuthRequest } from "../middleware/auth.middleware";

export const createNotification = async (req: AuthRequest, res: Response) => {
  const { userIds, title, message, type = "ANNOUNCEMENT", channel = "IN_APP", scheduledFor } = req.body;
  const payload = userIds.map((id: string) => ({ userId: id, title, message, type, channel, scheduledFor: scheduledFor ? new Date(scheduledFor) : null, deliveredAt: new Date(), status: "DELIVERED" }));
  await prisma.notification.createMany({ data: payload });
  emitRealtimeEvent("notification:created", { count: payload.length, title, at: new Date().toISOString() });
  res.status(201).json({ created: payload.length });
};

export const listNotifications = async (req: AuthRequest, res: Response) => {
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 20);
  const filter = req.query.filter as string | undefined;
  const where: any = req.user!.role === "ADMIN" ? {} : { userId: req.user!.id };
  if (filter === "unread") where.isRead = false;
  if (filter === "read") where.isRead = true;
  const [data, total] = await Promise.all([
    prisma.notification.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * limit, take: limit }),
    prisma.notification.count({ where }),
  ]);
  res.json({ data, total, page, limit });
};

export const getNotificationById = async (req: AuthRequest, res: Response) => {
  const where: any = { id: req.params.id };
  if (req.user!.role !== "ADMIN") where.userId = req.user!.id;
  const data = await prisma.notification.findFirst({ where });
  if (!data) return res.status(404).json({ message: "Notification not found" });
  res.json(data);
};

export const markRead = async (req: AuthRequest, res: Response) => {
  const data = await prisma.notification.update({ where: { id: req.params.id }, data: { isRead: true } });
  emitRealtimeEvent("notification:read", { id: data.id, at: new Date().toISOString() });
  res.json(data);
};

export const deleteNotification = async (req: AuthRequest, res: Response) => {
  const existing = await prisma.notification.findFirst({ where: { id: req.params.id, ...(req.user!.role === "ADMIN" ? {} : { userId: req.user!.id }) } });
  if (!existing) return res.status(404).json({ message: "Notification not found" });
  await prisma.notification.delete({ where: { id: req.params.id } });
  emitRealtimeEvent("notification:deleted", { id: req.params.id, at: new Date().toISOString() });
  res.json({ ok: true });
};
