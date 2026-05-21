import path from "path";
import multer from "multer";
import { Router } from "express";
import { uploadBorrowerDocument, verifyBorrowerDocument } from "../controllers/document.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/rbac.middleware";

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, path.join(process.cwd(), "uploads")),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, "-")}`),
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
});

const router = Router();
router.post("/:id/documents", requireAuth, requireRole("BORROWER", "ADMIN", "LOAN_OFFICER"), upload.single("document"), uploadBorrowerDocument);
router.patch("/documents/:docId/verify", requireAuth, requireRole("ADMIN", "LOAN_OFFICER"), verifyBorrowerDocument);

export default router;
