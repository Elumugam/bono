import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "@tanstack/react-router";
import { format, formatDistanceToNow } from "date-fns";
import {
  ArrowLeft,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Globe,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Scale,
  Settings,
  Shield,
  User,
  UserCheck,
  Users,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Spinner } from "../../components/ui/Spinner";
import { useAuth } from "../../hooks/use-auth";
import { useRealtimeTable } from "../../hooks/use-realtime";
import {
  apiAddCaseComment,
  apiAssignLawyer,
  apiGetAllAssignments,
  apiGetApprovedLawyers,
  apiGetCaseById,
  apiGetCaseComments,
  apiGetDocuments,
  apiGetUsers,
  apiUpdateCaseStatus,
} from "../../lib/api";
import { useI18n } from "../../lib/i18n";
import { createOptimisticHelper } from "../../lib/optimistic-utils";
import type { CaseStatus, Lawyer } from "../../types";

const STATUS_COLORS: Record<CaseStatus, string> = {
  Pending:
    "bg-yellow-500/15 text-yellow-700 border-yellow-400/40 dark:text-yellow-300",
  InProgress: "bg-accent/15 text-accent border-accent/30",
  InReview:
    "bg-purple-500/15 text-purple-700 border-purple-400/40 dark:text-purple-300",
  Approved:
    "bg-green-500/15 text-green-700 border-green-400/40 dark:text-green-300",
  Rejected: "bg-destructive/15 text-destructive border-destructive/30",
  Resolved:
    "bg-green-500/15 text-green-700 border-green-400/40 dark:text-green-300",
};

const STATUS_LABELS: Record<CaseStatus, string> = {
  Pending: "Pending",
  InProgress: "In Progress",
  InReview: "In Review",
  Approved: "Approved",
  Rejected: "Rejected",
  Resolved: "Resolved",
};

const ALL_STATUSES: CaseStatus[] = [
  "Pending",
  "InProgress",
  "InReview",
  "Approved",
  "Rejected",
  "Resolved",
];

const ROLE_COLORS: Record<string, string> = {
  Admin: "bg-primary/10 text-primary border-primary/20",
  Lawyer: "bg-accent/10 text-accent border-accent/20",
  User: "bg-muted text-muted-foreground border-border",
};

const TIMELINE: Array<{ status: CaseStatus; label: string }> = [
  { status: "Pending", label: "Filed" },
  { status: "InReview", label: "In Review" },
  { status: "InProgress", label: "In Progress" },
  { status: "Approved", label: "Approved" },
];

const TIMELINE_ORDER: CaseStatus[] = [
  "Pending",
  "InReview",
  "InProgress",
  "Approved",
  "Resolved",
];

function getTimelineProgress(currentStatus: CaseStatus): number {
  const idx = TIMELINE_ORDER.indexOf(currentStatus);
  return idx === -1 ? 0 : idx;
}

// Lawyer selection card for the assign panel
function LawyerCard({
  lawyer,
  selected,
  isCurrent,
  activeCaseCount,
  onSelect,
}: {
  lawyer: Lawyer;
  selected: boolean;
  isCurrent: boolean;
  activeCaseCount: number;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full text-left p-3 rounded-xl border-2 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
        selected
          ? "border-primary bg-primary/8 shadow-sm"
          : "border-border hover:border-primary/40 hover:bg-muted/20"
      }`}
      aria-pressed={selected}
    >
      <div className="flex items-center gap-3">
        <div
          className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold ${
            selected
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground"
          }`}
        >
          {lawyer.name.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-sm font-semibold text-foreground">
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
          </div>
          <p className="text-xs text-muted-foreground truncate">
            {lawyer.specialization}
          </p>
        </div>
        <div className="flex-shrink-0 text-right">
          <p
            className={`text-xs font-semibold ${activeCaseCount >= 4 ? "text-destructive" : activeCaseCount >= 2 ? "text-yellow-700" : "text-green-700"}`}
          >
            {activeCaseCount}
          </p>
          <p className="text-xs text-muted-foreground">active</p>
        </div>
      </div>
    </button>
  );
}

export default function AdminCaseDetailPage() {
  const { caseId } = useParams({ from: "/admin-layout/admin/cases/$caseId" });
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { t, isTamil } = useI18n();

  const [selectedStatus, setSelectedStatus] = useState<CaseStatus | "">("");
  const [selectedLawyer, setSelectedLawyer] = useState("");
  const [commentText, setCommentText] = useState("");

  useEffect(() => {
    document.title = "BONO - Case Details";
  }, []);

  const {
    data: caseData,
    isLoading,
    refetch: refetchCase,
  } = useQuery({
    queryKey: ["case", caseId],
    queryFn: () => apiGetCaseById(caseId),
    refetchInterval: 30000,
  });

  const { data: comments = [], refetch: refetchComments } = useQuery({
    queryKey: ["case-comments", caseId],
    queryFn: () => apiGetCaseComments(caseId),
    refetchInterval: 30000,
  });

  const { data: documents = [] } = useQuery({
    queryKey: ["case-documents", caseId],
    queryFn: () => apiGetDocuments(caseId),
    refetchInterval: 30000,
  });

  // Real-time subscriptions
  useRealtimeTable(
    "cases",
    () => {
      void refetchCase();
    },
    { column: "id", value: caseId },
  );
  useRealtimeTable(
    "case_comments",
    () => {
      void refetchComments();
    },
    { column: "case_id", value: caseId },
  );

  const { data: approvedLawyers = [] } = useQuery({
    queryKey: ["lawyers", "approved"],
    queryFn: apiGetApprovedLawyers,
  });

  const { data: allAssignments = [] } = useQuery({
    queryKey: ["all-assignments"],
    queryFn: apiGetAllAssignments,
  });

  const { data: allUsers = [] } = useQuery({
    queryKey: ["admin-users"],
    queryFn: apiGetUsers,
  });

  // Active cases per lawyer
  const lawyerActiveCases = useMemo(() => {
    const map = new Map<string, number>();
    for (const a of allAssignments) {
      if (a.status === "active") {
        map.set(a.lawyerId, (map.get(a.lawyerId) ?? 0) + 1);
      }
    }
    return map;
  }, [allAssignments]);

  // Assignment info for this case
  const caseAssignment = useMemo(
    () =>
      allAssignments.find((a) => a.caseId === caseId && a.status === "active"),
    [allAssignments, caseId],
  );

  // Case owner user
  const caseOwner = useMemo(
    () => (caseData ? allUsers.find((u) => u.id === caseData.userId) : null),
    [allUsers, caseData],
  );

  const updateStatus = useMutation({
    mutationFn: (status: CaseStatus) => apiUpdateCaseStatus(caseId, status),
    onMutate: async (status: CaseStatus) => {
      await queryClient.cancelQueries({ queryKey: ["case", caseId] });
      const { rollback } = createOptimisticHelper<typeof caseData>(
        queryClient,
        ["case", caseId],
      );
      queryClient.setQueryData(["case", caseId], (old: typeof caseData) =>
        old ? { ...old, status } : old,
      );
      return { rollback };
    },
    onError: (_err, _vars, context) => {
      context?.rollback();
      toast.error("Failed to update case status. Change reverted.");
    },
    onSuccess: (_, status) => {
      queryClient.invalidateQueries({ queryKey: ["case", caseId] });
      queryClient.invalidateQueries({ queryKey: ["cases"] });
      toast.success(`Status updated to "${STATUS_LABELS[status]}"`);
      setSelectedStatus("");
    },
  });

  const assignLawyer = useMutation({
    mutationFn: (lawyerId: string) => apiAssignLawyer(caseId, lawyerId),
    onMutate: async (lawyerId: string) => {
      await queryClient.cancelQueries({ queryKey: ["case", caseId] });
      const { rollback } = createOptimisticHelper<typeof caseData>(
        queryClient,
        ["case", caseId],
      );
      const lawyerObj = approvedLawyers.find((l) => l.id === lawyerId);
      queryClient.setQueryData(["case", caseId], (old: typeof caseData) =>
        old
          ? { ...old, lawyerId, lawyerName: lawyerObj?.name ?? old.lawyerName }
          : old,
      );
      return { rollback };
    },
    onError: (_err, _vars, context) => {
      context?.rollback();
      toast.error("Failed to assign lawyer to case. Change reverted.");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["case", caseId] });
      queryClient.invalidateQueries({ queryKey: ["cases"] });
      queryClient.invalidateQueries({ queryKey: ["all-assignments"] });
      toast.success(t("success.lawyerAssigned"));
      setSelectedLawyer("");
    },
  });

  const addComment = useMutation({
    mutationFn: () =>
      apiAddCaseComment(
        caseId,
        user?.id ?? "",
        user?.name ?? "Admin",
        "Admin",
        commentText,
      ),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ["case-comments", caseId] });
      const { rollback } = createOptimisticHelper<typeof comments>(
        queryClient,
        ["case-comments", caseId],
      );
      const optimisticComment = {
        id: `optimistic-${Date.now()}`,
        caseId,
        authorId: user?.id ?? "",
        authorName: user?.name ?? "Admin",
        authorRole: "Admin" as const,
        content: commentText,
        createdAt: Date.now(),
      };
      queryClient.setQueryData(
        ["case-comments", caseId],
        (old: typeof comments = []) => [...old, optimisticComment],
      );
      return { rollback };
    },
    onError: (_err, _vars, context) => {
      context?.rollback();
      toast.error("Failed to add comment. Please try again.");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["case-comments", caseId] });
      toast.success("Comment added.");
      setCommentText("");
    },
  });

  if (isLoading) {
    return (
      <div
        className="p-4 sm:p-6 space-y-6 max-w-4xl mx-auto"
        data-ocid="admin_case_detail.loading_state"
      >
        <div className="h-8 w-32 bg-muted animate-pulse rounded" />
        <div className="h-48 bg-muted animate-pulse rounded-lg" />
        <div className="h-32 bg-muted animate-pulse rounded-lg" />
      </div>
    );
  }

  if (!caseData) {
    return (
      <div
        className="p-6 text-center space-y-4"
        data-ocid="admin_case_detail.error_state"
      >
        <Briefcase className="w-12 h-12 text-muted-foreground/30 mx-auto" />
        <p className="font-medium text-foreground">Case not found</p>
        <Button asChild variant="outline">
          <Link to="/admin/cases">Back to Cases</Link>
        </Button>
      </div>
    );
  }

  const sortedComments = [...comments].sort(
    (a, b) => b.createdAt - a.createdAt,
  );
  const timelineProgress = getTimelineProgress(caseData.status);

  return (
    <div
      className={`p-4 sm:p-6 space-y-6 max-w-4xl mx-auto ${isTamil ? "text-tamil" : ""}`}
      data-ocid="admin_case_detail.page"
    >
      {/* Back */}
      <Button
        asChild
        variant="ghost"
        size="sm"
        data-ocid="admin_case_detail.back.button"
      >
        <Link to="/admin/cases">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Cases
        </Link>
      </Button>

      {/* Case Overview */}
      <Card className="border-border">
        <CardContent className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4 flex-wrap mb-5">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Scale className="w-5 h-5 text-primary" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg sm:text-xl font-display font-bold text-foreground leading-tight">
                  {caseData.title}
                </h1>
                <div className="flex items-center gap-2 flex-wrap mt-1">
                  <span className="text-sm text-muted-foreground">
                    {caseData.category}
                  </span>
                  <span className="text-muted-foreground/40">·</span>
                  <Badge
                    variant="outline"
                    className={`text-xs ${
                      caseData.type === "Online"
                        ? "bg-primary/10 text-primary border-primary/20"
                        : "bg-secondary text-secondary-foreground border-border"
                    }`}
                  >
                    {caseData.type === "Online" ? (
                      <Globe className="w-3 h-3 mr-1" />
                    ) : (
                      <MapPin className="w-3 h-3 mr-1" />
                    )}
                    {caseData.type}
                  </Badge>
                </div>
              </div>
            </div>
            <Badge
              variant="outline"
              className={`text-sm flex-shrink-0 ${STATUS_COLORS[caseData.status]}`}
              data-ocid="admin_case_detail.status.badge"
            >
              {STATUS_LABELS[caseData.status]}
            </Badge>
          </div>

          <div className="mb-5">
            <h3 className="text-sm font-semibold text-foreground mb-2">
              {t("ui.description")}
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
              {caseData.description}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t border-border">
            <div className="flex items-center gap-3">
              <Calendar className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Filed</p>
                <p className="text-sm font-medium text-foreground">
                  {format(caseData.createdAt, "dd MMM yyyy")}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Clock className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Last Updated</p>
                <p className="text-sm font-medium text-foreground">
                  {formatDistanceToNow(caseData.updatedAt, { addSuffix: true })}
                </p>
              </div>
            </div>
            {caseData.phone && (
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Phone</p>
                  <p className="text-sm font-medium text-foreground">
                    {caseData.phone}
                  </p>
                </div>
              </div>
            )}
            {caseData.address && (
              <div className="flex items-center gap-3 sm:col-span-2">
                <MapPin className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Address</p>
                  <p className="text-sm font-medium text-foreground">
                    {caseData.address}
                  </p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Case Owner Info */}
      {caseOwner && (
        <Card className="border-border">
          <CardContent className="p-5">
            <h2 className="font-semibold text-foreground mb-3 flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              Case Filed By
            </h2>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/40">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-bold text-primary">
                  {caseOwner.name.charAt(0)}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-foreground text-sm">
                  {caseOwner.name}
                </p>
                <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Mail className="w-3 h-3" />
                    {caseOwner.email}
                  </span>
                  {caseOwner.phone && (
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Phone className="w-3 h-3" />
                      {caseOwner.phone}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Case Progress Timeline */}
      <Card className="border-border">
        <CardContent className="p-5 sm:p-6">
          <h2 className="font-semibold text-foreground mb-5 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-accent" />
            Case Progress
          </h2>
          <div className="relative">
            <div className="absolute top-4 left-4 right-4 h-0.5 bg-border" />
            <div
              className="absolute top-4 left-4 h-0.5 bg-accent transition-all duration-500"
              style={{
                width: `${Math.min(100, (timelineProgress / (TIMELINE.length - 1)) * 100)}%`,
              }}
            />
            <div className="relative flex items-start justify-between">
              {TIMELINE.map((step) => {
                const stepProgress = TIMELINE_ORDER.indexOf(step.status);
                const isCompleted = timelineProgress > stepProgress;
                const isCurrent = caseData.status === step.status;
                const isTerminal =
                  caseData.status === "Rejected" ||
                  caseData.status === "Resolved";
                return (
                  <div
                    key={step.status}
                    className="flex flex-col items-center gap-2 z-10"
                    style={{ width: `${100 / TIMELINE.length}%` }}
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition-all border-2 ${
                        isCurrent && !isTerminal
                          ? "bg-accent border-accent text-accent-foreground"
                          : isCompleted
                            ? "bg-green-500/20 border-green-500/50 text-green-600"
                            : "bg-card border-border text-muted-foreground/40"
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : isCurrent ? (
                        <Clock className="w-4 h-4" />
                      ) : (
                        <div className="w-2 h-2 rounded-full bg-current" />
                      )}
                    </div>
                    <p
                      className={`text-xs font-semibold text-center leading-tight ${
                        isCurrent && !isTerminal
                          ? "text-accent"
                          : isCompleted
                            ? "text-green-600 dark:text-green-400"
                            : "text-muted-foreground/50"
                      }`}
                    >
                      {step.label}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Assigned Lawyer Banner */}
      {caseData.lawyerName && (
        <Card className="border-accent/30 bg-accent/5">
          <CardContent className="p-5">
            <h2 className="font-semibold text-foreground flex items-center gap-2 mb-3">
              <Scale className="w-5 h-5 text-accent" />
              Assigned Lawyer
            </h2>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
                  <span className="text-sm font-bold text-accent">
                    {caseData.lawyerName.charAt(0)}
                  </span>
                </div>
                <div>
                  <p className="font-semibold text-foreground">
                    {caseData.lawyerName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {approvedLawyers.find((l) => l.id === caseData.lawyerId)
                      ?.specialization ?? ""}
                    {caseAssignment && (
                      <span className="ml-2">
                        · Assigned{" "}
                        {formatDistanceToNow(
                          new Date(caseAssignment.createdAt),
                          { addSuffix: true },
                        )}
                      </span>
                    )}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Admin Actions — Status + Lawyer */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Update Status */}
        <Card className="border-border">
          <CardContent className="p-5 sm:p-6">
            <h2 className="font-semibold text-foreground mb-1 flex items-center gap-2">
              <Settings className="w-5 h-5 text-primary" />
              Update Status
            </h2>
            <p className="text-xs text-muted-foreground mb-4">
              Users and lawyers will be notified automatically.
            </p>
            <div className="flex flex-col gap-3">
              <select
                value={selectedStatus}
                onChange={(e) =>
                  setSelectedStatus(e.target.value as CaseStatus)
                }
                className="input-legal w-full"
                data-ocid="admin_case_detail.status.select"
              >
                <option value="">Select new status…</option>
                {ALL_STATUSES.filter((s) => s !== caseData.status).map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
              <Button
                onClick={() =>
                  selectedStatus &&
                  updateStatus.mutate(selectedStatus as CaseStatus)
                }
                disabled={!selectedStatus || updateStatus.isPending}
                className="btn-legal-primary w-full"
                data-ocid="admin_case_detail.update_status.button"
              >
                {updateStatus.isPending ? (
                  <>
                    <Spinner size="sm" className="mr-2" />
                    Updating…
                  </>
                ) : (
                  "Update Status"
                )}
              </Button>
            </div>
            {updateStatus.isSuccess && (
              <div
                className="mt-3 p-3 rounded-md bg-green-500/10 border border-green-500/20 text-green-600 dark:text-green-400 text-sm"
                data-ocid="admin_case_detail.update_status.success_state"
              >
                ✓ Status updated successfully.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Assign / Reassign Lawyer */}
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-5 sm:p-6">
            <h2 className="font-semibold text-foreground mb-1 flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-primary" />
              {caseData.lawyerName ? "Reassign Lawyer" : "Assign Lawyer"}
              <Badge
                variant="outline"
                className={`text-xs ml-1 ${
                  caseData.type === "Offline"
                    ? "bg-primary/10 text-primary border-primary/20"
                    : "bg-secondary text-secondary-foreground border-border"
                }`}
              >
                {caseData.type}
              </Badge>
            </h2>
            <p className="text-xs text-muted-foreground mb-3">
              {caseData.lawyerName
                ? `Currently: ${caseData.lawyerName}. Select another lawyer to reassign.`
                : "Select an approved lawyer."}
            </p>

            {approvedLawyers.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                No approved lawyers available.
              </p>
            ) : (
              <div className="space-y-2 max-h-52 overflow-y-auto mb-3 pr-0.5">
                {approvedLawyers.map((l) => (
                  <LawyerCard
                    key={l.id}
                    lawyer={l}
                    selected={selectedLawyer === l.id}
                    isCurrent={caseData.lawyerId === l.id}
                    activeCaseCount={lawyerActiveCases.get(l.id) ?? 0}
                    onSelect={() =>
                      setSelectedLawyer(selectedLawyer === l.id ? "" : l.id)
                    }
                  />
                ))}
              </div>
            )}

            <Button
              onClick={() =>
                selectedLawyer && assignLawyer.mutate(selectedLawyer)
              }
              disabled={
                !selectedLawyer ||
                assignLawyer.isPending ||
                approvedLawyers.length === 0
              }
              className="btn-legal-primary w-full"
              data-ocid="admin_case_detail.assign_lawyer.button"
            >
              {assignLawyer.isPending ? (
                <Spinner size="sm" />
              ) : (
                <>
                  <UserCheck className="w-4 h-4 mr-1.5" />
                  {caseData.lawyerName ? "Reassign" : t("action.assign")}
                </>
              )}
            </Button>

            {assignLawyer.isSuccess && (
              <div
                className="mt-3 p-3 rounded-md bg-green-500/10 border border-green-500/20 text-green-600 dark:text-green-400 text-sm"
                data-ocid="admin_case_detail.assign_lawyer.success_state"
              >
                ✓ Lawyer assigned. User has been notified.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Documents */}
      <Card className="border-border">
        <CardContent className="p-5 sm:p-6">
          <h2 className="font-semibold text-foreground flex items-center gap-2 mb-4">
            <FileText className="w-5 h-5 text-accent" />
            Documents ({(caseData.documentUrls?.length ?? 0) + documents.length}
            )
          </h2>

          {(caseData.documentUrls?.length ?? 0) > 0 && (
            <ul className="space-y-2 mb-3">
              {caseData.documentUrls?.map((url, i) => (
                <li
                  key={url}
                  className="flex items-center justify-between gap-3 p-3 rounded-md bg-muted/30 border border-border"
                  data-ocid={`admin_case_detail.doc_url.item.${i + 1}`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="w-4 h-4 text-accent flex-shrink-0" />
                    <p className="text-sm font-medium text-foreground truncate">
                      Document {i + 1}
                    </p>
                  </div>
                  <a
                    href={url}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent hover:text-accent/80 flex-shrink-0 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
                    aria-label="Download document"
                  >
                    <Download className="w-4 h-4" />
                  </a>
                </li>
              ))}
            </ul>
          )}

          {documents.length > 0 && (
            <ul
              className="space-y-2"
              data-ocid="admin_case_detail.documents.list"
            >
              {documents.map((doc, i) => (
                <li
                  key={doc.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-md bg-muted/40 border border-border"
                  data-ocid={`admin_case_detail.documents.item.${i + 1}`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="w-4 h-4 text-accent flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {doc.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {(doc.size / 1024).toFixed(0)} KB · {doc.uploadedByName}{" "}
                        ·{" "}
                        {formatDistanceToNow(doc.createdAt, {
                          addSuffix: true,
                        })}
                      </p>
                    </div>
                  </div>
                  <a
                    href={doc.url}
                    download={doc.name}
                    className="text-accent hover:text-accent/80 flex-shrink-0 transition-colors"
                    aria-label={`Download ${doc.name}`}
                    data-ocid={`admin_case_detail.documents.download.${i + 1}`}
                  >
                    <Download className="w-4 h-4" />
                  </a>
                </li>
              ))}
            </ul>
          )}

          {(caseData.documentUrls?.length ?? 0) === 0 &&
            documents.length === 0 && (
              <div
                className="text-center py-8"
                data-ocid="admin_case_detail.documents.empty_state"
              >
                <FileText className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">
                  No documents uploaded yet.
                </p>
              </div>
            )}
        </CardContent>
      </Card>

      {/* Add Comment */}
      <Card className="border-border">
        <CardContent className="p-5 sm:p-6">
          <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-accent" />
            {t("action.addComment")}
          </h2>
          <div className="space-y-3">
            <Textarea
              placeholder="Add an admin note or status update for this case..."
              className="input-legal resize-none"
              rows={4}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              data-ocid="admin_case_detail.comment.textarea"
            />
            {commentText.trim().length > 0 && commentText.trim().length < 5 && (
              <p className="text-xs text-destructive">
                Comment must be at least 5 characters.
              </p>
            )}
            <Button
              onClick={() => addComment.mutate()}
              disabled={commentText.trim().length < 5 || addComment.isPending}
              className="btn-legal-primary gap-2"
              data-ocid="admin_case_detail.comment.submit_button"
            >
              {addComment.isPending ? (
                <Spinner size="sm" />
              ) : (
                <>
                  <MessageSquare className="w-4 h-4" />
                  Add Comment
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Comments Thread */}
      <Card className="border-border">
        <CardContent className="p-5 sm:p-6">
          <h2 className="font-semibold text-foreground flex items-center gap-2 mb-4">
            <Shield className="w-5 h-5 text-primary" />
            Case Thread ({comments.length})
          </h2>
          {sortedComments.length === 0 ? (
            <div
              className="text-center py-8"
              data-ocid="admin_case_detail.comments.empty_state"
            >
              <MessageSquare className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No comments yet.</p>
            </div>
          ) : (
            <ul
              className="space-y-4"
              data-ocid="admin_case_detail.comments.list"
            >
              {sortedComments.map((comment, i) => (
                <li
                  key={comment.id}
                  className="flex gap-3"
                  data-ocid={`admin_case_detail.comments.item.${i + 1}`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold border ${
                      ROLE_COLORS[comment.authorRole] ??
                      "bg-muted text-muted-foreground"
                    }`}
                  >
                    {comment.authorName.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-foreground">
                        {comment.authorName}
                      </span>
                      <Badge variant="outline" className="text-xs px-1.5 py-0">
                        {comment.authorRole}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {formatDistanceToNow(comment.createdAt, {
                          addSuffix: true,
                        })}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                      {comment.content}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
