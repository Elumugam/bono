import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import {
  Activity,
  BarChart3,
  Briefcase,
  CheckCircle2,
  Clock,
  Download,
  Scale,
  TrendingUp,
  Users,
} from "lucide-react";
import { useMemo } from "react";
import { useRealtimeTable } from "../../hooks/use-realtime";
import {
  apiGetAdminStats,
  apiGetCases,
  apiGetLawyers,
  apiGetUsers,
} from "../../lib/api";

const MONTHLY_DATA = [
  { month: "Nov", cases: 86, resolved: 72 },
  { month: "Dec", cases: 94, resolved: 80 },
  { month: "Jan", cases: 112, resolved: 98 },
  { month: "Feb", cases: 108, resolved: 95 },
  { month: "Mar", cases: 124, resolved: 110 },
  { month: "Apr", cases: 138, resolved: 118 },
];

const CATEGORY_COLORS = [
  "bg-primary",
  "bg-accent",
  "bg-blue-500",
  "bg-purple-500",
  "bg-yellow-500",
  "bg-green-500",
  "bg-pink-500",
  "bg-orange-500",
  "bg-cyan-500",
];

const RECENT_ACTIVITIES = [
  {
    action: "New case filed",
    detail: "Property Dispute — Arjun Kumar",
    time: "2 min ago",
    type: "case",
  },
  {
    action: "Lawyer approved",
    detail: "Priya Nair — Family Law",
    time: "18 min ago",
    type: "lawyer",
  },
  {
    action: "Case resolved",
    detail: "Civil Case — Consumer Complaint",
    time: "45 min ago",
    type: "resolved",
  },
  {
    action: "New user registered",
    detail: "Manoj Raj joined the platform",
    time: "1 hr ago",
    type: "user",
  },
  {
    action: "Case assigned",
    detail: "Criminal Case → Adv. Raman",
    time: "2 hr ago",
    type: "assign",
  },
  {
    action: "Complaint received",
    detail: "Service complaint from Karthik",
    time: "3 hr ago",
    type: "complaint",
  },
  {
    action: "New case filed",
    detail: "Employment Issue — Deepa Nair",
    time: "4 hr ago",
    type: "case",
  },
  {
    action: "Case status updated",
    detail: "Family Case → In Review",
    time: "5 hr ago",
    type: "update",
  },
  {
    action: "Lawyer registered",
    detail: "Adv. Sundaram applied for approval",
    time: "6 hr ago",
    type: "lawyer",
  },
  {
    action: "Case escalated",
    detail: "Cyber Crime escalated by chatbot",
    time: "7 hr ago",
    type: "escalate",
  },
];

const ACTIVITY_ICON_MAP: Record<
  string,
  { color: string; Icon: typeof Activity }
> = {
  case: { color: "bg-primary/15 text-primary", Icon: Briefcase },
  lawyer: { color: "bg-accent/15 text-accent", Icon: Scale },
  resolved: { color: "bg-green-500/15 text-green-500", Icon: CheckCircle2 },
  user: { color: "bg-blue-500/15 text-blue-500", Icon: Users },
  assign: { color: "bg-purple-500/15 text-purple-500", Icon: Scale },
  complaint: { color: "bg-yellow-500/15 text-yellow-500", Icon: BarChart3 },
  update: { color: "bg-sky-500/15 text-sky-500", Icon: TrendingUp },
  escalate: { color: "bg-destructive/15 text-destructive", Icon: Activity },
};

export default function AdminReportsPage() {
  const maxMonthly = Math.max(...MONTHLY_DATA.map((d) => d.cases));

  const {
    data: stats,
    isLoading: statsLoading,
    refetch: refetchStats,
  } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: apiGetAdminStats,
    refetchInterval: 30000,
  });

  const { data: cases = [], refetch: refetchCases } = useQuery<
    import("../../types").Case[]
  >({
    queryKey: ["cases", "all"],
    queryFn: () => apiGetCases(),
    refetchInterval: 30000,
  });

  const { data: lawyers = [], refetch: refetchLawyers } = useQuery({
    queryKey: ["lawyers"],
    queryFn: apiGetLawyers,
    refetchInterval: 60000,
  });

  const { data: users = [], refetch: refetchUsers } = useQuery({
    queryKey: ["admin-users"],
    queryFn: apiGetUsers,
    refetchInterval: 60000,
  });

  // Real-time subscriptions for live reports
  useRealtimeTable("cases", () => {
    void refetchCases();
    void refetchStats();
  });
  useRealtimeTable("profiles", () => {
    void refetchUsers();
    void refetchStats();
  });
  useRealtimeTable("lawyers", () => {
    void refetchLawyers();
    void refetchStats();
  });

  const pendingCases = cases.filter((c) => c.status === "Pending").length;
  const resolvedCases = cases.filter(
    (c) => c.status === "Resolved" || c.status === "Approved",
  ).length;
  const activeLawyers = lawyers.filter((l) => l.status === "Approved").length;

  const statCards = [
    {
      label: "Total Cases",
      value: statsLoading ? null : (stats?.totalCases ?? cases.length),
      icon: Briefcase,
      color: "text-primary",
      bg: "bg-primary/10",
      trend: "+12%",
      positive: true,
    },
    {
      label: "Open Cases",
      value: statsLoading ? null : pendingCases,
      icon: Clock,
      color: "text-yellow-500",
      bg: "bg-yellow-500/10",
      trend: `${pendingCases} pending`,
      positive: false,
    },
    {
      label: "Resolved Cases",
      value: statsLoading ? null : resolvedCases,
      icon: CheckCircle2,
      color: "text-green-500",
      bg: "bg-green-500/10",
      trend: "+18%",
      positive: true,
    },
    {
      label: "Active Lawyers",
      value: statsLoading ? null : activeLawyers,
      icon: Scale,
      color: "text-accent",
      bg: "bg-accent/10",
      trend: `${lawyers.filter((l) => l.status === "Pending").length} pending`,
      positive: true,
    },
    {
      label: "Registered Users",
      value: statsLoading ? null : (stats?.totalUsers ?? users.length),
      icon: Users,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
      trend: "+8%",
      positive: true,
    },
  ];

  const categoryStats = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const c of cases) {
      counts[c.category] = (counts[c.category] ?? 0) + 1;
    }
    const total = cases.length || 1;
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([cat, count]) => ({
        cat,
        count,
        pct: Math.round((count / total) * 100),
      }));
  }, [cases]);

  const statusDistribution = useMemo(() => {
    const statuses = [
      "Pending",
      "InProgress",
      "InReview",
      "Approved",
      "Resolved",
      "Rejected",
    ] as const;
    const total = cases.length || 1;
    return statuses.map((s) => {
      const count = cases.filter((c) => c.status === s).length;
      return { status: s, count, pct: Math.round((count / total) * 100) };
    });
  }, [cases]);

  const maxStatusCount = Math.max(1, ...statusDistribution.map((s) => s.count));

  return (
    <div
      className="p-4 sm:p-6 space-y-6 overflow-x-hidden"
      data-ocid="admin_reports.page"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1
            className="font-display font-bold text-foreground"
            style={{ fontSize: "clamp(1.25rem, 3vw + 0.25rem, 1.875rem)" }}
          >
            Reports & Analytics
          </h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            Platform performance overview and case statistics
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="gap-2 w-full sm:w-auto min-h-[44px]"
          data-ocid="admin_reports.export.button"
        >
          <Download className="w-4 h-4" />
          Export Report
        </Button>
      </div>

      {/* Summary Stat Cards */}
      <div
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3"
        data-ocid="admin_reports.stats.section"
      >
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="card-legal p-4"
              data-ocid={`admin_reports.stat.item.${i + 1}`}
            >
              {statsLoading ? (
                <div className="space-y-2">
                  <Skeleton className="w-9 h-9 rounded-lg" />
                  <Skeleton className="h-7 w-16 mt-2" />
                  <Skeleton className="h-3 w-24" />
                </div>
              ) : (
                <>
                  <div
                    className={`w-9 h-9 rounded-lg ${card.bg} flex items-center justify-center ${card.color} mb-3`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <p className="text-2xl font-display font-black text-foreground">
                    {card.value ?? 0}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-tight">
                    {card.label}
                  </p>
                  <Badge
                    variant="outline"
                    className={`mt-2 text-xs ${
                      card.positive
                        ? "bg-accent/10 text-accent border-accent/30"
                        : "bg-yellow-500/10 text-yellow-600 border-yellow-500/30"
                    }`}
                  >
                    {card.trend}
                  </Badge>
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full overflow-hidden">
        {/* Monthly Trend */}
        <div
          className="card-legal p-4 sm:p-5 overflow-hidden"
          data-ocid="admin_reports.monthly_chart.section"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-semibold text-foreground text-sm">
                Cases Filed vs Resolved
              </h2>
              <p className="text-xs text-muted-foreground">Last 6 months</p>
            </div>
            <TrendingUp className="w-4 h-4 text-accent" />
          </div>
          <div className="space-y-3">
            {MONTHLY_DATA.map((d, i) => (
              <div
                key={d.month}
                className="space-y-1.5"
                data-ocid={`admin_reports.monthly.item.${i + 1}`}
              >
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="font-medium w-8 text-foreground">
                    {d.month}
                  </span>
                  <span>
                    {d.cases} filed · {d.resolved} resolved
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="h-2.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-700"
                      style={{ width: `${(d.cases / maxMonthly) * 100}%` }}
                    />
                  </div>
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-accent transition-all duration-700"
                      style={{ width: `${(d.resolved / maxMonthly) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex gap-4 mt-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="inline-block w-3 h-1.5 rounded-sm bg-primary" />
              Filed
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block w-3 h-1.5 rounded-sm bg-accent" />
              Resolved
            </span>
          </div>
        </div>

        {/* Status Distribution */}
        <div
          className="card-legal p-4 sm:p-5 overflow-hidden"
          data-ocid="admin_reports.status_chart.section"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-semibold text-foreground text-sm">
                Case Status Distribution
              </h2>
              <p className="text-xs text-muted-foreground">
                {cases.length} total cases
              </p>
            </div>
            <BarChart3 className="w-4 h-4 text-primary" />
          </div>
          {cases.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              No cases data yet
            </div>
          ) : (
            <div className="space-y-2.5">
              {statusDistribution
                .filter((s) => s.count > 0)
                .map((s, i) => (
                  <div
                    key={s.status}
                    className="space-y-1"
                    data-ocid={`admin_reports.status.item.${i + 1}`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-foreground">
                        {s.status === "InProgress"
                          ? "In Progress"
                          : s.status === "InReview"
                            ? "In Review"
                            : s.status}
                      </span>
                      <span className="text-muted-foreground tabular-nums">
                        {s.count} ({s.pct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${(s.count / maxStatusCount) * 100}%`,
                          background:
                            CATEGORY_COLORS[i % CATEGORY_COLORS.length]
                              .replace("bg-", "var(--")
                              .replace("-500", ")") ?? "oklch(0.28 0.08 250)",
                        }}
                      />
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>

      {/* Category Breakdown + Activity Feed */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full overflow-hidden">
        {/* Category Breakdown */}
        <div
          className="card-legal p-4 sm:p-5 overflow-hidden"
          data-ocid="admin_reports.categories.section"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-semibold text-foreground text-sm">
                Case Category Breakdown
              </h2>
              <p className="text-xs text-muted-foreground">By case type</p>
            </div>
          </div>
          {categoryStats.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              No category data yet
            </div>
          ) : (
            <div className="space-y-3">
              {categoryStats.slice(0, 8).map((item, i) => (
                <div
                  key={item.cat}
                  className="flex items-center gap-3"
                  data-ocid={`admin_reports.category.item.${i + 1}`}
                >
                  <div
                    className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${CATEGORY_COLORS[i % CATEGORY_COLORS.length]}`}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-medium text-foreground truncate">
                        {item.cat}
                      </span>
                      <span className="text-muted-foreground ml-2 flex-shrink-0 tabular-nums">
                        {item.count}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${CATEGORY_COLORS[i % CATEGORY_COLORS.length]}`}
                        style={{ width: `${item.pct}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground w-8 text-right tabular-nums flex-shrink-0">
                    {item.pct}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Activity Feed */}
        <div
          className="card-legal p-4 sm:p-5"
          data-ocid="admin_reports.activity.section"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-semibold text-foreground text-sm">
                Recent Activity
              </h2>
              <p className="text-xs text-muted-foreground">
                Last 10 platform actions
              </p>
            </div>
            <Activity className="w-4 h-4 text-muted-foreground" />
          </div>
          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {RECENT_ACTIVITIES.map((activity, actIdx) => {
              const cfg =
                ACTIVITY_ICON_MAP[activity.type] ?? ACTIVITY_ICON_MAP.case;
              const Icon = cfg.Icon;
              return (
                <div
                  key={`${activity.action}-${activity.time}`}
                  className="flex items-start gap-3"
                  data-ocid={`admin_reports.activity.item.${actIdx + 1}`}
                >
                  <div
                    className={`w-7 h-7 rounded-lg ${cfg.color} flex items-center justify-center flex-shrink-0 mt-0.5`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-foreground leading-tight">
                      {activity.action}
                    </p>
                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                      {activity.detail}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground flex-shrink-0 mt-0.5 whitespace-nowrap">
                    {activity.time}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Recent Cases */}
      {cases.length > 0 && (
        <div
          className="card-legal p-4 sm:p-5"
          data-ocid="admin_reports.recent_cases.section"
        >
          <h2 className="font-semibold text-foreground text-sm mb-4">
            Latest Filed Cases
          </h2>
          <div className="overflow-x-auto -mx-4 sm:mx-0 px-4 sm:px-0">
            <table className="w-full min-w-[500px]">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 pr-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Title
                  </th>
                  <th className="text-left py-2 pr-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Category
                  </th>
                  <th className="text-left py-2 pr-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Status
                  </th>
                  <th className="text-right py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Filed
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {[...cases]
                  .sort((a, b) => b.createdAt - a.createdAt)
                  .slice(0, 6)
                  .map((c, i) => (
                    <tr
                      key={c.id}
                      className="hover:bg-muted/20 transition-colors"
                      data-ocid={`admin_reports.recent_case.item.${i + 1}`}
                    >
                      <td className="py-2.5 pr-4">
                        <p className="text-sm font-medium text-foreground truncate max-w-[200px]">
                          {c.title}
                        </p>
                      </td>
                      <td className="py-2.5 pr-4">
                        <span className="text-xs text-muted-foreground">
                          {c.category}
                        </span>
                      </td>
                      <td className="py-2.5 pr-4">
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                            c.status === "Pending"
                              ? "bg-yellow-500/15 text-yellow-700"
                              : c.status === "Approved" ||
                                  c.status === "Resolved"
                                ? "bg-green-500/15 text-green-700"
                                : c.status === "Rejected"
                                  ? "bg-destructive/15 text-destructive"
                                  : "bg-accent/15 text-accent"
                          }`}
                        >
                          {c.status}
                        </span>
                      </td>
                      <td className="py-2.5 text-right">
                        <span className="text-xs text-muted-foreground whitespace-nowrap">
                          {formatDistanceToNow(c.createdAt, {
                            addSuffix: true,
                          })}
                        </span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
