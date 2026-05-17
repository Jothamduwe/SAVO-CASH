import { Response } from "express";
import { prisma } from "../config/prisma";
import { AuthRequest } from "../middleware/auth.middleware";
import { computeLoanTotals } from "../utils/loan";

export const createLoan = async (req: AuthRequest, res: Response) => {
  const { principal, interestRate, tenureMonths, borrowerId, productType = "PERSONAL", mobileMoneyRef } = req.body;
  const { emiAmount, totalPayable } = computeLoanTotals(Number(principal), Number(interestRate), Number(tenureMonths));
  const loan = await prisma.loan.create({
    data: {
      borrowerId: borrowerId || req.user!.id,
      principal,
      interestRate,
      tenureMonths,
      emiAmount,
      totalPayable,
      status: "PENDING",
      productType,
      mobileMoneyRef,
      currency: "UGX",
    },
  });

  await prisma.activityLog.create({
    data: {
      userId: req.user!.id,
      activity: "LOAN_APPLICATION_CREATED",
      entityType: "LOAN",
      entityId: loan.id,
      metadata: { productType, principal },
    },
  });

  res.status(201).json(loan);
};

export const listLoans = async (req: AuthRequest, res: Response) => {
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 10);
  const status = req.query.status as string | undefined;
  const where: any = {};
  if (status) where.status = status;
  if (req.user!.role === "BORROWER") where.borrowerId = req.user!.id;

  const [data, total] = await Promise.all([
    prisma.loan.findMany({ where, include: { borrower: true, loanPackage: true }, skip: (page - 1) * limit, take: limit, orderBy: { createdAt: "desc" } }),
    prisma.loan.count({ where }),
  ]);
  res.json({ data, total, page, limit });
};

export const updateLoanStatus = async (req: AuthRequest, res: Response) => {
  const { status, officerRecommendation } = req.body;
  const loan = await prisma.loan.update({
    where: { id: req.params.id },
    data: { status, approverId: req.user?.id, officerRecommendation },
  });

  await prisma.activityLog.create({
    data: {
      userId: req.user!.id,
      activity: "LOAN_STATUS_UPDATED",
      entityType: "LOAN",
      entityId: loan.id,
      metadata: { status },
    },
  });

  res.json(loan);
};
