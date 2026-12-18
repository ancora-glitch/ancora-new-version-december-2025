import { supabase } from "../integrations/supabase/client";

export type RollingValue = "7days" | "30days" | "all";
export type DateRange =
  | { kind: "rolling"; value: RollingValue }
  | { kind: "month"; year: number; month: number };

export interface AnalyticsSummary {
  totalViews: number;
  totalClicks: number;
  buyNowClicks: number;
  uniqueVisitors: number;
  popularPages: { page_path: string; count: number }[];
  recentActivity: { date: string; views: number; clicks: number; buyNow: number; uniqueVisitors: number }[];
  topProducts: { product_id: string; product_name: string; brand: string; clicks: number; uniqueClicks: number; purchases: number }[];
  topCategories: { category: string; clicks: number; uniqueClicks: number; purchases: number }[];
}

export function analyticsBounds(range: DateRange, now = new Date()) {
  if (range.kind === "month") {
    const start = new Date(range.year, range.month, 1);
    const end = new Date(range.year, range.month + 1, 1);
    return { start, end, chartStart: start, chartEnd: end };
  }
  const chartStart = new Date(now);
  chartStart.setDate(chartStart.getDate() - (range.value === "7days" ? 7 : 30));
  return { start: range.value === "all" ? null : chartStart, end: null, chartStart, chartEnd: now };
}

export async function fetchAdminAnalytics(range: DateRange, source: string): Promise<AnalyticsSummary> {
  const { start, end, chartStart, chartEnd } = analyticsBounds(range);
  // Aggregation and the source join run in SQL over all rows under the caller's RLS.
  const { data, error } = await supabase.rpc("get_admin_analytics_summary", {
    p_start: start?.toISOString() ?? null,
    p_end: end?.toISOString() ?? null,
    p_source: source,
    p_chart_start: chartStart.toISOString(),
    p_chart_end: chartEnd.toISOString(),
  });
  if (error) throw error;
  if (!data) throw new Error("Statistics could not be loaded.");
  const summary = data as unknown as AnalyticsSummary;
  return {
    ...summary,
    recentActivity: summary.recentActivity.map((day) => ({
      ...day,
      date: new Date(`${day.date}T00:00:00Z`).toLocaleDateString("en-US", {
        month: "short", day: "numeric", timeZone: "UTC",
      }),
    })),
  };
}