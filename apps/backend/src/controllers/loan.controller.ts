import { Response } from "express";
import { prisma } from "../config/prisma";
import { emitRealtimeEvent } from "../config/socket";
import { AuthRequest } from "../middleware/auth.middleware";
import { computeLoanTotals } from "../utils/loan";

const notifyAdmins = async (title: string, message: string) => {
  const admins = await prisma.user.findMany({ where: { role: "ADMIN" }, select: { id: true } });
  if (!admins.length) return;
  await prisma.notification.createMany({
    data: admins.map((a) => ({
      userId: a.id,
      title,
      message,
      type: "ANNOUNCEMENT",
      channel: "IN_APP",
      status: "DELIVERED",
      deliveredAt: new Date(),
    })),
  });
};

export const createLoan = async (req: AuthRequest, res: Response) => {
  const { principal, interestRate, tenureMonths, borrowerId, productType = "PERSONAL", mobileMoneyRef, purpose, monthlyIncome, employmentDetails } = req.body;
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
      officerRecommendation: purpose ? `Purpose: ${purpose}; Income: ${monthlyIncome || "N/A"}; Employment: ${employmentDetails || "N/A"}` : undefined,
    },
    include: { borrower: true },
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

  await notifyAdmins("New Loan Application", `${loan.borrower.fullName} submitted ${productType} request of UGX ${Number(principal).toLocaleString()}`);
  emitRealtimeEvent("loan:created", { id: loan.id, borrowerId: loan.borrowerId, status: loan.status, principal: Number(loan.principal), at: new Date().toISOString() });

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
    prisma.loan.findMany({ where, include: { borrower: true, loanPackage: true, repayments: true, penalties: true }, skip: (page - 1) * limit, take: limit, orderBy: { createdAt: "desc" } }),
    prisma.loan.count({ where }),
  ]);
  res.json({ data, total, page, limit });
};

export const updateLoanStatus = async (req: AuthRequest, res: Response) => {
  const { status, officerRecommendation } = req.body;
  const loan = await prisma.loan.update({
    where: { id: req.params.id },
    data: {
      status,
      approverId: req.user?.id,
      officerRecommendation,
      startDate: status === "APPROVED" || status === "ACTIVE" ? new Date() : undefined,
    },
    include: { borrower: true },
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

  await prisma.notification.create({
    data: {
      userId: loan.borrowerId,
      title: `Loan ${status}`,
      message: `Your loan request has been ${status.toLowerCase()}.`,
      type: status === "REJECTED" ? "OVERDUE_WARNING" : "ANNOUNCEMENT",
      channel: "IN_APP",
      status: "DELIVERED",
      deliveredAt: new Date(),
    },
  });

  if (["APPROVED", "ACTIVE"].includes(status)) {
    await prisma.transaction.create({
      data: {
        loanId: loan.id,
        amount: loan.principal,
        direction: "DISBURSEMENT",
        description: `Disbursement ${loan.mobileMoneyRef || "BANK-REF"}`,
      },
    });
  }

  emitRealtimeEvent("loan:status_changed", { id: loan.id, borrowerId: loan.borrowerId, status, at: new Date().toISOString() });

  res.json(loan);
};

export const cancelPendingLoan = async (req: AuthRequest, res: Response) => {
  const loan = await prisma.loan.findFirst({ where: { id: req.params.id, borrowerId: req.user!.id } });
  if (!loan) return res.status(404).json({ message: "Loan not found" });
  if (loan.status !== "PENDING" && loan.status !== "UNDER_REVIEW") return res.status(400).json({ message: "Only pending/review loans can be cancelled" });

  const updated = await prisma.loan.update({ where: { id: req.params.id }, data: { status: "REJECTED", officerRecommendation: "Cancelled by borrower" } });
  await notifyAdmins("Loan Cancelled", `Borrower cancelled application ${loan.id}`);
  emitRealtimeEvent("loan:cancelled", { id: loan.id, borrowerId: loan.borrowerId, at: new Date().toISOString() });
  res.json(updated);
};
