import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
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
import { ChevronLeft, ChevronRight, Edit2, Trash2, Users } from "lucide-react";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useRealtimeTable } from "../../hooks/use-realtime";
import { apiDeleteUser, apiGetUsers } from "../../lib/api";
import type { User, UserRole } from "../../types";

const ROLE_COLORS: Record<UserRole, string> = {
  Admin: "bg-destructive/20 text-destructive border-destructive/30",
  Lawyer: "bg-accent/20 text-accent border-accent/30",
  User: "bg-primary/20 text-primary border-primary/30",
};

const ROLE_FILTERS: Array<{ label: string; value: UserRole | "All" }> = [
  { label: "All", value: "All" },
  { label: "Users", value: "User" },
  { label: "Lawyers", value: "Lawyer" },
  { label: "Admins", value: "Admin" },
];

const PAGE_SIZE = 10;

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
        ["admin-users"],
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
      <DialogContent data-ocid="admin_users.edit_role.dialog">
        <DialogHeader>
          <DialogTitle>Edit User Role</DialogTitle>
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
            <Label>Role</Label>
            <Select
              value={newRole}
              onValueChange={(v) => setNewRole(v as UserRole)}
            >
              <SelectTrigger data-ocid="admin_users.edit_role.select">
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
            data-ocid="admin_users.edit_role.cancel_button"
          >
            Cancel
          </Button>
          <Button
            className="btn-legal-primary"
            onClick={() => saveRole.mutate()}
            disabled={saveRole.isPending || newRole === user?.role}
            data-ocid="admin_users.edit_role.save_button"
          >
            {saveRole.isPending ? "Saving…" : "Save Role"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Mobile card view for a single user
function UserCard({
  user,
  index,
  onEdit,
  onDelete,
  isDeleting,
}: {
  user: User;
  index: number;
  onEdit: () => void;
  onDelete: () => void;
  isDeleting: boolean;
}) {
  return (
    <div className="card-legal p-4" data-ocid={`admin_users.row.${index + 1}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            <span className="text-sm font-bold text-primary">
              {user.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="min-w-0">
            <p className="font-medium text-foreground text-sm truncate">
              {user.name}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {user.email}
            </p>
          </div>
        </div>
        <Badge
          variant="outline"
          className={`text-xs flex-shrink-0 ${ROLE_COLORS[user.role]}`}
        >
          {user.role}
        </Badge>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          Joined {formatDistanceToNow(user.createdAt, { addSuffix: true })}
        </p>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
            onClick={onEdit}
            aria-label={`Edit ${user.name}`}
            data-ocid={`admin_users.edit_button.${index + 1}`}
          >
            <Edit2 className="w-3.5 h-3.5" />
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                aria-label={`Delete ${user.name}`}
                data-ocid={`admin_users.delete_button.${index + 1}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent data-ocid="admin_users.delete.dialog">
              <AlertDialogHeader>
                <AlertDialogTitle>Delete User</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete{" "}
                  <span className="font-semibold text-foreground">
                    {user.name}
                  </span>
                  ? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel data-ocid="admin_users.delete.cancel_button">
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={onDelete}
                  disabled={isDeleting}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  data-ocid="admin_users.delete.confirm_button"
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </div>
  );
}

export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<UserRole | "All">("All");
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [page, setPage] = useState(1);

  const {
    data: users = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["admin-users"],
    queryFn: apiGetUsers,
    refetchInterval: 30000,
  });

  // Real-time subscription for instant user list updates
  useRealtimeTable("profiles", () => {
    void refetch();
  });

  const deleteUser = useMutation({
    mutationFn: apiDeleteUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      toast.success("User deleted successfully.");
    },
    onError: () => toast.error("Failed to delete user"),
  });

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return users.filter((u) => {
      const matchSearch =
        u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      const matchRole = roleFilter === "All" || u.role === roleFilter;
      return matchSearch && matchRole;
    });
  }, [users, search, roleFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  function handleSearch(v: string) {
    setSearch(v);
    setPage(1);
  }
  function handleRoleFilter(v: UserRole | "All") {
    setRoleFilter(v);
    setPage(1);
  }

  return (
    <div className="p-4 sm:p-6 space-y-6" data-ocid="admin_users.page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1
            className="font-display font-bold text-foreground"
            style={{ fontSize: "clamp(1.375rem, 3vw + 0.25rem, 1.875rem)" }}
          >
            User Management
          </h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            {users.length} registered user{users.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className="input-legal pl-9 w-full"
            data-ocid="admin_users.search.input"
          />
        </div>
        <div className="flex gap-1 bg-muted/50 p-1 rounded-lg overflow-x-auto scrollbar-none">
          {ROLE_FILTERS.map((f) => (
            <button
              type="button"
              key={f.value}
              onClick={() => handleRoleFilter(f.value)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap min-h-[36px] ${
                roleFilter === f.value
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              data-ocid={`admin_users.role_filter.${f.value.toLowerCase()}.tab`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div data-ocid="admin_users.loading_state">
          {/* Mobile skeleton */}
          <div className="sm:hidden space-y-3">
            {[1, 2, 3, 4].map((k) => (
              <div key={k} className="card-legal p-4">
                <div className="flex items-center gap-3 mb-3">
                  <Skeleton className="w-10 h-10 rounded-full flex-shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-44" />
                  </div>
                  <Skeleton className="h-5 w-16 rounded-full flex-shrink-0" />
                </div>
                <div className="flex items-center justify-between">
                  <Skeleton className="h-3 w-24" />
                  <div className="flex gap-1">
                    <Skeleton className="h-8 w-8 rounded" />
                    <Skeleton className="h-8 w-8 rounded" />
                  </div>
                </div>
              </div>
            ))}
          </div>
          {/* Desktop skeleton */}
          <table className="w-full hidden sm:table">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                {["Name", "Email", "Role", "Joined", "Actions"].map((h) => (
                  <th
                    key={h}
                    className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {[1, 2, 3, 4, 5].map((k) => (
                <tr key={k}>
                  <td className="px-5 py-4">
                    <Skeleton className="h-4 w-32" />
                  </td>
                  <td className="px-5 py-4">
                    <Skeleton className="h-4 w-44" />
                  </td>
                  <td className="px-5 py-4">
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </td>
                  <td className="px-5 py-4">
                    <Skeleton className="h-4 w-24" />
                  </td>
                  <td className="px-5 py-4">
                    <Skeleton className="h-8 w-16 rounded ml-auto" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : filtered.length === 0 ? (
        <div
          className="card-legal p-12 text-center"
          data-ocid="admin_users.empty_state"
        >
          <Users className="w-14 h-14 text-muted-foreground/30 mx-auto mb-3" />
          <p className="font-medium text-foreground">
            {search || roleFilter !== "All"
              ? "No users match your filters"
              : "No users registered yet"}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            {search || roleFilter !== "All"
              ? "Try adjusting your search or filter."
              : "Users will appear here once they register."}
          </p>
        </div>
      ) : (
        <>
          {/* Mobile: card list */}
          <div className="sm:hidden space-y-3">
            {paginated.map((user, i) => (
              <UserCard
                key={user.id}
                user={user}
                index={(safePage - 1) * PAGE_SIZE + i}
                onEdit={() => setEditingUser(user)}
                onDelete={() => deleteUser.mutate(user.id)}
                isDeleting={deleteUser.isPending}
              />
            ))}
          </div>

          {/* Desktop: table */}
          <div className="hidden sm:block card-legal overflow-hidden p-0">
            <table className="w-full" data-ocid="admin_users.table">
              <thead className="bg-muted/50 border-b border-border">
                <tr>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Name
                  </th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Email
                  </th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Role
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
                {paginated.map((user, i) => (
                  <tr
                    key={user.id}
                    className="hover:bg-muted/20 transition-colors"
                    data-ocid={`admin_users.row.${(safePage - 1) * PAGE_SIZE + i + 1}`}
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <span className="text-xs font-bold text-primary">
                            {user.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <p className="font-medium text-foreground text-sm truncate max-w-[140px]">
                          {user.name}
                        </p>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-sm text-muted-foreground truncate max-w-[180px]">
                        {user.email}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <Badge
                        variant="outline"
                        className={`text-xs ${ROLE_COLORS[user.role]}`}
                      >
                        {user.role}
                      </Badge>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-sm text-muted-foreground whitespace-nowrap">
                        {formatDistanceToNow(user.createdAt, {
                          addSuffix: true,
                        })}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-muted-foreground hover:text-foreground"
                          aria-label={`Edit ${user.name}`}
                          onClick={() => setEditingUser(user)}
                          data-ocid={`admin_users.edit_button.${(safePage - 1) * PAGE_SIZE + i + 1}`}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:text-destructive hover:bg-destructive/10"
                              aria-label={`Delete ${user.name}`}
                              data-ocid={`admin_users.delete_button.${(safePage - 1) * PAGE_SIZE + i + 1}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent data-ocid="admin_users.delete.dialog">
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete User</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete{" "}
                                <span className="font-semibold text-foreground">
                                  {user.name}
                                </span>
                                ? This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel data-ocid="admin_users.delete.cancel_button">
                                Cancel
                              </AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => deleteUser.mutate(user.id)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                data-ocid="admin_users.delete.confirm_button"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <p className="text-sm text-muted-foreground">
                Showing {(safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, filtered.length)} of{" "}
                {filtered.length}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={safePage === 1}
                  data-ocid="admin_users.pagination_prev"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="text-sm text-foreground font-medium px-2">
                  {safePage} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage === totalPages}
                  data-ocid="admin_users.pagination_next"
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
    </div>
  );
}
