import { beforeEach, describe, expect, it, vi } from "vitest";
import { analyticsBounds, fetchAdminAnalytics } from "../lib/adminAnalytics";

const { rpc } = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("../integrations/supabase/client", () => ({ supabase: { rpc } }));

describe("complete admin analytics", () => {
  beforeEach(() => rpc.mockReset());

  it("keeps complete SQL totals above 1000 and passes the selected partner", async () => {
    rpc.mockResolvedValue({ error: null, data: {
      totalViews: 6032, totalClicks: 2819, buyNowClicks: 13, uniqueVisitors: 700,
      popularPages: [], topProducts: [], topCategories: [],
      recentActivity: [{ date: "2026-12-18", views: 1400, clicks: 1200, buyNow: 10, uniqueVisitors: 200 }],
    } });
    const result = await fetchAdminAnalytics({ kind: "rolling", value: "30days" }, "stadsmissionen");
    expect(rpc).toHaveBeenCalledWith("get_admin_analytics_summary", expect.objectContaining({ p_source: "stadsmissionen" }));
    expect(result.totalClicks).toBe(2819);
    expect(result.totalViews).toBe(6032);
    expect(result.recentActivity[0].clicks).toBe(1200);
    expect(result.recentActivity[0].date).toBe("Dec 18");
  });

  it("does not disguise failed requests as zero clicks", async () => {
    rpc.mockResolvedValue({ data: null, error: new Error("permission denied") });
    await expect(fetchAdminAnalytics({ kind: "rolling", value: "7days" }, "tradera")).rejects.toThrow("permission denied");
  });

  it("bounds a selected month with an exclusive next-month end", () => {
    const bounds = analyticsBounds({ kind: "month", year: 2026, month: 10 });
    expect(bounds.start).toEqual(new Date(2026, 10, 1));
    expect(bounds.end).toEqual(new Date(2026, 11, 1));
    expect(bounds.chartStart).toEqual(bounds.start);
    expect(bounds.chartEnd).toEqual(bounds.end);
  });

  it("keeps all-time totals unbounded and the chart at the last 30 days", () => {
    const now = new Date(2026, 11, 18, 12);
    const bounds = analyticsBounds({ kind: "rolling", value: "all" }, now);
    expect(bounds.start).toBeNull();
    expect(bounds.end).toBeNull();
    expect(bounds.chartStart).toEqual(new Date(2026, 10, 18, 12));
    expect(bounds.chartEnd).toEqual(now);
  });
});