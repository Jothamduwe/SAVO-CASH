import { Response } from "express";
import { prisma } from "../config/prisma";
import { emitRealtimeEvent } from "../config/socket";
import { AuthRequest } from "../middleware/auth.middleware";

export const createRepayment = async (req: AuthRequest, res: Response) => {
  const { loanId, borrowerId, amount, paymentMethod, reference } = req.body;

  const loan = await prisma.loan.findUnique({ where: { id: loanId } });
  if (!loan) return res.status(404).json({ message: "Loan not found" });

  const actorBorrowerId = borrowerId || (req.user!.role === "BORROWER" ? req.user!.id : loan.borrowerId);

  const repayment = await prisma.repayment.create({ data: { loanId, borrowerId: actorBorrowerId, amount, paymentMethod, reference } });

  const updatedLoan = await prisma.loan.update({
    where: { id: loanId },
    data: {
      totalPaid: { increment: amount },
      status: Number(loan.totalPaid) + Number(amount) >= Number(loan.totalPayable) ? "COMPLETED" : loan.status,
    },
  });

  await prisma.transaction.create({
    data: {
      loanId,
      amount,
      direction: "REPAYMENT",
      description: `Repayment ${reference || paymentMethod}`,
    },
  });

  await prisma.notification.create({
    data: {
      userId: updatedLoan.borrowerId,
      title: "Repayment Received",
      message: `Payment of UGX ${Number(amount).toLocaleString()} recorded successfully`,
      type: "REMINDER",
      channel: "IN_APP",
      status: "DELIVERED",
      deliveredAt: new Date(),
    },
  });

  emitRealtimeEvent("repayment:recorded", { loanId, borrowerId: updatedLoan.borrowerId, amount: Number(amount), at: new Date().toISOString() });
  res.status(201).json(repayment);
};

export const listRepayments = async (req: AuthRequest, res: Response) => {
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 20);
  const where: any = {};
  if (req.user!.role === "BORROWER") where.borrowerId = req.user!.id;
  if (req.query.loanId) where.loanId = req.query.loanId;

  const [data, total] = await Promise.all([
    prisma.repayment.findMany({ include: { loan: true, borrower: true }, where, orderBy: { paymentDate: "desc" }, skip: (page - 1) * limit, take: limit }),
    prisma.repayment.count({ where }),
  ]);
  res.json({ data, total, page, limit });
};
