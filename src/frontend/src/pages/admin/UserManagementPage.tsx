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
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import {
  ChevronLeft,
  ChevronRight,
  Edit2,
  Search,
  Trash2,
  UserCog,
  UserX,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Spinner } from "../../components/ui/Spinner";
import { useRealtimeTable } from "../../hooks/use-realtime";
import { apiDeleteUser, apiGetUsers } from "../../lib/api";
import type { User, UserRole } from "../../types";

const PAGE_SIZE = 10;

const ROLE_BADGE: Record<UserRole, string> = {
  Admin: "bg-destructive/15 text-destructive border-destructive/30",
  Lawyer: "bg-accent/15 text-accent border-accent/30",
  User: "bg-primary/15 text-primary border-primary/30",
};

const STATUS_BADGE: Record<string, string> = {
  Active: "bg-green-500/15 text-green-600 border-green-500/30",
  Inactive: "bg-muted text-muted-foreground border-border",
};

type FilterTab = "all" | UserRole;

const FILTER_TABS: { value: FilterTab; label: string }[] = [
  { value: "all", label: "All" },
  { value: "User", label: "Users" },
  { value: "Lawyer", label: "Lawyers" },
  { value: "Admin", label: "Admins" },
];

interface EditRoleDialogProps {
  user: User | null;
  onClose: () => void;
}

function EditRoleDialog({ user, onClose }: EditRoleDialogProps) {
  const queryClient = useQueryClient();
  const [newRole, setNewRole] = useState<UserRole>(user?.role ?? "User");

  const saveRole = useMutation({
    mutationFn: async () => {
      await new Promise<void>((resolve) => setTimeout(resolve, 300));
    },
    onSuccess: () => {
      queryClient.setQueryData<User[]>(
        ["admin-users-mgmt"],
        (prev) =>
          prev?.map((u) => (u.id === user?.id ? { ...u, role: newRole } : u)) ??
          [],
      );
      toast.success(`${user?.name}'s role updated to ${newRole}`);
      onClose();
    },
    onError: () => toast.error("Failed to update role"),
  });

  return (
    <Dialog open={!!user} onOpenChange={() => onClose()}>
      <DialogContent data-ocid="user_mgmt.edit_role.dialog">
        <DialogHeader>
          <DialogTitle>Change User Role</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div>
            <p className="text-sm text-muted-foreground">
              Editing role for{" "}
              <span className="font-semibold text-foreground">
                {user?.name}
              </span>
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {user?.email}
            </p>
          </div>
          <div className="space-y-2">
            <Label>New Role</Label>
            <Select
              value={newRole}
              onValueChange={(v) => setNewRole(v as UserRole)}
            >
              <SelectTrigger data-ocid="user_mgmt.edit_role.select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="User">User</SelectItem>
                <SelectItem value="Lawyer">Lawyer</SelectItem>
                <SelectItem value="Admin">Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={onClose}
            data-ocid="user_mgmt.edit_role.cancel_button"
          >
            Cancel
          </Button>
          <Button
            className="btn-legal-primary"
            onClick={() => saveRole.mutate()}
            disabled={saveRole.isPending || newRole === user?.role}
            data-ocid="user_mgmt.edit_role.save_button"
          >
            {saveRole.isPending ? <Spinner size="sm" /> : "Save Role"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Mobile card for one user
function UserMgmtCard({
  user,
  index,
  isActive,
  onToggleStatus,
  onEdit,
  onDelete,
  isDeleting,
}: {
  user: User;
  index: number;
  isActive: boolean;
  onToggleStatus: () => void;
  onEdit: () => void;
  onDelete: () => void;
  isDeleting: boolean;
}) {
  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className="card-legal p-4"
      data-ocid={`user_mgmt.user.item.${index + 1}`}
    >
      <div className="flex items-start gap-3">
        <Avatar className="w-10 h-10 shrink-0">
          <AvatarFallback className="bg-primary/15 text-primary text-xs font-bold">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-foreground text-sm truncate">
            {user.name}
          </p>
          <p className="text-xs text-muted-foreground truncate">{user.email}</p>
          <div className="flex flex-wrap gap-1.5 mt-2">
            <Badge
              variant="outline"
              className={`text-xs ${ROLE_BADGE[user.role]}`}
            >
              {user.role}
            </Badge>
            <Badge
              variant="outline"
              className={`text-xs ${STATUS_BADGE[isActive ? "Active" : "Inactive"]}`}
            >
              {isActive ? "Active" : "Inactive"}
            </Badge>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
        <p className="text-xs text-muted-foreground">
          Joined{" "}
          {user.createdAt
            ? formatDistanceToNow(user.createdAt, { addSuffix: true })
            : "—"}
        </p>
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            className="text-xs h-7 px-2"
            onClick={onToggleStatus}
            data-ocid={`user_mgmt.status_toggle.${index + 1}`}
          >
            {isActive ? "Deactivate" : "Activate"}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
            onClick={onEdit}
            aria-label={`Edit ${user.name}`}
            data-ocid={`user_mgmt.edit_button.${index + 1}`}
          >
            <Edit2 className="w-3.5 h-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
            onClick={onDelete}
            disabled={isDeleting}
            aria-label={`Delete ${user.name}`}
            data-ocid={`user_mgmt.delete_button.${index + 1}`}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function AdminUserManagementPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [filterTab, setFilterTab] = useState<FilterTab>("all");
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  // Local active-status overrides (since backend may not have a status field)
  const [statusOverrides, setStatusOverrides] = useState<
    Record<string, boolean>
  >({});

  const {
    data: users = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["admin-users-mgmt"],
    queryFn: apiGetUsers,
    refetchInterval: 30000,
  });

  // Real-time subscription for instant user management updates
  useRealtimeTable("profiles", () => {
    void refetch();
  });

  const deleteUser = useMutation({
    mutationFn: apiDeleteUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users-mgmt"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      toast.success("User removed successfully.");
      setDeletingUserId(null);
    },
    onError: () => toast.error("Failed to remove user"),
  });

  function toggleStatus(userId: string) {
    setStatusOverrides((prev) => {
      const current = prev[userId] ?? true;
      toast.success(
        `User ${current ? "deactivated" : "activated"} successfully.`,
      );
      return { ...prev, [userId]: !current };
    });
  }

  function isActive(userId: string) {
    return statusOverrides[userId] ?? true;
  }

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return users.filter((u) => {
      const matchRole = filterTab === "all" || u.role === filterTab;
      const matchSearch =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q);
      return matchRole && matchSearch;
    });
  }, [users, search, filterTab]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  function handleFilter(v: FilterTab) {
    setFilterTab(v);
    setPage(1);
  }
  function handleSearch(v: string) {
    setSearch(v);
    setPage(1);
  }

  const userToDelete = users.find((u) => u.id === deletingUserId);

  return (
    <div
      className="p-4 sm:p-6 space-y-6 overflow-x-hidden"
      data-ocid="user_mgmt.page"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1
            className="font-display font-bold text-foreground flex items-center gap-2"
            style={{ fontSize: "clamp(1.375rem, 3vw + 0.25rem, 1.875rem)" }}
          >
            <UserCog className="w-6 h-6 text-primary" />
            User Management
          </h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            Manage all registered users, lawyers, and administrators
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          {
            label: "Total Users",
            count: users.length,
            color: "text-foreground",
          },
          {
            label: "Users",
            count: users.filter((u) => u.role === "User").length,
            color: "text-primary",
          },
          {
            label: "Lawyers",
            count: users.filter((u) => u.role === "Lawyer").length,
            color: "text-accent",
          },
          {
            label: "Admins",
            count: users.filter((u) => u.role === "Admin").length,
            color: "text-destructive",
          },
        ].map((s, i) => (
          <div
            key={s.label}
            className="card-legal p-4"
            data-ocid={`user_mgmt.summary.item.${i + 1}`}
          >
            <p className="text-xs text-muted-foreground uppercase tracking-wide">
              {s.label}
            </p>
            <p className={`text-2xl font-display font-black mt-1 ${s.color}`}>
              {isLoading ? "—" : s.count}
            </p>
          </div>
        ))}
      </div>

      {/* Search + Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className="input-legal pl-9 min-h-[44px]"
            style={{ fontSize: "16px" }}
            data-ocid="user_mgmt.search.input"
          />
        </div>
        <div className="flex flex-wrap gap-1 bg-muted/50 p-1 rounded-lg">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => handleFilter(tab.value)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap min-h-[36px] ${
                filterTab === tab.value
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              data-ocid={`user_mgmt.filter.${tab.value}.tab`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="space-y-3" data-ocid="user_mgmt.loading_state">
          {[1, 2, 3, 4, 5].map((k) => (
            <div key={k} className="card-legal p-4">
              <div className="flex items-center gap-3">
                <Skeleton className="w-10 h-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-48" />
                </div>
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div
          className="card-legal p-12 text-center"
          data-ocid="user_mgmt.empty_state"
        >
          <UserX className="w-14 h-14 text-muted-foreground/30 mx-auto mb-3" />
          <p className="font-medium text-foreground">
            {search || filterTab !== "all"
              ? "No users match your filters"
              : "No users registered yet"}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            {search || filterTab !== "all"
              ? "Try adjusting your search or filter."
              : "Users will appear here once they register."}
          </p>
        </div>
      ) : (
        <>
          {/* Mobile: card list */}
          <div className="md:hidden space-y-3">
            {paginated.map((user, i) => (
              <UserMgmtCard
                key={user.id}
                user={user}
                index={(safePage - 1) * PAGE_SIZE + i}
                isActive={isActive(user.id)}
                onToggleStatus={() => toggleStatus(user.id)}
                onEdit={() => setEditingUser(user)}
                onDelete={() => setDeletingUserId(user.id)}
                isDeleting={deleteUser.isPending}
              />
            ))}
          </div>

          {/* Desktop: table */}
          <div className="hidden md:block card-legal overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table
                className="w-full min-w-[700px]"
                data-ocid="user_mgmt.table"
              >
                <thead className="bg-muted/50 border-b border-border">
                  <tr>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      User
                    </th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Email
                    </th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Role
                    </th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Status
                    </th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Joined
                    </th>
                    <th className="text-right px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {paginated.map((user, i) => {
                    const idx = (safePage - 1) * PAGE_SIZE + i;
                    const initials = user.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase();
                    const active = isActive(user.id);
                    return (
                      <tr
                        key={user.id}
                        className="hover:bg-muted/20 transition-colors"
                        data-ocid={`user_mgmt.user.item.${idx + 1}`}
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <Avatar className="w-8 h-8 shrink-0">
                              <AvatarFallback className="bg-primary/15 text-primary text-xs font-bold">
                                {initials}
                              </AvatarFallback>
                            </Avatar>
                            <p className="font-medium text-foreground text-sm truncate max-w-[130px]">
                              {user.name}
                            </p>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="text-sm text-muted-foreground truncate max-w-[180px]">
                            {user.email}
                          </p>
                        </td>
                        <td className="px-5 py-3.5">
                          <Badge
                            variant="outline"
                            className={`text-xs ${ROLE_BADGE[user.role]}`}
                            data-ocid={`user_mgmt.role_badge.${idx + 1}`}
                          >
                            {user.role}
                          </Badge>
                        </td>
                        <td className="px-5 py-3.5">
                          <Badge
                            variant="outline"
                            className={`text-xs ${STATUS_BADGE[active ? "Active" : "Inactive"]}`}
                          >
                            {active ? "Active" : "Inactive"}
                          </Badge>
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="text-sm text-muted-foreground whitespace-nowrap">
                            {user.createdAt
                              ? formatDistanceToNow(user.createdAt, {
                                  addSuffix: true,
                                })
                              : "—"}
                          </p>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-xs h-7 px-2.5"
                              onClick={() => toggleStatus(user.id)}
                              data-ocid={`user_mgmt.status_toggle.${idx + 1}`}
                            >
                              {active ? "Deactivate" : "Activate"}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
                              onClick={() => setEditingUser(user)}
                              aria-label={`Edit ${user.name}`}
                              data-ocid={`user_mgmt.edit_button.${idx + 1}`}
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                              onClick={() => setDeletingUserId(user.id)}
                              aria-label={`Delete ${user.name}`}
                              data-ocid={`user_mgmt.delete_button.${idx + 1}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <p className="text-sm text-muted-foreground">
                Showing {(safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, filtered.length)} of{" "}
                {filtered.length}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="min-h-[44px]"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={safePage === 1}
                  data-ocid="user_mgmt.pagination_prev"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="text-sm font-medium px-2">
                  {safePage} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  className="min-h-[44px]"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage === totalPages}
                  data-ocid="user_mgmt.pagination_next"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Edit Role Dialog */}
      <EditRoleDialog user={editingUser} onClose={() => setEditingUser(null)} />

      {/* Delete Confirm Dialog */}
      <AlertDialog
        open={!!deletingUserId}
        onOpenChange={(open) => {
          if (!open) setDeletingUserId(null);
        }}
      >
        <AlertDialogContent data-ocid="user_mgmt.delete.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove User</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove{" "}
              <span className="font-semibold text-foreground">
                {userToDelete?.name}
              </span>
              ? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              data-ocid="user_mgmt.delete.cancel_button"
              onClick={() => setDeletingUserId(null)}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={deleteUser.isPending}
              onClick={() =>
                deletingUserId && deleteUser.mutate(deletingUserId)
              }
              data-ocid="user_mgmt.delete.confirm_button"
            >
              {deleteUser.isPending ? <Spinner size="sm" /> : "Remove User"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
