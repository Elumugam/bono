import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "@tanstack/react-router";
import { formatDistanceToNow } from "date-fns";
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CheckCircle,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Loader2,
  Mail,
  MapPin,
  MessageSquare,
  Paperclip,
  Phone,
  Scale,
  Upload,
  User,
  XCircle,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Spinner } from "../../components/ui/Spinner";
import { useAuth } from "../../hooks/use-auth";
import { useRealtimeTable } from "../../hooks/use-realtime";
import {
  apiAddCaseComment,
  apiAddLawyerNote,
  apiGetCaseById,
  apiGetCaseComments,
  apiGetDocuments,
  apiGetMessages,
  apiLawyerRespondToCase,
  apiUpdateCaseStatus,
  apiUploadDocument,
} from "../../lib/api";
import type { CaseStatus, User as UserType } from "../../types";

const STATUS_CONFIG: Record<
  CaseStatus,
  { label: string; cls: string; step: number }
> = {
  Pending: {
    label: "Pending",
    cls: "bg-yellow-500/15 text-yellow-700 border-yellow-500/30",
    step: 1,
  },
  InProgress: {
    label: "In Progress",
    cls: "bg-accent/15 text-accent border-accent/30",
    step: 2,
  },
  InReview: {
    label: "In Review",
    cls: "bg-purple-500/15 text-purple-700 border-purple-500/30",
    step: 3,
  },
  Approved: {
    label: "Approved",
    cls: "bg-green-500/15 text-green-700 border-green-500/30",
    step: 4,
  },
  Resolved: {
    label: "Resolved",
    cls: "bg-green-500/15 text-green-700 border-green-500/30",
    step: 5,
  },
  Rejected: {
    label: "Rejected",
    cls: "bg-destructive/15 text-destructive border-destructive/30",
    step: 0,
  },
};

const TIMELINE_STEPS: {
  label: string;
  status: CaseStatus;
  description: string;
}[] = [
  {
    label: "Filed",
    status: "Pending",
    description: "Case submitted by client",
  },
  {
    label: "In Progress",
    status: "InProgress",
    description: "Lawyer actively working",
  },
  {
    label: "In Review",
    status: "InReview",
    description: "Case under legal review",
  },
  {
    label: "Resolved",
    status: "Resolved",
    description: "Case successfully resolved",
  },
];

const LAWYER_STATUS_OPTIONS: CaseStatus[] = [
  "InProgress",
  "InReview",
  "Resolved",
];

const NOTE_MIN_CHARS = 10;

export default function LawyerCaseDetailPage() {
  const { caseId } = useParams({ from: "/lawyer-layout/lawyer/cases/$caseId" });
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedStatus, setSelectedStatus] = useState<CaseStatus | "">("");
  const [noteText, setNoteText] = useState("");
  const [noteError, setNoteError] = useState("");
  const [commentText, setCommentText] = useState("");
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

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

  const { data: messages = [], refetch: refetchMessages } = useQuery({
    queryKey: ["messages", caseId],
    queryFn: () => apiGetMessages(caseId),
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

  const { data: caseOwner } = useQuery({
    queryKey: ["case-owner-profile", caseData?.userId],
    queryFn: async (): Promise<UserType | null> => {
      if (!caseData?.userId) return null;
      try {
        const { apiGetUsers } = await import("../../lib/api");
        const users = await apiGetUsers();
        return users.find((u) => u.id === caseData.userId) ?? null;
      } catch {
        return null;
      }
    },
    enabled: !!caseData?.userId,
    staleTime: 60000,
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
    "messages",
    () => {
      void refetchMessages();
    },
    { column: "case_id", value: caseId },
  );
  useRealtimeTable(
    "case_comments",
    () => {
      void refetchComments();
    },
    { column: "case_id", value: caseId },
  );

  const updateStatus = useMutation({
    mutationFn: (status: CaseStatus) => apiUpdateCaseStatus(caseId, status),
    onSuccess: (_, status) => {
      queryClient.invalidateQueries({ queryKey: ["case", caseId] });
      queryClient.invalidateQueries({ queryKey: ["lawyer-cases", user?.id] });
      toast.success(`Case status updated to "${STATUS_CONFIG[status].label}"`);
      setSelectedStatus("");
    },
    onError: () => toast.error("Failed to update case status."),
  });

  const respondToCase = useMutation({
    mutationFn: ({
      action,
      note,
    }: { action: "accept" | "reject"; note?: string }) =>
      apiLawyerRespondToCase(caseId, action, note),
    onSuccess: (_, { action }) => {
      queryClient.invalidateQueries({ queryKey: ["case", caseId] });
      queryClient.invalidateQueries({ queryKey: ["lawyer-cases", user?.id] });
      toast.success(
        action === "accept"
          ? "Case accepted. You can now begin working on it."
          : "Case declined. The client has been notified.",
      );
      setShowRejectModal(false);
      setRejectReason("");
    },
    onError: () => toast.error("Failed to update case response."),
  });

  const addNote = useMutation({
    mutationFn: () =>
      apiAddLawyerNote(caseId, user?.id ?? "", user?.name ?? "", noteText),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["case-comments", caseId] });
      toast.success("Note added successfully.");
      setNoteText("");
      setNoteError("");
    },
    onError: () => toast.error("Failed to add note."),
  });

  const addComment = useMutation({
    mutationFn: () =>
      apiAddCaseComment(
        caseId,
        user?.id ?? "",
        user?.name ?? "",
        "Lawyer",
        commentText,
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["case-comments", caseId] });
      toast.success("Comment added.");
      setCommentText("");
    },
    onError: () => toast.error("Failed to add comment."),
  });

  const [uploadProgress, setUploadProgress] = useState<number>(0);

  const uploadDoc = useMutation({
    mutationFn: (file: File) => {
      // Validate file size before upload
      if (file.size > 10 * 1024 * 1024) {
        return Promise.reject(
          new Error("File too large. Maximum allowed size is 10 MB."),
        );
      }
      const allowedTypes = new Set([
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "image/jpeg",
        "image/jpg",
        "image/png",
      ]);
      if (!allowedTypes.has(file.type)) {
        return Promise.reject(
          new Error("Invalid file type. Allowed: PDF, DOC, DOCX, JPG, PNG."),
        );
      }
      setUploadProgress(0);
      return apiUploadDocument(
        caseId,
        file,
        user?.id ?? "",
        user?.name ?? "",
        (pct) => {
          setUploadProgress(pct);
        },
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["case-documents", caseId] });
      toast.success("Document uploaded successfully.");
      setUploadProgress(0);
    },
    onError: (err: Error) => {
      toast.error(err.message ?? "Document upload failed.");
      setUploadProgress(0);
    },
  });

  function handleNoteSubmit() {
    if (noteText.trim().length < NOTE_MIN_CHARS) {
      setNoteError(`Note must be at least ${NOTE_MIN_CHARS} characters.`);
      return;
    }
    setNoteError("");
    addNote.mutate();
  }

  if (isLoading) {
    return (
      <div
        className="flex justify-center py-16"
        data-ocid="lawyer_case_detail.loading_state"
      >
        <Spinner size="md" />
      </div>
    );
  }

  if (!caseData) {
    return (
      <div
        className="p-6 text-center space-y-4"
        data-ocid="lawyer_case_detail.error_state"
      >
        <Scale className="w-12 h-12 text-muted-foreground/30 mx-auto" />
        <p className="font-medium text-foreground">Case not found</p>
        <Button asChild variant="outline">
          <Link to="/lawyer/cases">Back to Cases</Link>
        </Button>
      </div>
    );
  }

  const canRespond = caseData.status === "Pending";
  const currentStep = STATUS_CONFIG[caseData.status]?.step ?? 0;
  const isRejected = caseData.status === "Rejected";
  const canAct =
    caseData.status === "InProgress" || caseData.status === "InReview";
  const sortedComments = [...comments].sort(
    (a, b) => b.createdAt - a.createdAt,
  );
  const availableStatuses = LAWYER_STATUS_OPTIONS.filter(
    (s) => s !== caseData.status,
  );

  return (
    <div
      className="max-w-6xl mx-auto space-y-6 p-4 sm:p-6"
      data-ocid="lawyer_case_detail.page"
    >
      {/* Breadcrumb */}
      <div className="flex items-center gap-2">
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="gap-1.5 -ml-2 min-h-[44px]"
          data-ocid="lawyer_case_detail.back.button"
        >
          <Link to="/lawyer/cases">
            <ArrowLeft className="w-4 h-4" />
            My Cases
          </Link>
        </Button>
        <span className="text-muted-foreground/40">/</span>
        <span className="text-sm text-muted-foreground truncate max-w-xs">
          {caseData.title}
        </span>
      </div>

      {/* Case Title Banner */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <div
            className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{
              background: "oklch(0.28 0.08 250 / 0.12)",
              color: "oklch(0.28 0.08 250)",
            }}
          >
            <Scale className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <h1
              className="font-display font-bold text-foreground leading-tight break-words"
              style={{ fontSize: "clamp(1rem, 3.5vw, 1.5rem)" }}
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
          className={`text-sm px-3 py-1.5 shrink-0 min-h-[36px] ${STATUS_CONFIG[caseData.status].cls}`}
          data-ocid="lawyer_case_detail.status.badge"
        >
          {STATUS_CONFIG[caseData.status].label}
        </Badge>
      </div>

      {/* Accept / Reject Action Banner */}
      {canRespond && (
        <div
          className="lawyer-layout-card"
          data-ocid="lawyer_case_detail.response.panel"
        >
          <h2 className="font-semibold text-foreground mb-1 flex items-center gap-2 text-base">
            <Scale className="w-5 h-5 text-accent" />
            Case Response Required
          </h2>
          <p className="text-sm text-muted-foreground mb-4">
            Review the case details below and accept or decline to proceed.
          </p>
          {!showRejectModal ? (
            <div className="flex flex-wrap gap-3">
              <Button
                className="btn-lawyer-primary gap-2 min-h-[44px]"
                onClick={() => respondToCase.mutate({ action: "accept" })}
                disabled={respondToCase.isPending}
                data-ocid="lawyer_case_detail.accept.button"
              >
                {respondToCase.isPending ? (
                  <Spinner size="sm" />
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    Accept Case
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                className="gap-2 border-destructive/30 text-destructive hover:bg-destructive/10 min-h-[44px]"
                onClick={() => setShowRejectModal(true)}
                disabled={respondToCase.isPending}
                data-ocid="lawyer_case_detail.reject_open.button"
              >
                <XCircle className="w-4 h-4" />
                Decline Case
              </Button>
            </div>
          ) : (
            <div
              className="space-y-3"
              data-ocid="lawyer_case_detail.reject.dialog"
            >
              <Textarea
                placeholder="Reason for declining (optional)…"
                className="input-legal resize-none"
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                data-ocid="lawyer_case_detail.reject_reason.textarea"
              />
              <div className="flex gap-3 flex-wrap">
                <Button
                  className="gap-2 bg-destructive text-destructive-foreground hover:bg-destructive/90 min-h-[44px]"
                  onClick={() =>
                    respondToCase.mutate({
                      action: "reject",
                      note: rejectReason || undefined,
                    })
                  }
                  disabled={respondToCase.isPending}
                  data-ocid="lawyer_case_detail.reject_confirm.button"
                >
                  {respondToCase.isPending ? (
                    <Spinner size="sm" />
                  ) : (
                    "Confirm Decline"
                  )}
                </Button>
                <Button
                  variant="outline"
                  className="min-h-[44px]"
                  onClick={() => {
                    setShowRejectModal(false);
                    setRejectReason("");
                  }}
                  data-ocid="lawyer_case_detail.reject_cancel.button"
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Two-column desktop layout */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 sm:gap-6">
        {/* Left Column — Case Details (60%) */}
        <div className="lg:col-span-3 space-y-5">
          {/* Case Description */}
          <Card className="border-border">
            <CardContent className="p-6 space-y-5">
              <h2 className="font-semibold text-foreground flex items-center gap-2 text-base">
                <FileText className="w-4 h-4 text-accent" />
                Case Description
              </h2>
              <p className="text-muted-foreground leading-relaxed text-sm break-words whitespace-pre-line">
                {caseData.description}
              </p>
              <div className="pt-4 border-t border-border grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-muted/50 flex items-center justify-center flex-shrink-0">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Filed</p>
                    <p className="text-sm font-medium text-foreground">
                      {formatDistanceToNow(caseData.createdAt, {
                        addSuffix: true,
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-muted/50 flex items-center justify-center flex-shrink-0">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Updated</p>
                    <p className="text-sm font-medium text-foreground">
                      {formatDistanceToNow(caseData.updatedAt, {
                        addSuffix: true,
                      })}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Case Progress Timeline */}
          {!isRejected && (
            <Card className="border-border">
              <CardContent className="p-6">
                <h2 className="font-semibold text-foreground mb-5 flex items-center gap-2 text-base">
                  <CheckCircle2
                    className="w-4 h-4"
                    style={{ color: "oklch(0.28 0.08 250)" }}
                  />
                  Case Progress
                </h2>
                <div className="relative">
                  <div
                    className="absolute left-[15px] top-4 bottom-4 w-0.5 bg-border"
                    aria-hidden="true"
                  />
                  <ol className="space-y-5 relative">
                    {TIMELINE_STEPS.map((step, idx) => {
                      const isDone = currentStep > idx + 1;
                      const isCurrent = currentStep === idx + 1;
                      return (
                        <li
                          key={step.status}
                          className="flex items-start gap-4 pl-1"
                        >
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 border-2 z-10 transition-smooth ${
                              !isDone && !isCurrent
                                ? "bg-card border-border text-muted-foreground"
                                : ""
                            }`}
                            style={
                              isDone
                                ? {
                                    background: "oklch(0.52 0.18 190)",
                                    borderColor: "oklch(0.52 0.18 190)",
                                    color: "oklch(0.98 0.005 0)",
                                  }
                                : isCurrent
                                  ? {
                                      background: "oklch(0.28 0.08 250)",
                                      borderColor: "oklch(0.28 0.08 250)",
                                      color: "oklch(0.97 0.005 0)",
                                    }
                                  : undefined
                            }
                          >
                            {isDone ? (
                              <CheckCircle2 className="w-4 h-4" />
                            ) : (
                              <span className="text-xs font-bold">
                                {idx + 1}
                              </span>
                            )}
                          </div>
                          <div className="pt-1">
                            <p
                              className="text-sm font-semibold"
                              style={
                                isCurrent
                                  ? { color: "oklch(0.28 0.08 250)" }
                                  : isDone
                                    ? undefined
                                    : {
                                        color: "oklch(var(--muted-foreground))",
                                      }
                              }
                            >
                              {step.label}
                              {isCurrent && (
                                <span
                                  className="ml-2 text-xs px-2 py-0.5 rounded-full"
                                  style={{
                                    background: "oklch(0.28 0.08 250 / 0.12)",
                                    color: "oklch(0.28 0.08 250)",
                                  }}
                                >
                                  Current
                                </span>
                              )}
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {step.description}
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Documents */}
          {(caseData.documentUrls?.length ?? 0) > 0 && (
            <Card className="border-border">
              <CardContent className="p-6">
                <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2 text-base">
                  <Paperclip className="w-4 h-4 text-accent" />
                  Case Documents ({caseData.documentUrls?.length ?? 0})
                </h2>
                <ul className="space-y-2">
                  {caseData.documentUrls?.map((url, i) => (
                    <li
                      key={url}
                      className="flex items-center justify-between gap-3 p-3 rounded-lg bg-muted/30 border border-border text-sm"
                      data-ocid={`lawyer_case_detail.doc_url.item.${i + 1}`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-4 h-4 text-accent flex-shrink-0" />
                        <p className="truncate text-foreground font-medium">
                          Document {i + 1}
                        </p>
                      </div>
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        download
                        className="text-accent hover:text-accent/80 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
                        aria-label="Download document"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Comments Thread */}
          <Card className="border-border">
            <CardContent className="p-6">
              <h2 className="font-semibold text-foreground flex items-center gap-2 mb-4 text-base">
                <MessageSquare
                  className="w-4 h-4"
                  style={{ color: "oklch(0.28 0.08 250)" }}
                />
                Case Thread ({comments.length})
              </h2>

              {/* Add Comment */}
              <div className="mb-5 space-y-2">
                <Textarea
                  placeholder="Add a comment to the case thread…"
                  className="input-legal resize-none"
                  rows={3}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  data-ocid="lawyer_case_detail.comment.textarea"
                />
                <Button
                  size="sm"
                  onClick={() => addComment.mutate()}
                  disabled={!commentText.trim() || addComment.isPending}
                  className="btn-legal-secondary gap-2 min-h-[44px]"
                  data-ocid="lawyer_case_detail.comment.submit_button"
                >
                  {addComment.isPending ? (
                    <Spinner size="sm" />
                  ) : (
                    "Post Comment"
                  )}
                </Button>
              </div>

              {sortedComments.length === 0 ? (
                <div
                  className="text-center py-8"
                  data-ocid="lawyer_case_detail.comments.empty_state"
                >
                  <AlertTriangle className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">
                    No comments yet.
                  </p>
                </div>
              ) : (
                <ul className="space-y-4">
                  {sortedComments.map((comment, i) => (
                    <li
                      key={comment.id}
                      className="flex gap-2.5 sm:gap-3"
                      data-ocid={`lawyer_case_detail.comments.item.${i + 1}`}
                    >
                      <div
                        className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold"
                        style={{
                          background: "oklch(0.28 0.08 250 / 0.12)",
                          border: "1px solid oklch(0.28 0.08 250 / 0.25)",
                          color: "oklch(0.28 0.08 250)",
                        }}
                      >
                        {comment.authorName.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs sm:text-sm font-semibold text-foreground">
                            {comment.authorName}
                          </span>
                          <Badge
                            variant="outline"
                            className="text-xs px-1.5 py-0"
                          >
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

        {/* Right Column — Actions Panel (40%) */}
        <div className="lg:col-span-2 space-y-5">
          {/* Client Info — resolved from bono-users */}
          <Card
            className="border-border"
            data-ocid="lawyer_case_detail.client.card"
          >
            <CardContent className="p-5">
              <h2 className="font-semibold text-foreground mb-3 flex items-center gap-2 text-base">
                <User className="w-4 h-4 text-accent" />
                Client Information
              </h2>
              {caseOwner ? (
                <div className="space-y-2">
                  {/* Avatar + name */}
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <span className="text-sm font-bold text-primary">
                        {caseOwner.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-foreground">
                        {caseOwner.name}
                      </p>
                      <p className="text-xs text-muted-foreground">Client</p>
                    </div>
                  </div>
                  {/* Email */}
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
                    <Mail className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-muted-foreground">Email</p>
                      <p className="text-sm font-medium text-foreground truncate">
                        {caseOwner.email}
                      </p>
                    </div>
                  </div>
                  {/* Phone — prefer user profile, fall back to case.phone */}
                  {(caseOwner.phone ?? caseData.phone) && (
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
                      <Phone className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Phone</p>
                        <a
                          href={`tel:${caseOwner.phone ?? caseData.phone}`}
                          className="text-sm font-medium text-foreground hover:text-accent transition-colors"
                        >
                          {caseOwner.phone ?? caseData.phone}
                        </a>
                      </div>
                    </div>
                  )}
                  {/* Address from case */}
                  {caseData.address && (
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
                      <MapPin className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs text-muted-foreground">Address</p>
                        <p className="text-sm font-medium text-foreground break-words">
                          {caseData.address}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                // Fallback to case fields if user not found in storage
                <div className="space-y-2">
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
                    <User className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-muted-foreground">Client ID</p>
                      <p className="text-sm font-medium text-foreground truncate break-all">
                        {caseData.userId}
                      </p>
                    </div>
                  </div>
                  {caseData.phone && (
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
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
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
                      <MapPin className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs text-muted-foreground">Address</p>
                        <p className="text-sm font-medium text-foreground break-words">
                          {caseData.address}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
              {canAct && (
                <Button
                  asChild
                  className="btn-legal-secondary gap-2 mt-3 w-full min-h-[44px]"
                  data-ocid="lawyer_case_detail.chat.button"
                >
                  <Link
                    to="/lawyer/chat/$caseId"
                    params={{ caseId: caseData.id }}
                  >
                    <MessageSquare className="w-4 h-4" />
                    Message Client
                    {messages.length > 0 && (
                      <span className="ml-auto bg-primary-foreground/20 text-primary-foreground text-xs rounded-full px-1.5 py-0.5">
                        {messages.length}
                      </span>
                    )}
                  </Link>
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Update Status */}
          <Card className="border-border">
            <CardContent className="p-5">
              <h2 className="font-semibold text-foreground mb-1 flex items-center gap-2 text-base">
                <CheckCircle
                  className="w-4 h-4"
                  style={{ color: "oklch(0.28 0.08 250)" }}
                />
                Update Status
              </h2>
              <p className="text-xs text-muted-foreground mb-3">
                Client is notified automatically on update.
              </p>
              <div className="space-y-3">
                <select
                  value={selectedStatus}
                  onChange={(e) =>
                    setSelectedStatus(e.target.value as CaseStatus)
                  }
                  className="input-legal w-full min-h-[44px]"
                  data-ocid="lawyer_case_detail.status.select"
                >
                  <option value="">Select new status…</option>
                  {availableStatuses.map((s) => (
                    <option key={s} value={s}>
                      {STATUS_CONFIG[s].label}
                    </option>
                  ))}
                </select>
                <Button
                  onClick={() =>
                    selectedStatus &&
                    updateStatus.mutate(selectedStatus as CaseStatus)
                  }
                  disabled={!selectedStatus || updateStatus.isPending}
                  className="btn-lawyer-primary w-full min-h-[44px]"
                  data-ocid="lawyer_case_detail.update_status.button"
                >
                  {updateStatus.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Updating…
                    </>
                  ) : (
                    "Update Status"
                  )}
                </Button>
              </div>
              {updateStatus.isSuccess && (
                <div
                  className="mt-3 p-3 rounded-md bg-green-500/10 border border-green-500/20 text-green-700 text-xs"
                  data-ocid="lawyer_case_detail.update_status.success_state"
                >
                  Status updated. Client has been notified.
                </div>
              )}
            </CardContent>
          </Card>

          {/* Add Lawyer Note */}
          <Card className="border-border">
            <CardContent className="p-5">
              <h2 className="font-semibold text-foreground mb-1 flex items-center gap-2 text-base">
                <FileText className="w-4 h-4 text-accent" />
                Add Lawyer Note
              </h2>
              <p className="text-xs text-muted-foreground mb-3">
                Min {NOTE_MIN_CHARS} characters. Notes are visible to admin.
              </p>
              <div className="space-y-2">
                <Textarea
                  placeholder="Add a legal note, progress update, or observation…"
                  className={`input-legal resize-none text-sm ${noteError ? "border-destructive" : ""}`}
                  rows={4}
                  value={noteText}
                  onChange={(e) => {
                    setNoteText(e.target.value);
                    if (
                      noteError &&
                      e.target.value.trim().length >= NOTE_MIN_CHARS
                    )
                      setNoteError("");
                  }}
                  onBlur={() => {
                    if (
                      noteText.trim().length > 0 &&
                      noteText.trim().length < NOTE_MIN_CHARS
                    ) {
                      setNoteError(
                        `Note must be at least ${NOTE_MIN_CHARS} characters.`,
                      );
                    }
                  }}
                  data-ocid="lawyer_case_detail.note.textarea"
                />
                {noteError && (
                  <p
                    className="text-xs text-destructive"
                    data-ocid="lawyer_case_detail.note.field_error"
                  >
                    {noteError}
                  </p>
                )}
                <div className="flex items-center justify-between">
                  <p
                    className={`text-xs ${noteText.trim().length < NOTE_MIN_CHARS && noteText.length > 0 ? "text-destructive" : "text-muted-foreground"}`}
                  >
                    {noteText.trim().length}/{NOTE_MIN_CHARS} min
                  </p>
                  <Button
                    size="sm"
                    onClick={handleNoteSubmit}
                    disabled={!noteText.trim() || addNote.isPending}
                    className="btn-lawyer-primary gap-1.5 min-h-[44px]"
                    data-ocid="lawyer_case_detail.note.submit_button"
                  >
                    {addNote.isPending ? (
                      <Spinner size="sm" />
                    ) : (
                      <>
                        <FileText className="w-3.5 h-3.5" />
                        Add Note
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Document Upload */}
          <Card className="border-border">
            <CardContent className="p-5">
              <h2 className="font-semibold text-foreground mb-3 flex items-center gap-2 text-base">
                <Paperclip className="w-4 h-4 text-accent" />
                Upload Documents
              </h2>
              <button
                type="button"
                className="upload-zone w-full min-h-[100px]"
                aria-label="Upload document"
                onClick={() => fileInputRef.current?.click()}
                data-ocid="lawyer_case_detail.upload.dropzone"
              >
                <Upload className="w-7 h-7 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm font-medium text-foreground">
                  Click to upload
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  PDF, DOC, DOCX, JPG, PNG — max 10MB
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) uploadDoc.mutate(file);
                  }}
                  data-ocid="lawyer_case_detail.upload.upload_button"
                />
              </button>

              {uploadDoc.isPending && (
                <div
                  className="mt-2 space-y-1.5"
                  data-ocid="lawyer_case_detail.upload.loading_state"
                >
                  <div className="flex items-center gap-2 text-sm text-accent">
                    <Spinner size="sm" />
                    <span>
                      Uploading…{" "}
                      {uploadProgress > 0 ? `${uploadProgress}%` : ""}
                    </span>
                  </div>
                  {uploadProgress > 0 && (
                    <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                      <div
                        className="h-full bg-accent rounded-full transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                        role="progressbar"
                        aria-valuenow={uploadProgress}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label="Upload progress"
                        tabIndex={-1}
                      />
                    </div>
                  )}
                </div>
              )}

              {documents.length > 0 && (
                <ul className="mt-3 space-y-2">
                  {documents.map((doc, i) => (
                    <li
                      key={doc.id}
                      className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-muted/40 border border-border text-sm"
                      data-ocid={`lawyer_case_detail.documents.item.${i + 1}`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-4 h-4 text-accent flex-shrink-0" />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-foreground text-xs">
                            {doc.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {(doc.size / 1024).toFixed(0)} KB ·{" "}
                            {doc.uploadedByName}
                          </p>
                        </div>
                      </div>
                      <a
                        href={doc.url}
                        download={doc.name}
                        className="text-accent hover:text-accent/80 transition-colors flex-shrink-0 min-h-[44px] min-w-[44px] flex items-center justify-center"
                        aria-label="Download"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
