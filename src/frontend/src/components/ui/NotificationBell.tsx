import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { Bell } from "lucide-react";
import { useAuth } from "../../hooks/use-auth";
import { apiGetNotifications, apiMarkNotificationRead } from "../../lib/api";
import type { Notification } from "../../types";

export function NotificationBell() {
  const { user, token } = useAuth();
  const queryClient = useQueryClient();

  const { data: notifications = [] } = useQuery<Notification[]>({
    queryKey: ["notifications", user?.id],
    queryFn: () => apiGetNotifications(user?.id ?? ""),
    enabled: !!user && !!token,
    refetchInterval: 10000,
  });

  const markRead = useMutation({
    mutationFn: (id: string) => apiMarkNotificationRead(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          data-ocid="notification_bell.open_modal_button"
          aria-label={`Notifications, ${unreadCount} unread`}
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <Badge
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-[10px] bg-destructive text-destructive-foreground border-0"
              data-ocid="notification_bell.badge"
            >
              {unreadCount > 9 ? "9+" : unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-80 p-0"
        data-ocid="notification_bell.popover"
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <h3 className="font-semibold text-sm text-foreground">
            Notifications
          </h3>
          {unreadCount > 0 && (
            <span className="text-xs text-muted-foreground">
              {unreadCount} unread
            </span>
          )}
        </div>
        <ScrollArea className="h-72">
          {notifications.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center h-32 text-muted-foreground gap-2"
              data-ocid="notification_bell.empty_state"
            >
              <Bell className="w-8 h-8 opacity-30" />
              <p className="text-sm">No notifications yet</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {notifications.map((notif, i) => (
                <button
                  type="button"
                  key={notif.id}
                  className={`w-full text-left flex gap-3 px-4 py-3 hover:bg-muted/50 transition-colors ${
                    !notif.read ? "bg-primary/5" : ""
                  }`}
                  data-ocid={`notification_bell.item.${i + 1}`}
                  onClick={() => !notif.read && markRead.mutate(notif.id)}
                >
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-sm font-medium truncate ${!notif.read ? "text-foreground" : "text-muted-foreground"}`}
                    >
                      {notif.title}
                    </p>
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                      {notif.message}
                    </p>
                    <p className="text-xs text-muted-foreground/60 mt-1">
                      {formatDistanceToNow(notif.createdAt, {
                        addSuffix: true,
                      })}
                    </p>
                  </div>
                  {!notif.read && (
                    <span className="flex-shrink-0 mt-1 text-primary">●</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
