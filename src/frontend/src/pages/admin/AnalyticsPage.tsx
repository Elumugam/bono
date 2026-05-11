import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { apiGetAdminStats, apiGetCases } from "@/lib/api";
import type { AdminStats, Case } from "@/types";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart3,
  Briefcase,
  CheckCircle,
  Clock,
  TrendingUp,
  Users,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useRealtimeTable } from "../../hooks/use-realtime";

// ─── Colour palette (resolved from CSS design-system tokens) ─────────────────

function getCSSColor(prop: string, fallback: string): string {
  if (typeof window === "undefined") return fallback;
  return (
    getComputedStyle(document.documentElement).getPropertyValue(prop).trim() ||
    fallback
  );
}

const TEAL = getCSSColor("--chart-1", "oklch(0.6 0.14 195)");
const NAVY = getCSSColor("--chart-2", "oklch(0.3 0.1 250)");
const AMBER = getCSSColor("--chart-3", "oklch(0.7 0.17 70)");
const GREEN = getCSSColor("--chart-4", "oklch(0.6 0.16 145)");
const RED = getCSSColor("--chart-5", "oklch(0.55 0.22 25)");

// ─── SparkLine (SVG with area fill, grid lines, dots, x-axis labels) ──────────

interface SparkLineChartProps {
  data: number[];
  labels: string[];
  color?: string;
  height?: number;
}

function SparkLineChart({
  data,
  labels,
  color = TEAL,
  height = 120,
}: SparkLineChartProps) {
  const PAD_L = 8;
  const PAD_R = 8;
  const PAD_T = 12;
  const PAD_B = 24;
  const W = 560;
  const H = height;
  const innerW = W - PAD_L - PAD_R;
  const innerH = H - PAD_T - PAD_B;

  const maxVal = Math.max(...data, 1);
  const step = data.length > 1 ? innerW / (data.length - 1) : innerW;

  const pts = data.map((v, i) => {
    const x = PAD_L + (data.length > 1 ? i * step : innerW / 2);
    const y = PAD_T + innerH - (v / maxVal) * innerH;
    return { x, y, v };
  });

  const polylinePoints = pts.map((p) => `${p.x},${p.y}`).join(" ");
  const areaPath = [
    `M ${pts[0].x},${PAD_T + innerH}`,
    ...pts.map((p) => `L ${p.x},${p.y}`),
    `L ${pts[pts.length - 1].x},${PAD_T + innerH}`,
    "Z",
  ].join(" ");

  const gridYs = [0, 0.5, 1].map((frac) => PAD_T + innerH - frac * innerH);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full"
      style={{ height }}
      aria-hidden="true"
    >
      {gridYs.map((gy) => (
        <line
          key={gy}
          x1={PAD_L}
          y1={gy}
          x2={W - PAD_R}
          y2={gy}
          stroke="currentColor"
          strokeOpacity={0.08}
          strokeWidth={1}
          strokeDasharray="4 3"
          className="text-foreground"
        />
      ))}
      <path d={areaPath} fill={color} fillOpacity={0.13} />
      <polyline
        points={polylinePoints}
        fill="none"
        stroke={color}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {pts.map((p) => (
        <g key={`dot-${p.x}-${p.y}`}>
          <circle
            cx={p.x}
            cy={p.y}
            r={4}
            fill={color}
            stroke="white"
            strokeWidth={1.5}
          />
          <title>{`${labels[pts.indexOf(p)] ?? ""}: ${p.v}`}</title>
        </g>
      ))}
      {labels.map((lbl, i) => {
        const x = PAD_L + (data.length > 1 ? i * step : innerW / 2);
        return (
          <text
            key={`lbl-${lbl}`}
            x={x}
            y={H - 4}
            textAnchor="middle"
            fontSize={9}
            fill="currentColor"
            fillOpacity={0.5}
            className="text-foreground"
          >
            {lbl}
          </text>
        );
      })}
    </svg>
  );
}

// ─── Horizontal bar ───────────────────────────────────────────────────────────

interface BarProps {
  value: number;
  max: number;
  color: string;
  label: string;
}

function Bar({ value, max, color, label }: BarProps) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="flex items-center gap-2 group min-w-0">
      <span className="w-24 sm:w-28 text-xs text-muted-foreground truncate shrink-0 font-medium">
        {label}
      </span>
      <div className="flex-1 h-5 bg-muted/40 rounded-full overflow-hidden min-w-0">
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
      <span className="w-12 sm:w-14 text-right text-xs tabular-nums text-muted-foreground shrink-0">
        {value} <span className="opacity-50 hidden sm:inline">({pct}%)</span>
      </span>
    </div>
  );
}

// ─── Metric card ──────────────────────────────────────────────────────────────

interface MetricCardProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  accent: string;
  loading: boolean;
  ocid: string;
}

function MetricCard({
  label,
  value,
  icon,
  accent,
  loading,
  ocid,
}: MetricCardProps) {
  return (
    <div
      className="bg-card rounded-xl border border-border overflow-hidden flex hover:shadow-elevated transition-all duration-200"
      data-ocid={ocid}
    >
      <div className="w-1.5 shrink-0" style={{ backgroundColor: accent }} />
      <div className="flex items-center gap-3 sm:gap-4 px-3 sm:px-5 py-4 sm:py-5 flex-1 min-w-0">
        <div
          className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: `${accent}18`, color: accent }}
        >
          {icon}
        </div>
        <div className="min-w-0">
          <p className="text-[11px] sm:text-[13px] text-muted-foreground leading-none mb-2 font-semibold uppercase tracking-wide">
            {label}
          </p>
          {loading ? (
            <Skeleton className="h-7 sm:h-9 w-14 sm:w-16 mt-1" />
          ) : (
            <p
              className="font-black leading-none text-foreground tabular-nums"
              style={{ fontSize: "clamp(1.75rem, 4vw, 2.25rem)" }}
            >
              {value.toLocaleString()}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Status pill ──────────────────────────────────────────────────────────────

interface StatusPillProps {
  label: string;
  count: number;
  color: string;
}

function StatusPill({ label, count, color }: StatusPillProps) {
  return (
    <div
      className="flex items-center gap-2 px-4 py-2.5 rounded-full border"
      style={{ borderColor: `${color}40`, backgroundColor: `${color}0d` }}
    >
      <span
        className="w-2 h-2 rounded-full shrink-0"
        style={{ backgroundColor: color }}
      />
      <span className="text-sm font-medium text-foreground">{label}</span>
      <span className="text-sm font-bold tabular-nums ml-1" style={{ color }}>
        {count}
      </span>
    </div>
  );
}

// ─── Data helpers ─────────────────────────────────────────────────────────────

const CASE_CATEGORIES = [
  "Civil Case",
  "Criminal Case",
  "Family Case",
  "Property Dispute",
  "Cyber Crime",
  "Consumer Complaint",
  "Employment Issue",
  "Traffic Violation",
  "Other",
];

function buildWeeklyData(cases: Case[]): number[] {
  const now = Date.now();
  const DAY = 86_400_000;
  const bins = new Array<number>(7).fill(0);
  for (const c of cases) {
    const daysAgo = Math.floor((now - c.createdAt) / DAY);
    if (daysAgo >= 0 && daysAgo < 7) {
      bins[6 - daysAgo]++;
    }
  }
  return bins;
}

function buildMonthlyData(cases: Case[]): number[] {
  const now = Date.now();
  const DAY = 86_400_000;
  const bins = new Array<number>(12).fill(0);
  for (const c of cases) {
    const cDate = new Date(c.createdAt);
    const nowDate = new Date(now);
    const monthsAgo =
      (nowDate.getFullYear() - cDate.getFullYear()) * 12 +
      (nowDate.getMonth() - cDate.getMonth());
    if (monthsAgo >= 0 && monthsAgo < 12) {
      bins[11 - monthsAgo]++;
    }
  }
  const hasMonthData = bins.some((v) => v > 0);
  if (!hasMonthData) {
    const weekBins = new Array<number>(4).fill(0);
    for (const c of cases) {
      const daysAgo = Math.floor((now - c.createdAt) / DAY);
      if (daysAgo >= 0 && daysAgo < 28) {
        weekBins[Math.floor(daysAgo / 7)]++;
      }
    }
    return weekBins.reverse();
  }
  return bins;
}

const WEEK_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function getMonthLabels(cases: Case[]): string[] {
  const now = new Date();
  const hasMonthData = cases.some((c) => {
    const cDate = new Date(c.createdAt);
    const monthsAgo =
      (now.getFullYear() - cDate.getFullYear()) * 12 +
      (now.getMonth() - cDate.getMonth());
    return monthsAgo >= 0 && monthsAgo < 12;
  });
  if (hasMonthData) {
    return Array.from({ length: 12 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1);
      return MONTH_LABELS[d.getMonth()];
    });
  }
  return ["Week 1", "Week 2", "Week 3", "Week 4"];
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function AnalyticsPage() {
  const [trendTab, setTrendTab] = useState<"weekly" | "monthly">("weekly");

  const {
    data: stats,
    isLoading: statsLoading,
    refetch: refetchStats,
  } = useQuery<AdminStats>({
    queryKey: ["admin-stats"],
    queryFn: apiGetAdminStats,
  });

  const {
    data: cases = [],
    isLoading: casesLoading,
    refetch: refetchCases,
  } = useQuery<Case[]>({
    queryKey: ["admin-cases-analytics"],
    queryFn: () => apiGetCases(),
  });

  // Real-time subscriptions for live analytics
  useRealtimeTable("cases", () => {
    void refetchCases();
    void refetchStats();
  });
  useRealtimeTable("profiles", () => {
    void refetchStats();
  });
  useRealtimeTable("lawyers", () => {
    void refetchStats();
  });

  const isLoading = statsLoading || casesLoading;

  const categoryBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const c of cases) {
      counts[c.category] = (counts[c.category] ?? 0) + 1;
    }
    return CASE_CATEGORIES.map((cat) => ({
      label: cat,
      count: counts[cat] ?? 0,
    })).sort((a, b) => b.count - a.count);
  }, [cases]);

  const maxCatCount = Math.max(...categoryBreakdown.map((c) => c.count), 1);

  const weeklyData = useMemo(() => buildWeeklyData(cases), [cases]);
  const monthlyData = useMemo(() => buildMonthlyData(cases), [cases]);
  const monthLabels = useMemo(() => getMonthLabels(cases), [cases]);
  const trendData = trendTab === "weekly" ? weeklyData : monthlyData;
  const trendLabels = trendTab === "weekly" ? WEEK_LABELS : monthLabels;

  const statusBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const c of cases) {
      counts[c.status] = (counts[c.status] ?? 0) + 1;
    }
    return counts;
  }, [cases]);

  const total = cases.length;
  const resolvedCount =
    (statusBreakdown.Resolved ?? 0) + (statusBreakdown.Approved ?? 0);
  const resolvedPct = total > 0 ? Math.round((resolvedCount / total) * 100) : 0;

  const statusItems = [
    { label: "Pending", count: statusBreakdown.Pending ?? 0, color: AMBER },
    { label: "In Review", count: statusBreakdown.InReview ?? 0, color: NAVY },
    { label: "Approved", count: statusBreakdown.Approved ?? 0, color: GREEN },
    {
      label: "In Progress",
      count: statusBreakdown.InProgress ?? 0,
      color: TEAL,
    },
    { label: "Resolved", count: statusBreakdown.Resolved ?? 0, color: GREEN },
    { label: "Rejected", count: statusBreakdown.Rejected ?? 0, color: RED },
  ];
  const maxStatusCount = Math.max(...statusItems.map((s) => s.count), 1);

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto overflow-x-hidden">
      {/* Page header */}
      <div className="flex items-start gap-3 min-w-0">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 bg-accent/10 text-accent">
          <BarChart3 className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <h1
            className="font-display font-bold text-foreground"
            style={{ fontSize: "clamp(1.25rem, 3vw + 0.25rem, 1.875rem)" }}
          >
            Analytics
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Platform performance and case statistics
          </p>
        </div>
      </div>

      {/* Metric cards */}
      <div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4"
        data-ocid="analytics.metrics.section"
      >
        <MetricCard
          label="Total Cases"
          value={stats?.totalCases ?? 0}
          icon={<Briefcase className="w-5 h-5" />}
          accent={NAVY}
          loading={isLoading}
          ocid="analytics.total_cases.card"
        />
        <MetricCard
          label="Pending Cases"
          value={stats?.openCases ?? 0}
          icon={<Clock className="w-5 h-5" />}
          accent={AMBER}
          loading={isLoading}
          ocid="analytics.pending_cases.card"
        />
        <MetricCard
          label="Resolved Cases"
          value={stats?.resolvedCases ?? 0}
          icon={<CheckCircle className="w-5 h-5" />}
          accent={GREEN}
          loading={isLoading}
          ocid="analytics.resolved_cases.card"
        />
        <MetricCard
          label="User Registrations"
          value={stats?.totalUsers ?? 0}
          icon={<Users className="w-5 h-5" />}
          accent={TEAL}
          loading={isLoading}
          ocid="analytics.users.card"
        />
      </div>

      {/* Trend chart + Status breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 w-full overflow-hidden">
        {/* Trend chart */}
        <Card className="rounded-xl border border-border shadow-sm overflow-hidden">
          <CardHeader className="px-4 sm:px-5 py-4 border-b border-border">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <CardTitle className="text-base flex items-center gap-2">
                <TrendingUp className="w-4 h-4" style={{ color: TEAL }} />
                Case Trends
              </CardTitle>
              <Tabs
                value={trendTab}
                onValueChange={(v) => setTrendTab(v as "weekly" | "monthly")}
              >
                <TabsList className="h-9">
                  <TabsTrigger
                    value="weekly"
                    className="text-xs px-4 min-h-[36px]"
                    data-ocid="analytics.weekly.tab"
                  >
                    Weekly
                  </TabsTrigger>
                  <TabsTrigger
                    value="monthly"
                    className="text-xs px-4 min-h-[36px]"
                    data-ocid="analytics.monthly.tab"
                  >
                    Monthly
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-5">
            {isLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-[120px] w-full rounded-lg" />
                <div className="flex justify-between">
                  {Array.from({ length: 7 }, (_, i) => `sk-lbl-${i}`).map(
                    (k) => (
                      <Skeleton key={k} className="h-3 w-6" />
                    ),
                  )}
                </div>
              </div>
            ) : (
              <div
                data-ocid="analytics.trend_chart.section"
                className="w-full overflow-hidden"
              >
                <SparkLineChart
                  data={trendData}
                  labels={trendLabels}
                  color={TEAL}
                  height={120}
                />
                <div className="flex items-center gap-2 mt-3">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: TEAL }}
                  />
                  <span className="text-xs text-muted-foreground">
                    Cases filed per{" "}
                    {trendTab === "weekly"
                      ? "day (last 7 days)"
                      : "month (last 12 months)"}
                  </span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Status breakdown */}
        <Card className="rounded-xl border border-border shadow-sm overflow-hidden">
          <CardHeader className="px-4 sm:px-5 py-4 border-b border-border">
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="w-4 h-4" style={{ color: NAVY }} />
              Case Status Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 space-y-4">
            {!isLoading && (
              <p className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">
                  {resolvedPct}%
                </span>{" "}
                of cases are resolved
              </p>
            )}

            <div
              className="flex flex-wrap gap-2"
              data-ocid="analytics.status_pills.section"
            >
              {isLoading
                ? Array.from({ length: 4 }, (_, i) => `sk-pill-${i}`).map(
                    (k) => (
                      <Skeleton key={k} className="h-9 w-28 rounded-full" />
                    ),
                  )
                : statusItems.map((item) => (
                    <StatusPill
                      key={item.label}
                      label={item.label}
                      count={item.count}
                      color={item.color}
                    />
                  ))}
            </div>

            <div className="space-y-2.5 pt-2 border-t border-border">
              {isLoading
                ? Array.from({ length: 5 }, (_, i) => `sk-sbar-${i}`).map(
                    (k) => <Skeleton key={k} className="h-5 w-full rounded" />,
                  )
                : statusItems.map((item) => (
                    <Bar
                      key={item.label}
                      value={item.count}
                      max={maxStatusCount}
                      color={item.color}
                      label={item.label}
                    />
                  ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Case distribution by category */}
      <Card className="rounded-xl border border-border shadow-sm overflow-hidden">
        <CardHeader className="px-4 sm:px-5 py-4 border-b border-border">
          <CardTitle className="text-base flex items-center gap-2">
            <BarChart3 className="w-4 h-4" style={{ color: TEAL }} />
            Case Distribution by Category
          </CardTitle>
        </CardHeader>
        <CardContent
          className="p-4 sm:p-5 space-y-3"
          data-ocid="analytics.category_chart.section"
        >
          {isLoading ? (
            Array.from({ length: 6 }, (_, i) => `sk-cat-${i}`).map((k) => (
              <Skeleton key={k} className="h-5 w-full rounded" />
            ))
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {categoryBreakdown.map((cat) => (
                <Bar
                  key={cat.label}
                  value={cat.count}
                  max={maxCatCount}
                  color={TEAL}
                  label={cat.label}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Summary badges */}
      <div className="flex flex-wrap gap-2 pb-2">
        {[
          { label: "Total Lawyers", value: stats?.totalLawyers ?? 0 },
          { label: "Pending Lawyers", value: stats?.pendingLawyers ?? 0 },
          { label: "Total Complaints", value: stats?.totalComplaints ?? 0 },
        ].map((item) => (
          <Badge
            key={item.label}
            variant="outline"
            className="text-sm px-3 py-1.5 rounded-full border-border"
          >
            {item.label}:{" "}
            {isLoading ? "…" : <strong className="ml-1">{item.value}</strong>}
          </Badge>
        ))}
      </div>
    </div>
  );
}
