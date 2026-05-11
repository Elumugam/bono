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
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useBroadcastLawyers } from "@/hooks/use-broadcast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { formatDistanceToNow } from "date-fns";
import {
  Briefcase,
  Calendar,
  CheckCircle,
  CreditCard,
  Mail,
  Phone,
  RotateCcw,
  Scale,
  Search,
  Shield,
  Trash2,
  User,
  XCircle,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Spinner } from "../../components/ui/Spinner";
import { useRealtimeTable } from "../../hooks/use-realtime";
import {
  apiApproveLawyer,
  apiDeleteLawyerCard,
  apiGetAllLawyerCards,
  apiGetLawyers,
  apiRejectLawyer,
} from "../../lib/api";
import { createOptimisticHelper } from "../../lib/optimistic-utils";
import type { Lawyer, LawyerCard, LawyerStatus } from "../../types";

// ─── Status config ─────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<
  LawyerStatus,
  { cls: string; dot: string; label: string }
> = {
  Pending: {
    cls: "bg-yellow-500/15 text-yellow-700 border-yellow-500/30",
    dot: "bg-yellow-500",
    label: "Pending",
  },
  Approved: {
    cls: "bg-green-500/15 text-green-700 border-green-500/30",
    dot: "bg-green-500",
    label: "Approved",
  },
  Rejected: {
    cls: "bg-destructive/15 text-destructive border-destructive/30",
    dot: "bg-destructive",
    label: "Rejected",
  },
};

// ─── Lawyer Card Skeleton ──────────────────────────────────────────────────────

function LawyerCardSkeleton() {
  return (
    <div className="card-legal p-5">
      <div className="flex items-start gap-4">
        <Skeleton className="w-12 h-12 rounded-xl flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="flex items-start justify-between">
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-56" />
            </div>
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
          <div className="flex gap-3">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-3 w-16" />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Registration Lawyer Card ──────────────────────────────────────────────────

function LawyerRegistrationCard({
  lawyer,
  index,
  onApprove,
  onReject,
  showActions,
}: {
  lawyer: Lawyer;
  index: number;
  onApprove: (id: string, name: string) => void;
  onReject: (id: string, name: string) => void;
  showActions: boolean;
}) {
  const statusCfg = STATUS_CONFIG[lawyer.status];
  return (
    <div
      className="card-legal p-4 sm:p-5 transition-smooth hover:shadow-elevated"
      data-ocid={`admin_lawyers.item.${index + 1}`}
    >
      <div className="flex items-start gap-3 sm:gap-4">
        <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-accent/10 flex items-center justify-center flex-shrink-0 border border-accent/20">
          <span className="text-base sm:text-lg font-bold text-accent">
            {lawyer.name.charAt(0).toUpperCase()}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div className="min-w-0">
              <h3 className="font-semibold text-foreground text-sm sm:text-base truncate">
                {lawyer.name}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5 truncate flex items-center gap-1">
                <Mail className="w-3 h-3 flex-shrink-0" />
                {lawyer.email}
              </p>
            </div>
            <Badge
              variant="outline"
              className={`text-xs flex-shrink-0 flex items-center gap-1 ${statusCfg.cls}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${statusCfg.dot}`} />
              {statusCfg.label}
            </Badge>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-3">
            <span className="inline-flex items-center gap-1 text-xs text-foreground/80 font-medium">
              <Scale className="w-3 h-3 text-accent flex-shrink-0" />
              {lawyer.specialization}
            </span>
            {lawyer.barNumber ? (
              <span className="inline-flex items-center gap-1 text-xs text-foreground/80 font-medium">
                <Shield className="w-3 h-3 text-blue-500 flex-shrink-0" />
                Bar: {lawyer.barNumber}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs text-destructive font-medium bg-destructive/10 px-2 py-0.5 rounded-full">
                <XCircle className="w-3 h-3 flex-shrink-0" />
                No Bar Council No.
              </span>
            )}

            {lawyer.experience && (

              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <Briefcase className="w-3 h-3 flex-shrink-0" />
                {lawyer.experience} yrs
              </span>
            )}
            {lawyer.caseCount && lawyer.caseCount > 0 && (
              <span className="inline-flex items-center gap-1 text-xs text-accent font-medium">
                📊 {lawyer.caseCount} cases
              </span>
            )}
            {lawyer.phone && (

              <a

                href={`tel:${lawyer.phone}`}
                className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-accent transition-colors"
                onClick={(e) => e.stopPropagation()}
              >
                <Phone className="w-3 h-3 flex-shrink-0" />
                {lawyer.phone}
              </a>
            )}
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground/60">
              <Calendar className="w-3 h-3 flex-shrink-0" />
              {formatDistanceToNow(lawyer.createdAt, { addSuffix: true })}
            </span>
          </div>
          {lawyer.status === "Rejected" && (
            <p className="mt-2 text-xs text-muted-foreground/70 flex items-center gap-1">
              <RotateCcw className="w-3 h-3" />
              This lawyer can re-register with a new application.
            </p>
          )}
        </div>
        {showActions && lawyer.status === "Pending" && (
          <div className="flex flex-row sm:flex-col gap-2 flex-shrink-0 self-start">
            <Button
              size="sm"
              className="btn-legal-primary min-h-[36px] text-xs"
              onClick={() => onApprove(lawyer.id, lawyer.name)}
              disabled={!lawyer.barNumber?.trim() || !lawyer.specialization}
              data-ocid={`admin_lawyers.approve.${index + 1}`}
            >
              <CheckCircle className="w-3.5 h-3.5 mr-1" />
              Approve
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="border-destructive/50 text-destructive hover:bg-destructive/10 min-h-[36px] text-xs"
              onClick={() => onReject(lawyer.id, lawyer.name)}
              data-ocid={`admin_lawyers.reject.${index + 1}`}
            >
              <XCircle className="w-3.5 h-3.5 mr-1" />
              Reject
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── BONO Card Grid Item ───────────────────────────────────────────────────────

function BonoCardItem({
  card,
  index,
  onDelete,
}: {
  card: LawyerCard;
  index: number;
  onDelete: (id: string, name: string) => void;
}) {
  return (
    <Card
      className="border-border hover:shadow-elevated transition-smooth overflow-hidden"
      data-ocid={`admin_lawyers.bono_card.item.${index + 1}`}
    >
      <CardContent className="p-0">
        {/* Card header with image */}
        <div className="relative bg-gradient-to-br from-primary/10 to-accent/10 p-4 flex items-start gap-3">
          <div className="w-14 h-14 rounded-full overflow-hidden flex-shrink-0 border-2 border-border shadow-sm">

            {card.profileImageUrl ? (
              <img
                src={card.profileImageUrl.startsWith("data:")
                  ? card.profileImageUrl
                  : `/assets/${card.profileImageUrl}`}
                alt={card.lawyerName}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-accent/15 flex items-center justify-center">
                <span className="text-xl font-bold text-accent">
                  {card.lawyerName.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-foreground text-sm truncate">
              {card.lawyerName}
            </h3>
            <p className="text-xs text-accent font-medium mt-0.5 truncate">
              {card.specialization}
            </p>
            {card.experience && (
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground mt-1">
                <Briefcase className="w-3 h-3 flex-shrink-0" />
                {card.experience}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => onDelete(card.id, card.lawyerName)}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors flex-shrink-0 min-h-[32px] min-w-[32px] flex items-center justify-center"
            aria-label={`Delete card for ${card.lawyerName}`}
            data-ocid={`admin_lawyers.bono_card.delete_button.${index + 1}`}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Card body */}
        <div className="p-3 space-y-2 border-t border-border">
          {card.bio && (
            <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
              {card.bio}
            </p>
          )}
          <div className="flex flex-col gap-1.5">
            {card.contactEmail && (
              <a
                href={`mailto:${card.contactEmail}`}
                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-accent transition-colors truncate"
              >
                <Mail className="w-3 h-3 flex-shrink-0 text-accent/60" />
                <span className="truncate">{card.contactEmail}</span>
              </a>
            )}
            {card.contactPhone && (
              <a
                href={`tel:${card.contactPhone}`}
                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-accent transition-colors"
              >
                <Phone className="w-3 h-3 flex-shrink-0 text-accent/60" />
                {card.contactPhone}
              </a>
            )}
          </div>
          <p className="text-[10px] text-muted-foreground/50 border-t border-border pt-2">
            Created{" "}
            {formatDistanceToNow(new Date(card.createdAt), { addSuffix: true })}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── No-card placeholder ───────────────────────────────────────────────────────

function NoCardPlaceholder({ name, index }: { name: string; index: number }) {
  return (
    <Card
      className="border-dashed border-border opacity-60"
      data-ocid={`admin_lawyers.bono_card.empty.${index + 1}`}
    >
      <CardContent className="p-4 flex flex-col items-center text-center gap-2 min-h-[140px] justify-center">
        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
          <User className="w-5 h-5 text-muted-foreground/40" />
        </div>
        <div>
          <p className="text-xs font-medium text-foreground/80 truncate max-w-[140px]">
            {name}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">No card yet</p>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Empty State ───────────────────────────────────────────────────────────────

function EmptyState({
  ocid,
  icon: Icon,
  title,
  description,
}: {
  ocid: string;
  icon: React.ElementType;
  title: string;
  description: string;
}) {
  return (
    <div className="card-legal p-12 text-center" data-ocid={ocid}>
      <div className="w-14 h-14 rounded-2xl bg-muted/60 flex items-center justify-center mx-auto mb-3">
        <Icon className="w-7 h-7 text-muted-foreground/40" />
      </div>
      <p className="font-medium text-foreground mb-1">{title}</p>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────

export default function AdminLawyersPage() {
  useBroadcastLawyers();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");

  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [confirmName, setConfirmName] = useState("");
  const [confirmAction, setConfirmAction] = useState<
    "approve" | "reject" | "deleteCard"
  >("approve");
  const [rejectionReason, setRejectionReason] = useState("");
  const [specFilter, setSpecFilter] = useState("all");

  useEffect(() => {
    document.title = "BONO - Lawyer Management";
  }, []);

  const {
    data: lawyers = [],
    isLoading,
    refetch: refetchLawyers,
  } = useQuery({
    queryKey: ["lawyers"],
    queryFn: apiGetLawyers,
    refetchInterval: 30000,
  });

  const {
    data: allCards = [],
    isLoading: cardsLoading,
    refetch: refetchCards,
  } = useQuery({
    queryKey: ["all-lawyer-cards"],
    queryFn: apiGetAllLawyerCards,
    refetchInterval: 30000,
  });

  // Real-time subscriptions
  useRealtimeTable("lawyers", () => {
    void refetchLawyers();
  });
  useRealtimeTable("lawyer_cards", () => {
    void refetchCards();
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
      setConfirmId(null);
    },
  });

  const reject = useMutation({
    mutationFn: (id: string) =>
      apiRejectLawyer(
        id,
        rejectionReason.trim() ||
          "Your application did not meet our current requirements.",
      ),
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
      toast.success(
        "Lawyer application rejected. The lawyer has been notified.",
      );
      setConfirmId(null);
      setRejectionReason("");
    },
  });

  const deleteCard = useMutation({
    mutationFn: (cardId: string) => apiDeleteLawyerCard(cardId),
    onMutate: async (cardId: string) => {
      await queryClient.cancelQueries({ queryKey: ["all-lawyer-cards"] });
      const { rollback } = createOptimisticHelper<typeof allCards>(
        queryClient,
        ["all-lawyer-cards"],
      );
      queryClient.setQueryData(
        ["all-lawyer-cards"],
        (old: typeof allCards = []) => old.filter((c) => c.id !== cardId),
      );
      return { rollback };
    },
    onError: (_err, _vars, context) => {
      context?.rollback();
      toast.error("Failed to delete BONO card. Please try again.");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-lawyer-cards"] });
      toast.success("BONO Card deleted.");
      setConfirmId(null);
    },
  });

  function handleApprove(id: string, name: string) {
    setConfirmId(id);
    setConfirmName(name);
    setConfirmAction("approve");
  }
  function handleReject(id: string, name: string) {
    setConfirmId(id);
    setConfirmName(name);
    setConfirmAction("reject");
    setRejectionReason("");
  }
  function handleDeleteCard(id: string, name: string) {
    setConfirmId(id);
    setConfirmName(name);
    setConfirmAction("deleteCard");
  }

  function handleConfirm() {
    if (!confirmId) return;
    if (confirmAction === "approve") approve.mutate(confirmId);
    else if (confirmAction === "reject") reject.mutate(confirmId);
    else deleteCard.mutate(confirmId);
  }

  const q = search.toLowerCase();

  const pendingLawyers = useMemo(
    () =>
      lawyers.filter(
        (l) =>
          l.status === "Pending" &&
          (l.name.toLowerCase().includes(q) ||
            l.specialization.toLowerCase().includes(q) ||
            l.email.toLowerCase().includes(q)),
      ),
    [lawyers, q],
  );
  const approvedLawyers = useMemo(
    () =>
      lawyers.filter(
        (l) =>
          l.status === "Approved" &&
          (l.name.toLowerCase().includes(q) ||
            l.specialization.toLowerCase().includes(q) ||
            l.email.toLowerCase().includes(q)),
      ),
    [lawyers, q],
  );
  const rejectedLawyers = useMemo(
    () =>
      lawyers.filter(
        (l) =>
          l.status === "Rejected" &&
          (l.name.toLowerCase().includes(q) ||
            l.specialization.toLowerCase().includes(q) ||
            l.email.toLowerCase().includes(q)),
      ),
    [lawyers, q],
  );

  const pendingCount = lawyers.filter((l) => l.status === "Pending").length;
  const approvedCount = lawyers.filter((l) => l.status === "Approved").length;
  const rejectedCount = lawyers.filter((l) => l.status === "Rejected").length;

  // Specializations for filter
  const specializations = useMemo(() => {
    const unique = new Set(
      allCards.map((c) => c.specialization).filter(Boolean),
    );
    return Array.from(unique);
  }, [allCards]);

  // Build card map for quick lookup
  const cardByLawyerId = useMemo(() => {
    const map = new Map<string, LawyerCard>();
    for (const c of allCards) map.set(c.lawyerId, c);
    return map;
  }, [allCards]);

  // Approved lawyers without cards (for grid placeholders)
  const approvedLawyersAll = useMemo(
    () => lawyers.filter((l) => l.status === "Approved"),
    [lawyers],
  );

  // Filtered cards
  const filteredCards = useMemo(() => {
    let cards = allCards;
    if (specFilter !== "all")
      cards = cards.filter((c) => c.specialization === specFilter);
    if (q)
      cards = cards.filter(
        (c) =>
          c.lawyerName.toLowerCase().includes(q) ||
          c.specialization.toLowerCase().includes(q),
      );
    return cards;
  }, [allCards, specFilter, q]);

  // Lawyers without cards (approved only)
  const lawyersWithoutCards = useMemo(
    () =>
      approvedLawyersAll.filter(
        (l) =>
          !cardByLawyerId.has(l.id) &&
          specFilter === "all" &&
          (!q || l.name.toLowerCase().includes(q)),
      ),
    [approvedLawyersAll, cardByLawyerId, specFilter, q],
  );

  const mutationPending =
    approve.isPending || reject.isPending || deleteCard.isPending;

  return (
    <div className="p-4 sm:p-6 space-y-6" data-ocid="admin_lawyers.page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1
            className="font-display font-bold text-foreground"
            style={{ fontSize: "clamp(1.375rem, 3vw + 0.25rem, 1.875rem)" }}
          >
            Lawyer Management
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            {pendingCount > 0
              ? `${pendingCount} pending · ${approvedCount} approved · ${rejectedCount} rejected`
              : `${approvedCount} approved lawyers · ${rejectedCount} rejected`}
          </p>
        </div>
        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, email, specialization…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-legal pl-9 w-full text-sm"
            data-ocid="admin_lawyers.search.input"
          />
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="pending" data-ocid="admin_lawyers.tabs">
        <TabsList className="bg-muted/50 h-auto flex-wrap gap-1">
          <TabsTrigger
            value="pending"
            className="text-sm"
            data-ocid="admin_lawyers.pending.tab"
          >
            Pending
            <span className="ml-1.5 text-xs bg-yellow-500/20 text-yellow-700 px-1.5 py-0.5 rounded-full font-semibold">
              {pendingCount}
            </span>
          </TabsTrigger>
          <TabsTrigger
            value="approved"
            className="text-sm"
            data-ocid="admin_lawyers.approved.tab"
          >
            Approved
            <span className="ml-1.5 text-xs bg-green-500/15 text-green-700 px-1.5 py-0.5 rounded-full font-semibold">
              {approvedCount}
            </span>
          </TabsTrigger>
          <TabsTrigger
            value="rejected"
            className="text-sm"
            data-ocid="admin_lawyers.rejected.tab"
          >
            Rejected
            <span className="ml-1.5 text-xs bg-destructive/15 text-destructive px-1.5 py-0.5 rounded-full font-semibold">
              {rejectedCount}
            </span>
          </TabsTrigger>
          <TabsTrigger
            value="bono-cards"
            className="text-sm"
            data-ocid="admin_lawyers.bono_cards.tab"
          >
            <CreditCard className="w-3.5 h-3.5 mr-1.5" />
            BONO Cards
            <span className="ml-1.5 text-xs bg-accent/15 text-accent px-1.5 py-0.5 rounded-full font-semibold">
              {allCards.length}
            </span>
          </TabsTrigger>
        </TabsList>

        {/* Pending */}
        <TabsContent value="pending" className="mt-4 space-y-3">
          {isLoading ? (
            <div data-ocid="admin_lawyers.loading_state">
              {[1, 2, 3].map((i) => (
                <LawyerCardSkeleton key={i} />
              ))}
            </div>
          ) : pendingLawyers.length === 0 ? (
            <EmptyState
              ocid="admin_lawyers.pending.empty_state"
              icon={CheckCircle}
              title="All caught up!"
              description={
                search
                  ? "No pending lawyers match your search."
                  : "No pending lawyer applications."
              }
            />
          ) : (
            pendingLawyers.map((lawyer, i) => (
              <LawyerRegistrationCard
                key={lawyer.id}
                lawyer={lawyer}
                index={i}
                onApprove={handleApprove}
                onReject={handleReject}
                showActions
              />
            ))
          )}
        </TabsContent>

        {/* Approved */}
        <TabsContent value="approved" className="mt-4 space-y-3">
          {isLoading ? (
            <div>
              {[1, 2, 3].map((i) => (
                <LawyerCardSkeleton key={i} />
              ))}
            </div>
          ) : approvedLawyers.length === 0 ? (
            <EmptyState
              ocid="admin_lawyers.approved.empty_state"
              icon={Shield}
              title="No approved lawyers"
              description={
                search
                  ? "No approved lawyers match your search."
                  : "Approve pending applications to see them here."
              }
            />
          ) : (
            approvedLawyers.map((lawyer, i) => (
              <LawyerRegistrationCard
                key={lawyer.id}
                lawyer={lawyer}
                index={i}
                onApprove={handleApprove}
                onReject={handleReject}
                showActions={false}
              />
            ))
          )}
        </TabsContent>

        {/* Rejected */}
        <TabsContent value="rejected" className="mt-4 space-y-3">
          {isLoading ? (
            <div>
              {[1, 2, 3].map((i) => (
                <LawyerCardSkeleton key={i} />
              ))}
            </div>
          ) : rejectedLawyers.length === 0 ? (
            <EmptyState
              ocid="admin_lawyers.rejected.empty_state"
              icon={Scale}
              title="No rejected applications"
              description={
                search
                  ? "No rejected lawyers match your search."
                  : "Rejected lawyer applications will appear here."
              }
            />
          ) : (
            rejectedLawyers.map((lawyer, i) => (
              <LawyerRegistrationCard
                key={lawyer.id}
                lawyer={lawyer}
                index={i}
                onApprove={handleApprove}
                onReject={handleReject}
                showActions={false}
              />
            ))
          )}
        </TabsContent>

        {/* BONO Cards */}
        <TabsContent value="bono-cards" className="mt-4 space-y-4">
          {/* Filter bar */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 min-w-[200px] sm:max-w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input
                placeholder="Search cards…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input-legal pl-8 text-sm"
                data-ocid="admin_lawyers.bono_cards.search.input"
              />
            </div>
            <Select value={specFilter} onValueChange={setSpecFilter}>
              <SelectTrigger
                className="w-48 input-legal text-sm"
                data-ocid="admin_lawyers.bono_cards.spec.select"
              >
                <SelectValue placeholder="Filter by specialization" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Specializations</SelectItem>
                {specializations.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {cardsLoading ? (
            <div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
              data-ocid="admin_lawyers.bono_cards.loading_state"
            >
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Card key={i} className="border-border overflow-hidden">
                  <CardContent className="p-0">
                    <div className="bg-muted/30 p-4 flex items-start gap-3">
                      <Skeleton className="w-14 h-14 rounded-full flex-shrink-0" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                    </div>
                    <div className="p-3 space-y-2 border-t border-border">
                      <Skeleton className="h-3 w-full" />
                      <Skeleton className="h-3 w-2/3" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredCards.length === 0 && lawyersWithoutCards.length === 0 ? (
            <EmptyState
              ocid="admin_lawyers.bono_cards.empty_state"
              icon={CreditCard}
              title={
                search || specFilter !== "all"
                  ? "No BONO Cards match your filters"
                  : "No BONO Cards yet"
              }
              description={
                search || specFilter !== "all"
                  ? "Try clearing your filters."
                  : "Approved lawyers can create their BONO profile cards from their dashboard."
              }
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCards.map((card, i) => (
                <BonoCardItem
                  key={card.id}
                  card={card}
                  index={i}
                  onDelete={handleDeleteCard}
                />
              ))}
              {lawyersWithoutCards.map((l, i) => (
                <NoCardPlaceholder
                  key={l.id}
                  name={l.name}
                  index={filteredCards.length + i}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Confirmation Dialog */}
      <AlertDialog
        open={!!confirmId}
        onOpenChange={(open) => {
          if (!open) setConfirmId(null);
        }}
      >
        <AlertDialogContent data-ocid="admin_lawyers.confirm.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmAction === "approve"
                ? "Approve Lawyer"
                : confirmAction === "reject"
                  ? "Reject Application"
                  : "Delete BONO Card"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmAction === "approve"
                ? `Approve ${confirmName}? They will be able to log in and accept cases immediately.`
                : confirmAction === "reject"
                  ? `Reject ${confirmName}'s application? They can re-register at any time.`
                  : `Delete ${confirmName}'s BONO Card? The lawyer will need to recreate it.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {confirmAction === "reject" && (
            <div className="px-1 pb-2">
              <label
                htmlFor="rejection-reason"
                className="block text-sm font-medium text-foreground mb-1.5"
              >
                Rejection Reason{" "}
                <span className="text-muted-foreground font-normal">
                  (optional)
                </span>
              </label>
              <textarea
                id="rejection-reason"
                rows={3}
                className="input-legal w-full resize-none text-sm"
                placeholder="Enter specific reason for rejection..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                data-ocid="admin_lawyers.rejection_reason.textarea"
              />
            </div>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel
              data-ocid="admin_lawyers.confirm.cancel_button"
              onClick={() => setConfirmId(null)}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="admin_lawyers.confirm.confirm_button"
              className={
                confirmAction === "approve"
                  ? "btn-legal-primary"
                  : "bg-destructive text-destructive-foreground hover:bg-destructive/90"
              }
              onClick={handleConfirm}
              disabled={mutationPending}
            >
              {mutationPending ? (
                <span className="flex items-center gap-2">
                  <Spinner size="sm" />
                  Processing…
                </span>
              ) : confirmAction === "approve" ? (
                "Approve"
              ) : confirmAction === "reject" ? (
                "Reject"
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
