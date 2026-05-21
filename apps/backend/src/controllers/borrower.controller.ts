import { Response } from "express";
import { prisma } from "../config/prisma";
import { AuthRequest } from "../middleware/auth.middleware";

export const listBorrowers = async (req: AuthRequest, res: Response) => {
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 20);
  const q = (req.query.q as string | undefined)?.trim();
  const status = req.query.status as string | undefined;

  const where: any = { role: "BORROWER" };
  if (q) {
    where.OR = [
      { fullName: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
      { phone: { contains: q } },
      { nationalId: { contains: q } },
    ];
  }
  if (status === "FROZEN") where.isFrozen = true;
  if (status === "ACTIVE") where.isFrozen = false;

  const [borrowers, total] = await Promise.all([
    prisma.user.findMany({
      where,
      include: {
        loans: true,
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.user.count({ where }),
  ]);

  const data = borrowers.map((b) => {
    const activeLoans = b.loans.filter((l) => ["ACTIVE", "APPROVED", "UNDER_REVIEW", "PENDING"].includes(l.status)).length;
    const overdueLoans = b.loans.filter((l) => l.status === "OVERDUE").length;
    return {
      id: b.id,
      fullName: b.fullName,
      email: b.email,
      phone: b.phone,
      nationalId: b.nationalId,
      trustScore: b.trustScore,
      creditScore: b.creditScore,
      paymentReliability: b.paymentReliability,
      isFrozen: b.isFrozen,
      activeLoans,
      overdueLoans,
      riskIndicator: b.trustScore < 40 || overdueLoans > 1 ? "HIGH" : b.trustScore < 65 ? "MEDIUM" : "LOW",
      createdAt: b.createdAt,
    };
  });

  res.json({ data, total, page, limit });
};

export const getBorrowerProfile = async (req: AuthRequest, res: Response) => {
  const borrower = await prisma.user.findFirst({
    where: { id: req.params.id, role: "BORROWER" },
    include: {
      loans: {
        include: {
          repayments: true,
          penalties: true,
          transactions: true,
          loanPackage: true,
        },
        orderBy: { createdAt: "desc" },
      },
      repayments: { orderBy: { paymentDate: "desc" } },
      borrowerDocs: { orderBy: { createdAt: "desc" } },
      notifications: { orderBy: { createdAt: "desc" }, take: 20 },
    },
  });

  if (!borrower) return res.status(404).json({ message: "Borrower not found" });

  const totalBorrowed = borrower.loans.reduce((s, l) => s + Number(l.principal), 0);
  const totalRepaid = borrower.repayments.reduce((s, r) => s + Number(r.amount), 0);
  const overdueCount = borrower.loans.filter((l) => l.status === "OVERDUE").length;

  res.json({
    ...borrower,
    metrics: {
      totalBorrowed,
      totalRepaid,
      overdueCount,
      activeLoans: borrower.loans.filter((l) => l.status === "ACTIVE").length,
      paymentConsistency: borrower.paymentReliability,
      riskIndicator: borrower.trustScore < 40 || overdueCount > 1 ? "HIGH" : borrower.trustScore < 65 ? "MEDIUM" : "LOW",
    },
  });
};

export const freezeBorrower = async (req: AuthRequest, res: Response) => {
  const { freeze, reason } = req.body;
  const user = await prisma.user.update({ where: { id: req.params.id }, data: { isFrozen: Boolean(freeze) } });
  await prisma.auditLog.create({
    data: {
      userId: req.user!.id,
      action: freeze ? "BORROWER_FROZEN" : "BORROWER_UNFROZEN",
      metadata: { borrowerId: req.params.id, reason: reason || null },
      ipAddress: req.ip,
    },
  });
  res.json({ id: user.id, isFrozen: user.isFrozen });
};
