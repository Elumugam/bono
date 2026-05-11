import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { formatDistanceToNow } from "date-fns";
import {
  AlertCircle,
  ArrowRight,
  Bell,
  BellOff,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Clock,
  FileText,
  HeadphonesIcon,
  Mail,
  MessageCircle,
  Mic,
  Phone,
  RefreshCw,
  Scale,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
import { useEffect } from "react";
import { useAuth } from "../../hooks/use-auth";
import { useRealtimeTable } from "../../hooks/use-realtime";
import {
  type Helpline,
  apiGetCases,
  apiGetHelplines,
  apiGetLawyerCard,
  apiGetNotifications,
  apiMarkNotificationRead,
} from "../../lib/api";
import { useI18n } from "../../lib/i18n";
import { createOptimisticHelper } from "../../lib/optimistic-utils";
import type { Case, CaseStatus } from "../../types";

// ─── Preset fallback helplines ─────────────────────────────────────────────────

const PRESET_HELPLINES: Helpline[] = [
  {
    id: "p1",
    name: "National Legal Aid",
    phoneNumber: "1516",
    category: "Legal",
    status: "Active",
  },
  {
    id: "p2",
    name: "National Emergency",
    phoneNumber: "112",
    category: "Emergency",
    status: "Active",
  },
  {
    id: "p3",
    name: "Women Helpline",
    phoneNumber: "181",
    category: "Women",
    status: "Active",
  },
  {
    id: "p4",
    name: "Child Helpline",
    phoneNumber: "1098",
    category: "Child",
    status: "Active",
  },
  {
    id: "p5",
    name: "Senior Citizens",
    phoneNumber: "14567",
    category: "Senior",
    status: "Active",
  },
  {
    id: "p6",
    name: "Cyber Crime",
    phoneNumber: "1930",
    category: "Cyber",
    status: "Active",
  },
];

// ─── Category colour mapping ───────────────────────────────────────────────────

function getCategoryStyle(category: string) {
  const c = category.toLowerCase();
  if (c.includes("legal"))
    return {
      badge: "bg-primary/10 text-primary border-primary/20",
      iconBg: "bg-primary/12",
      iconColor: "text-primary",
      border: "hover:border-primary/40",
      cardBg: "bg-primary/[0.03]",
    };
  if (c.includes("emergency") || c.includes("police"))
    return {
      badge: "bg-destructive/10 text-destructive border-destructive/20",
      iconBg: "bg-destructive/10",
      iconColor: "text-destructive",
      border: "hover:border-destructive/40",
      cardBg: "bg-destructive/[0.03]",
    };
  if (c.includes("women"))
    return {
      badge: "bg-pink-500/10 text-pink-700 border-pink-500/20",
      iconBg: "bg-pink-500/10",
      iconColor: "text-pink-600",
      border: "hover:border-pink-400/40",
      cardBg: "bg-pink-500/[0.03]",
    };
  if (c.includes("child"))
    return {
      badge: "bg-orange-500/10 text-orange-700 border-orange-500/20",
      iconBg: "bg-orange-500/10",
      iconColor: "text-orange-600",
      border: "hover:border-orange-400/40",
      cardBg: "bg-orange-500/[0.03]",
    };
  if (c.includes("senior"))
    return {
      badge: "bg-violet-500/10 text-violet-700 border-violet-500/20",
      iconBg: "bg-violet-500/10",
      iconColor: "text-violet-600",
      border: "hover:border-violet-400/40",
      cardBg: "bg-violet-500/[0.03]",
    };
  if (c.includes("cyber"))
    return {
      badge: "bg-accent/10 text-accent border-accent/20",
      iconBg: "bg-accent/10",
      iconColor: "text-accent",
      border: "hover:border-accent/40",
      cardBg: "bg-accent/[0.03]",
    };
  return {
    badge: "bg-secondary text-secondary-foreground border-border",
    iconBg: "bg-muted",
    iconColor: "text-muted-foreground",
    border: "hover:border-border",
    cardBg: "",
  };
}

// ─── Status config ─────────────────────────────────────────────────────────────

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

const QUICK_ACTIONS = [
  {
    label: "File a Case",
    description: "Submit your legal case",
    icon: FileText,
    to: "/user/file-case",
    cardCls: "border-accent/20 hover:border-accent/50 hover:bg-accent/5",
    iconBg: "bg-accent/15",
    iconCls: "text-accent",
    ocid: "user_dashboard.quick.file_case.button",
  },
  {
    label: "My Cases",
    description: "Track all your cases",
    icon: Briefcase,
    to: "/user/cases",
    cardCls: "border-primary/20 hover:border-primary/50 hover:bg-primary/5",
    iconBg: "bg-primary/15",
    iconCls: "text-primary",
    ocid: "user_dashboard.quick.my_cases.button",
  },
  {
    label: "Find a Lawyer",
    description: "Browse approved lawyers",
    icon: Users,
    to: "/user/lawyers",
    cardCls: "border-accent/20 hover:border-accent/50 hover:bg-accent/5",
    iconBg: "bg-accent/15",
    iconCls: "text-accent",
    ocid: "user_dashboard.quick.find_lawyer.button",
  },
  {
    label: "Case Information",
    description: "Legal guides & steps",
    icon: BookOpen,
    to: "/user/case-info",
    cardCls: "border-primary/20 hover:border-primary/50 hover:bg-primary/5",
    iconBg: "bg-primary/15",
    iconCls: "text-primary",
    ocid: "user_dashboard.quick.case_info.button",
  },
  {
    label: "AI Assistant",
    description: "Get instant legal guidance",
    icon: MessageCircle,
    to: "/chatbot",
    cardCls: "border-accent/20 hover:border-accent/50 hover:bg-accent/5",
    iconBg: "bg-accent/15",
    iconCls: "text-accent",
    ocid: "user_dashboard.quick.chatbot.button",
  },
  {
    label: "Request Lawyer",
    description: "Get in-person legal help",
    icon: UserCheck,
    to: "/user/lawyer-request",
    cardCls: "border-primary/20 hover:border-primary/50 hover:bg-primary/5",
    iconBg: "bg-primary/15",
    iconCls: "text-primary",
    ocid: "user_dashboard.quick.request_lawyer.button",
  },
  {
    label: "Voice Chat",
    description: "Talk to the AI assistant",
    icon: Mic,
    to: "/voice-chat",
    cardCls: "border-accent/20 hover:border-accent/50 hover:bg-accent/5",
    iconBg: "bg-accent/15",
    iconCls: "text-accent",
    ocid: "user_dashboard.quick.voice_chat.button",
  },
  {
    label: "Submit Complaint",
    description: "Report an issue",
    icon: AlertCircle,
    to: "/user/complaints",
    cardCls: "border-primary/20 hover:border-primary/50 hover:bg-primary/5",
    iconBg: "bg-primary/15",
    iconCls: "text-primary",
    ocid: "user_dashboard.quick.complaints.button",
  },
];

const HELPLINE_SKELETON_KEYS = Array.from(
  { length: 6 },
  (_, i) => `hl-sk-${String(i)}`,
);

// ─── Helpline Card ─────────────────────────────────────────────────────────────

function HelplineCard({
  helpline,
  index,
}: { helpline: Helpline; index: number }) {
  const styles = getCategoryStyle(helpline.category);
  const telHref = `tel:${helpline.phoneNumber.replace(/[\s\-]/g, "")}`;
  return (
    <a
      href={telHref}
      className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl"
      data-ocid={`user_dashboard.helpline.item.${index + 1}`}
      aria-label={`Call ${helpline.name} at ${helpline.phoneNumber}`}
    >
      <div
        className={`relative overflow-hidden border border-border rounded-xl p-4 h-full min-h-[96px] ${styles.border} ${styles.cardBg} bg-card transition-smooth hover:shadow-elevated`}
      >
        <div className="flex items-start justify-between gap-2 mb-3">
          <Badge
            variant="outline"
            className={`text-[10px] font-semibold px-2 py-0.5 ${styles.badge}`}
          >
            {helpline.category}
          </Badge>
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${styles.iconBg} group-hover:scale-110 transition-smooth`}
          >
            <Phone className={`w-4 h-4 ${styles.iconColor}`} />
          </div>
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-xs text-foreground/80 truncate leading-tight mb-1">
            {helpline.name}
          </p>
          <span
            className={`text-xl font-black tracking-tight font-mono leading-none block ${styles.iconColor}`}
          >
            {helpline.phoneNumber}
          </span>
          <span className="text-[10px] text-muted-foreground mt-1 block font-medium uppercase tracking-wide">
            Tap to call
          </span>
        </div>
      </div>
    </a>
  );
}

// ─── Assigned Lawyer Compact Card ─────────────────────────────────────────────

function AssignedLawyerCard({
  caseItem,
  index,
}: { caseItem: Case; index: number }) {
  const { data: card, isLoading } = useQuery({
    queryKey: ["lawyer-card", caseItem.lawyerId],
    queryFn: () => apiGetLawyerCard(caseItem.lawyerId ?? ""),
    enabled: !!caseItem.lawyerId,
    staleTime: 30_000,
  });

  if (!caseItem.lawyerId) return null;

  // Show pending state when card doesn't exist yet and not loading
  if (!isLoading && !card) {
    return (
      <div
        className="flex items-center gap-3 p-3 rounded-xl border border-dashed border-border bg-muted/20"
        data-ocid={`user_dashboard.assigned_lawyer.item.${index + 1}`}
      >
        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
          <Scale className="w-5 h-5 text-muted-foreground/40" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground truncate">
            {caseItem.title}
          </p>
          <p className="text-xs text-muted-foreground/60">
            Your lawyer's profile is being set up
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex items-center gap-3 p-3 rounded-xl border border-accent/20 bg-card hover:bg-accent/[0.02] transition-smooth"
      data-ocid={`user_dashboard.assigned_lawyer.item.${index + 1}`}
    >
      {/* Avatar */}
      <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0 border border-accent/20">
        {isLoading ? (
          <Skeleton className="w-full h-full rounded-full" />
        ) : card?.profileImageUrl ? (
          <img
            src={card.profileImageUrl.startsWith("data:")
              ? card.profileImageUrl
              : `/assets/${card.profileImageUrl}`}
            alt={card.lawyerName}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-accent/10 flex items-center justify-center">
            <span className="text-base font-bold text-accent">
              {(card?.lawyerName ?? caseItem.lawyerName ?? "?")
                .charAt(0)
                .toUpperCase()}
            </span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        {isLoading ? (
          <div className="space-y-1.5">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-3 w-20" />
          </div>
        ) : (
          <>
            <p className="font-semibold text-sm text-foreground truncate">
              {card?.lawyerName ?? caseItem.lawyerName}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {card?.specialization ?? "Pro Bono Counsel"}
            </p>
            <p className="text-xs text-muted-foreground/60 mt-0.5 truncate">
              {caseItem.title}
            </p>
          </>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {!isLoading && card?.contactPhone && (
          <a
            href={`tel:${card.contactPhone}`}
            className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center hover:bg-accent/20 transition-colors"
            aria-label="Call lawyer"
            onClick={(e) => e.stopPropagation()}
            data-ocid={`user_dashboard.assigned_lawyer.call.${index + 1}`}
          >
            <Phone className="w-3.5 h-3.5 text-accent" />
          </a>
        )}
        <Link
          to="/user/cases/$caseId"
          params={{ caseId: caseItem.id }}
          className="text-xs text-accent hover:underline whitespace-nowrap font-medium"
          data-ocid={`user_dashboard.assigned_lawyer.view.${index + 1}`}
        >
          View Profile
        </Link>
      </div>
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────

export default function UserDashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { t } = useI18n();
  const queryClient = useQueryClient();

  useEffect(() => {
    document.title = "BONO - Legal Dashboard";
  }, []);

  const {
    data: cases = [],
    isLoading: casesLoading,
    isError: casesError,
    refetch: refetchCases,
  } = useQuery({
    queryKey: ["cases", "user", user?.id],
    queryFn: () => apiGetCases(user?.id, "User"),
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

  const { data: backendHelplines = [], isLoading: helplinesLoading } = useQuery(
    {
      queryKey: ["helplines"],
      queryFn: apiGetHelplines,
      staleTime: 60_000,
    },
  );

  // Real-time subscriptions for live user dashboard updates
  useRealtimeTable(
    "cases",
    () => {
      void refetchCases();
    },
    user?.id ? { column: "user_id", value: user.id } : undefined,
  );
  useRealtimeTable(
    "assignments",
    () => {
      void refetchCases();
    },
    user?.id ? { column: "user_id", value: user.id } : undefined,
  );
  useRealtimeTable(
    "notifications",
    () => {
      void refetchNotifs();
    },
    user?.id ? { column: "user_id", value: user.id } : undefined,
  );

  const dismissNotif = useMutation({
    mutationFn: (id: string) => apiMarkNotificationRead(id),
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({
        queryKey: ["notifications", user?.id],
      });
      const { rollback } = createOptimisticHelper<typeof notifications>(
        queryClient,
        ["notifications", user?.id],
      );
      queryClient.setQueryData(
        ["notifications", user?.id],
        (old: typeof notifications = []) =>
          old.map((n) => (n.id === id ? { ...n, read: true } : n)),
      );
      return { rollback };
    },
    onError: (_err, _vars, context) => {
      context?.rollback();
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["notifications", user?.id] }),
  });

  const helplines: Helpline[] =
    backendHelplines.length > 0
      ? backendHelplines.filter((h) => h.status === "Active")
      : PRESET_HELPLINES;

  // Cases with assigned lawyers
  const assignedCases = cases.filter((c) => !!c.lawyerId);

  const statCards = [
    {
      label: "Pending",
      value: cases.filter((c) => c.status === "Pending").length,
      icon: Clock,
      iconColor: "text-yellow-600",
      iconBg: "bg-yellow-500/10",
      valueColor: "text-yellow-700",
      filter: "Pending",
      borderHover: "hover:border-yellow-400/50",
      ocid: "user_dashboard.stat.pending",
    },
    {
      label: "In Progress",
      value: cases.filter(
        (c) => c.status === "InProgress" || c.status === "InReview",
      ).length,
      icon: TrendingUp,
      iconColor: "text-accent",
      iconBg: "bg-accent/10",
      valueColor: "text-accent",
      filter: "InProgress",
      borderHover: "hover:border-accent/50",
      ocid: "user_dashboard.stat.inprogress",
    },
    {
      label: "Resolved",
      value: cases.filter(
        (c) => c.status === "Approved" || c.status === "Resolved",
      ).length,
      icon: CheckCircle2,
      iconColor: "text-green-600",
      iconBg: "bg-green-500/10",
      valueColor: "text-green-700",
      filter: "Approved",
      borderHover: "hover:border-green-400/50",
      ocid: "user_dashboard.stat.resolved",
    },
  ];

  const unreadNotifs = notifications.filter((n) => !n.read);
  const recentCases = cases.slice(0, 5);
  const firstName = user?.name?.split(" ")[0] ?? "there";

  function handleStatClick(filter: string) {
    navigate({
      to: "/user/cases",
      search:
        filter === "all"
          ? undefined
          : ({ status: filter } as Record<string, string>),
    });
  }

  return (
    <div className="min-h-screen bg-background" data-ocid="user_dashboard.page">
      {/* ── Hero Welcome Banner ── */}
      <div className="relative overflow-hidden bg-accent">
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          aria-hidden
        >
          <div className="absolute top-4 right-8 w-32 h-32 rounded-full border-2 border-foreground/20" />
          <div className="absolute bottom-2 right-24 w-16 h-16 rounded-full border border-foreground/15" />
          <div className="absolute top-8 left-1/2 w-48 h-48 rounded-full border border-foreground/10" />
        </div>
        <div className="relative px-4 sm:px-6 py-6 sm:py-10 max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-foreground/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Scale
                  className="w-5 h-5 sm:w-6 sm:h-6 text-accent-foreground"
                  aria-hidden
                />
              </div>
              <div className="min-w-0">
                <p className="text-accent-foreground/75 text-xs sm:text-sm font-medium mb-0.5">
                  Welcome back
                </p>
                <h1
                  className="font-display font-bold text-accent-foreground leading-tight"
                  style={{ fontSize: "clamp(1.35rem, 4vw, 1.875rem)" }}
                >
                  {firstName} 👋
                </h1>
                <p className="text-accent-foreground/80 mt-1 text-xs sm:text-sm max-w-xs">
                  Track your cases and get expert legal help — all in one place
                </p>
              </div>
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button
                asChild
                className="bg-accent-foreground text-accent hover:bg-accent-foreground/90 gap-2 font-semibold min-h-[44px] shadow-elevated text-sm"
                data-ocid="user_dashboard.file_case.button"
              >
                <Link to="/user/file-case">
                  <FileText className="w-4 h-4" />
                  File a Case
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="border-accent-foreground/40 text-accent-foreground hover:bg-accent-foreground/10 gap-2 min-h-[44px] text-sm"
                data-ocid="user_dashboard.chatbot_hero.button"
              >
                <Link to="/chatbot">
                  <MessageCircle className="w-4 h-4" />
                  AI Assistant
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 sm:px-6 py-5 max-w-6xl mx-auto space-y-6">
        {/* ── Stat Cards ── */}
        <div
          className="grid grid-cols-3 gap-1.5 sm:gap-4"
          data-ocid="user_dashboard.stats.section"
        >
          {statCards.map((stat, idx) => (
            <button
              key={stat.label}
              type="button"
              onClick={() => handleStatClick(stat.filter)}
              className={`text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl animate-fade-in-up stagger-${idx + 1}`}
              data-ocid={stat.ocid}
            >
              <Card
                className={`border-border ${stat.borderHover} hover:shadow-elevated transition-smooth h-full rounded-xl`}
              >
                <CardContent className="p-2.5 sm:p-5">
                  <div className="flex items-start justify-between gap-1 mb-1.5 sm:mb-3">
                    <div
                      className={`p-1.5 sm:p-2.5 rounded-lg sm:rounded-xl ${stat.iconBg}`}
                    >
                      <stat.icon
                        className={`w-3 h-3 sm:w-5 sm:h-5 ${stat.iconColor}`}
                      />
                    </div>
                    <ArrowRight className="w-3 h-3 text-muted-foreground/30 group-hover:text-accent transition-smooth mt-0.5 hidden sm:block" />
                  </div>
                  {casesLoading ? (
                    <Skeleton className="h-6 w-8 sm:h-7 sm:w-10 mb-1" />
                  ) : (
                    <p
                      className={`font-display font-black ${stat.valueColor} leading-none`}
                      style={{ fontSize: "clamp(1.1rem, 3.5vw, 1.875rem)" }}
                    >
                      {stat.value}
                    </p>
                  )}
                  <p className="text-[9px] sm:text-xs text-muted-foreground font-medium mt-0.5 sm:mt-1 uppercase tracking-wide leading-tight">
                    {stat.label}
                  </p>
                </CardContent>
              </Card>
            </button>
          ))}
        </div>

        {/* ── Quick Actions ── */}
        <section data-ocid="user_dashboard.quick_actions.section">
          <h2
            className="font-display font-semibold text-foreground mb-3"
            style={{ fontSize: "clamp(1rem, 2.5vw, 1.25rem)" }}
          >
            Quick Actions
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3">
            {QUICK_ACTIONS.map((action, idx) => (
              <Link
                key={action.ocid}
                to={action.to as "/user/file-case"}
                data-ocid={action.ocid}
              >
                <div
                  className={`group flex flex-col items-center justify-center text-center min-h-[80px] sm:min-h-[100px] p-3 sm:p-4 rounded-xl border bg-card ${action.cardCls} transition-smooth hover:shadow-elevated cursor-pointer animate-fade-in-up`}
                  style={{ animationDelay: `${idx * 0.05}s` }}
                >
                  <div
                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl ${action.iconBg} flex items-center justify-center mb-2 group-hover:scale-110 transition-smooth`}
                  >
                    <action.icon
                      className={`w-4 h-4 sm:w-5 sm:h-5 ${action.iconCls}`}
                    />
                  </div>
                  <p className="font-semibold text-xs sm:text-sm text-foreground leading-tight">
                    {action.label}
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-0.5 leading-snug hidden sm:block line-clamp-2">
                    {action.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ── Recent Cases + Notifications ── */}
        <div className="grid lg:grid-cols-3 gap-5">
          {/* Recent Cases */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2
                className="font-display font-semibold text-foreground"
                style={{ fontSize: "clamp(1rem, 2.5vw, 1.25rem)" }}
              >
                Recent Cases
              </h2>
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="gap-1 text-accent hover:text-accent"
                data-ocid="user_dashboard.view_all.button"
              >
                <Link to="/user/cases">
                  View all <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
            </div>

            {casesError && !casesLoading && (
              <Card
                className="border-destructive/30 bg-destructive/5"
                data-ocid="user_dashboard.cases.error_state"
              >
                <CardContent className="p-6 flex flex-col items-center text-center">
                  <AlertCircle className="w-10 h-10 text-destructive/50 mb-3" />
                  <p className="font-semibold text-foreground mb-1">
                    Failed to load cases
                  </p>
                  <p className="text-sm text-muted-foreground mb-4">
                    There was an error fetching your cases.
                  </p>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => refetchCases()}
                    className="gap-2"
                    data-ocid="user_dashboard.cases.retry.button"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Retry
                  </Button>
                </CardContent>
              </Card>
            )}

            {casesLoading ? (
              <div
                className="space-y-3"
                data-ocid="user_dashboard.cases.loading_state"
              >
                {[1, 2, 3].map((i) => (
                  <Card key={i} className="border-border rounded-xl">
                    <CardContent className="p-4 flex items-center gap-4">
                      <Skeleton className="w-10 h-10 rounded-xl flex-shrink-0" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                      <Skeleton className="h-6 w-20 rounded-full" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : !casesError && recentCases.length === 0 ? (
              <Card
                className="border-dashed border-border rounded-xl"
                data-ocid="user_dashboard.cases.empty_state"
              >
                <CardContent className="p-8 sm:p-10 flex flex-col items-center text-center">
                  <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center mb-4">
                    <Briefcase className="w-7 h-7 text-accent/50" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-1">
                    No cases filed yet
                  </h3>
                  <p className="text-sm text-muted-foreground mb-5 max-w-xs">
                    File your first case to start getting professional legal
                    assistance
                  </p>
                  <Button
                    asChild
                    size="sm"
                    className="btn-user-primary min-h-[44px]"
                    data-ocid="user_dashboard.file_first_case.button"
                  >
                    <Link to="/user/file-case">File Your First Case</Link>
                  </Button>
                </CardContent>
              </Card>
            ) : !casesError ? (
              <div className="space-y-2 sm:space-y-3">
                {recentCases.map((c, i) => (
                  <Link
                    key={c.id}
                    to="/user/cases/$caseId"
                    params={{ caseId: c.id }}
                    data-ocid={`user_dashboard.case.item.${i + 1}`}
                  >
                    <div className="user-layout-card hover:shadow-elevated cursor-pointer rounded-xl transition-smooth">
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-accent/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Briefcase className="w-4 h-4 sm:w-5 sm:h-5 text-accent" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-foreground truncate text-sm">
                            {c.title}
                          </p>
                          <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                            <span className="text-xs text-muted-foreground">
                              {c.category}
                            </span>
                            <span className="text-muted-foreground/40 text-xs">
                              ·
                            </span>
                            <span className="text-xs px-1.5 py-0.5 rounded bg-accent/10 text-accent font-medium">
                              {c.type}
                            </span>
                          </div>
                          {c.lawyerName && (
                            <p className="text-xs text-primary mt-0.5 truncate">
                              ⚖️ {c.lawyerName}
                            </p>
                          )}
                        </div>
                        <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                          <Badge
                            variant="outline"
                            className={`text-[10px] sm:text-xs ${STATUS_CONFIG[c.status].cls}`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full mr-1 ${STATUS_CONFIG[c.status].dot}`}
                            />
                            {STATUS_CONFIG[c.status].label}
                          </Badge>
                          <span className="text-[10px] text-muted-foreground hidden sm:block">
                            {formatDistanceToNow(c.updatedAt, {
                              addSuffix: true,
                            })}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : null}
          </div>

          {/* Notifications Panel */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-muted-foreground" />
              <h2
                className="font-display font-semibold text-foreground"
                style={{ fontSize: "clamp(1rem, 2.5vw, 1.25rem)" }}
              >
                Notifications
              </h2>
              {unreadNotifs.length > 0 && (
                <Badge className="bg-accent text-accent-foreground text-xs h-5 px-1.5">
                  {unreadNotifs.length}
                </Badge>
              )}
            </div>

            {notifsLoading ? (
              <div
                className="space-y-2"
                data-ocid="user_dashboard.notifications.loading_state"
              >
                {[1, 2, 3].map((i) => (
                  <Card key={i} className="border-border rounded-xl">
                    <CardContent className="p-3 space-y-1">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-full" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : notifications.length === 0 ? (
              <Card
                className="border-dashed border-border rounded-xl"
                data-ocid="user_dashboard.notifications.empty_state"
              >
                <CardContent className="p-6 text-center">
                  <BellOff className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">
                    No notifications yet
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-2">
                {notifications.slice(0, 6).map((n, idx) => (
                  <Card
                    key={n.id}
                    className={`border-border transition-smooth rounded-xl ${!n.read ? "border-l-[3px] border-l-accent" : ""}`}
                    data-ocid={`user_dashboard.notification.item.${idx + 1}`}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-start gap-2">
                        {n.type === "LawyerAssigned" ? (
                          <UserCheck className="w-4 h-4 text-accent mt-0.5 shrink-0" />
                        ) : n.type === "CaseUpdate" ? (
                          <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-yellow-500 mt-0.5 shrink-0" />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-foreground">
                            {n.title}
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                            {n.message}
                          </p>
                          <p className="text-xs text-muted-foreground/60 mt-1">
                            {formatDistanceToNow(n.createdAt, {
                              addSuffix: true,
                            })}
                          </p>
                        </div>
                        {!n.read && (
                          <button
                            type="button"
                            aria-label="Dismiss notification"
                            onClick={() => dismissNotif.mutate(n.id)}
                            className="text-muted-foreground/40 hover:text-muted-foreground transition-colors flex-shrink-0 mt-0.5 p-1 min-h-[44px] min-w-[44px] flex items-start justify-end"
                            data-ocid={`user_dashboard.notification.dismiss.${idx + 1}`}
                          >
                            <span className="w-2 h-2 rounded-full bg-accent mt-1" />
                          </button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Assigned Lawyers Section ── */}
        {!casesLoading && assignedCases.length > 0 && (
          <section
            className="rounded-2xl border border-accent/15 bg-muted/10 p-4 sm:p-6 space-y-4"
            data-ocid="user_dashboard.assigned_lawyers.section"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-accent/15 flex items-center justify-center flex-shrink-0">
                <Scale className="w-4 h-4 text-accent" />
              </div>
              <div>
                <h2
                  className="font-display font-bold text-foreground leading-tight"
                  style={{ fontSize: "clamp(0.95rem, 2.5vw, 1.15rem)" }}
                >
                  Assigned Lawyers
                </h2>
                <p className="text-xs text-muted-foreground">
                  Lawyers currently handling your cases
                </p>
              </div>
            </div>
            <div className="space-y-2">
              {assignedCases.map((c, i) => {
                // We need to check whether the lawyer card exists by using a child component that fetches
                return <AssignedLawyerCard key={c.id} caseItem={c} index={i} />;
              })}
            </div>
          </section>
        )}

        {/* ── Help & Support ── */}
        <section
          className="rounded-2xl border border-border bg-muted/20 p-4 sm:p-6"
          data-ocid="user_dashboard.help_support.section"
        >
          <div className="flex items-start gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center flex-shrink-0">
              <HeadphonesIcon className="w-5 h-5 text-accent-foreground" />
            </div>
            <div className="min-w-0 flex-1">
              <h2
                className="font-display font-bold text-foreground leading-tight"
                style={{ fontSize: "clamp(1rem, 2.5vw, 1.25rem)" }}
              >
                Help &amp; Support
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                One-tap access to legal aid and emergency services
              </p>
            </div>
          </div>

          {helplinesLoading ? (
            <div
              className="helpline-grid"
              data-ocid="user_dashboard.helplines.loading_state"
            >
              {HELPLINE_SKELETON_KEYS.map((key) => (
                <Card
                  key={key}
                  className="rounded-xl border-border min-h-[96px]"
                >
                  <CardContent className="p-4 flex flex-col gap-2.5">
                    <div className="flex items-start justify-between">
                      <Skeleton className="h-5 w-16 rounded-full" />
                      <Skeleton className="w-8 h-8 rounded-lg" />
                    </div>
                    <Skeleton className="h-3.5 w-3/4" />
                    <Skeleton className="h-7 w-1/2" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : helplines.length === 0 ? (
            <div
              className="text-center py-8"
              data-ocid="user_dashboard.helplines.empty_state"
            >
              <Phone className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">
                No helpline numbers available
              </p>
            </div>
          ) : (
            <div className="helpline-grid">
              {helplines.map((h, idx) => (
                <HelplineCard key={h.id} helpline={h} index={idx} />
              ))}
            </div>
          )}
        </section>

        {/* ── AI Chat CTAs ── */}
        <div className="grid sm:grid-cols-2 gap-3 sm:gap-4 pb-6">
          <Card className="border-accent/30 bg-accent/5 hover:bg-accent/10 transition-smooth rounded-xl overflow-hidden">
            <CardContent className="p-4 sm:p-5 flex items-center gap-3 sm:gap-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-accent/20 flex items-center justify-center flex-shrink-0">
                <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6 text-accent" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-foreground text-sm">
                  {t("chatbot.accessButton")}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5 hidden sm:block">
                  {t("chatbot.subtitle")}
                </p>
              </div>
              <Button
                asChild
                size="sm"
                className="btn-user-primary flex-shrink-0 min-h-[44px]"
                data-ocid="user_dashboard.chatbot_cta.button"
              >
                <Link to="/chatbot">
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
          <Card className="border-primary/30 bg-primary/5 hover:bg-primary/10 transition-smooth rounded-xl overflow-hidden">
            <CardContent className="p-4 sm:p-5 flex items-center gap-3 sm:gap-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0">
                <Mic className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-foreground text-sm">
                  {t("chatbot.voiceChatButton")}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5 hidden sm:block">
                  {t("voice.subtitle")}
                </p>
              </div>
              <Button
                asChild
                size="sm"
                variant="outline"
                className="flex-shrink-0 min-h-[44px]"
                data-ocid="user_dashboard.voice_chat_cta.button"
              >
                <Link to="/voice-chat">
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
