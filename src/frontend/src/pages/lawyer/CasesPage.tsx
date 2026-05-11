import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { formatDistanceToNow } from "date-fns";
import {
  Briefcase,
  Calendar,
  CheckCircle,
  Mail,
  MessageSquare,
  Phone,
  Scale,
  Search,
  User,
  XCircle,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Spinner } from "../../components/ui/Spinner";
import { useAuth } from "../../hooks/use-auth";
import { useRealtimeTable } from "../../hooks/use-realtime";
import {
  apiGetLawyerCases,
  apiGetUsers,
  apiLawyerRespondToCase,
} from "../../lib/api";
import type { Case, CaseStatus } from "../../types";

const STATUS_CONFIG: Record<CaseStatus, { label: string; cls: string }> = {
  Pending: {
    label: "Pending",
    cls: "bg-yellow-500/15 text-yellow-700 border-yellow-500/30",
  },
  InProgress: {
    label: "In Progress",
    cls: "bg-accent/15 text-accent border-accent/30",
  },
  InReview: {
    label: "In Review",
    cls: "bg-purple-500/15 text-purple-700 border-purple-500/30",
  },
  Approved: {
    label: "Approved",
    cls: "bg-green-500/15 text-green-700 border-green-500/30",
  },
  Rejected: {
    label: "Rejected",
    cls: "bg-destructive/15 text-destructive border-destructive/30",
  },
  Resolved: {
    label: "Resolved",
    cls: "bg-green-500/15 text-green-700 border-green-500/30",
  },
};

type FilterTab = "All" | "Pending" | "Active" | "Completed";

const FILTER_TABS: { id: FilterTab; label: string; description: string }[] = [
  { id: "All", label: "All Cases", description: "Every assigned case" },
  { id: "Pending", label: "Pending", description: "Awaiting your response" },
  { id: "Active", label: "Active", description: "Currently in progress" },
  { id: "Completed", label: "Completed", description: "Resolved & closed" },
];

function matchesTab(c: Case, tab: FilterTab): boolean {
  if (tab === "All") return true;
  if (tab === "Pending") return c.status === "Pending";
  if (tab === "Active")
    return c.status === "InReview" || c.status === "InProgress";
  if (tab === "Completed")
    return c.status === "Resolved" || c.status === "Approved";
  return true;
}

function CaseCardSkeleton() {
  return (
    <Card className="border-border">
      <CardContent className="p-4 sm:p-5 space-y-3">
        <div className="flex items-start gap-4">
          <Skeleton className="w-10 h-10 rounded-xl flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function LawyerCasesPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<FilterTab>("All");
  const [pendingAction, setPendingAction] = useState<{
    caseId: string;
    action: "accept" | "reject";
  } | null>(null);

  useEffect(() => {
    document.title = "BONO - My Cases";
  }, []);

  const {
    data: cases = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["lawyer-cases", user?.id],
    queryFn: () => apiGetLawyerCases(user?.id ?? ""),
    enabled: !!user,
    refetchInterval: 30000,
  });

  // Real-time subscription filtered by lawyer_id
  useRealtimeTable(
    "cases",
    () => {
      void refetch();
    },
    user?.id ? { column: "lawyer_id", value: user.id } : undefined,
  );

  const { data: allUsers = [] } = useQuery({
    queryKey: ["admin-users"],
    queryFn: apiGetUsers,
    staleTime: 30000,
  });

  // userId → user profile
  const userMap = useMemo(() => {
    const map = new Map<string, (typeof allUsers)[number]>();
    for (const u of allUsers) map.set(u.id, u);
    return map;
  }, [allUsers]);

  const respond = useMutation({
    mutationFn: ({
      caseId,
      action,
    }: { caseId: string; action: "accept" | "reject" }) =>
      apiLawyerRespondToCase(caseId, action),
    onSuccess: (_, { action }) => {
      queryClient.invalidateQueries({ queryKey: ["lawyer-cases", user?.id] });
      toast.success(
        action === "accept"
          ? "Case accepted. You can now start working on it."
          : "Case declined. The client has been notified.",
      );
      setPendingAction(null);
    },
    onError: () => toast.error("Failed to update case. Please try again."),
  });

  const filtered = cases.filter((c: Case) => {
    const q = search.toLowerCase();
    const clientName = userMap.get(c.userId)?.name ?? "";
    const matchSearch =
      !q ||
      c.title.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      clientName.toLowerCase().includes(q);
    return matchSearch && matchesTab(c, activeTab);
  });

  const tabCounts: Record<FilterTab, number> = {
    All: cases.length,
    Pending: cases.filter((c) => c.status === "Pending").length,
    Active: cases.filter(
      (c) => c.status === "InReview" || c.status === "InProgress",
    ).length,
    Completed: cases.filter(
      (c) => c.status === "Resolved" || c.status === "Approved",
    ).length,
  };

  return (
    <div
      className="max-w-4xl mx-auto space-y-5 p-4 sm:p-6"
      data-ocid="lawyer_cases.page"
    >
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1
            className="font-display font-bold text-foreground"
            style={{ fontSize: "clamp(1.2rem, 4vw, 1.5rem)" }}
          >
            My Cases
          </h1>
          <p className="text-muted-foreground text-xs sm:text-sm mt-0.5">
            {cases.length} case{cases.length !== 1 ? "s" : ""} assigned to you
            across all stages
          </p>
        </div>
        {tabCounts.Pending > 0 && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-yellow-700 text-xs sm:text-sm font-medium">
            <span className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse flex-shrink-0" />
            {tabCounts.Pending} pending response
          </div>
        )}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        <Input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title, category, description or client name…"
          className="pl-9 input-legal min-h-[44px]"
          data-ocid="lawyer_cases.search.input"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors text-xs w-6 h-6 flex items-center justify-center rounded"
            aria-label="Clear search"
          >
            ✕
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div
        className="grid grid-cols-2 sm:grid-cols-4 gap-2"
        role="tablist"
        aria-label="Case filter tabs"
      >
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className="relative flex flex-col items-start px-2.5 sm:px-3 py-2.5 rounded-xl text-left text-sm font-medium transition-smooth border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring min-h-[56px] sm:min-h-[64px]"
            style={
              activeTab === tab.id
                ? {
                    background: "oklch(0.28 0.08 250)",
                    color: "oklch(0.97 0.005 0)",
                    borderColor: "oklch(0.28 0.08 250)",
                    boxShadow: "0 4px 12px oklch(0.28 0.08 250 / 0.25)",
                  }
                : {
                    background: "oklch(var(--card))",
                    color: "oklch(var(--muted-foreground))",
                    borderColor: "oklch(var(--border))",
                  }
            }
            data-ocid={`lawyer_cases.filter.${tab.id.toLowerCase()}.tab`}
          >
            <span className="font-semibold leading-tight text-xs sm:text-sm">
              {tab.label}
            </span>
            <span
              className="text-xs mt-0.5"
              style={
                activeTab === tab.id
                  ? { color: "oklch(0.82 0.04 250)" }
                  : { color: "oklch(var(--muted-foreground))" }
              }
            >
              {tabCounts[tab.id]} case{tabCounts[tab.id] !== 1 ? "s" : ""}
            </span>
          </button>
        ))}
      </div>

      {/* Active Tab Description */}
      <p className="text-xs text-muted-foreground -mt-1">
        {FILTER_TABS.find((t) => t.id === activeTab)?.description} ·{" "}
        <span className="font-medium text-foreground">{filtered.length}</span>{" "}
        showing
        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            className="ml-2 text-accent hover:text-accent/80 transition-colors"
          >
            Clear search
          </button>
        )}
      </p>

      {/* Cases List */}
      {isLoading ? (
        <div className="space-y-3" data-ocid="lawyer_cases.loading_state">
          {[1, 2, 3, 4].map((i) => (
            <CaseCardSkeleton key={i} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card
          className="border-dashed border-border"
          data-ocid="lawyer_cases.empty_state"
        >
          <CardContent className="p-10 sm:p-12 flex flex-col items-center text-center">
            <Briefcase className="w-12 h-12 sm:w-14 sm:h-14 text-muted-foreground/30 mb-3" />
            <p className="font-semibold text-foreground mb-2">No cases found</p>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-sm">
              {cases.length === 0
                ? "No cases have been assigned to you yet. Once admin assigns you a case, it will appear here."
                : "No cases match your current search or filter. Try adjusting your criteria."}
            </p>
            {search && (
              <Button
                variant="outline"
                size="sm"
                className="mt-4 min-h-[44px]"
                onClick={() => setSearch("")}
              >
                Clear search
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((c, i) => {
            const isRejected = c.status === "Rejected";
            const needsResponse = c.status === "Pending";
            const isResponding =
              respond.isPending && pendingAction?.caseId === c.id;
            const clientUser = userMap.get(c.userId);

            return (
              <Card
                key={c.id}
                className={`border-border transition-smooth ${
                  needsResponse
                    ? "bg-yellow-500/5"
                    : isRejected
                      ? "opacity-50 grayscale"
                      : "hover:shadow-elevated"
                }`}
                style={{
                  borderLeft: needsResponse
                    ? "4px solid oklch(0.72 0.16 80)"
                    : "4px solid oklch(0.28 0.08 250 / 0.25)",
                }}
                data-ocid={`lawyer_cases.case.item.${i + 1}`}
              >
                <CardContent className="p-4 sm:p-5">
                  {/* Case Header Row */}
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 bg-primary/10">
                      <Scale className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-start gap-2 mb-1">
                        <h3 className="font-semibold text-foreground text-sm sm:text-base break-words min-w-0">
                          {c.title}
                        </h3>
                        <Badge
                          variant="outline"
                          className={`text-[10px] sm:text-xs shrink-0 ${STATUS_CONFIG[c.status].cls}`}
                        >
                          {STATUS_CONFIG[c.status].label}
                        </Badge>
                        <Badge
                          variant="outline"
                          className="text-[10px] sm:text-xs shrink-0 bg-muted/40 text-muted-foreground border-border"
                        >
                          {c.type}
                        </Badge>
                      </div>
                      <p className="text-xs sm:text-sm text-muted-foreground mb-2 line-clamp-2">
                        {c.description}
                      </p>
                    </div>
                  </div>

                  {/* Client info row */}
                  {clientUser && (
                    <div className="flex flex-wrap gap-3 mb-3 p-2.5 rounded-lg bg-muted/30 border border-border text-xs">
                      <span className="flex items-center gap-1.5 text-foreground font-medium">
                        <User className="w-3 h-3 text-muted-foreground" />
                        {clientUser.name}
                      </span>
                      {clientUser.email && (
                        <span className="flex items-center gap-1.5 text-muted-foreground truncate">
                          <Mail className="w-3 h-3 flex-shrink-0" />
                          {clientUser.email}
                        </span>
                      )}
                      {(clientUser.phone ?? c.phone) && (
                        <span className="flex items-center gap-1.5 text-muted-foreground">
                          <Phone className="w-3 h-3 flex-shrink-0" />
                          {clientUser.phone ?? c.phone}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Meta row */}
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mb-3">
                    <span className="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-muted font-medium text-muted-foreground">
                      {c.category}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      Filed{" "}
                      {formatDistanceToNow(c.createdAt, { addSuffix: true })}
                    </span>
                    {(c.documentUrls?.length ?? 0) > 0 && (
                      <span className="flex items-center gap-1 text-accent font-medium">
                        📎 {c.documentUrls?.length} doc
                        {(c.documentUrls?.length ?? 0) !== 1 ? "s" : ""}
                      </span>
                    )}
                  </div>

                  {/* Actions Row */}
                  <div className="flex flex-wrap gap-2 mt-1">
                    <Button
                      asChild
                      size="sm"
                      variant="outline"
                      className="min-h-[44px]"
                      data-ocid={`lawyer_cases.case.view.${i + 1}`}
                    >
                      <Link
                        to="/lawyer/cases/$caseId"
                        params={{ caseId: c.id }}
                      >
                        View Details
                      </Link>
                    </Button>

                    {needsResponse && (
                      <>
                        <Button
                          size="sm"
                          className="btn-lawyer-primary gap-1.5 min-h-[44px]"
                          disabled={isResponding}
                          onClick={() => {
                            setPendingAction({
                              caseId: c.id,
                              action: "accept",
                            });
                            respond.mutate({ caseId: c.id, action: "accept" });
                          }}
                          data-ocid={`lawyer_cases.accept.${i + 1}`}
                        >
                          {isResponding &&
                          pendingAction?.action === "accept" ? (
                            <Spinner size="sm" />
                          ) : (
                            <>
                              <CheckCircle className="w-3.5 h-3.5" />
                              Accept
                            </>
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1.5 border-destructive/30 text-destructive hover:bg-destructive/10 min-h-[44px]"
                          disabled={isResponding}
                          onClick={() => {
                            setPendingAction({
                              caseId: c.id,
                              action: "reject",
                            });
                            respond.mutate({ caseId: c.id, action: "reject" });
                          }}
                          data-ocid={`lawyer_cases.reject.${i + 1}`}
                        >
                          {isResponding &&
                          pendingAction?.action === "reject" ? (
                            <Spinner size="sm" />
                          ) : (
                            <>
                              <XCircle className="w-3.5 h-3.5" />
                              Decline
                            </>
                          )}
                        </Button>
                      </>
                    )}

                    {(c.status === "InProgress" || c.status === "InReview") && (
                      <Button
                        asChild
                        size="sm"
                        className="btn-legal-secondary gap-1.5 min-h-[44px]"
                        data-ocid={`lawyer_cases.case.chat.${i + 1}`}
                      >
                        <Link
                          to="/lawyer/chat/$caseId"
                          params={{ caseId: c.id }}
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          Chat
                        </Link>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {!isLoading && filtered.length > 0 && (
        <p className="text-xs sm:text-sm text-muted-foreground text-center">
          Showing{" "}
          <span className="font-medium text-foreground">{filtered.length}</span>{" "}
          of <span className="font-medium text-foreground">{cases.length}</span>{" "}
          case{cases.length !== 1 ? "s" : ""}
        </p>
      )}
    </div>
  );
}
