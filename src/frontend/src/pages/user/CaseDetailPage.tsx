import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "@tanstack/react-router";
import { formatDistanceToNow } from "date-fns";
import {
  ArrowLeft,
  Briefcase,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Download,
  FileText,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Scale,
  Send,
  Shield,
  Upload,
  User,
  XCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Spinner } from "../../components/ui/Spinner";
import { useAuth } from "../../hooks/use-auth";
import { useRealtimeTable } from "../../hooks/use-realtime";
import {
  apiAddCaseComment,
  apiGetCaseById,
  apiGetCaseComments,
  apiGetDocuments,
  apiGetLawyerCard,
  apiUploadDocument,
} from "../../lib/api";
import { useI18n } from "../../lib/i18n";
import { createOptimisticHelper } from "../../lib/optimistic-utils";
import type { CaseStatus } from "../../types";

const STATUS_CONFIG: Record<
  CaseStatus,
  { label: string; cls: string; desc: string }
> = {
  Pending: {
    label: "Pending",
    cls: "bg-yellow-500/15 text-yellow-700 border-yellow-400/40",
    desc: "Awaiting review by admin",
  },
  InProgress: {
    label: "In Progress",
    cls: "bg-accent/15 text-accent border-accent/30",
    desc: "Case is actively being worked on",
  },
  InReview: {
    label: "In Review",
    cls: "bg-purple-500/15 text-purple-700 border-purple-400/40",
    desc: "Case is under review",
  },
  Approved: {
    label: "Approved",
    cls: "bg-green-500/15 text-green-700 border-green-400/40",
    desc: "Case has been approved",
  },
  Rejected: {
    label: "Rejected",
    cls: "bg-destructive/15 text-destructive border-destructive/30",
    desc: "Case has been rejected",
  },
  Resolved: {
    label: "Resolved",
    cls: "bg-green-500/15 text-green-700 border-green-400/40",
    desc: "Case has been resolved",
  },
};

const TIMELINE_STATUSES: CaseStatus[] = ["Pending", "InReview", "Approved"];

const ROLE_COLORS: Record<string, string> = {
  Admin: "bg-primary/10 text-primary border-primary/20",
  Lawyer: "bg-accent/10 text-accent border-accent/20",
  User: "bg-muted text-muted-foreground border-border",
};

export default function UserCaseDetailPage() {
  const { caseId } = useParams({ from: "/user-layout/user/cases/$caseId" });
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { t, isTamil } = useI18n();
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
    enabled: !!caseId,
  });

  const { data: documents = [] } = useQuery({
    queryKey: ["case-documents", caseId],
    queryFn: () => apiGetDocuments(caseId),
    refetchInterval: 30000,
    enabled: !!caseId,
  });

  // Fetch lawyer's BONO card
  const { data: lawyerCard, isLoading: cardLoading } = useQuery({
    queryKey: ["lawyer-card", caseData?.lawyerId],
    queryFn: () => apiGetLawyerCard(caseData?.lawyerId ?? ""),
    enabled: !!caseData?.lawyerId,
    staleTime: 30_000,
  });

  // Real-time subscriptions for live case detail updates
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

  const uploadDocument = useMutation({
    mutationFn: (file: File) =>
      apiUploadDocument(caseId, file, user?.id ?? "", user?.name ?? "User"),
    onMutate: async (file: File) => {
      await queryClient.cancelQueries({ queryKey: ["case-documents", caseId] });
      const { rollback } = createOptimisticHelper<typeof documents>(
        queryClient,
        ["case-documents", caseId],
      );
      const pendingDoc = {
        id: `uploading-${Date.now()}`,
        caseId,
        name: file.name,
        size: file.size,
        type: file.type,
        url: "",
        uploadedBy: user?.id ?? "",
        uploadedByName: user?.name ?? "User",
        createdAt: Date.now(),
      };
      queryClient.setQueryData(
        ["case-documents", caseId],
        (old: typeof documents = []) => [...old, pendingDoc],
      );
      return { rollback };
    },
    onError: (_err, _vars, context) => {
      context?.rollback();
      toast.error("Failed to upload document. Please try again.");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["case-documents", caseId] });
      toast.success("Document uploaded successfully.");
    },
  });

  const addComment = useMutation({
    mutationFn: () =>
      apiAddCaseComment(
        caseId,
        user?.id ?? "",
        user?.name ?? "User",
        "User",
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
        authorName: user?.name ?? "User",
        authorRole: "User" as const,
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
      toast.success("Note added successfully.");
      setCommentText("");
    },
  });

  if (isLoading) {
    return (
      <div
        className="p-4 sm:p-6 space-y-5 max-w-3xl mx-auto"
        data-ocid="case_detail.loading_state"
      >
        <Skeleton className="h-8 w-24" />
        <Card className="border-border">
          <CardContent className="p-5 space-y-4">
            <Skeleton className="h-7 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-20 w-full" />
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="p-5 space-y-3">
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-16 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!caseData) {
    return (
      <div
        className="p-4 sm:p-6 text-center max-w-md mx-auto mt-12"
        data-ocid="case_detail.error_state"
      >
        <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
          <Briefcase className="w-8 h-8 text-muted-foreground/40" />
        </div>
        <p className="text-lg font-semibold text-foreground mb-1">
          Case not found
        </p>
        <p className="text-muted-foreground mb-5 text-sm">
          The case you&apos;re looking for doesn&apos;t exist or you don&apos;t
          have access.
        </p>
        <Button asChild variant="outline" className="min-h-[44px]">
          <Link to="/user/cases">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Cases
          </Link>
        </Button>
      </div>
    );
  }

  const canChat = caseData.status === "InProgress" && !!caseData.lawyerId;
  const sortedComments = [...comments].sort(
    (a, b) => b.createdAt - a.createdAt,
  );
  const statusOrder: CaseStatus[] = [
    "Pending",
    "InReview",
    "Approved",
    "Rejected",
  ];
  const currentIdx = statusOrder.indexOf(caseData.status as CaseStatus);
  const isRejected = caseData.status === "Rejected";

  return (
    <div
      className={`p-4 sm:p-6 max-w-3xl mx-auto space-y-5 ${isTamil ? "text-tamil" : ""}`}
      data-ocid="case_detail.page"
    >
      {/* Back */}
      <Button
        asChild
        variant="ghost"
        size="sm"
        className="gap-1 -ml-2 min-h-[44px]"
        data-ocid="case_detail.back.button"
      >
        <Link to="/user/cases">
          <ArrowLeft className="w-4 h-4" />
          {t("ui.goBack")}
        </Link>
      </Button>

      {/* Case Info Card */}
      <div className="user-layout-card rounded-xl">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-accent/10 flex items-center justify-center flex-shrink-0">
              <Briefcase className="w-5 h-5 sm:w-6 sm:h-6 text-accent" />
            </div>
            <div className="min-w-0">
              <h1
                className="font-display font-bold text-foreground leading-tight break-words"
                style={{ fontSize: "clamp(1rem, 3vw, 1.25rem)" }}
              >
                {caseData.title}
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                {caseData.category} · {caseData.type} Case
              </p>
            </div>
          </div>
          <Badge
            variant="outline"
            className={`text-xs sm:text-sm flex-shrink-0 self-start sm:self-auto ${STATUS_CONFIG[caseData.status].cls}`}
          >
            {STATUS_CONFIG[caseData.status].label}
          </Badge>
        </div>

        <div className="space-y-4">
          <div>
            <h3 className="text-xs sm:text-sm font-semibold text-foreground mb-1.5">
              {t("ui.description")}
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed whitespace-pre-line break-words">
              {caseData.description}
            </p>
          </div>
          <div className="border-t border-border pt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex items-center gap-2.5">
              <Calendar className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">
                  {t("ui.createdAt")}
                </p>
                <p className="text-sm font-medium text-foreground">
                  {formatDistanceToNow(caseData.createdAt, { addSuffix: true })}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">
                  {t("ui.updatedAt")}
                </p>
                <p className="text-sm font-medium text-foreground">
                  {formatDistanceToNow(caseData.updatedAt, { addSuffix: true })}
                </p>
              </div>
            </div>
            {caseData.phone && (
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">
                    {t("ui.phone")}
                  </p>
                  <p className="text-sm font-medium text-foreground">
                    {caseData.phone}
                  </p>
                </div>
              </div>
            )}
            {caseData.address && (
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">
                    {t("case.address")}
                  </p>
                  <p className="text-sm font-medium text-foreground break-words">
                    {caseData.address}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Status Timeline */}
      <Card className="border-border">
        <CardContent className="p-4 sm:p-6">
          <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2 text-sm sm:text-base">
            <Clock className="w-4 h-4 text-accent" />
            Case Progress
          </h2>
          <div className="space-y-0">
            {TIMELINE_STATUSES.map((status, idx) => {
              const isCompleted = currentIdx > statusOrder.indexOf(status);
              const isCurrent = caseData.status === status;
              const isFuture = !isCompleted && !isCurrent && !isRejected;
              const isLast = idx === TIMELINE_STATUSES.length - 1;
              return (
                <div key={status} className="flex items-start gap-3">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-smooth ${isCurrent ? "bg-accent text-accent-foreground shadow-md" : isCompleted ? "bg-green-500/20 text-green-600" : isRejected ? "bg-muted text-muted-foreground/30" : "bg-muted text-muted-foreground/40"}`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      ) : isCurrent ? (
                        <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      ) : (
                        <Circle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      )}
                    </div>
                    {!isLast && (
                      <div
                        className={`w-0.5 h-8 ${isCompleted ? "bg-green-500/30" : "bg-border"}`}
                      />
                    )}
                  </div>
                  <div className="pt-1 pb-4 min-w-0">
                    <p
                      className={`text-xs sm:text-sm font-semibold ${isCurrent ? "text-accent" : isCompleted ? "text-green-600" : isFuture ? "text-muted-foreground/50" : "text-muted-foreground/40"}`}
                    >
                      {STATUS_CONFIG[status].label}
                      {isCurrent && (
                        <span className="ml-2 text-xs font-normal text-accent">
                          ← Current
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {STATUS_CONFIG[status].desc}
                    </p>
                  </div>
                </div>
              );
            })}
            {isRejected && (
              <div className="flex items-center gap-3 mt-2 pt-2 border-t border-border">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-destructive/20 text-destructive flex items-center justify-center flex-shrink-0">
                  <XCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-semibold text-destructive">
                    Rejected
                  </p>
                  <p className="text-xs text-muted-foreground">
                    This case was not approved. You may file a new case.
                  </p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Assigned Lawyer — BONO Card */}
      {caseData.lawyerName || caseData.lawyerId ? (
        <Card
          className="border-accent/30 bg-accent/5"
          data-ocid="case_detail.assigned_lawyer.card"
        >
          <CardContent className="p-4 sm:p-6">
            <h2 className="font-semibold text-foreground flex items-center gap-2 mb-4 text-sm sm:text-base">
              <Scale className="w-4 h-4 sm:w-5 sm:h-5 text-accent" />
              Assigned Lawyer
            </h2>

            {cardLoading ? (
              <div
                className="flex items-start gap-4"
                data-ocid="case_detail.assigned_lawyer.loading_state"
              >
                <Skeleton className="w-14 h-14 rounded-full flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-36" />
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-3 w-48" />
                </div>
              </div>
            ) : lawyerCard ? (
              /* Full BONO Card display */
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                  {/* Avatar */}
                  <div className="w-16 h-16 rounded-full overflow-hidden flex-shrink-0 border-2 border-accent/20 self-start">
                    {lawyerCard.profileImageUrl ? (
                      <img
                        src={lawyerCard.profileImageUrl.startsWith("data:")
                          ? lawyerCard.profileImageUrl
                          : `/assets/${lawyerCard.profileImageUrl}`}
                        alt={lawyerCard.lawyerName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-accent/15 flex items-center justify-center">
                        <span className="text-2xl font-bold text-accent">
                          {lawyerCard.lawyerName.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0 space-y-1">
                    <h3 className="font-bold text-foreground text-base sm:text-lg">
                      {lawyerCard.lawyerName}
                    </h3>
                    <p className="text-sm text-accent font-semibold">
                      {lawyerCard.specialization}
                    </p>
                    {lawyerCard.experience && (
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Briefcase className="w-3 h-3 flex-shrink-0" />
                        {lawyerCard.experience}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-x-4 gap-y-1.5 pt-1">
                      {lawyerCard.contactEmail && (
                        <a
                          href={`mailto:${lawyerCard.contactEmail}`}
                          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-accent transition-colors"
                        >
                          <Mail className="w-3 h-3 flex-shrink-0" />
                          <span className="truncate max-w-[180px]">
                            {lawyerCard.contactEmail}
                          </span>
                        </a>
                      )}
                      {lawyerCard.contactPhone && (
                        <a
                          href={`tel:${lawyerCard.contactPhone}`}
                          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-accent transition-colors"
                        >
                          <Phone className="w-3 h-3 flex-shrink-0" />
                          {lawyerCard.contactPhone}
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                {lawyerCard.bio && (
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed border-t border-accent/15 pt-3">
                    {lawyerCard.bio}
                  </p>
                )}

                {/* Chat button */}
                <div className="border-t border-accent/15 pt-3">
                  {canChat ? (
                    <Button
                      asChild
                      className="btn-user-primary gap-2 min-h-[44px] w-full sm:w-auto"
                      data-ocid="case_detail.chat.button"
                    >
                      <Link
                        to="/user/chat/$caseId"
                        params={{ caseId: caseData.id }}
                      >
                        <MessageSquare className="w-4 h-4" />
                        {t("nav.chat")}
                      </Link>
                    </Button>
                  ) : (
                    <Button
                      disabled
                      variant="outline"
                      className="gap-2 opacity-60 min-h-[44px] w-full sm:w-auto"
                      data-ocid="case_detail.chat_disabled.button"
                    >
                      <MessageSquare className="w-4 h-4" />
                      Chat Unavailable
                    </Button>
                  )}
                </div>
              </div>
            ) : (
              /* Lawyer assigned but no BONO card yet */
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0">
                    <User className="w-5 h-5 sm:w-6 sm:h-6 text-accent" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground text-sm sm:text-base">
                      {caseData.lawyerName ?? "Assigned Lawyer"}
                    </p>
                    <p className="text-xs sm:text-sm text-muted-foreground">
                      Pro Bono Legal Counsel · Profile being set up
                    </p>
                  </div>
                </div>
                {canChat ? (
                  <Button
                    asChild
                    className="btn-user-primary gap-2 min-h-[44px] w-full sm:w-auto"
                    data-ocid="case_detail.chat.button"
                  >
                    <Link
                      to="/user/chat/$caseId"
                      params={{ caseId: caseData.id }}
                    >
                      <MessageSquare className="w-4 h-4" />
                      {t("nav.chat")}
                    </Link>
                  </Button>
                ) : (
                  <Button
                    disabled
                    variant="outline"
                    className="gap-2 opacity-60 min-h-[44px] w-full sm:w-auto"
                    data-ocid="case_detail.chat_disabled.button"
                  >
                    <MessageSquare className="w-4 h-4" />
                    Chat Unavailable
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card
          className="border-dashed border-border"
          data-ocid="case_detail.no_lawyer.empty_state"
        >
          <CardContent className="p-4 sm:p-6 flex items-start gap-3 sm:gap-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
              <User className="w-5 h-5 sm:w-6 sm:h-6 text-muted-foreground" />
            </div>
            <div>
              <p className="font-semibold text-foreground text-sm sm:text-base">
                No lawyer assigned yet
              </p>
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                Our admin team will assign a qualified lawyer to your case
                shortly.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Documents */}
      <Card className="border-border">
        <CardContent className="p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-foreground flex items-center gap-2 text-sm sm:text-base">
              <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-accent" />
              Documents ({documents.length})
            </h2>
            <div>
              <input
                type="file"
                id="doc-upload-input"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) uploadDocument.mutate(file);
                  e.target.value = "";
                }}
              />
              <Button
                asChild
                variant="outline"
                size="sm"
                className="gap-1.5 min-h-[36px]"
                disabled={uploadDocument.isPending}
                data-ocid="case_detail.documents.upload_button"
              >
                <label htmlFor="doc-upload-input" style={{ cursor: "pointer" }}>
                  {uploadDocument.isPending ? (
                    <Spinner size="sm" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  Upload
                </label>
              </Button>
            </div>
          </div>
          {documents.length === 0 ? (
            <div
              className="text-center py-6"
              data-ocid="case_detail.documents.empty_state"
            >
              <FileText className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">
                No documents uploaded yet.
              </p>
            </div>
          ) : (
            <ul className="space-y-2" data-ocid="case_detail.documents.list">
              {documents.map((doc, i) => (
                <li
                  key={doc.id}
                  className="flex items-center gap-2 sm:gap-3 p-2.5 sm:p-3 rounded-xl bg-muted/40 border border-border"
                  data-ocid={`case_detail.documents.item.${i + 1}`}
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                      <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-accent" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-medium text-foreground truncate">
                        {doc.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {(doc.size / 1024).toFixed(0)} KB ·{" "}
                        {formatDistanceToNow(doc.createdAt, {
                          addSuffix: true,
                        })}
                      </p>
                    </div>
                  </div>
                  <a
                    href={doc.url}
                    download={doc.name}
                    className="text-accent hover:text-accent/80 flex-shrink-0 transition-colors p-1.5 min-h-[44px] min-w-[44px] flex items-center justify-center"
                    aria-label={`Download ${doc.name}`}
                    data-ocid={`case_detail.documents.download.${i + 1}`}
                  >
                    <Download className="w-4 h-4" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Add Note */}
      <Card className="border-border">
        <CardContent className="p-4 sm:p-6 space-y-3">
          <h2 className="font-semibold text-foreground flex items-center gap-2 text-sm sm:text-base">
            <Send className="w-4 h-4 sm:w-5 sm:h-5 text-accent" />
            Add a Note
          </h2>
          <Textarea
            placeholder="Add context or follow-up information about your case..."
            className="input-legal resize-none"
            rows={3}
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            data-ocid="case_detail.comment.textarea"
          />
          <Button
            onClick={() => addComment.mutate()}
            disabled={!commentText.trim() || addComment.isPending}
            className="btn-user-primary gap-2 min-h-[44px] w-full sm:w-auto"
            data-ocid="case_detail.comment.submit_button"
          >
            {addComment.isPending ? (
              <Spinner size="sm" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            Submit Note
          </Button>
        </CardContent>
      </Card>

      {/* Comments Thread */}
      <Card className="border-border">
        <CardContent className="p-4 sm:p-6">
          <h2 className="font-semibold text-foreground flex items-center gap-2 mb-4 text-sm sm:text-base">
            <Shield className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
            Updates &amp; Comments ({comments.length})
          </h2>
          {sortedComments.length === 0 ? (
            <div
              className="text-center py-8"
              data-ocid="case_detail.comments.empty_state"
            >
              <MessageSquare className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">
                No updates yet. Check back later.
              </p>
            </div>
          ) : (
            <ul className="space-y-4" data-ocid="case_detail.comments.list">
              {sortedComments.map((comment, i) => (
                <li
                  key={comment.id}
                  className="flex gap-2.5 sm:gap-3"
                  data-ocid={`case_detail.comments.item.${i + 1}`}
                >
                  <div
                    className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold border ${ROLE_COLORS[comment.authorRole] ?? "bg-muted text-muted-foreground"}`}
                  >
                    {comment.authorName.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs sm:text-sm font-semibold text-foreground">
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
                    <p className="text-xs sm:text-sm text-muted-foreground mt-1 leading-relaxed break-words">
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
