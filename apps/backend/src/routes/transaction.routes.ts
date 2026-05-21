import { Router } from "express";
import { listTransactions } from "../controllers/transaction.controller";
import { requireAuth } from "../middleware/auth.middleware";

const router = Router();
router.get("/", requireAuth, listTransactions);

export default router;
