import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { formatDistanceToNow } from "date-fns";
import {
  Briefcase,
  ChevronDown,
  Eye,
  RefreshCw,
  Scale,
  Search,
  UserCheck,
  Users,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Spinner } from "../../components/ui/Spinner";
import { useRealtimeTable } from "../../hooks/use-realtime";
import {
  apiAssignLawyer,
  apiGetApprovedLawyers,
  apiGetCases,
  apiGetUsers,
  apiUpdateCaseStatus,
} from "../../lib/api";
import { useI18n } from "../../lib/i18n";
import { createOptimisticHelper } from "../../lib/optimistic-utils";
import type { Case, CaseStatus, CaseType, Lawyer } from "../../types";

const STATUS_CONFIG: Record<CaseStatus, { label: string; cls: string }> = {
  Pending: {
    label: "Pending",
    cls: "bg-yellow-500/15 text-yellow-700 border-yellow-400/40 dark:text-yellow-300",
  },
  InProgress: {
    label: "In Progress",
    cls: "bg-accent/15 text-accent border-accent/30",
  },
  InReview: {
    label: "In Review",
    cls: "bg-purple-500/15 text-purple-700 border-purple-400/40 dark:text-purple-300",
  },
  Approved: {
    label: "Approved",
    cls: "bg-green-500/15 text-green-700 border-green-400/40 dark:text-green-300",
  },
  Rejected: {
    label: "Rejected",
    cls: "bg-destructive/15 text-destructive border-destructive/30",
  },
  Resolved: {
    label: "Resolved",
    cls: "bg-green-500/15 text-green-700 border-green-400/40 dark:text-green-300",
  },
};

const CASE_STATUSES: CaseStatus[] = [
  "Pending",
  "InProgress",
  "InReview",
  "Approved",
  "Rejected",
  "Resolved",
];

const FILTER_TABS: Array<{ key: CaseStatus | "All"; label: string }> = [
  { key: "All", label: "All" },
  { key: "Pending", label: "Pending" },
  { key: "InReview", label: "In Review" },
  { key: "Approved", label: "Approved" },
  { key: "Rejected", label: "Rejected" },
];

function TableSkeleton() {
  return (
    <>
      <div className="lg:hidden space-y-3">
        {[1, 2, 3, 4].map((k) => (
          <div key={k} className="card-legal p-4">
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-4 w-3/4" />
                <div className="flex gap-2">
                  <Skeleton className="h-5 w-16 rounded-full" />
                  <Skeleton className="h-4 w-20" />
                </div>
              </div>
              <Skeleton className="h-5 w-20 rounded-full flex-shrink-0" />
            </div>
            <div className="flex gap-2 flex-wrap">
              <Skeleton className="h-7 w-14 rounded" />
              <Skeleton className="h-7 w-24 rounded" />
              <Skeleton className="h-7 w-16 rounded" />
            </div>
          </div>
        ))}
      </div>
      <div className="hidden lg:block card-legal overflow-hidden p-0">
        <table className="w-full">
          <thead className="bg-muted/50 border-b border-border">
            <tr>
              {[
                "",
                "Case",
                "User",
                "Category",
                "Status",
                "Filed",
                "Actions",
              ].map((h) => (
                <th
                  key={h}
                  className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {[1, 2, 3, 4, 5].map((k) => (
              <tr key={k}>
                <td className="px-4 py-4">
                  <Skeleton className="w-4 h-4 rounded" />
                </td>
                <td className="px-4 py-4">
                  <Skeleton className="h-4 w-40" />
                </td>
                <td className="px-4 py-4">
                  <Skeleton className="h-4 w-24" />
                </td>
                <td className="px-4 py-4">
                  <Skeleton className="h-4 w-24" />
                </td>
                <td className="px-4 py-4">
                  <Skeleton className="h-5 w-20 rounded-full" />
                </td>
                <td className="px-4 py-4">
                  <Skeleton className="h-4 w-20" />
                </td>
                <td className="px-4 py-4">
                  <Skeleton className="h-8 w-24 rounded" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

// Lawyer card for the assignment modal
function LawyerSelectCard({
  lawyer,
  activeCaseCount,
  selected,
  isCurrent,
  onSelect,
}: {
  lawyer: Lawyer;
  activeCaseCount: number;
  selected: boolean;
  isCurrent: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full text-left p-3 rounded-xl border-2 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
        selected
          ? "border-primary bg-primary/8 shadow-sm"
          : "border-border hover:border-primary/40 hover:bg-muted/30"
      }`}
      aria-pressed={selected}
    >
      <div className="flex items-center gap-3">
        <div
          className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold ${
            selected
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground"
          }`}
        >
          {lawyer.name.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-semibold text-foreground text-sm">
              {lawyer.name}
            </p>
            {isCurrent && (
              <Badge
                variant="outline"
                className="text-[10px] bg-accent/10 text-accent border-accent/30 px-1.5 py-0"
              >
                Current
              </Badge>
            )}
            {selected && !isCurrent && (
              <Badge
                variant="outline"
                className="text-[10px] bg-primary/10 text-primary border-primary/30 px-1.5 py-0"
              >
                Selected
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground truncate">
            {lawyer.specialization} · {lawyer.experience}
          </p>
        </div>
        <div className="flex-shrink-0 text-right">
          <p
            className={`text-xs font-semibold ${
              activeCaseCount >= 4
                ? "text-destructive"
                : activeCaseCount >= 2
                  ? "text-yellow-700"
                  : "text-green-700"
            }`}
          >
            {activeCaseCount}
          </p>
          <p className="text-xs text-muted-foreground">active</p>
        </div>
      </div>
    </button>
  );
}

function CaseMobileCard({
  c,
  index,
  userName,
  onAssign,
  onStatusChange,
  isStatusUpdating,
}: {
  c: Case;
  index: number;
  userName: string;
  onAssign: (id: string, isReassign: boolean) => void;
  onStatusChange: (caseId: string, status: CaseStatus) => void;
  isStatusUpdating: boolean;
}) {
  return (
    <div className="card-legal p-4" data-ocid={`admin_cases.row.${index + 1}`}>
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="min-w-0 flex-1">
          <p className="font-medium text-foreground text-sm line-clamp-2">
            {c.title}
          </p>
          <div className="flex items-center gap-1.5 mt-1 flex-wrap">
            <Badge
              variant="outline"
              className={`text-xs ${
                c.type === "Online"
                  ? "bg-primary/10 text-primary border-primary/20"
                  : "bg-secondary text-secondary-foreground border-border"
              }`}
            >
              {c.type}
            </Badge>
            <span className="text-xs text-muted-foreground">{c.category}</span>
          </div>
        </div>
        <Badge
          variant="outline"
          className={`text-xs flex-shrink-0 ${STATUS_CONFIG[c.status].cls}`}
        >
          {STATUS_CONFIG[c.status].label}
        </Badge>
      </div>
      <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3 flex-wrap">
        <span>By: {userName || `#${c.userId.slice(0, 6)}`}</span>
        {c.lawyerName && (
          <span className="flex items-center gap-1 text-accent">
            <UserCheck className="w-3 h-3" />
            {c.lawyerName}
          </span>
        )}
        <span>{formatDistanceToNow(c.createdAt, { addSuffix: true })}</span>
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <Button
          asChild
          size="sm"
          variant="outline"
          className="text-xs gap-1 h-8 min-h-[36px]"
        >
          <Link to="/admin/cases/$caseId" params={{ caseId: c.id }}>
            <Eye className="w-3 h-3" />
            View
          </Link>
        </Button>
        <div className="relative">
          <select
            value={c.status}
            onChange={(e) => onStatusChange(c.id, e.target.value as CaseStatus)}
            className="appearance-none text-xs rounded-md border border-border pl-2 pr-6 py-2 font-medium bg-transparent cursor-pointer text-foreground min-h-[36px]"
            disabled={isStatusUpdating}
          >
            {CASE_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_CONFIG[s].label}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground pointer-events-none" />
        </div>
        {!c.lawyerId ? (
          <Button
            size="sm"
            variant="outline"
            onClick={() => onAssign(c.id, false)}
            className="text-xs gap-1 h-8 min-h-[36px]"
          >
            <UserCheck className="w-3 h-3" />
            Assign
          </Button>
        ) : (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onAssign(c.id, true)}
            className="text-xs gap-1 h-8 min-h-[36px] text-muted-foreground hover:text-accent"
          >
            <RefreshCw className="w-3 h-3" />
            Reassign
          </Button>
        )}
      </div>
    </div>
  );
}

export default function AdminCasesPage() {
  const queryClient = useQueryClient();
  const { t, isTamil } = useI18n();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<CaseStatus | "All">("All");
  const [typeFilter, setTypeFilter] = useState<CaseType | "All">("All");
  const [assignState, setAssignState] = useState<{
    caseId: string;
    isReassign: boolean;
  } | null>(null);
  const [selectedLawyerId, setSelectedLawyerId] = useState("");
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [bulkStatus, setBulkStatus] = useState<CaseStatus | "">("");
  const [showBulkConfirm, setShowBulkConfirm] = useState(false);

  useEffect(() => {
    document.title = "BONO - Case Management";
  }, []);

  const {
    data: cases = [],
    isLoading,
    refetch: refetchCases,
  } = useQuery({
    queryKey: ["cases", "all"],
    queryFn: () => apiGetCases(),
    refetchInterval: 30000,
  });

  // Real-time subscription for live case updates
  useRealtimeTable("cases", () => {
    void refetchCases();
  });

  const { data: approvedLawyers = [] } = useQuery({
    queryKey: ["lawyers", "approved"],
    queryFn: apiGetApprovedLawyers,
  });

  const { data: users = [] } = useQuery({
    queryKey: ["admin-users"],
    queryFn: apiGetUsers,
  });

  const userNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const u of users) map.set(u.id, u.name);
    return map;
  }, [users]);

  // Active cases per lawyer
  const lawyerActiveCases = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of cases) {
      if (
        c.lawyerId &&
        (c.status === "InProgress" ||
          c.status === "InReview" ||
          c.status === "Pending")
      ) {
        map.set(c.lawyerId, (map.get(c.lawyerId) ?? 0) + 1);
      }
    }
    return map;
  }, [cases]);

  const assigningCase = useMemo(
    () => (assignState ? cases.find((c) => c.id === assignState.caseId) : null),
    [assignState, cases],
  );

  const assignLawyer = useMutation({
    mutationFn: ({ caseId, lawyerId }: { caseId: string; lawyerId: string }) =>
      apiAssignLawyer(caseId, lawyerId),
    onMutate: async ({
      caseId: targetCaseId,
      lawyerId,
    }: { caseId: string; lawyerId: string }) => {
      await queryClient.cancelQueries({ queryKey: ["cases", "all"] });
      const { rollback } = createOptimisticHelper<typeof cases>(queryClient, [
        "cases",
        "all",
      ]);
      const lawyerObj = approvedLawyers.find((l) => l.id === lawyerId);
      queryClient.setQueryData(["cases", "all"], (old: typeof cases = []) =>
        old.map((c) =>
          c.id === targetCaseId
            ? {
                ...c,
                lawyerId,
                lawyerName: lawyerObj?.name ?? c.lawyerName,
                status: "InProgress" as const,
              }
            : c,
        ),
      );
      return { rollback };
    },
    onError: (_err, _vars, context) => {
      context?.rollback();
      toast.error("Failed to assign lawyer to case. Change reverted.");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cases"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      toast.success(
        assignState?.isReassign
          ? "Lawyer reassigned successfully"
          : t("success.lawyerAssigned"),
      );
      setAssignState(null);
      setSelectedLawyerId("");
    },
  });

  const updateStatus = useMutation({
    mutationFn: ({ caseId, status }: { caseId: string; status: CaseStatus }) =>
      apiUpdateCaseStatus(caseId, status),
    onMutate: async ({
      caseId: targetCaseId,
      status,
    }: { caseId: string; status: CaseStatus }) => {
      await queryClient.cancelQueries({ queryKey: ["cases", "all"] });
      const { rollback } = createOptimisticHelper<typeof cases>(queryClient, [
        "cases",
        "all",
      ]);
      queryClient.setQueryData(["cases", "all"], (old: typeof cases = []) =>
        old.map((c) => (c.id === targetCaseId ? { ...c, status } : c)),
      );
      return { rollback };
    },
    onError: (_err, _vars, context) => {
      context?.rollback();
      toast.error("Failed to update case status. Change reverted.");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cases"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      toast.success(t("success.caseUpdated"));
    },
  });

  const bulkUpdate = useMutation({
    mutationFn: async (status: CaseStatus) => {
      const ids = Array.from(selectedRows);
      await Promise.all(ids.map((id) => apiUpdateCaseStatus(id, status)));
    },
    onMutate: async (status: CaseStatus) => {
      await queryClient.cancelQueries({ queryKey: ["cases", "all"] });
      const { rollback } = createOptimisticHelper<typeof cases>(queryClient, [
        "cases",
        "all",
      ]);
      queryClient.setQueryData(["cases", "all"], (old: typeof cases = []) =>
        old.map((c) => (selectedRows.has(c.id) ? { ...c, status } : c)),
      );
      return { rollback };
    },
    onError: (_err, _vars, context) => {
      context?.rollback();
      toast.error("Failed to update case status. Change reverted.");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cases"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      toast.success(`Updated ${selectedRows.size} cases`);
      setSelectedRows(new Set());
      setBulkStatus("");
      setShowBulkConfirm(false);
    },
  });

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return cases.filter((c) => {
      const userName = userNameMap.get(c.userId) ?? "";
      const matchSearch =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        userName.toLowerCase().includes(q) ||
        (c.lawyerName ?? "").toLowerCase().includes(q);
      const matchStatus = statusFilter === "All" || c.status === statusFilter;
      const matchType = typeFilter === "All" || c.type === typeFilter;
      return matchSearch && matchStatus && matchType;
    });
  }, [cases, search, statusFilter, typeFilter, userNameMap]);

  const countByStatus = useMemo(() => {
    const counts: Record<string, number> = { All: cases.length };
    for (const c of cases) {
      counts[c.status] = (counts[c.status] ?? 0) + 1;
    }
    return counts;
  }, [cases]);

  const allFilteredSelected =
    filtered.length > 0 && filtered.every((c) => selectedRows.has(c.id));

  function toggleAll() {
    if (allFilteredSelected) setSelectedRows(new Set());
    else setSelectedRows(new Set(filtered.map((c) => c.id)));
  }

  function toggleRow(id: string) {
    setSelectedRows((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function openAssignModal(caseId: string, isReassign: boolean) {
    const c = cases.find((x) => x.id === caseId);
    setAssignState({ caseId, isReassign });
    setSelectedLawyerId(c?.lawyerId ?? "");
  }

  function closeAssignModal() {
    setAssignState(null);
    setSelectedLawyerId("");
  }

  return (
    <div
      className={`p-4 sm:p-6 space-y-6 ${isTamil ? "text-tamil" : ""}`}
      data-ocid="admin_cases.page"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1
            className="font-display font-bold text-foreground"
            style={{ fontSize: "clamp(1.375rem, 3vw + 0.25rem, 1.875rem)" }}
          >
            Case Management
          </h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            {cases.length} total case{cases.length !== 1 ? "s" : ""}
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Users className="w-4 h-4" />
          <span>{approvedLawyers.length} lawyers available</span>
        </div>
      </div>

      {/* Search + Type filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by title, category, user or lawyer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-legal pl-9 w-full"
            data-ocid="admin_cases.search.input"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as CaseType | "All")}
          className="input-legal text-sm w-full sm:w-40"
          data-ocid="admin_cases.type_filter.select"
        >
          <option value="All">All Types</option>
          <option value="Online">Online</option>
          <option value="Offline">Offline</option>
        </select>
      </div>

      {/* Status Filter Tabs */}
      <div
        className="flex gap-1 p-1 bg-muted rounded-lg overflow-x-auto scrollbar-none"
        data-ocid="admin_cases.status_filter.tabs"
      >
        {FILTER_TABS.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            onClick={() => setStatusFilter(key)}
            className={`flex items-center gap-1.5 whitespace-nowrap py-1.5 px-3 rounded-md text-sm font-medium transition-smooth flex-shrink-0 ${
              statusFilter === key
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
            data-ocid={`admin_cases.filter_${key.toLowerCase()}.tab`}
          >
            {label}
            {countByStatus[key] != null && (
              <span
                className={`text-xs rounded-full px-1.5 py-0.5 font-semibold ${
                  statusFilter === key
                    ? "bg-primary/10 text-primary"
                    : "bg-muted-foreground/10 text-muted-foreground"
                }`}
              >
                {countByStatus[key]}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Bulk Actions Bar */}
      {selectedRows.size > 0 && (
        <div className="flex flex-col sm:flex-row flex-wrap items-start sm:items-center gap-3 p-3 rounded-lg bg-primary/5 border border-primary/20">
          <span className="text-sm font-medium text-foreground">
            {selectedRows.size} selected
          </span>
          <div className="flex items-center gap-2 flex-wrap sm:ml-auto">
            <select
              value={bulkStatus}
              onChange={(e) => setBulkStatus(e.target.value as CaseStatus)}
              className="input-legal text-sm w-full sm:w-36"
              data-ocid="admin_cases.bulk_status.select"
            >
              <option value="">Set status…</option>
              {CASE_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_CONFIG[s].label}
                </option>
              ))}
            </select>
            <Button
              size="sm"
              className="btn-legal-primary min-h-[36px]"
              disabled={!bulkStatus}
              onClick={() => setShowBulkConfirm(true)}
              data-ocid="admin_cases.bulk_update.button"
            >
              Apply
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setSelectedRows(new Set())}
              className="min-h-[36px]"
              data-ocid="admin_cases.bulk_clear.button"
            >
              Clear
            </Button>
          </div>
        </div>
      )}

      {/* Content */}
      {isLoading ? (
        <div data-ocid="admin_cases.loading_state">
          <TableSkeleton />
        </div>
      ) : filtered.length === 0 ? (
        <div
          className="card-legal p-12 text-center"
          data-ocid="admin_cases.empty_state"
        >
          <Briefcase className="w-14 h-14 text-muted-foreground/30 mx-auto mb-3" />
          <p className="font-medium text-foreground">
            {search || statusFilter !== "All" || typeFilter !== "All"
              ? "No cases match your filters"
              : "No cases filed yet"}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            {search || statusFilter !== "All" || typeFilter !== "All"
              ? "Try adjusting your search or filters."
              : "Cases will appear here once users file them."}
          </p>
        </div>
      ) : (
        <>
          {/* Mobile: card list */}
          <div className="lg:hidden space-y-3">
            {filtered.map((c, i) => (
              <CaseMobileCard
                key={c.id}
                c={c}
                index={i}
                userName={userNameMap.get(c.userId) ?? ""}
                onAssign={openAssignModal}
                onStatusChange={(caseId, status) =>
                  updateStatus.mutate({ caseId, status })
                }
                isStatusUpdating={updateStatus.isPending}
              />
            ))}
          </div>

          {/* Desktop: table */}
          <div className="hidden lg:block card-legal overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table
                className="w-full min-w-[700px]"
                data-ocid="admin_cases.table"
              >
                <thead className="bg-muted/50 border-b border-border">
                  <tr>
                    <th className="px-4 py-3 w-10">
                      <Checkbox
                        checked={allFilteredSelected}
                        onCheckedChange={toggleAll}
                        aria-label="Select all"
                        data-ocid="admin_cases.select_all.checkbox"
                      />
                    </th>
                    {[
                      "Case",
                      "User",
                      "Category",
                      "Status",
                      "Filed",
                      "Actions",
                    ].map((h) => (
                      <th
                        key={h}
                        className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((c, i) => (
                    <tr
                      key={c.id}
                      className={`hover:bg-muted/20 transition-colors ${selectedRows.has(c.id) ? "bg-primary/5" : ""}`}
                      data-ocid={`admin_cases.row.${i + 1}`}
                    >
                      <td className="px-4 py-3.5">
                        <Checkbox
                          checked={selectedRows.has(c.id)}
                          onCheckedChange={() => toggleRow(c.id)}
                          aria-label={`Select case ${c.title}`}
                          data-ocid={`admin_cases.select.${i + 1}`}
                        />
                      </td>
                      <td className="px-4 py-3.5 max-w-[220px]">
                        <p className="font-medium text-foreground text-sm line-clamp-1">
                          {c.title}
                        </p>
                        <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                          <Badge
                            variant="outline"
                            className={`text-xs ${
                              c.type === "Online"
                                ? "bg-primary/10 text-primary border-primary/20"
                                : "bg-secondary text-secondary-foreground border-border"
                            }`}
                          >
                            {c.type}
                          </Badge>
                          {c.lawyerName && (
                            <span className="text-xs text-accent flex items-center gap-1 truncate max-w-[120px]">
                              <UserCheck className="w-3 h-3 flex-shrink-0" />
                              {c.lawyerName}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="text-sm text-muted-foreground">
                          {userNameMap.get(c.userId) ?? (
                            <span className="font-mono text-xs">
                              #{c.userId.slice(0, 8)}
                            </span>
                          )}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="text-sm text-muted-foreground">
                          {c.category}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge
                          variant="outline"
                          className={`text-xs ${STATUS_CONFIG[c.status].cls}`}
                          data-ocid={`admin_cases.status_badge.${i + 1}`}
                        >
                          {STATUS_CONFIG[c.status].label}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="text-xs text-muted-foreground whitespace-nowrap">
                          {formatDistanceToNow(c.createdAt, {
                            addSuffix: true,
                          })}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            asChild
                            size="sm"
                            variant="outline"
                            className="text-xs gap-1"
                            data-ocid={`admin_cases.view_button.${i + 1}`}
                          >
                            <Link
                              to="/admin/cases/$caseId"
                              params={{ caseId: c.id }}
                            >
                              <Eye className="w-3.5 h-3.5" />
                              {t("action.view")}
                            </Link>
                          </Button>

                          <div className="relative">
                            <select
                              value={c.status}
                              onChange={(e) =>
                                updateStatus.mutate({
                                  caseId: c.id,
                                  status: e.target.value as CaseStatus,
                                })
                              }
                              className="appearance-none text-xs rounded-md border border-border pl-2 pr-6 py-1.5 font-medium transition-colors bg-transparent cursor-pointer text-foreground"
                              data-ocid={`admin_cases.status_select.${i + 1}`}
                              disabled={updateStatus.isPending}
                              aria-label="Update status"
                            >
                              {CASE_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                  {STATUS_CONFIG[s].label}
                                </option>
                              ))}
                            </select>
                            <ChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground pointer-events-none" />
                          </div>

                          {!c.lawyerId ? (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openAssignModal(c.id, false)}
                              className="text-xs gap-1"
                              data-ocid={`admin_cases.assign_button.${i + 1}`}
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                              Assign
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => openAssignModal(c.id, true)}
                              className="text-xs gap-1 text-muted-foreground hover:text-accent"
                              data-ocid={`admin_cases.reassign_button.${i + 1}`}
                            >
                              <RefreshCw className="w-3.5 h-3.5" />
                              Reassign
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Assign / Reassign Lawyer Dialog with card-based selection */}
      <Dialog
        open={!!assignState}
        onOpenChange={(o) => {
          if (!o) closeAssignModal();
        }}
      >
        <DialogContent
          className="max-w-md"
          data-ocid="admin_cases.assign.dialog"
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Scale className="w-5 h-5 text-primary" />
              {assignState?.isReassign ? "Reassign Lawyer" : "Assign Lawyer"}
            </DialogTitle>
            {assigningCase && (
              <p className="text-sm text-muted-foreground line-clamp-1 mt-1">
                {assigningCase.title}
              </p>
            )}
          </DialogHeader>

          <div className="py-1">
            {approvedLawyers.length === 0 ? (
              <div className="text-center py-8 rounded-xl border border-dashed border-border">
                <UserCheck className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-sm font-medium text-foreground">
                  No approved lawyers
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Approve a lawyer from the Lawyers page first.
                </p>
              </div>
            ) : (
              <div
                className="space-y-2 max-h-[300px] overflow-y-auto pr-1"
                aria-label="Select a lawyer"
              >
                {approvedLawyers.map((l) => (
                  <LawyerSelectCard
                    key={l.id}
                    lawyer={l}
                    activeCaseCount={lawyerActiveCases.get(l.id) ?? 0}
                    selected={selectedLawyerId === l.id}
                    isCurrent={assigningCase?.lawyerId === l.id}
                    onSelect={() =>
                      setSelectedLawyerId(selectedLawyerId === l.id ? "" : l.id)
                    }
                  />
                ))}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={closeAssignModal}
              data-ocid="admin_cases.assign.cancel_button"
            >
              {t("action.cancel")}
            </Button>
            <Button
              className="btn-legal-primary gap-1.5"
              disabled={!selectedLawyerId || assignLawyer.isPending}
              onClick={() =>
                assignState &&
                assignLawyer.mutate({
                  caseId: assignState.caseId,
                  lawyerId: selectedLawyerId,
                })
              }
              data-ocid="admin_cases.assign.confirm_button"
            >
              {assignLawyer.isPending ? (
                <Spinner size="sm" />
              ) : (
                <>
                  <UserCheck className="w-4 h-4" />
                  {assignState?.isReassign ? "Reassign" : "Assign Lawyer"}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulk Update Confirm Dialog */}
      <Dialog open={showBulkConfirm} onOpenChange={setShowBulkConfirm}>
        <DialogContent data-ocid="admin_cases.bulk_confirm.dialog">
          <DialogHeader>
            <DialogTitle>Confirm Bulk Update</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground py-2">
            Update {selectedRows.size} selected case
            {selectedRows.size !== 1 ? "s" : ""} to{" "}
            <strong className="text-foreground">
              {bulkStatus ? STATUS_CONFIG[bulkStatus as CaseStatus].label : ""}
            </strong>
            ?
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowBulkConfirm(false)}
              data-ocid="admin_cases.bulk_confirm.cancel_button"
            >
              Cancel
            </Button>
            <Button
              className="btn-legal-primary"
              disabled={bulkUpdate.isPending}
              onClick={() =>
                bulkStatus && bulkUpdate.mutate(bulkStatus as CaseStatus)
              }
              data-ocid="admin_cases.bulk_confirm.confirm_button"
            >
              {bulkUpdate.isPending ? <Spinner size="sm" /> : "Confirm"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
