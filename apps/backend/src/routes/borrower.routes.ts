import { Router } from "express";
import { freezeBorrower, getBorrowerProfile, listBorrowers } from "../controllers/borrower.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/rbac.middleware";

const router = Router();
router.get("/", requireAuth, requireRole("ADMIN", "LOAN_OFFICER"), listBorrowers);
router.get("/:id", requireAuth, requireRole("ADMIN", "LOAN_OFFICER"), getBorrowerProfile);
router.patch("/:id/freeze", requireAuth, requireRole("ADMIN"), freezeBorrower);

export default router;
