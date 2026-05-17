import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import { Parser } from "json2csv";

const router = Router();

router.get("/csv", requireAuth, async (_req, res) => {
  const parser = new Parser({ fields: ["month", "revenue", "recoveries"] });
  const csv = parser.parse([
    { month: "Jan", revenue: 32000, recoveries: 28000 },
    { month: "Feb", revenue: 41000, recoveries: 36000 },
  ]);
  res.header("Content-Type", "text/csv");
  res.attachment("report.csv");
  res.send(csv);
});

export default router;
