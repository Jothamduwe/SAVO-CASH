import fs from "fs";
import path from "path";
import { Response } from "express";
import { prisma } from "../config/prisma";
import { AuthRequest } from "../middleware/auth.middleware";
import { uploadToCloudinary } from "../services/cloudinary.service";

const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

export const uploadBorrowerDocument = async (req: AuthRequest, res: Response) => {
  const targetBorrowerId = req.params.id;
  if (req.user!.role === "BORROWER" && req.user!.id !== targetBorrowerId) return res.status(403).json({ message: "Forbidden" });

  const file = (req as any).file as Express.Multer.File | undefined;
  if (!file) return res.status(400).json({ message: "Document file is required" });

  let fileUrl = `/uploads/${path.basename(file.path)}`;
  try {
    if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
      const uploaded = await uploadToCloudinary(file.path);
      fileUrl = uploaded.secure_url;
    }
  } catch {
    // keep local fileUrl fallback
  }

  const doc = await prisma.borrowerDocument.create({
    data: {
      userId: targetBorrowerId,
      name: file.originalname,
      fileUrl,
      mimeType: file.mimetype,
      verified: false,
    },
  });

  res.status(201).json(doc);
};

export const verifyBorrowerDocument = async (req: AuthRequest, res: Response) => {
  const { verified } = req.body;
  const doc = await prisma.borrowerDocument.update({ where: { id: req.params.docId }, data: { verified: Boolean(verified) } });
  await prisma.activityLog.create({
    data: {
      userId: req.user!.id,
      activity: verified ? "BORROWER_DOCUMENT_VERIFIED" : "BORROWER_DOCUMENT_REJECTED",
      entityType: "BORROWER_DOCUMENT",
      entityId: doc.id,
      metadata: { borrowerId: doc.userId },
    },
  });
  res.json(doc);
};
