import { useState } from "react";
import { fetchAdminAnalytics, type DateRange, type RollingValue } from "@/lib/adminAnalytics";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Eye, MousePointer, TrendingUp, BarChart3, Calendar, ShoppingBag, Users, BookOpen, Store } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts";

type SourceFilter =
  | "all"
  | "tradera"
  | "ebay"
  | "pure_effect"
  | "redesignedby"
  | "wornvintage"
  | "stadsmissionen"
  | "rerobe"
  | "sneakershyllan";

const SOURCE_LABELS: Record<SourceFilter, string> = {
  all: "All Sources",
  tradera: "Tradera",
  ebay: "eBay",
  pure_effect: "Pure Effect",
  redesignedby: "ReDesignedBy",
  wornvintage: "Worn Vintage",
  stadsmissionen: "Stadsmissionen",
  rerobe: "ReRobe",
  sneakershyllan: "Sneakershyllan",
};

const getDateRangeLabel = (range: DateRange): string => {
  if (range.kind === "month") {
    return new Date(range.year, range.month, 1).toLocaleDateString("sv-SE", {
      month: "long",
      year: "numeric",
    });
  }
  switch (range.value) {
    case "7days":
      return "Last 7 days";
    case "30days":
      return "Last 30 days";
    case "all":
      return "All time";
  }
};

const buildMonthOptions = (): { year: number; month: number; label: string; value: string }[] => {
  const opts: { year: number; month: number; label: string; value: string }[] = [];
  const now = new Date();
  let y = now.getFullYear();
  let m = now.getMonth();
  // iterate back to March 2026 (year=2026, month=2)
  while (y > 2026 || (y === 2026 && m >= 2)) {
    const label = new Date(y, m, 1).toLocaleDateString("sv-SE", {
      month: "long",
      year: "numeric",
    });
    opts.push({ year: y, month: m, label, value: `${y}-${m}` });
    m -= 1;
    if (m < 0) {
      m = 11;
      y -= 1;
    }
  }
  return opts;
};

const chartConfig: ChartConfig = {
  uniqueVisitors: {
    label: "Unique Visitors",
    color: "hsl(var(--primary))",
  },
  clicks: {
    label: "Product Clicks",
    color: "hsl(var(--primary) / 0.5)",
  },
};

export const AnalyticsDashboard = () => {
  const [dateRange, setDateRange] = useState<DateRange>({ kind: "rolling", value: "7days" });
  const monthOptions = buildMonthOptions();
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>("all");

  const { data: analytics, isLoading, isError, refetch } = useQuery({
    queryKey: ["admin-analytics-summary", dateRange, sourceFilter],
    queryFn: () => fetchAdminAnalytics(dateRange, sourceFilter),
    refetchInterval: 30000,
  });

  if (isError) {
    return (
      <div role="alert" className="space-y-3">
        <p>Statistics could not be loaded. Please try again.</p>
        <Button onClick={() => refetch()}>Try again</Button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
            <BarChart3 size={20} className="text-primary" />
            Statistics
          </h2>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="pt-6">
                <div className="h-16 bg-muted rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const getPageName = (path: string): string => {
    if (path === "/") return "Home";
    return path
      .split("/")
      .filter(Boolean)[0]
      ?.replace(/-/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase()) || path;
  };

  const maxPageCount = Math.max(...(analytics?.popularPages.map((p) => p.count) || [1]));

  // Calculate intent rate (Buy Now clicks / Product clicks), capped at 100%
  const intentRate = analytics && analytics.totalClicks > 0
    ? Math.min((analytics.buyNowClicks / analytics.totalClicks) * 100, 100).toFixed(1)
    : "0";

  return (
    <div className="space-y-6">
      {/* Header with Date Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
          <BarChart3 size={20} className="text-primary" />
          Statistics
        </h2>
        
        <div className="flex flex-wrap items-center gap-3">
          {/* Source Filter */}
          <div className="flex items-center gap-2">
            <Store size={16} className="text-muted-foreground" />
            <div className="flex rounded-md border border-border overflow-hidden">
              {(
                [
                  "all",
                  "tradera",
                  "ebay",
                  "pure_effect",
                  "redesignedby",
                  "wornvintage",
                  "stadsmissionen",
                  "rerobe",
                  "sneakershyllan",
                ] as SourceFilter[]
              ).map((source) => (
                <Button
                  key={source}
                  variant="ghost"
                  size="sm"
                  onClick={() => setSourceFilter(source)}
                  className={`rounded-none px-3 py-1.5 text-xs font-medium transition-colors ${
                    sourceFilter === source
                      ? "bg-primary text-primary-foreground hover:bg-primary/90"
                      : "hover:bg-secondary"
                  }`}
                >
                  {SOURCE_LABELS[source]}
                </Button>
              ))}
            </div>
          </div>

          {/* Date Range Filter */}
          <div className="flex items-center gap-2">
            <Calendar size={16} className="text-muted-foreground" />
            <div className="flex rounded-md border border-border overflow-hidden">
              {(["7days", "30days", "all"] as RollingValue[]).map((range) => {
                const active = dateRange.kind === "rolling" && dateRange.value === range;
                return (
                  <Button
                    key={range}
                    variant="ghost"
                    size="sm"
                    onClick={() => setDateRange({ kind: "rolling", value: range })}
                    className={`rounded-none px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "bg-primary text-primary-foreground hover:bg-primary/90"
                        : "hover:bg-secondary"
                    }`}
                  >
                    {range === "7days" ? "7 days" : range === "30days" ? "30 days" : "All time"}
                  </Button>
                );
              })}
            </div>
            <select
              value={dateRange.kind === "month" ? `${dateRange.year}-${dateRange.month}` : ""}
              onChange={(e) => {
                if (!e.target.value) return;
                const [y, m] = e.target.value.split("-").map(Number);
                setDateRange({ kind: "month", year: y, month: m });
              }}
              className={`h-8 rounded-md border px-2 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-ring ${
                dateRange.kind === "month"
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background border-border hover:bg-secondary"
              }`}
            >
              <option value="" disabled>Välj månad</option>
              {monthOptions.map((o) => (
                <option key={o.value} value={o.value} className="bg-background text-foreground">
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Unique Visitors */}
        <Card className="bg-gradient-to-br from-primary/10 to-background border-primary/20 h-full">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Users size={16} className="text-primary shrink-0" />
              <span className="truncate">Unique Visitors</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-primary">
              {(analytics?.uniqueVisitors ?? 0).toLocaleString()}
            </p>
            <p className="text-xs text-muted-foreground mt-1">{getDateRangeLabel(dateRange)}</p>
          </CardContent>
        </Card>

        {/* Total Views */}
        <Card className="bg-gradient-to-br from-secondary/50 to-background border-border/30 h-full">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Eye size={16} className="text-primary shrink-0" />
              <span className="truncate">Page Views</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">
              {(analytics?.totalViews ?? 0).toLocaleString()}
            </p>
            <p className="text-xs text-muted-foreground mt-1">{getDateRangeLabel(dateRange)}</p>
          </CardContent>
        </Card>

        {/* Product Clicks */}
        <Card className="bg-gradient-to-br from-secondary/50 to-background border-border/30 h-full">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <MousePointer size={16} className="text-primary shrink-0" />
              <span className="truncate">Product Clicks</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">
              {(analytics?.totalClicks ?? 0).toLocaleString()}
            </p>
            <p className="text-xs text-muted-foreground mt-1">{getDateRangeLabel(dateRange)}</p>
          </CardContent>
        </Card>

        {/* Purchase Intent */}
        <Card className="bg-gradient-to-br from-secondary/50 to-background border-border/30 h-full">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <ShoppingBag size={16} className="text-primary shrink-0" />
              <span className="truncate">Purchase Intent</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">
              {(analytics?.buyNowClicks ?? 0).toLocaleString()}
            </p>
            <p className="text-xs text-muted-foreground mt-1">Buy Now clicks</p>
          </CardContent>
        </Card>

        {/* Intent Rate */}
        <Card className="bg-gradient-to-br from-secondary/50 to-background border-border/30 h-full">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <TrendingUp size={16} className="text-primary shrink-0" />
              <span className="truncate">Intent Rate</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">
              {intentRate}%
            </p>
            <p className="text-xs text-muted-foreground mt-1">Intent / Clicks</p>
          </CardContent>
        </Card>
      </div>

      {/* Trend Line Chart */}
      {analytics && analytics.recentActivity.length > 0 && (
        <Card className="border-border/30">
          <CardHeader>
            <CardTitle className="text-base font-medium text-foreground flex items-center gap-2">
              <TrendingUp size={16} className="text-primary" />
              Trends ({getDateRangeLabel(dateRange)})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[250px] w-full">
              <LineChart data={analytics.recentActivity} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                  interval={(dateRange.kind === "rolling" && dateRange.value === "30days") || dateRange.kind === "month" ? 4 : 0}
                />
                <YAxis 
                  tick={{ fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                  width={30}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line 
                  type="monotone" 
                  dataKey="uniqueVisitors" 
                  stroke="var(--color-uniqueVisitors)" 
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="clicks" 
                  stroke="var(--color-clicks)" 
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4 }}
                />
              </LineChart>
            </ChartContainer>
            <div className="flex items-center justify-center gap-6 mt-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <div className="w-3 h-0.5 bg-primary rounded" /> Unique Visitors
              </span>
              <span className="flex items-center gap-1">
                <div className="w-3 h-0.5 bg-primary/50 rounded" /> Product Clicks
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Top Products */}
      <Card className="border-border/30">
        <CardHeader>
          <CardTitle className="text-base font-medium text-foreground flex items-center gap-2">
            <ShoppingBag size={16} className="text-primary" />
            Top Products
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!analytics?.topProducts?.length ? (
            <p className="text-muted-foreground text-sm">No product data yet</p>
          ) : (
            <div className="overflow-x-auto">
              <div className="max-h-[400px] overflow-y-auto">
                <Table>
                  <TableHeader className="sticky top-0 bg-card z-10">
                    <TableRow>
                      <TableHead className="w-10">#</TableHead>
                      <TableHead>Product</TableHead>
                      <TableHead className="text-right w-16">Clicks</TableHead>
                      <TableHead className="text-right w-20">Unique</TableHead>
                      <TableHead className="text-right w-16">Intent</TableHead>
                      <TableHead className="text-right w-16">Rate</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {analytics.topProducts.map((product, index) => (
                      <TableRow key={product.product_id}>
                        <TableCell className="font-medium text-muted-foreground">
                          {index + 1}
                        </TableCell>
                        <TableCell>
                          <div className="min-w-0">
                            <p className="font-medium text-foreground truncate max-w-[180px]">
                              {product.product_name}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">
                              {product.brand}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-semibold">
                          {product.clicks}
                        </TableCell>
                        <TableCell className="text-right font-semibold text-muted-foreground">
                          {product.uniqueClicks}
                        </TableCell>
                        <TableCell className="text-right font-semibold text-primary">
                          {product.purchases}
                        </TableCell>
                        <TableCell className="text-right font-semibold">
                          {product.clicks > 0 
                            ? `${Math.min((product.purchases / product.clicks) * 100, 100).toFixed(0)}%`
                            : "0%"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Top Categories */}
      <Card className="border-border/30">
        <CardHeader>
          <CardTitle className="text-base font-medium text-foreground flex items-center gap-2">
            <BarChart3 size={16} className="text-primary" />
            Top Categories
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!analytics?.topCategories?.length ? (
            <p className="text-muted-foreground text-sm">No category data yet</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10">#</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right w-20">Clicks</TableHead>
                  <TableHead className="text-right w-20">Unique</TableHead>
                  <TableHead className="text-right w-20">Intent</TableHead>
                  <TableHead className="text-right w-20">Rate</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {analytics.topCategories.map((cat, index) => (
                  <TableRow key={cat.category}>
                    <TableCell className="font-medium text-muted-foreground">{index + 1}</TableCell>
                    <TableCell className="font-medium text-foreground">{cat.category}</TableCell>
                    <TableCell className="text-right font-semibold">{cat.clicks}</TableCell>
                    <TableCell className="text-right font-semibold text-muted-foreground">{cat.uniqueClicks}</TableCell>
                    <TableCell className="text-right font-semibold text-primary">{cat.purchases}</TableCell>
                    <TableCell className="text-right font-semibold">
                      {cat.clicks > 0
                        ? `${Math.min((cat.purchases / cat.clicks) * 100, 100).toFixed(0)}%`
                        : "0%"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Story Views */}
      <StoryViewsSection />

      {/* Popular Pages */}
      <Card className="border-border/30">
        <CardHeader>
          <CardTitle className="text-base font-medium text-foreground">
            Popular Pages
          </CardTitle>
        </CardHeader>
        <CardContent>
          {analytics?.popularPages.length === 0 ? (
            <p className="text-muted-foreground text-sm">No data yet</p>
          ) : (
            <div className="space-y-3">
              {analytics?.popularPages.map((page, index) => (
                <div key={page.page_path} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-foreground font-medium">
                      {index + 1}. {getPageName(page.page_path)}
                    </span>
                    <span className="text-muted-foreground">
                      {page.count.toLocaleString()} views
                    </span>
                  </div>
                  <div className="h-2 bg-secondary/50 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary/70 rounded-full transition-all duration-500"
                      style={{ width: `${(page.count / maxPageCount) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

// ── Story Views Section ──────────────────────────────────────

interface StoryViewRow {
  story_title: string;
  story_status: string;
  published_at: string | null;
  total: number;
  views_7d: number;
  views_30d: number;
  unique_7d: number;
  unique_30d: number;
}

const StoryViewsSection = () => {
  const { data: storyViews, isLoading } = useQuery<StoryViewRow[]>({
    queryKey: ["story-views-stats"],
    queryFn: async () => {
      // Get all stories
      const { data: stories, error: storiesErr } = await supabase
        .from("style_guides")
        .select("id, title, status, published_at")
        .order("published_at", { ascending: false });

      if (storiesErr || !stories) return [];

      // Get all story views
      const { data: views, error: viewsErr } = await supabase
        .from("story_views")
        .select("story_id, viewed_at, ip_hash");

      if (viewsErr) return [];

      const now = Date.now();
      const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;
      const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;

      // Aggregate views per story
      const viewsByStory: Record<string, { total: number; d7: number; d30: number; ips7d: Set<string>; ips30d: Set<string> }> = {};
      views?.forEach((v) => {
        if (!viewsByStory[v.story_id]) viewsByStory[v.story_id] = { total: 0, d7: 0, d30: 0, ips7d: new Set(), ips30d: new Set() };
        viewsByStory[v.story_id].total++;
        const ts = new Date(v.viewed_at).getTime();
        const ip = v.ip_hash || v.story_id + ts; // fallback to ensure uniqueness when no ip_hash
        if (ts >= sevenDaysAgo) { viewsByStory[v.story_id].d7++; viewsByStory[v.story_id].ips7d.add(ip); }
        if (ts >= thirtyDaysAgo) { viewsByStory[v.story_id].d30++; viewsByStory[v.story_id].ips30d.add(ip); }
      });

      return stories.map((s) => ({
        story_title: s.title,
        story_status: s.status,
        published_at: s.published_at,
        total: viewsByStory[s.id]?.total ?? 0,
        views_7d: viewsByStory[s.id]?.d7 ?? 0,
        views_30d: viewsByStory[s.id]?.d30 ?? 0,
        unique_7d: viewsByStory[s.id]?.ips7d.size ?? 0,
        unique_30d: viewsByStory[s.id]?.ips30d.size ?? 0,
      })).sort((a, b) => b.total - a.total);
    },
    refetchInterval: 30000,
  });

  const statusBadge = (status: string) => {
    if (status === "published") return <span className="inline-block px-2 py-0.5 rounded text-[10px] font-medium bg-green-100 text-green-800">Published</span>;
    if (status === "archived") return <span className="inline-block px-2 py-0.5 rounded text-[10px] font-medium bg-muted text-muted-foreground">Archived</span>;
    return <span className="inline-block px-2 py-0.5 rounded text-[10px] font-medium bg-yellow-100 text-yellow-800">Draft</span>;
  };

  return (
    <Card className="border-border/30">
      <CardHeader>
        <CardTitle className="text-base font-medium text-foreground flex items-center gap-2">
          <BookOpen size={16} className="text-primary" />
          Story Views
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="animate-pulse h-20 bg-muted rounded" />
        ) : !storyViews?.length ? (
          <p className="text-muted-foreground text-sm">No stories yet</p>
        ) : (
          <div className="overflow-x-auto">
            <div className="max-h-[400px] overflow-y-auto">
              <Table>
                <TableHeader className="sticky top-0 bg-card z-10">
                  <TableRow>
                    <TableHead>Story</TableHead>
                    <TableHead className="w-24">Status</TableHead>
                    <TableHead className="text-right w-16">Total</TableHead>
                    <TableHead className="text-right w-14">7d</TableHead>
                    <TableHead className="text-right w-20">Unique (7d)</TableHead>
                    <TableHead className="text-right w-14">30d</TableHead>
                    <TableHead className="text-right w-20">Unique (30d)</TableHead>
                    <TableHead className="w-28">Published</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {storyViews.map((row, i) => (
                    <TableRow key={i}>
                      <TableCell>
                        <p className="font-medium text-foreground truncate max-w-[220px]">
                          {row.story_title}
                        </p>
                      </TableCell>
                      <TableCell>{statusBadge(row.story_status)}</TableCell>
                      <TableCell className="text-right font-semibold">{row.total}</TableCell>
                      <TableCell className="text-right text-muted-foreground">{row.views_7d}</TableCell>
                      <TableCell className="text-right text-muted-foreground">{row.unique_7d}</TableCell>
                      <TableCell className="text-right text-muted-foreground">{row.views_30d}</TableCell>
                      <TableCell className="text-right text-muted-foreground">{row.unique_30d}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {row.published_at
                          ? new Date(row.published_at).toLocaleDateString("sv-SE")
                          : "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
