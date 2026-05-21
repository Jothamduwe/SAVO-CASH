import { Router } from "express";
import { cancelPendingLoan, createLoan, listLoans, updateLoanStatus } from "../controllers/loan.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/rbac.middleware";

const router = Router();
router.get("/", requireAuth, listLoans);
router.post("/", requireAuth, createLoan);
router.patch("/:id/status", requireAuth, requireRole("ADMIN", "LOAN_OFFICER"), updateLoanStatus);
router.patch("/:id/cancel", requireAuth, requireRole("BORROWER"), cancelPendingLoan);

export default router;
