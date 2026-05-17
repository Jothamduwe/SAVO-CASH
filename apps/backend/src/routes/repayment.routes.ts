import { Router } from "express";
import { createRepayment, listRepayments } from "../controllers/repayment.controller";
import { requireAuth } from "../middleware/auth.middleware";

const router = Router();
router.get("/", requireAuth, listRepayments);
router.post("/", requireAuth, createRepayment);

export default router;
