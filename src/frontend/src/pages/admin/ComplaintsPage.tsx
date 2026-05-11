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
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import {
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Clock,
  MessageSquare,
  Search,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Spinner } from "../../components/ui/Spinner";
import { useRealtimeTable } from "../../hooks/use-realtime";
import { apiGetComplaints, apiUpdateComplaintStatus } from "../../lib/api";
import type { Complaint, ComplaintStatus } from "../../types";

const STATUS_COLORS: Record<ComplaintStatus, string> = {
  Open: "bg-yellow-500/20 text-yellow-600 dark:text-yellow-400 border-yellow-500/30",
  Resolved:
    "bg-green-500/20 text-green-600 dark:text-green-400 border-green-500/30",
  Closed: "bg-muted text-muted-foreground border-border",
  Pending:
    "bg-yellow-500/20 text-yellow-600 dark:text-yellow-400 border-yellow-500/30",
};

const STATUS_LABELS: Record<ComplaintStatus, string> = {
  Open: "Pending",
  Resolved: "Resolved",
  Closed: "Closed",
  Pending: "Pending",
};

type FilterValue = ComplaintStatus | "All";

const STATUS_FILTERS: Array<{ label: string; value: FilterValue }> = [
  { label: "All", value: "All" },
  { label: "Pending", value: "Open" },
  { label: "Resolved", value: "Resolved" },
  { label: "Closed", value: "Closed" },
];

function extractCategory(subject: string): string {
  const match = subject.match(/^\[([^\]]+)\]/);
  return match ? match[1] : "General";
}

function ComplaintCardSkeleton() {
  return (
    <div className="card-legal p-5">
      <div className="flex items-start gap-4">
        <Skeleton className="w-10 h-10 rounded-lg flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-4/5" />
        </div>
        <Skeleton className="h-7 w-20 rounded flex-shrink-0" />
      </div>
    </div>
  );
}

interface DetailDialogProps {
  complaint: Complaint | null;
  onClose: () => void;
  onReply: (id: string, reply: string) => void;
  isReplying: boolean;
}

function ComplaintDetailDialog({
  complaint,
  onClose,
  onReply,
  isReplying,
}: DetailDialogProps) {
  const [reply, setReply] = useState("");
  if (!complaint) return null;

  const category = extractCategory(complaint.subject);
  const displaySubject = complaint.subject.replace(/^\[[^\]]+\]\s*/, "");

  return (
    <Dialog open={!!complaint} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="max-w-lg"
        data-ocid="admin_complaints.detail.dialog"
      >
        <DialogHeader>
          <DialogTitle className="flex items-start gap-2 text-left">
            <MessageSquare className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
            <span className="leading-snug">{displaySubject}</span>
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-1">
          {/* Meta */}
          <div className="flex items-center gap-3 flex-wrap text-sm">
            <span className="text-muted-foreground">
              By{" "}
              <span className="font-medium text-foreground">
                {complaint.userName}
              </span>
            </span>
            <span className="text-xs bg-secondary text-secondary-foreground px-2 py-0.5 rounded-full border border-border">
              {category}
            </span>
            <Badge
              variant="outline"
              className={`text-xs ${STATUS_COLORS[complaint.status]}`}
            >
              {STATUS_LABELS[complaint.status]}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">
            Submitted{" "}
            {formatDistanceToNow(complaint.createdAt, { addSuffix: true })}
          </p>

          {/* Description */}
          <div className="bg-muted/40 rounded-lg p-4 border border-border">
            <p className="text-sm text-foreground leading-relaxed">
              {complaint.description}
            </p>
          </div>

          {/* Admin Reply */}
          {complaint.status === "Open" && (
            <div className="space-y-2">
              <p className="text-sm font-semibold text-foreground">
                Admin Reply (optional)
              </p>
              <Textarea
                placeholder="Write a reply to the user..."
                className="input-legal resize-none"
                rows={3}
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                data-ocid="admin_complaints.reply.textarea"
              />
            </div>
          )}
        </div>
        <DialogFooter className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={onClose}
            data-ocid="admin_complaints.detail.close_button"
          >
            Close
          </Button>
          {complaint.status === "Open" && (
            <>
              <Button
                variant="outline"
                className="border-destructive/40 text-destructive hover:bg-destructive/10"
                onClick={() => {
                  onReply(complaint.id, reply);
                }}
                disabled={isReplying}
                data-ocid="admin_complaints.detail.close_complaint_button"
              >
                <X className="w-3.5 h-3.5 mr-1" />
                Close Complaint
              </Button>
              <Button
                className="btn-legal-primary"
                onClick={() => {
                  onReply(complaint.id, reply);
                }}
                disabled={isReplying}
                data-ocid="admin_complaints.detail.resolve_button"
              >
                {isReplying ? (
                  <Spinner size="sm" />
                ) : (
                  <>
                    <CheckCircle className="w-3.5 h-3.5 mr-1" />
                    Mark Resolved
                  </>
                )}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ComplaintCard({
  complaint,
  index,
  onMarkReview,
  onResolve,
  onClose,
  onViewDetails,
  isPending,
}: {
  complaint: Complaint;
  index: number;
  onMarkReview: (id: string) => void;
  onResolve: (id: string) => void;
  onClose: (id: string) => void;
  onViewDetails: (c: Complaint) => void;
  isPending: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const isLong = complaint.description.length > 160;
  const category = extractCategory(complaint.subject);
  const displaySubject = complaint.subject.replace(/^\[[^\]]+\]\s*/, "");
  const statusColor = STATUS_COLORS[complaint.status] ?? STATUS_COLORS.Open;
  const statusLabel = STATUS_LABELS[complaint.status] ?? complaint.status;

  return (
    <div
      className="card-legal p-5"
      data-ocid={`admin_complaints.item.${index + 1}`}
    >
      <div className="flex items-start gap-3 sm:gap-4">
        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
          <MessageSquare className="w-5 h-5 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-foreground line-clamp-1 text-sm sm:text-base">
                {displaySubject}
              </h3>
              <div className="flex items-center gap-2 flex-wrap mt-0.5">
                <span className="text-xs text-muted-foreground">
                  By{" "}
                  <span className="font-medium text-foreground/80">
                    {complaint.userName}
                  </span>{" "}
                  ·{" "}
                  {formatDistanceToNow(complaint.createdAt, {
                    addSuffix: true,
                  })}
                </span>
                <span className="text-xs bg-secondary text-secondary-foreground px-2 py-0.5 rounded-full border border-border">
                  {category}
                </span>
              </div>
            </div>
            <Badge
              variant="outline"
              className={`text-xs flex-shrink-0 ${statusColor}`}
            >
              {statusLabel}
            </Badge>
          </div>

          <div className="mt-2">
            <p
              className={`text-sm text-muted-foreground ${!expanded && isLong ? "line-clamp-3" : ""}`}
            >
              {complaint.description}
            </p>
            {isLong && (
              <button
                type="button"
                onClick={() => setExpanded((e) => !e)}
                className="mt-1 text-xs text-accent hover:text-accent/80 flex items-center gap-1 transition-colors"
                data-ocid={`admin_complaints.expand_button.${index + 1}`}
              >
                {expanded ? (
                  <>
                    <ChevronUp className="w-3 h-3" />
                    Show less
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-3 h-3" />
                    Show more
                  </>
                )}
              </button>
            )}
          </div>

          {/* Actions row */}
          <div className="mt-3 flex items-center gap-2 flex-wrap">
            <Button
              size="sm"
              variant="outline"
              className="text-xs min-h-[36px]"
              onClick={() => onViewDetails(complaint)}
              data-ocid={`admin_complaints.view_button.${index + 1}`}
            >
              View Details
            </Button>
            {complaint.status === "Open" && (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-xs text-blue-500 border-blue-400/30 hover:bg-blue-500/10 min-h-[36px]"
                  onClick={() => onMarkReview(complaint.id)}
                  disabled={isPending}
                  data-ocid={`admin_complaints.review_button.${index + 1}`}
                >
                  {isPending ? (
                    <Spinner size="sm" />
                  ) : (
                    <>
                      <Clock className="w-3 h-3 mr-1" />
                      Under Review
                    </>
                  )}
                </Button>
                <Button
                  size="sm"
                  className="btn-legal-primary text-xs min-h-[36px]"
                  onClick={() => onResolve(complaint.id)}
                  disabled={isPending}
                  data-ocid={`admin_complaints.resolve_button.${index + 1}`}
                >
                  {isPending ? (
                    <Spinner size="sm" />
                  ) : (
                    <>
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Resolve
                    </>
                  )}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-xs text-muted-foreground hover:text-foreground min-h-[36px]"
                  onClick={() => onClose(complaint.id)}
                  disabled={isPending}
                  data-ocid={`admin_complaints.close_button.${index + 1}`}
                >
                  <X className="w-3 h-3 mr-1" />
                  Close
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminComplaintsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<FilterValue>("All");
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(
    null,
  );
  const [closeConfirmId, setCloseConfirmId] = useState<string | null>(null);

  const {
    data: complaints = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["complaints"],
    queryFn: apiGetComplaints,
    refetchInterval: 30000,
  });

  // Real-time subscription for instant complaint updates
  useRealtimeTable("complaints", () => {
    void refetch();
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: ComplaintStatus }) =>
      apiUpdateComplaintStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["complaints"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      toast.success("Complaint status updated.");
      setSelectedComplaint(null);
    },
    onError: () => toast.error("Failed to update status"),
  });

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return complaints.filter((c) => {
      const matchSearch =
        c.userName.toLowerCase().includes(q) ||
        c.subject.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q);
      const matchStatus = statusFilter === "All" || c.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [complaints, search, statusFilter]);

  const openCount = complaints.filter((c) => c.status === "Open").length;
  const resolvedCount = complaints.filter(
    (c) => c.status === "Resolved",
  ).length;

  return (
    <div className="p-4 sm:p-6 space-y-6" data-ocid="admin_complaints.page">
      {/* Header */}
      <div>
        <h1
          className="font-display font-bold text-foreground"
          style={{ fontSize: "clamp(1.375rem, 3vw + 0.25rem, 1.875rem)" }}
        >
          Complaint Management
        </h1>
        <p className="text-muted-foreground mt-1 text-sm sm:text-base">
          {openCount > 0
            ? `${openCount} pending complaint${openCount !== 1 ? "s" : ""} requiring attention`
            : "All complaints have been addressed"}
        </p>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Total", value: complaints.length, cls: "text-foreground" },
          { label: "Pending", value: openCount, cls: "text-yellow-500" },
          {
            label: "Resolved",
            value: resolvedCount,
            cls: "text-green-500",
          },
        ].map((s) => (
          <div key={s.label} className="card-legal p-3 sm:p-4 text-center">
            <p
              className={`text-xl sm:text-2xl font-display font-bold ${s.cls}`}
            >
              {s.value}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by user, subject or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-legal pl-9 w-full"
            data-ocid="admin_complaints.search.input"
          />
        </div>
        <div className="flex gap-1 bg-muted/50 p-1 rounded-lg overflow-x-auto scrollbar-none">
          {STATUS_FILTERS.map((f) => (
            <button
              type="button"
              key={f.value}
              onClick={() => setStatusFilter(f.value)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap flex-shrink-0 min-h-[36px] ${
                statusFilter === f.value
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              data-ocid={`admin_complaints.filter.${f.value.toLowerCase()}.tab`}
            >
              {f.label}
              {f.value === "Open" && openCount > 0 && (
                <span className="ml-1.5 text-xs bg-yellow-500/20 text-yellow-600 px-1.5 py-0.5 rounded-full">
                  {openCount}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="space-y-3" data-ocid="admin_complaints.loading_state">
          {[1, 2, 3].map((i) => (
            <ComplaintCardSkeleton key={i} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div
          className="card-legal p-12 text-center"
          data-ocid="admin_complaints.empty_state"
        >
          <MessageSquare className="w-14 h-14 text-muted-foreground/30 mx-auto mb-3" />
          <p className="font-medium text-foreground">
            {search || statusFilter !== "All"
              ? "No complaints match your filters"
              : "No complaints submitted yet"}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            {search || statusFilter !== "All"
              ? "Try adjusting your search or filters."
              : "Complaints will appear here once users submit them."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((complaint, i) => (
            <ComplaintCard
              key={complaint.id}
              complaint={complaint}
              index={i}
              onMarkReview={(id) => updateStatus.mutate({ id, status: "Open" })}
              onResolve={(id) =>
                updateStatus.mutate({ id, status: "Resolved" })
              }
              onClose={(id) => setCloseConfirmId(id)}
              onViewDetails={(c) => setSelectedComplaint(c)}
              isPending={updateStatus.isPending}
            />
          ))}
        </div>
      )}

      {/* Detail / Reply Dialog */}
      <ComplaintDetailDialog
        complaint={selectedComplaint}
        onClose={() => setSelectedComplaint(null)}
        onReply={(id, _reply) =>
          updateStatus.mutate({ id, status: "Resolved" })
        }
        isReplying={updateStatus.isPending}
      />

      {/* Close Confirmation Dialog */}
      <AlertDialog
        open={!!closeConfirmId}
        onOpenChange={(open) => {
          if (!open) setCloseConfirmId(null);
        }}
      >
        <AlertDialogContent data-ocid="admin_complaints.close_confirm.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Close Complaint</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to close this complaint? The user will be
              notified that their complaint has been closed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              data-ocid="admin_complaints.close_confirm.cancel_button"
              onClick={() => setCloseConfirmId(null)}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="admin_complaints.close_confirm.confirm_button"
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (closeConfirmId) {
                  updateStatus.mutate({
                    id: closeConfirmId,
                    status: "Closed",
                  });
                  setCloseConfirmId(null);
                }
              }}
              disabled={updateStatus.isPending}
            >
              Close Complaint
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
