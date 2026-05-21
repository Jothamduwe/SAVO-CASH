import { Response } from "express";
import { prisma } from "../config/prisma";
import { AuthRequest } from "../middleware/auth.middleware";

export const listTransactions = async (req: AuthRequest, res: Response) => {
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 20);
  const q = (req.query.q as string | undefined)?.trim();
  const direction = req.query.direction as string | undefined;
  const loanStatus = req.query.loanStatus as string | undefined;

  const where: any = {};
  if (direction) where.direction = direction;
  if (q) where.OR = [{ description: { contains: q, mode: "insensitive" } }, { id: { contains: q } }];
  if (req.user!.role === "BORROWER") where.loan = { borrowerId: req.user!.id };
  if (loanStatus) where.loan = { ...(where.loan || {}), status: loanStatus };

  const [data, total] = await Promise.all([
    prisma.transaction.findMany({
      where,
      include: { loan: { include: { borrower: true } } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.transaction.count({ where }),
  ]);

  res.json({ data: data.map((t) => ({
    id: t.id,
    loanId: t.loanId,
    borrowerName: t.loan.borrower.fullName,
    amount: t.amount,
    direction: t.direction,
    description: t.description,
    reference: t.description.match(/(MTN-[A-Z0-9-]+|AIR-[A-Z0-9-]+|BANK-[A-Z0-9-]+)/)?.[0] || null,
    status: t.direction === "FAILED" ? "Failed" : t.direction === "REVERSED" ? "Reversed" : t.direction === "PENDING" ? "Pending" : "Successful",
    createdAt: t.createdAt,
  })), total, page, limit });
};
