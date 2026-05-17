import { Router } from "express";
import { prisma } from "../config/prisma";
import { requireAuth } from "../middleware/auth.middleware";

const router = Router();

router.get("/summary", requireAuth, async (req: any, res) => {
  const isBorrower = req.user?.role === "BORROWER";
  const loanWhere = isBorrower ? { borrowerId: req.user.id } : {};

  const [loans, repayments, borrowers, transactions, activities, pendingVerification] = await Promise.all([
    prisma.loan.findMany({ where: loanWhere, include: { borrower: true }, orderBy: { createdAt: "desc" } }),
    prisma.repayment.findMany({ where: isBorrower ? { borrowerId: req.user.id } : {}, orderBy: { createdAt: "desc" } }),
    prisma.user.count({ where: { role: "BORROWER" } }),
    prisma.transaction.findMany({ take: 10, orderBy: { createdAt: "desc" } }),
    prisma.activityLog.findMany({ take: 10, orderBy: { createdAt: "desc" }, include: { user: true } }),
    prisma.borrowerDocument.count({ where: { verified: false } }),
  ]);

  const totalMoneyLent = loans.reduce((s, l) => s + Number(l.principal), 0);
  const totalRepaid = repayments.reduce((s, r) => s + Number(r.amount), 0);
  const activeLoans = loans.filter((l) => l.status === "ACTIVE").length;
  const pendingLoans = loans.filter((l) => l.status === "PENDING" || l.status === "UNDER_REVIEW").length;
  const overdueLoans = loans.filter((l) => l.status === "OVERDUE").length;
  const defaulted = loans.filter((l) => l.status === "DEFAULTED").length;
  const defaultRate = loans.length ? (defaulted / loans.length) * 100 : 0;

  res.json({
    totalMoneyLent,
    totalRepaid,
    activeLoans,
    pendingLoans,
    overdueLoans,
    monthlyRevenue: Math.round(totalRepaid * 0.12),
    defaultRate: Number(defaultRate.toFixed(2)),
    activeBorrowers: borrowers,
    repaymentPerformance: loans.length ? Number(((totalRepaid / Math.max(totalMoneyLent, 1)) * 100).toFixed(1)) : 0,
    riskAnalysis: {
      low: loans.filter((l) => l.riskIndicator === "LOW").length,
      medium: loans.filter((l) => l.riskIndicator === "MEDIUM").length,
      high: loans.filter((l) => l.riskIndicator === "HIGH").length,
    },
    fraudAlerts: loans.filter((l) => l.riskIndicator === "HIGH").length,
    pendingVerification,
    recentTransactions: transactions,
    employeeActivityLogs: activities.map((a) => ({ id: a.id, name: a.user.fullName, activity: a.activity, at: a.createdAt })),
  });
});

export default router;
