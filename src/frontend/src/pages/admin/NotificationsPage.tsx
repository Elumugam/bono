/**
 * AdminNotificationsPage — admin notifications center.
 * Fetches real notifications for the logged-in admin from Supabase via api.ts.
 */
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import {
  Bell,
  BellOff,
  BriefcaseIcon,
  CheckCheck,
  Info,
  MessageSquare,
  User,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "../../hooks/use-auth";
import { useRealtimeTable } from "../../hooks/use-realtime";
import { apiGetNotifications, apiMarkNotificationRead } from "../../lib/api";
import type { Notification, NotificationType } from "../../types";

type FilterTab = "all" | "unread" | "read";

const ICON_MAP: Record<NotificationType, React.ReactNode> = {
  CaseUpdate: <BriefcaseIcon className="w-4 h-4 shrink-0" />,
  LawyerAssigned: <User className="w-4 h-4 shrink-0" />,
  Message: <MessageSquare className="w-4 h-4 shrink-0" />,
  System: <Info className="w-4 h-4 shrink-0" />,
};

const TYPE_COLOR: Record<NotificationType, string> = {
  CaseUpdate: "bg-primary/10 text-primary border-primary/20",
  LawyerAssigned: "bg-accent/10 text-accent border-accent/20",
  Message: "bg-secondary text-secondary-foreground border-border",
  System: "bg-muted text-muted-foreground border-border",
};

const TYPE_LABEL: Record<NotificationType, string> = {
  CaseUpdate: "Case",
  LawyerAssigned: "Lawyer",
  Message: "Message",
  System: "System",
};

function getMappedType(type: string): NotificationType {
  if (
    type === "CaseUpdate" ||
    type === "LawyerAssigned" ||
    type === "Message" ||
    type === "System"
  ) {
    return type as NotificationType;
  }
  return "System";
}

interface NotifItemProps {
  notif: Notification;
  idx: number;
  onMarkRead: (id: string) => void;
  isMarking: boolean;
}

function NotifItem({ notif, idx, onMarkRead, isMarking }: NotifItemProps) {
  const notifType = getMappedType(notif.type);
  return (
    <div
      className={`group bg-card border rounded-xl flex items-stretch transition-all ${notif.read ? "border-border opacity-80 hover:opacity-100" : "border-primary/25 shadow-sm hover:border-primary/40"}`}
      data-ocid={`admin.notifications.item.${idx + 1}`}
    >
      <button
        type="button"
        className="flex-1 flex items-start gap-3 px-4 py-3.5 text-left min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring rounded-l-xl"
        onClick={() => {
          if (!notif.read) onMarkRead(notif.id);
        }}
        disabled={notif.read || isMarking}
        aria-label={
          notif.read ? notif.title : `${notif.title} — click to mark as read`
        }
      >
        <div
          className={`mt-0.5 p-1.5 rounded-full border shrink-0 ${TYPE_COLOR[notifType]}`}
        >
          {ICON_MAP[notifType]}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-sm font-semibold leading-snug text-foreground">
                {notif.title}
              </p>
              <Badge
                variant="outline"
                className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${TYPE_COLOR[notifType]}`}
              >
                {TYPE_LABEL[notifType]}
              </Badge>
              {!notif.read && (
                <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
              )}
            </div>
            <span className="text-xs text-muted-foreground shrink-0">
              {formatDistanceToNow(notif.createdAt, { addSuffix: true })}
            </span>
          </div>
          <p className="text-sm text-muted-foreground mt-1 break-words leading-relaxed text-left">
            {notif.message}
          </p>
          {!notif.read && (
            <p className="text-xs text-primary/60 mt-1.5 font-medium">
              Click to mark as read
            </p>
          )}
        </div>
      </button>
    </div>
  );
}

export default function AdminNotificationsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<FilterTab>("all");

  // Use actual logged-in admin's ID for fetching notifications
  const adminId = user?.id ?? "";

  const {
    data: notifications = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["notifications", adminId || "admin"],
    queryFn: () => apiGetNotifications(adminId),
    enabled: !!adminId,
    refetchInterval: 30000,
  });

  // Real-time subscription for instant notification delivery
  useRealtimeTable(
    "notifications",
    () => {
      void refetch();
    },
    adminId ? { column: "user_id", value: adminId } : undefined,
  );

  const markRead = useMutation({
    mutationFn: (notificationId: string) =>
      apiMarkNotificationRead(notificationId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["notifications", adminId || "admin"],
      });
    },
    onError: () => toast.error("Failed to mark notification as read"),
  });

  const markAllRead = useMutation({
    mutationFn: async () => {
      const unread = notifications.filter((n) => !n.read);
      await Promise.all(unread.map((n) => apiMarkNotificationRead(n.id)));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["notifications", adminId || "admin"],
      });
      toast.success("All notifications marked as read");
    },
    onError: () => toast.error("Failed to mark all notifications as read"),
  });

  const unreadCount = notifications.filter((n) => !n.read).length;
  const filtered = notifications.filter((n) => {
    if (filter === "unread") return !n.read;
    if (filter === "read") return n.read;
    return true;
  });

  return (
    <div
      className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto"
      data-ocid="admin.notifications.page"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <Bell className="w-6 h-6 text-primary" />
            <h1
              className="font-display font-bold text-foreground"
              style={{ fontSize: "clamp(1.25rem, 3vw + 0.25rem, 1.875rem)" }}
            >
              Notifications
            </h1>
            {unreadCount > 0 && (
              <Badge
                className="bg-destructive text-destructive-foreground text-xs rounded-full px-2 py-0.5 font-bold"
                data-ocid="admin.notifications.unread_count"
              >
                {unreadCount}
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            System alerts, case updates, and user activity
          </p>
        </div>
        {unreadCount > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => markAllRead.mutate()}
            disabled={markAllRead.isPending}
            className="min-h-[44px]"
            data-ocid="admin.notifications.mark_all_read.button"
          >
            <CheckCheck className="w-4 h-4 mr-1.5" />
            Mark All Read
          </Button>
        )}
      </div>

      <div
        className="flex gap-1 bg-muted/50 rounded-lg p-1 w-fit mb-5"
        role="tablist"
        aria-label="Notification filter"
      >
        {(["all", "unread", "read"] as FilterTab[]).map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={filter === tab}
            onClick={() => setFilter(tab)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors capitalize min-h-[44px] ${filter === tab ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
            data-ocid={`admin.notifications.filter.${tab}`}
          >
            {tab}
            {tab === "unread" && unreadCount > 0 && (
              <span className="ml-1.5 text-xs bg-destructive text-destructive-foreground rounded-full px-1.5 py-0.5 font-bold">
                {unreadCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div
          className="space-y-3"
          data-ocid="admin.notifications.loading_state"
        >
          {[1, 2, 3, 4].map((k) => (
            <div
              key={k}
              className="bg-card border border-border rounded-xl p-4 flex items-start gap-3"
            >
              <Skeleton className="w-9 h-9 rounded-full flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-16 text-center"
          data-ocid="admin.notifications.empty_state"
        >
          <BellOff className="w-12 h-12 text-muted-foreground/40 mb-3" />
          <p className="text-muted-foreground font-medium">
            No {filter !== "all" ? filter : ""} notifications
          </p>
          <p className="text-sm text-muted-foreground/70 mt-1">
            {filter === "unread"
              ? "You're all caught up!"
              : "Notifications will appear here as activity occurs."}
          </p>
        </div>
      ) : (
        <div className="space-y-2" data-ocid="admin.notifications.list">
          {filtered.map((notif, idx) => (
            <NotifItem
              key={notif.id}
              notif={notif}
              idx={idx}
              onMarkRead={(id) => markRead.mutate(id)}
              isMarking={markRead.isPending}
            />
          ))}
        </div>
      )}
    </div>
  );
}
