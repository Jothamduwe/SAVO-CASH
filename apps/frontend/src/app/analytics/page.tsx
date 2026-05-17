import { AnalyticsCharts } from "@/components/charts/analytics-charts";

export default function AnalyticsPage() {
  return <div className="space-y-4"><div className="glass rounded-2xl p-4"><h2 className="text-2xl font-semibold">Financial Analytics</h2><p className="mt-2 text-slate-300">Loan growth, default risk heatmaps, borrower growth, and monthly/yearly forecasting.</p></div><AnalyticsCharts /></div>;
}
