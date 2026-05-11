import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { formatDistanceToNow } from "date-fns";
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  Bell,
  Briefcase,
  CheckCircle,
  CheckCircle2,
  Clock,
  Link2,
  MessageCircle,
  MessageSquare,
  Phone,
  Scale,
  TrendingUp,
  UserCog,
  Users,
  XCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Spinner } from "../../components/ui/Spinner";
import { useRealtimeTable } from "../../hooks/use-realtime";
import {
  apiApproveLawyer,
  apiGetAdminStats,
  apiGetCases,
  apiGetLawyers,
  apiRejectLawyer,
} from "../../lib/api";
import { createOptimisticHelper } from "../../lib/optimistic-utils";
import type { CaseStatus } from "../../types";

const CASE_STATUS_COLORS: Record<CaseStatus, string> = {
  Pending: "bg-yellow-500/20 text-yellow-700 dark:text-yellow-300",
  InProgress: "bg-accent/20 text-accent",
  InReview: "bg-purple-500/20 text-purple-700 dark:text-purple-300",
  Approved: "bg-green-500/20 text-green-700 dark:text-green-300",
  Rejected: "bg-destructive/20 text-destructive",
  Resolved: "bg-green-500/20 text-green-700 dark:text-green-300",
};

const CASE_STATUS_LABELS: Record<CaseStatus, string> = {
  Pending: "Pending",
  InProgress: "In Progress",
  InReview: "In Review",
  Approved: "Approved",
  Rejected: "Rejected",
  Resolved: "Resolved",
};

const QUICK_ACTIONS = [
  {
    label: "Manage Users",
    href: "/admin/user-management",
    icon: UserCog,
    color: "text-primary bg-primary/10",
  },
  {
    label: "Approve Lawyers",
    href: "/admin/lawyers",
    icon: Scale,
    color: "text-accent bg-accent/10",
  },
  {
    label: "Review Cases",
    href: "/admin/cases",
    icon: Briefcase,
    color: "text-blue-500 bg-blue-500/10",
  },
  {
    label: "Complaints",
    href: "/admin/complaints",
    icon: MessageSquare,
    color: "text-yellow-500 bg-yellow-500/10",
  },
  {
    label: "Analytics",
    href: "/admin/analytics",
    icon: BarChart3,
    color: "text-purple-500 bg-purple-500/10",
  },
  {
    label: "Reports",
    href: "/admin/reports",
    icon: TrendingUp,
    color: "text-sky-500 bg-sky-500/10",
  },
  {
    label: "Helplines",
    href: "/admin/helplines",
    icon: Phone,
    color: "text-green-500 bg-green-500/10",
  },
  {
    label: "Filing Links",
    href: "/admin/case-filing-links",
    icon: Link2,
    color: "text-orange-500 bg-orange-500/10",
  },
  {
    label: "Notifications",
    href: "/admin/notifications",
    icon: Bell,
    color: "text-destructive bg-destructive/10",
  },
  {
    label: "Case Info",
    href: "/admin/case-info",
    icon: MessageCircle,
    color: "text-teal-500 bg-teal-500/10",
  },
];

export default function AdminDashboardPage() {
  const queryClient = useQueryClient();
  const [confirmLawyerId, setConfirmLawyerId] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<"approve" | "reject">(
    "approve",
  );

  useEffect(() => {
    document.title = "BONO - Admin Dashboard";
  }, []);

  const {
    data: stats,
    isLoading: statsLoading,
    refetch: refetchStats,
  } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: apiGetAdminStats,
    refetchInterval: 30000,
  });

  const {
    data: cases = [],
    isLoading: casesLoading,
    refetch: refetchCases,
  } = useQuery({
    queryKey: ["cases", "all"],
    queryFn: () => apiGetCases(),
    refetchInterval: 30000,
  });

  const {
    data: lawyers = [],
    isLoading: lawyersLoading,
    refetch: refetchLawyers,
  } = useQuery({
    queryKey: ["lawyers"],
    queryFn: apiGetLawyers,
    refetchInterval: 30000,
  });

  // Real-time subscriptions for live updates
  useRealtimeTable("cases", () => {
    void refetchCases();
    void refetchStats();
  });
  useRealtimeTable("profiles", () => {
    void refetchStats();
  });
  useRealtimeTable("lawyers", () => {
    void refetchLawyers();
    void refetchStats();
  });

  const approve = useMutation({
    mutationFn: apiApproveLawyer,
    onMutate: async (lawyerId: string) => {
      await queryClient.cancelQueries({ queryKey: ["lawyers"] });
      const { rollback } = createOptimisticHelper<typeof lawyers>(queryClient, [
        "lawyers",
      ]);
      queryClient.setQueryData(["lawyers"], (old: typeof lawyers = []) =>
        old.map((l) =>
          l.id === lawyerId ? { ...l, status: "Approved" as const } : l,
        ),
      );
      return { rollback };
    },
    onError: (_err, _vars, context) => {
      context?.rollback();
      toast.error("Failed to approve lawyer. Please try again.");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lawyers"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      toast.success("Lawyer approved successfully.");
      setConfirmLawyerId(null);
    },
  });

  const reject = useMutation({
    mutationFn: (id: string) => apiRejectLawyer(id),
    onMutate: async (lawyerId: string) => {
      await queryClient.cancelQueries({ queryKey: ["lawyers"] });
      const { rollback } = createOptimisticHelper<typeof lawyers>(queryClient, [
        "lawyers",
      ]);
      queryClient.setQueryData(["lawyers"], (old: typeof lawyers = []) =>
        old.map((l) =>
          l.id === lawyerId ? { ...l, status: "Rejected" as const } : l,
        ),
      );
      return { rollback };
    },
    onError: (_err, _vars, context) => {
      context?.rollback();
      toast.error("Failed to reject lawyer. Please try again.");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lawyers"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      toast.success("Lawyer application rejected.");
      setConfirmLawyerId(null);
    },
  });

  const pendingCasesCount = cases.filter((c) => c.status === "Pending").length;
  const assignedCasesCount = cases.filter(
    (c) => c.status === "InProgress",
  ).length;
  const approvedCasesCount = cases.filter(
    (c) => c.status === "Approved" || c.status === "Resolved",
  ).length;

  const primaryStatCards = stats
    ? [
        {
          label: "Total Users",
          value: stats.totalUsers,
          icon: Users,
          color: "text-primary",
          bg: "bg-primary/10",
          href: "/admin/user-management",
        },
        {
          label: "Total Lawyers",
          value: stats.totalLawyers,
          icon: Scale,
          color: "text-accent",
          bg: "bg-accent/10",
          href: "/admin/lawyers",
        },
        {
          label: "Total Cases",
          value: stats.totalCases,
          icon: Briefcase,
          color: "text-blue-500",
          bg: "bg-blue-500/10",
          href: "/admin/cases",
        },
        {
          label: "Total Complaints",
          value: stats.totalComplaints,
          icon: MessageSquare,
          color: "text-yellow-500",
          bg: "bg-yellow-500/10",
          href: "/admin/complaints",
        },
      ]
    : [];

  const caseStatCards = stats
    ? [
        {
          label: "Pending Cases",
          value: pendingCasesCount,
          icon: Clock,
          color: "text-yellow-500",
          bg: "bg-yellow-500/10",
          href: "/admin/cases",
        },
        {
          label: "Active Cases",
          value: assignedCasesCount,
          icon: TrendingUp,
          color: "text-sky-500",
          bg: "bg-sky-500/10",
          href: "/admin/cases",
        },
        {
          label: "Resolved Cases",
          value: approvedCasesCount,
          icon: CheckCircle2,
          color: "text-green-500",
          bg: "bg-green-500/10",
          href: "/admin/cases",
        },
        {
          label: "Pending Approvals",
          value: stats.pendingLawyers,
          icon: AlertCircle,
          color: "text-destructive",
          bg: "bg-destructive/10",
          href: "/admin/lawyers",
        },
      ]
    : [];

  const pendingLawyers = lawyers.filter((l) => l.status === "Pending");
  const recentCases = [...cases]
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 6);

  const selectedLawyerName =
    lawyers.find((l) => l.id === confirmLawyerId)?.name ?? "";

  return (
    <div
      className="p-4 sm:p-6 space-y-8 overflow-x-hidden"
      data-ocid="admin_dashboard.page"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 flex-wrap">
        <div>
          <h1
            className="font-display font-bold text-foreground"
            style={{ fontSize: "clamp(1.25rem, 3vw + 0.25rem, 1.875rem)" }}
          >
            Admin Dashboard
          </h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            Platform overview — real-time analytics
          </p>
        </div>
        {stats && stats.pendingLawyers > 0 && (
          <Link to="/admin/lawyers">
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive font-medium min-h-[44px] w-full sm:w-auto">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {stats.pendingLawyers} pending lawyer approval
              {stats.pendingLawyers !== 1 ? "s" : ""}
            </div>
          </Link>
        )}
      </div>

      {/* Primary Stat Cards */}
      <section>
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Platform Overview
        </p>
        {statsLoading ? (
          <div
            className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
            data-ocid="admin_dashboard.loading_state"
          >
            {(["a", "b", "c", "d"] as const).map((k) => (
              <Skeleton key={k} className="h-28 rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {primaryStatCards.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.label}
                  to={card.href as "/admin/user-management"}
                  data-ocid={`admin_dashboard.stat.${card.label.toLowerCase().replace(/\s+/g, "_")}.card`}
                >
                  <div className="card-legal p-4 sm:p-5 group hover:border-accent/40 cursor-pointer transition-all min-h-[7rem] flex flex-col justify-between hover:shadow-elevated">
                    <div
                      className={`w-10 h-10 rounded-xl ${card.bg} flex items-center justify-center ${card.color} mb-auto`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="mt-3">
                      <p
                        className="font-display font-black text-foreground"
                        style={{ fontSize: "clamp(1.5rem, 3.5vw, 2rem)" }}
                      >
                        {card.value}
                      </p>
                      <p className="text-xs text-muted-foreground leading-tight mt-0.5 font-medium">
                        {card.label}
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Case Status Cards */}
      {!statsLoading && caseStatCards.length > 0 && (
        <section>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Case Status
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {caseStatCards.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.label}
                  to={card.href as "/admin/cases"}
                  data-ocid={`admin_dashboard.stat.${card.label.toLowerCase().replace(/\s+/g, "_")}.card`}
                >
                  <div className="card-legal p-4 sm:p-5 group hover:border-accent/40 cursor-pointer transition-all min-h-[7rem] flex flex-col justify-between hover:shadow-elevated">
                    <div
                      className={`w-10 h-10 rounded-xl ${card.bg} flex items-center justify-center ${card.color}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="mt-3">
                      <p
                        className="font-display font-black text-foreground"
                        style={{ fontSize: "clamp(1.5rem, 3.5vw, 2rem)" }}
                      >
                        {card.value}
                      </p>
                      <p className="text-xs text-muted-foreground leading-tight mt-0.5 font-medium">
                        {card.label}
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Quick Actions */}
      <section>
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Quick Actions
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.href}
                to={action.href as "/admin/user-management"}
                data-ocid={`admin_dashboard.quick_action.${action.label.toLowerCase().replace(/\s+/g, "_")}.link`}
              >
                <div className="card-legal p-3 sm:p-4 flex flex-col items-center gap-2 text-center hover:bg-muted/30 transition-colors cursor-pointer group min-h-[80px] justify-center">
                  <div
                    className={`w-10 h-10 rounded-lg ${action.color} flex items-center justify-center`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-medium text-foreground leading-tight">
                    {action.label}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recent Activity + Pending Approvals */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Cases */}
        <div className="card-legal p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-foreground text-sm sm:text-base">
              Recent Cases
            </h2>
            <Link to="/admin/cases">
              <Button
                variant="ghost"
                size="sm"
                className="text-xs text-muted-foreground hover:text-foreground min-h-[36px]"
                data-ocid="admin_dashboard.view_all_cases.link"
              >
                View all <ArrowRight className="w-3 h-3 ml-1" />
              </Button>
            </Link>
          </div>

          <div className="space-y-1">
            {casesLoading ? (
              (["a", "b", "c", "d"] as const).map((k) => (
                <div key={k} className="flex items-center gap-3 py-2.5">
                  <Skeleton className="h-4 flex-1" />
                  <Skeleton className="h-5 w-16 rounded-full" />
                </div>
              ))
            ) : recentCases.length === 0 ? (
              <p
                className="text-sm text-muted-foreground text-center py-6"
                data-ocid="admin_dashboard.cases.empty_state"
              >
                No cases yet.
              </p>
            ) : (
              recentCases.map((c, i) => (
                <Link
                  key={c.id}
                  to="/admin/cases/$caseId"
                  params={{ caseId: c.id }}
                >
                  <div
                    className="flex items-center justify-between py-2.5 border-b border-border last:border-0 hover:bg-muted/20 transition-colors rounded px-1 cursor-pointer"
                    data-ocid={`admin_dashboard.case.item.${i + 1}`}
                  >
                    <div className="flex-1 min-w-0 pr-3">
                      <p className="text-sm font-medium text-foreground truncate">
                        {c.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {c.category} ·{" "}
                        {formatDistanceToNow(c.createdAt, { addSuffix: true })}
                      </p>
                    </div>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${CASE_STATUS_COLORS[c.status]}`}
                    >
                      {CASE_STATUS_LABELS[c.status]}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Pending Lawyer Approvals */}
        <div className="card-legal p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-foreground text-sm sm:text-base flex items-center gap-2">
              Pending Lawyer Approvals
              {pendingLawyers.length > 0 && (
                <Badge className="bg-yellow-500/20 text-yellow-600 dark:text-yellow-400 border-yellow-500/30 text-xs px-1.5 py-0.5 rounded-full font-semibold">
                  {pendingLawyers.length}
                </Badge>
              )}
            </h2>
            <Link to="/admin/lawyers">
              <Button
                variant="ghost"
                size="sm"
                className="text-xs text-muted-foreground hover:text-foreground min-h-[36px]"
                data-ocid="admin_dashboard.view_all_lawyers.link"
              >
                View all <ArrowRight className="w-3 h-3 ml-1" />
              </Button>
            </Link>
          </div>
          <div className="space-y-2">
            {lawyersLoading ? (
              (["a", "b", "c"] as const).map((k) => (
                <div key={k} className="flex items-center gap-3 py-2.5">
                  <Skeleton className="h-4 flex-1" />
                  <Skeleton className="h-7 w-20 rounded" />
                </div>
              ))
            ) : pendingLawyers.length === 0 ? (
              <div
                className="text-center py-6"
                data-ocid="admin_dashboard.lawyers.empty_state"
              >
                <CheckCircle className="w-10 h-10 text-green-400/30 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">
                  No pending approvals.
                </p>
              </div>
            ) : (
              pendingLawyers.slice(0, 4).map((l, i) => (
                <div
                  key={l.id}
                  className="flex items-center gap-3 py-2.5 border-b border-border last:border-0"
                  data-ocid={`admin_dashboard.lawyer.item.${i + 1}`}
                >
                  <div className="w-9 h-9 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-bold text-accent">
                      {l.name.charAt(0)}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {l.name}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {l.specialization}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <Button
                      size="sm"
                      className="btn-legal-primary text-xs min-h-[36px] px-2.5"
                      onClick={() => {
                        setConfirmLawyerId(l.id);
                        setConfirmAction("approve");
                      }}
                      disabled={approve.isPending || reject.isPending}
                      data-ocid={`admin_dashboard.lawyer_approve.${i + 1}`}
                    >
                      <CheckCircle className="w-3 h-3 sm:mr-1" />
                      <span className="hidden sm:inline">Approve</span>
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-destructive/40 text-destructive hover:bg-destructive/10 text-xs min-h-[36px] px-2"
                      onClick={() => {
                        setConfirmLawyerId(l.id);
                        setConfirmAction("reject");
                      }}
                      disabled={approve.isPending || reject.isPending}
                      data-ocid={`admin_dashboard.lawyer_reject.${i + 1}`}
                    >
                      <XCircle className="w-3 h-3 sm:mr-1" />
                      <span className="hidden sm:inline">Reject</span>
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <AlertDialog
        open={!!confirmLawyerId}
        onOpenChange={(open) => {
          if (!open) setConfirmLawyerId(null);
        }}
      >
        <AlertDialogContent data-ocid="admin_dashboard.lawyer_action.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmAction === "approve"
                ? "Approve Lawyer"
                : "Reject Application"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmAction === "approve"
                ? `Are you sure you want to approve ${selectedLawyerName}? They will be able to accept cases immediately.`
                : `Are you sure you want to reject ${selectedLawyerName}'s application? This cannot be undone.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              data-ocid="admin_dashboard.lawyer_action.cancel_button"
              onClick={() => setConfirmLawyerId(null)}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="admin_dashboard.lawyer_action.confirm_button"
              className={
                confirmAction === "approve"
                  ? "btn-legal-primary"
                  : "bg-destructive text-destructive-foreground hover:bg-destructive/90"
              }
              onClick={() => {
                if (!confirmLawyerId) return;
                if (confirmAction === "approve") {
                  approve.mutate(confirmLawyerId);
                } else {
                  reject.mutate(confirmLawyerId);
                }
              }}
              disabled={approve.isPending || reject.isPending}
            >
              {approve.isPending || reject.isPending ? (
                <Spinner size="sm" />
              ) : confirmAction === "approve" ? (
                "Approve"
              ) : (
                "Reject"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
