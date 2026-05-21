import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import { Parser } from "json2csv";
import { prisma } from "../config/prisma";

const router = Router();

router.get("/summary", requireAuth, async (_req, res) => {
  const [loans, repayments, transactions] = await Promise.all([
    prisma.loan.findMany(),
    prisma.repayment.findMany(),
    prisma.transaction.findMany(),
  ]);

  const totalLent = loans.reduce((s, l) => s + Number(l.principal), 0);
  const totalRepaid = repayments.reduce((s, r) => s + Number(r.amount), 0);
  const outstanding = totalLent - totalRepaid;
  const overdue = loans.filter((l) => l.status === "OVERDUE").length;
  const defaults = loans.filter((l) => l.status === "DEFAULTED").length;

  res.json({
    totalLent,
    totalRepaid,
    outstanding,
    overdue,
    defaults,
    monthlyRevenue: Math.round(totalRepaid * 0.12),
    recoveryRate: totalLent ? Number(((totalRepaid / totalLent) * 100).toFixed(2)) : 0,
    txCount: transactions.length,
  });
});

router.get("/csv", requireAuth, async (_req, res) => {
  const loans = await prisma.loan.findMany({ include: { borrower: true } });
  const parser = new Parser({ fields: ["loanId", "borrower", "principal", "status", "risk", "createdAt"] });
  const csv = parser.parse(loans.map((l) => ({
    loanId: l.id,
    borrower: l.borrower.fullName,
    principal: Number(l.principal),
    status: l.status,
    risk: l.riskIndicator,
    createdAt: l.createdAt,
  })));
  res.header("Content-Type", "text/csv");
  res.attachment("savo-cash-report.csv");
  res.send(csv);
});

router.get("/excel", requireAuth, async (_req, res) => {
  const loans = await prisma.loan.findMany({ include: { borrower: true } });
  const rows = loans
    .map((l) => `<tr><td>${l.id}</td><td>${l.borrower.fullName}</td><td>${Number(l.principal)}</td><td>${l.status}</td><td>${l.riskIndicator}</td></tr>`)
    .join("");
  const html = `<table><thead><tr><th>Loan ID</th><th>Borrower</th><th>Principal</th><th>Status</th><th>Risk</th></tr></thead><tbody>${rows}</tbody></table>`;
  res.setHeader("Content-Type", "application/vnd.ms-excel");
  res.setHeader("Content-Disposition", "attachment; filename=savo-cash-report.xls");
  res.send(html);
});

router.get("/pdf", requireAuth, async (_req, res) => {
  const [loanCount, repaymentCount] = await Promise.all([prisma.loan.count(), prisma.repayment.count()]);
  const body = `SAVO CASH REPORT\nLoans: ${loanCount}\nRepayments: ${repaymentCount}\nGenerated: ${new Date().toISOString()}\n`;
  const pdf = `%PDF-1.1
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << >> >> endobj
4 0 obj << /Length ${body.length + 30} >> stream
BT /F1 12 Tf 72 720 Td (${body.replace(/\n/g, "\\n").replace(/\(/g, "\\(").replace(/\)/g, "\\)")}) Tj ET
endstream endobj
xref
0 5
0000000000 65535 f 
0000000010 00000 n 
0000000062 00000 n 
0000000120 00000 n 
0000000226 00000 n 
trailer << /Size 5 /Root 1 0 R >>
startxref
360
%%EOF`;
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", "attachment; filename=savo-cash-report.pdf");
  res.send(Buffer.from(pdf));
});

export default router;
