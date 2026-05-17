import { Router } from "express";
import { createNotification, listNotifications, markRead } from "../controllers/notification.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/rbac.middleware";

const router = Router();
router.get("/", requireAuth, listNotifications);
router.post("/", requireAuth, requireRole("ADMIN", "LOAN_OFFICER"), createNotification);
router.patch("/:id/read", requireAuth, markRead);

export default router;
