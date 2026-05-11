import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { format, formatDistanceToNow } from "date-fns";
import {
  ArrowRight,
  Award,
  Bell,
  BellOff,
  Briefcase,
  CheckCircle,
  CheckCircle2,
  Clock,
  Edit3,
  FileText,
  IdCard,
  Mail,
  MessageCircle,
  Phone,
  Save,
  Scale,
  TrendingUp,
  Upload,
  User,
  UserCircle,
  XCircle,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Spinner } from "../../components/ui/Spinner";
import { useAuth } from "../../hooks/use-auth";
import { useRealtimeTable } from "../../hooks/use-realtime";
import {
  apiGetAssignedUsersForLawyer,
  apiGetLawyerCard,
  apiGetLawyerCases,
  apiGetNotifications,
  apiLawyerRespondToCase,
  apiSaveLawyerCard,
  apiUpdateCaseStatus,
} from "../../lib/api";
import { useI18n } from "../../lib/i18n";
import { createOptimisticHelper } from "../../lib/optimistic-utils";
import type { Case, CaseStatus, LawyerCard } from "../../types";

const STATUS_CONFIG: Record<
  CaseStatus,
  { label: string; cls: string; dot: string }
> = {
  Pending: {
    label: "Pending",
    cls: "bg-yellow-500/15 text-yellow-700 border-yellow-500/30",
    dot: "bg-yellow-500",
  },
  InProgress: {
    label: "In Progress",
    cls: "bg-accent/15 text-accent border-accent/30",
    dot: "bg-accent",
  },
  InReview: {
    label: "In Review",
    cls: "bg-purple-500/15 text-purple-700 border-purple-500/30",
    dot: "bg-purple-500",
  },
  Approved: {
    label: "Approved",
    cls: "bg-green-500/15 text-green-700 border-green-500/30",
    dot: "bg-green-500",
  },
  Rejected: {
    label: "Rejected",
    cls: "bg-destructive/15 text-destructive border-destructive/30",
    dot: "bg-destructive",
  },
  Resolved: {
    label: "Resolved",
    cls: "bg-green-500/15 text-green-700 border-green-500/30",
    dot: "bg-green-500",
  },
};

const UPDATABLE_STATUSES: CaseStatus[] = [
  "InProgress",
  "InReview",
  "Approved",
  "Resolved",
];

function StatCardSkeleton() {
  return (
    <Card className="border-border">
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-7 w-10" />
          </div>
          <Skeleton className="w-10 h-10 rounded-xl" />
        </div>
      </CardContent>
    </Card>
  );
}

function AssignedCaseCard({
  c,
  index,
  clientName,
  clientEmail,
  clientPhone,
  onRespond,
  onStatusUpdate,
  isResponding,
  isUpdatingStatus,
}: {
  c: Case;
  index: number;
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  onRespond: (caseId: string, action: "accept" | "reject") => void;
  onStatusUpdate: (caseId: string, status: CaseStatus) => void;
  isResponding: boolean;
  isUpdatingStatus: boolean;
}) {
  const needsResponse = c.status === "Pending";
  const docCount = c.documentUrls?.length ?? 0;
  const availableStatuses = UPDATABLE_STATUSES.filter((s) => s !== c.status);

  return (
    <Card
      className="border-border hover:shadow-elevated transition-smooth"
      style={{
        borderLeft: needsResponse
          ? "4px solid oklch(0.72 0.16 80)"
          : "4px solid oklch(0.28 0.08 250 / 0.35)",
      }}
      data-ocid={`lawyer_dashboard.case.item.${index + 1}`}
    >
      <CardContent className="p-4 sm:p-5">
        {/* Header */}
        <div className="flex items-start gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
            <Scale className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-start gap-2 mb-0.5">
              <h3 className="font-semibold text-foreground text-sm leading-tight truncate max-w-[240px]">
                {c.title}
              </h3>
              <Badge
                variant="outline"
                className={`text-[10px] flex-shrink-0 ${STATUS_CONFIG[c.status].cls}`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full mr-1 inline-block ${STATUS_CONFIG[c.status].dot}`}
                />
                {STATUS_CONFIG[c.status].label}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              {c.category} · {c.type}
            </p>
          </div>
        </div>

        {/* Description */}
        <p className="text-xs text-muted-foreground mb-3 line-clamp-2 leading-relaxed pl-[52px]">
          {c.description.slice(0, 100)}
          {c.description.length > 100 ? "…" : ""}
        </p>

        {/* Client info */}
        <div className="bg-muted/30 rounded-lg p-2.5 mb-3 space-y-1">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Client
          </p>
          <div className="flex items-center gap-1.5 text-xs text-foreground font-medium">
            <User className="w-3 h-3 text-muted-foreground" />
            {clientName || `User #${c.userId.slice(0, 6)}`}
          </div>
          {clientEmail && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Mail className="w-3 h-3" />
              <span className="truncate">{clientEmail}</span>
            </div>
          )}
          {(clientPhone ?? c.phone) && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Phone className="w-3 h-3" />
              <a
                href={`tel:${clientPhone ?? c.phone}`}
                className="hover:text-accent transition-colors"
              >
                {clientPhone ?? c.phone}
              </a>
            </div>
          )}
        </div>

        {/* Documents + filed date */}
        <div className="flex flex-wrap items-center gap-3 mb-3 text-xs text-muted-foreground">
          {docCount > 0 && (
            <span className="flex items-center gap-1 text-accent font-medium">
              <FileText className="w-3 h-3" />
              {docCount} doc{docCount !== 1 ? "s" : ""}
            </span>
          )}
          <span>
            Filed {formatDistanceToNow(c.createdAt, { addSuffix: true })}
          </span>
          {(c.status === "Resolved" || c.status === "Approved") && (
            <span className="text-green-700 font-medium">
              · Closed {format(new Date(c.updatedAt), "dd MMM yyyy")}
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-2">
          <Button
            asChild
            size="sm"
            variant="outline"
            className="min-h-[44px] gap-1"
            data-ocid={`lawyer_dashboard.case.view.${index + 1}`}
          >
            <Link to="/lawyer/cases/$caseId" params={{ caseId: c.id }}>
              View Full Case
            </Link>
          </Button>

          {needsResponse && (
            <>
              <Button
                size="sm"
                className="btn-lawyer-primary gap-1.5 min-h-[44px]"
                disabled={isResponding}
                onClick={() => onRespond(c.id, "accept")}
                data-ocid={`lawyer_dashboard.case.accept.${index + 1}`}
              >
                {isResponding ? (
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
                onClick={() => onRespond(c.id, "reject")}
                data-ocid={`lawyer_dashboard.case.reject.${index + 1}`}
              >
                <XCircle className="w-3.5 h-3.5" />
                Decline
              </Button>
            </>
          )}

          {!needsResponse && availableStatuses.length > 0 && (
            <select
              className="input-legal text-xs rounded-lg border border-border px-2 py-1.5 bg-transparent cursor-pointer min-h-[44px]"
              defaultValue=""
              disabled={isUpdatingStatus}
              onChange={(e) => {
                if (e.target.value) {
                  onStatusUpdate(c.id, e.target.value as CaseStatus);
                  e.currentTarget.value = "";
                }
              }}
              data-ocid={`lawyer_dashboard.case.status_select.${index + 1}`}
            >
              <option value="">Update status…</option>
              {availableStatuses.map((s) => (
                <option key={s} value={s}>
                  {STATUS_CONFIG[s].label}
                </option>
              ))}
            </select>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// ─── BONO Card Editor ─────────────────────────────────────────────────────────

function BonoCardSection({ lawyerId }: { lawyerId: string }) {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: existingCard, isLoading: cardLoading } = useQuery({
    queryKey: ["lawyer-card", lawyerId],
    queryFn: () => apiGetLawyerCard(lawyerId),
    enabled: !!lawyerId,
  });

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Partial<LawyerCard>>({});

    // Sync form when card loads
  useEffect(() => {
    if (existingCard && !editing) {
      setForm((prev) => ({
        ...prev,
        lawyerName: existingCard.lawyerName,
        specialization: existingCard.specialization,
        experience: existingCard.experience,
        contactEmail: existingCard.contactEmail,
        contactPhone: existingCard.contactPhone,
        bio: existingCard.bio,
        profileImageUrl: existingCard.profileImageUrl,
      }));
    }
  }, [existingCard, editing]);

  const saveCard = useMutation({
    mutationFn: () => apiSaveLawyerCard(lawyerId, form),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ["lawyer-card", lawyerId] });
      const { rollback } = createOptimisticHelper<LawyerCard | null>(
        queryClient,
        ["lawyer-card", lawyerId],
      );
      const optimisticCard: LawyerCard = {
        id: existingCard?.id ?? `optimistic-${Date.now()}`,
        lawyerId,
        lawyerName: form.lawyerName ?? "",
        specialization: form.specialization ?? "",
        experience: form.experience ?? "",
        contactEmail: form.contactEmail ?? "",
        contactPhone: form.contactPhone ?? "",
        profileImageUrl: form.profileImageUrl ?? "",
        bio: form.bio ?? "",

        createdAt: existingCard?.createdAt ?? new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      queryClient.setQueryData(["lawyer-card", lawyerId], optimisticCard);
      return { rollback };
    },
    onError: (_err, _vars, context) => {
      context?.rollback();
      toast.error("Failed to save BONO profile. Changes reverted.");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lawyer-card", lawyerId] });
      toast.success("BONO Card saved successfully.");
      setEditing(false);
    },
  });

  function handleImageUpload(file: File) {
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image must be under 2MB.");
      return;
    }

    // Store Base64 data URL so image persists after save and refresh
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setForm((prev) => ({
        ...prev,
        profileImageUrl: dataUrl,
      }));
    };
    reader.readAsDataURL(file);
  }

  if (cardLoading) {
    return (
      <Card className="border-border">
        <CardContent className="p-5 space-y-3">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-24 w-full rounded-lg" />
        </CardContent>
      </Card>
    );
  }

  const hasCard = !!existingCard;

  return (
    <Card
      className="border-border"
      style={
        hasCard ? { borderLeft: "4px solid oklch(0.52 0.18 190)" } : undefined
      }
      data-ocid="lawyer_dashboard.bono_card.section"
    >
      <CardContent className="p-5">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <h2 className="font-semibold text-foreground flex items-center gap-2">
            <IdCard className="w-5 h-5 text-accent" />
            BONO Lawyer Card
            {hasCard && (
              <Badge
                variant="outline"
                className="text-[10px] bg-green-500/10 text-green-700 border-green-500/30 px-1.5"
              >
                Published
              </Badge>
            )}
          </h2>
          {!editing && (
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 min-h-[44px]"
              onClick={() => {
                setEditing(true);
                if (!hasCard) {
                  setForm({
                    lawyerName: "",
                    specialization: "",
                    experience: "",
                    contactEmail: "",
                    contactPhone: "",
                    bio: "",
                  });
                }
              }}
              data-ocid="lawyer_dashboard.bono_card.edit_button"
            >
              <Edit3 className="w-3.5 h-3.5" />
              {hasCard ? "Edit Card" : "Create Card"}
            </Button>
          )}
        </div>

        {/* Preview mode */}
        {!editing && hasCard && existingCard && (
          <div className="rounded-xl border border-border bg-muted/20 p-4 space-y-3">
            <div className="flex items-start gap-3">
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0 bg-accent/10 overflow-hidden"
                style={{ border: "2px solid oklch(0.52 0.18 190 / 0.3)" }}
              >
                {existingCard.profileImageUrl ? (
                  <img
                    src={existingCard.profileImageUrl.startsWith("data:")
                      ? existingCard.profileImageUrl
                      : `/assets/${existingCard.profileImageUrl}`}
                    alt={existingCard.lawyerName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-lg font-bold text-accent">
                    {existingCard.lawyerName.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-foreground">
                  {existingCard.lawyerName}
                </p>
                <p className="text-xs text-muted-foreground">
                  {existingCard.specialization}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {existingCard.experience} experience
                </p>
              </div>
            </div>
            {existingCard.bio && (
              <p className="text-xs text-muted-foreground leading-relaxed">
                {existingCard.bio}
              </p>
            )}
            <div className="flex flex-wrap gap-3 text-xs text-muted-foreground pt-1">
              {existingCard.contactEmail && (
                <span className="flex items-center gap-1">
                  <Mail className="w-3 h-3" />
                  {existingCard.contactEmail}
                </span>
              )}
              {existingCard.contactPhone && (
                <span className="flex items-center gap-1">
                  <Phone className="w-3 h-3" />
                  {existingCard.contactPhone}
                </span>
              )}
            </div>
          </div>
        )}

        {!editing && !hasCard && (
          <div
            className="text-center py-8 rounded-xl border border-dashed border-border"
            data-ocid="lawyer_dashboard.bono_card.empty_state"
          >
            <IdCard className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
            <p className="text-sm font-medium text-foreground">
              No BONO Card yet
            </p>
            <p className="text-xs text-muted-foreground mt-1 max-w-xs mx-auto">
              Create your professional BONO card so clients can find and contact
              you.
            </p>
          </div>
        )}

        {/* Edit form */}
        {editing && (
          <div
            className="space-y-4"
            data-ocid="lawyer_dashboard.bono_card.form"
          >
            {/* Profile image */}
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full overflow-hidden flex-shrink-0 bg-muted flex items-center justify-center border border-border">
                {form.profileImageUrl ? (
                  <img
                    src={form.profileImageUrl.startsWith("data:")
                      ? form.profileImageUrl
                      : `/assets/${form.profileImageUrl}`}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-6 h-6 text-muted-foreground" />
                )}
              </div>
              <div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="gap-1.5 min-h-[44px]"
                  onClick={() => fileInputRef.current?.click()}
                  data-ocid="lawyer_dashboard.bono_card.upload_button"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Upload Photo
                </Button>
                <p className="text-xs text-muted-foreground mt-1">
                  JPG, PNG — max 2MB
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleImageUpload(f);
                  }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label className="text-xs text-muted-foreground mb-1 block">
                  Full Name *
                </Label>
                <Input
                  value={form.lawyerName ?? ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, lawyerName: e.target.value }))
                  }
                  placeholder="Adv. Priya Sharma"
                  className="input-legal"
                  data-ocid="lawyer_dashboard.bono_card.name.input"
                />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground mb-1 block">
                  Specialization *
                </Label>
                <Input
                  value={form.specialization ?? ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, specialization: e.target.value }))
                  }
                  placeholder="Criminal Law, Family Law…"
                  className="input-legal"
                  data-ocid="lawyer_dashboard.bono_card.specialization.input"
                />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground mb-1 block">
                  Experience
                </Label>
                <Input
                  value={form.experience ?? ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, experience: e.target.value }))
                  }
                  placeholder="8 years"
                  className="input-legal"
                  data-ocid="lawyer_dashboard.bono_card.experience.input"
                />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground mb-1 block">
                  Contact Email
                </Label>
                <Input
                  type="email"
                  value={form.contactEmail ?? ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, contactEmail: e.target.value }))
                  }
                  placeholder="lawyer@example.com"
                  className="input-legal"
                  data-ocid="lawyer_dashboard.bono_card.email.input"
                />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground mb-1 block">
                  Contact Phone
                </Label>
                <Input
                  value={form.contactPhone ?? ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, contactPhone: e.target.value }))
                  }
                  placeholder="+91 98765 43210"
                  className="input-legal"
                  data-ocid="lawyer_dashboard.bono_card.phone.input"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">
                Bio (optional)
              </Label>
              <Textarea
                value={form.bio ?? ""}
                onChange={(e) =>
                  setForm((p) => ({ ...p, bio: e.target.value }))
                }
                placeholder="Brief professional summary…"
                className="input-legal resize-none"
                rows={3}
                data-ocid="lawyer_dashboard.bono_card.bio.textarea"
              />
            </div>

            <div className="flex gap-3 flex-wrap">
              <Button
                className="btn-lawyer-primary gap-1.5 min-h-[44px]"
                disabled={saveCard.isPending || !form.lawyerName?.trim()}
                onClick={() => saveCard.mutate()}
                data-ocid="lawyer_dashboard.bono_card.save_button"
              >
                {saveCard.isPending ? (
                  <Spinner size="sm" />
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Save Card
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                className="min-h-[44px]"
                onClick={() => setEditing(false)}
                data-ocid="lawyer_dashboard.bono_card.cancel_button"
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────

export default function LawyerDashboardPage() {
  const { user } = useAuth();
  const { t } = useI18n();
  const queryClient = useQueryClient();

  useEffect(() => {
    document.title = "BONO - Lawyer Dashboard";
  }, []);

  const {
    data: cases = [],
    isLoading: casesLoading,
    refetch: refetchCases,
  } = useQuery({
    queryKey: ["lawyer-cases", user?.id],
    queryFn: () => apiGetLawyerCases(user?.id ?? ""),
    enabled: !!user,
    refetchInterval: 30000,
  });

  const {
    data: notifications = [],
    isLoading: notifsLoading,
    refetch: refetchNotifs,
  } = useQuery({
    queryKey: ["notifications", user?.id],
    queryFn: () => apiGetNotifications(user?.id ?? ""),
    enabled: !!user?.id,
    refetchInterval: 30000,
  });

  // Fetch only users assigned to this lawyer — do NOT call apiGetUsers() (fetches ALL users)
  const { data: allUsers = [] } = useQuery({
    queryKey: ["lawyer-assigned-users", user?.id],
    queryFn: () => apiGetAssignedUsersForLawyer(user?.id ?? ""),
    enabled: !!user?.id,
    staleTime: 30000,
  });

  // Real-time subscriptions for live lawyer dashboard updates
  useRealtimeTable(
    "cases",
    () => {
      void refetchCases();
    },
    user?.id ? { column: "lawyer_id", value: user.id } : undefined,
  );
  useRealtimeTable(
    "assignments",
    () => {
      void refetchCases();
    },
    user?.id ? { column: "lawyer_id", value: user.id } : undefined,
  );
  useRealtimeTable(
    "notifications",
    () => {
      void refetchNotifs();
    },
    user?.id ? { column: "user_id", value: user.id } : undefined,
  );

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
    onMutate: async ({
      caseId: targetCaseId,
      action,
    }: { caseId: string; action: "accept" | "reject" }) => {
      await queryClient.cancelQueries({ queryKey: ["lawyer-cases", user?.id] });
      const { rollback } = createOptimisticHelper<typeof cases>(queryClient, [
        "lawyer-cases",
        user?.id,
      ]);
      const newStatus =
        action === "accept" ? ("InProgress" as const) : ("Rejected" as const);
      queryClient.setQueryData(
        ["lawyer-cases", user?.id],
        (old: typeof cases = []) =>
          old.map((c) =>
            c.id === targetCaseId ? { ...c, status: newStatus } : c,
          ),
      );
      return { rollback };
    },
    onError: (_err, _vars, context) => {
      context?.rollback();
      toast.error("Failed to update case. Please try again.");
    },
    onSuccess: (_, { action }) => {
      queryClient.invalidateQueries({ queryKey: ["lawyer-cases", user?.id] });
      toast.success(
        action === "accept"
          ? "Case accepted. You can now start working on it."
          : "Case declined. The client has been notified.",
      );
    },
  });

  const updateStatus = useMutation({
    mutationFn: ({ caseId, status }: { caseId: string; status: CaseStatus }) =>
      apiUpdateCaseStatus(caseId, status),
    onMutate: async ({
      caseId: targetCaseId,
      status,
    }: { caseId: string; status: CaseStatus }) => {
      await queryClient.cancelQueries({ queryKey: ["lawyer-cases", user?.id] });
      const { rollback } = createOptimisticHelper<typeof cases>(queryClient, [
        "lawyer-cases",
        user?.id,
      ]);
      queryClient.setQueryData(
        ["lawyer-cases", user?.id],
        (old: typeof cases = []) =>
          old.map((c) => (c.id === targetCaseId ? { ...c, status } : c)),
      );
      return { rollback };
    },
    onError: (_err, _vars, context) => {
      context?.rollback();
      toast.error("Failed to update case status. Change reverted.");
    },
    onSuccess: (_, { status }) => {
      queryClient.invalidateQueries({ queryKey: ["lawyer-cases", user?.id] });
      toast.success(`Status updated to "${STATUS_CONFIG[status].label}"`);
    },
  });

  const totalAssigned = cases.length;
  const pendingAccept = cases.filter((c) => c.status === "Pending").length;
  const activeCasesCount = cases.filter(
    (c) => c.status === "InReview" || c.status === "InProgress",
  ).length;
  const completedCases = cases.filter(
    (c) => c.status === "Resolved" || c.status === "Approved",
  ).length;

  const stats = [
    {
      label: "Total Assigned",
      value: totalAssigned,
      icon: Briefcase,
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
      borderColor: "border-l-primary/40",
      ocid: "lawyer_dashboard.stat.total",
    },
    {
      label: "Pending Response",
      value: pendingAccept,
      icon: Clock,
      iconBg: "bg-yellow-500/10",
      iconColor: "text-yellow-600",
      borderColor: "border-l-yellow-500/40",
      ocid: "lawyer_dashboard.stat.pending",
    },
    {
      label: "Active Cases",
      value: activeCasesCount,
      icon: TrendingUp,
      iconBg: "bg-accent/10",
      iconColor: "text-accent",
      borderColor: "border-l-accent/40",
      ocid: "lawyer_dashboard.stat.active",
    },
    {
      label: "Completed",
      value: completedCases,
      icon: CheckCircle2,
      iconBg: "bg-green-500/10",
      iconColor: "text-green-600",
      borderColor: "border-l-green-500/40",
      ocid: "lawyer_dashboard.stat.completed",
    },
  ];

  const unreadNotifs = notifications.filter((n) => !n.read);
  const pendingCases = cases.filter((c) => c.status === "Pending");
  const assignedCaseList = cases
    .filter((c) => c.status !== "Pending")
    .slice(0, 6);
  const firstName = user?.name?.split(" ")[0] ?? "Counsellor";

  return (
    <div
      className="max-w-6xl mx-auto space-y-6 p-4 sm:p-6"
      data-ocid="lawyer_dashboard.page"
    >
      {/* Hero Welcome Banner */}
      <div
        className="relative rounded-2xl overflow-hidden p-5 sm:p-8"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.18 0.10 250) 0%, oklch(0.28 0.10 250) 45%, oklch(0.36 0.14 220) 100%)",
        }}
      >
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          aria-hidden
          style={{
            backgroundImage:
              "radial-gradient(circle at 80% 20%, oklch(0.70 0.20 190) 0%, transparent 55%)",
          }}
        />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Scale
                className="w-4 h-4"
                style={{ color: "oklch(0.72 0.16 190)" }}
                aria-hidden
              />
              <span
                className="text-xs font-semibold tracking-widest uppercase"
                style={{ color: "oklch(0.72 0.14 190)" }}
              >
                Lawyer Portal
              </span>
            </div>
            <h1
              className="font-display font-bold leading-tight"
              style={{
                color: "oklch(0.97 0.005 0)",
                fontSize: "clamp(1.25rem, 4vw, 1.875rem)",
              }}
            >
              Welcome back,{" "}
              <span style={{ color: "oklch(0.78 0.16 190)" }}>{firstName}</span>
            </h1>
            <p
              className="mt-1 text-xs sm:text-sm"
              style={{ color: "oklch(0.80 0.03 250)" }}
            >
              Manage your assigned cases and stay updated on client matters.
            </p>
            <div className="flex items-center gap-2 mt-3">
              <span
                className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full"
                style={{
                  background: "oklch(0.52 0.18 190 / 0.25)",
                  color: "oklch(0.78 0.16 190)",
                }}
              >
                <Award className="w-3.5 h-3.5" />
                {user?.role ?? "Lawyer"}
              </span>
              {pendingAccept > 0 && (
                <span className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-yellow-500/20 text-yellow-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-pulse" />
                  {pendingAccept} pending
                </span>
              )}
            </div>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button
              asChild
              className="gap-2 font-semibold min-h-[44px] text-sm"
              style={{
                background: "oklch(0.52 0.18 190)",
                color: "oklch(0.98 0.005 0)",
                border: "none",
              }}
              data-ocid="lawyer_dashboard.view_cases.button"
            >
              <Link to="/lawyer/cases">
                <Briefcase className="w-4 h-4" />
                My Cases
              </Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              className="gap-2 border font-medium min-h-[44px] text-sm"
              style={{
                borderColor: "oklch(0.44 0.10 250)",
                color: "oklch(0.90 0.01 0)",
              }}
              data-ocid="lawyer_dashboard.profile.button"
            >
              <Link to="/lawyer/bono-card">
                <IdCard className="w-4 h-4" />
                BONO Card
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div
        className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4"
        data-ocid="lawyer_dashboard.stats.section"
      >
        {casesLoading
          ? [1, 2, 3, 4].map((i) => <StatCardSkeleton key={i} />)
          : stats.map((stat) => (
              <Card
                key={stat.label}
                className={`border-border border-l-4 ${stat.borderColor} hover:shadow-elevated transition-smooth`}
                data-ocid={stat.ocid}
              >
                <CardContent className="p-2.5 sm:p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[9px] sm:text-xs text-muted-foreground font-medium uppercase tracking-wide mb-0.5 sm:mb-1 leading-tight">
                        {stat.label}
                      </p>
                      <p
                        className="font-display font-black text-foreground leading-none"
                        style={{ fontSize: "clamp(1.1rem, 3.5vw, 1.875rem)" }}
                      >
                        {stat.value}
                      </p>
                    </div>
                    <div className={`p-1.5 sm:p-2.5 rounded-xl ${stat.iconBg}`}>
                      <stat.icon
                        className={`w-3.5 h-3.5 sm:w-5 sm:h-5 ${stat.iconColor}`}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
      </div>

      {/* BONO Lawyer Card Editor */}
      {user?.id && <BonoCardSection lawyerId={user.id} />}

      {/* Pending Cases Requiring Action */}
      {!casesLoading && pendingCases.length > 0 && (
        <div
          className="space-y-3"
          data-ocid="lawyer_dashboard.pending_action.section"
        >
          <div className="flex items-center gap-2 flex-wrap">
            <div className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />
            <h2 className="text-sm sm:text-base font-display font-semibold text-foreground">
              Action Required — Pending Acceptance
            </h2>
            <Badge className="bg-yellow-500/15 text-yellow-700 border border-yellow-500/30 text-xs">
              {pendingCases.length}
            </Badge>
          </div>
          <div className="space-y-3">
            {pendingCases.map((c, i) => (
              <div
                key={c.id}
                className="lawyer-layout-card"
                data-ocid={`lawyer_dashboard.pending.item.${i + 1}`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-primary/10">
                      <Scale className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-foreground truncate text-sm">
                        {c.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-0.5">
                        <span className="text-xs px-2 py-0.5 rounded-md bg-muted text-muted-foreground font-medium">
                          {c.category}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          Filed{" "}
                          {formatDistanceToNow(c.createdAt, {
                            addSuffix: true,
                          })}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                        {c.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    <Button
                      size="sm"
                      className="btn-lawyer-primary gap-1.5 min-h-[44px] flex-1 sm:flex-none"
                      disabled={respond.isPending}
                      onClick={() =>
                        respond.mutate({ caseId: c.id, action: "accept" })
                      }
                      data-ocid={`lawyer_dashboard.accept.${i + 1}`}
                    >
                      {respond.isPending ? (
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
                      className="gap-1.5 border-destructive/30 text-destructive hover:bg-destructive/10 min-h-[44px] flex-1 sm:flex-none"
                      disabled={respond.isPending}
                      onClick={() =>
                        respond.mutate({ caseId: c.id, action: "reject" })
                      }
                      data-ocid={`lawyer_dashboard.reject.${i + 1}`}
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Decline
                    </Button>
                    <Button
                      asChild
                      size="sm"
                      variant="outline"
                      className="min-h-[44px]"
                      data-ocid={`lawyer_dashboard.view_pending.${i + 1}`}
                    >
                      <Link
                        to="/lawyer/cases/$caseId"
                        params={{ caseId: c.id }}
                      >
                        Details
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* My Assigned Cases */}
      <div data-ocid="lawyer_dashboard.assigned_cases.section">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm sm:text-base font-display font-semibold text-foreground">
            My Assigned Cases
          </h2>
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="gap-1 text-sm text-accent hover:text-accent"
            data-ocid="lawyer_dashboard.view_all.button"
          >
            <Link to="/lawyer/cases">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </Button>
        </div>

        {casesLoading ? (
          <div
            className="space-y-3"
            data-ocid="lawyer_dashboard.cases.loading_state"
          >
            {[1, 2, 3].map((i) => (
              <Card key={i} className="border-border">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center gap-4">
                    <Skeleton className="w-10 h-10 rounded-lg flex-shrink-0" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                    <Skeleton className="h-6 w-20 rounded-full" />
                  </div>
                  <Skeleton className="h-8 w-full rounded-lg" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : assignedCaseList.length === 0 ? (
          <Card
            className="border-dashed border-border"
            data-ocid="lawyer_dashboard.cases.empty_state"
          >
            <CardContent className="p-8 sm:p-10 flex flex-col items-center text-center">
              <Scale className="w-10 h-10 sm:w-12 sm:h-12 text-muted-foreground/30 mb-3" />
              <h3 className="font-semibold text-foreground mb-1">
                No cases assigned yet
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground max-w-sm">
                Check back after admin assigns you to a case. Cases that need
                your response appear above.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {assignedCaseList.map((c, i) => {
              const client = userMap.get(c.userId);
              return (
                <AssignedCaseCard
                  key={c.id}
                  c={c}
                  index={i}
                  clientName={client?.name ?? ""}
                  clientEmail={client?.email ?? ""}
                  clientPhone={client?.phone}
                  onRespond={(id, action) =>
                    respond.mutate({ caseId: id, action })
                  }
                  onStatusUpdate={(id, status) =>
                    updateStatus.mutate({ caseId: id, status })
                  }
                  isResponding={respond.isPending}
                  isUpdatingStatus={updateStatus.isPending}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Notifications */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-muted-foreground" />
          <h2 className="text-sm sm:text-base font-display font-semibold text-foreground">
            Notifications
          </h2>
          {unreadNotifs.length > 0 && (
            <Badge
              className="text-xs h-5 px-1.5"
              style={{
                background: "oklch(0.52 0.18 190)",
                color: "oklch(0.98 0.005 0)",
              }}
            >
              {unreadNotifs.length}
            </Badge>
          )}
        </div>

        {notifsLoading ? (
          <div
            className="space-y-2"
            data-ocid="lawyer_dashboard.notifications.loading_state"
          >
            {[1, 2, 3].map((i) => (
              <Card key={i} className="border-border">
                <CardContent className="p-3 space-y-1">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <Card
            className="border-dashed border-border"
            data-ocid="lawyer_dashboard.notifications.empty_state"
          >
            <CardContent className="p-6 text-center">
              <BellOff className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">
                No notifications yet
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {notifications.slice(0, 6).map((n, idx) => (
              <Card
                key={n.id}
                className="border-border transition-smooth"
                style={
                  !n.read
                    ? { borderLeft: "3px solid oklch(0.52 0.18 190)" }
                    : undefined
                }
                data-ocid={`lawyer_dashboard.notification.item.${idx + 1}`}
              >
                <CardContent className="p-3">
                  <p className="text-xs sm:text-sm font-medium text-foreground">
                    {n.title}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                    {n.message}
                  </p>
                  <p className="text-xs text-muted-foreground/60 mt-1">
                    {formatDistanceToNow(n.createdAt, { addSuffix: true })}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
        {[
          {
            label: "All Cases",
            icon: Briefcase,
            to: "/lawyer/cases",
            desc: "View & manage",
            ocid: "lawyer_dashboard.quick.all_cases.button",
          },
          {
            label: "Active Cases",
            icon: TrendingUp,
            to: "/lawyer/cases",
            desc: "In progress",
            ocid: "lawyer_dashboard.quick.active.button",
          },
          {
            label: t("chatbot.accessButton"),
            icon: MessageCircle,
            to: "/chatbot",
            desc: "Legal assistant",
            ocid: "lawyer_dashboard.quick.chatbot.button",
          },
          {
            label: "BONO Card",
            icon: IdCard,
            to: "/lawyer/bono-card",
            desc: "Manage profile",
            ocid: "lawyer_dashboard.quick.bono_card.button",
          },
        ].map((action) => (
          <Link
            key={action.ocid}
            to={action.to as "/lawyer/cases"}
            data-ocid={action.ocid}
          >
            <Card className="border-border hover:shadow-elevated transition-smooth cursor-pointer group h-full">
              <CardContent className="p-3 sm:p-4 flex flex-col items-center text-center gap-2 min-h-[72px] sm:min-h-[80px] justify-center">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center transition-smooth group-hover:scale-110 bg-primary/10">
                  <action.icon className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-semibold text-foreground leading-tight">
                    {action.label}
                  </p>
                  <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 hidden sm:block">
                    {action.desc}
                  </p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
