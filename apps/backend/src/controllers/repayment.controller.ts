import { Request, Response } from "express";
import { prisma } from "../config/prisma";

export const createRepayment = async (req: Request, res: Response) => {
  const { loanId, borrowerId, amount, paymentMethod, reference } = req.body;
  const repayment = await prisma.repayment.create({ data: { loanId, borrowerId, amount, paymentMethod, reference } });
  await prisma.loan.update({ where: { id: loanId }, data: { totalPaid: { increment: amount } } });
  res.status(201).json(repayment);
};

export const listRepayments = async (_req: Request, res: Response) => {
  const data = await prisma.repayment.findMany({ include: { loan: true, borrower: true }, orderBy: { paymentDate: "desc" } });
  res.json(data);
};
