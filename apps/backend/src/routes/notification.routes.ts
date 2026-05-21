import { Router } from "express";
import { createNotification, deleteNotification, getNotificationById, listNotifications, markRead } from "../controllers/notification.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/rbac.middleware";

const router = Router();
router.get("/", requireAuth, listNotifications);
router.get("/:id", requireAuth, getNotificationById);
router.post("/", requireAuth, requireRole("ADMIN", "LOAN_OFFICER"), createNotification);
router.patch("/:id/read", requireAuth, markRead);
router.delete("/:id", requireAuth, deleteNotification);

export default router;
