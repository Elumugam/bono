import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  type Helpline,
  apiAddHelpline,
  apiDeleteHelpline,
  apiGetHelplines,
  apiUpdateHelpline,
} from "@/lib/api";
import { cn } from "@/lib/utils";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Phone, Plus, Search, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useRealtimeTable } from "../../hooks/use-realtime";

const CATEGORIES = [
  "Legal Aid",
  "Emergency",
  "Women Helpline",
  "Child Helpline",
  "Senior Citizen",
  "Mental Health",
  "Police",
  "Fire",
  "Ambulance",
  "Cyber Crime",
  "Medical",
  "Other",
];

const PHONE_REGEX = /^\+?[\d\s\-()]{3,20}$/;

type FormState = Omit<Helpline, "id">;
const emptyForm: FormState = {
  name: "",
  phoneNumber: "",
  category: "",
  status: "Active",
};

const CATEGORY_ICON: Record<string, string> = {
  "Legal Aid": "⚖️",
  Emergency: "🚨",
  "Women Helpline": "👩",
  "Child Helpline": "👶",
  "Senior Citizen": "👴",
  "Mental Health": "🧠",
  Police: "👮",
  Fire: "🔥",
  Ambulance: "🚑",
  "Cyber Crime": "💻",
  Medical: "🏥",
  Other: "📞",
};

export default function HelplineManagementPage() {
  const qc = useQueryClient();

  const {
    data: helplines = [],
    isLoading,
    refetch,
  } = useQuery<Helpline[]>({
    queryKey: ["helplines"],
    queryFn: apiGetHelplines,
  });

  // Real-time subscription for instant helpline updates
  useRealtimeTable("helplines", () => {
    void refetch();
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Helpline | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<Helpline | null>(null);
  const [errors, setErrors] = useState<
    Partial<Record<keyof FormState, string>>
  >({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (editTarget) {
      const { id: _id, ...rest } = editTarget;
      setForm(rest);
    } else {
      setForm(emptyForm);
    }
    setErrors({});
    setSaveError(null);
  }, [editTarget]);

  const filtered = helplines.filter((h) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      h.name.toLowerCase().includes(q) || h.category.toLowerCase().includes(q)
    );
  });

  const validate = () => {
    const e: Partial<Record<keyof FormState, string>> = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.phoneNumber.trim()) {
      e.phoneNumber = "Phone number is required";
    } else if (!PHONE_REGEX.test(form.phoneNumber.trim())) {
      e.phoneNumber = "Enter a valid phone number (digits, spaces, + allowed)";
    }
    if (!form.category) e.category = "Category is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const addMutation = useMutation({
    mutationFn: (data: Omit<Helpline, "id">) => apiAddHelpline(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["helplines"] });
      toast.success("Helpline added successfully");
      setModalOpen(false);
    },
    onError: () => setSaveError("Failed to save helpline. Please try again."),
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: { id: string; data: Partial<Omit<Helpline, "id">> }) =>
      apiUpdateHelpline(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["helplines"] });
      toast.success("Helpline updated");
      setModalOpen(false);
      setEditTarget(null);
    },
    onError: () => setSaveError("Failed to save helpline. Please try again."),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiDeleteHelpline(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["helplines"] });
      toast.success("Helpline deleted");
      setDeleteTarget(null);
    },
    onError: () => toast.error("Failed to delete helpline"),
  });

  const handleSubmit = () => {
    setSaveError(null);
    if (!validate()) return;
    if (editTarget) {
      updateMutation.mutate({ id: editTarget.id, data: form });
    } else {
      addMutation.mutate(form);
    }
  };

  const openAdd = () => {
    setEditTarget(null);
    setModalOpen(true);
  };

  const openEdit = (h: Helpline) => {
    setEditTarget(h);
    setModalOpen(true);
  };

  const isPending = addMutation.isPending || updateMutation.isPending;

  return (
    <div
      className="p-4 md:p-6 space-y-6 overflow-x-hidden"
      data-ocid="helpline.page"
    >
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1
            className="font-display font-bold text-foreground flex items-center gap-2"
            style={{ fontSize: "clamp(1.375rem, 3vw + 0.25rem, 1.875rem)" }}
          >
            <Phone className="w-6 h-6 text-accent" aria-hidden="true" />
            Helpline Management
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage emergency and legal aid helpline numbers displayed to users
          </p>
        </div>
        <Button
          className="btn-legal-primary min-h-[44px] shrink-0"
          onClick={openAdd}
          data-ocid="helpline.open_modal_button"
        >
          <Plus className="w-4 h-4 mr-2" aria-hidden="true" />
          Add Helpline
        </Button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          {
            label: "Total",
            value: helplines.length,
            cls: "text-foreground",
            bg: "bg-muted/30",
            icon: "📋",
          },
          {
            label: "Active",
            value: helplines.filter((h) => h.status === "Active").length,
            cls: "text-accent",
            bg: "bg-accent/5",
            icon: "✅",
          },
          {
            label: "Inactive",
            value: helplines.filter((h) => h.status === "Inactive").length,
            cls: "text-destructive",
            bg: "bg-destructive/5",
            icon: "⚠️",
          },
          {
            label: "Categories",
            value: new Set(helplines.map((h) => h.category)).size,
            cls: "text-primary",
            bg: "bg-primary/5",
            icon: "🏷️",
          },
        ].map((stat, i) => (
          <div
            key={stat.label}
            className={`card-legal p-4 ${stat.bg}`}
            data-ocid={`helpline.summary.item.${i + 1}`}
          >
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">
                {stat.label}
              </p>
              <span className="text-base">{stat.icon}</span>
            </div>
            <p
              className={cn("font-display font-black mt-1", stat.cls)}
              style={{ fontSize: "clamp(1.5rem, 3.5vw, 2rem)" }}
            >
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Table Card */}
      <Card className="rounded-2xl border border-border overflow-hidden">
        <CardHeader className="px-4 md:px-6 py-4 border-b border-border bg-muted/30">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Phone className="w-4 h-4 text-accent" aria-hidden="true" />
              Helpline Directory
            </CardTitle>
            <div className="relative w-full sm:w-64">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none"
                aria-hidden="true"
              />
              <Input
                placeholder="Search by name or category…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 min-h-[44px] input-legal"
                style={{ fontSize: "16px" }}
                data-ocid="helpline.search_input"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div
              className="flex items-center justify-center py-16 text-muted-foreground"
              data-ocid="helpline.loading_state"
            >
              Loading helplines…
            </div>
          ) : helplines.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center py-16 gap-3"
              data-ocid="helpline.empty_state"
            >
              <Phone
                className="w-10 h-10 text-muted-foreground/40"
                aria-hidden="true"
              />
              <p className="text-muted-foreground text-sm font-medium">
                No helplines added yet.
              </p>
              <Button
                className="btn-legal-primary min-h-[44px]"
                onClick={openAdd}
                data-ocid="helpline.add_button"
              >
                <Plus className="w-4 h-4 mr-1" aria-hidden="true" />
                Add First Helpline
              </Button>
            </div>
          ) : filtered.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center py-12 gap-2"
              data-ocid="helpline.empty_state"
            >
              <Search
                className="w-8 h-8 text-muted-foreground/40"
                aria-hidden="true"
              />
              <p className="text-muted-foreground text-sm">
                No results for &quot;{search}&quot;
              </p>
              <Button
                variant="ghost"
                size="sm"
                className="text-xs text-muted-foreground"
                onClick={() => setSearch("")}
              >
                Clear search
              </Button>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-primary hover:bg-primary">
                      <TableHead className="font-semibold text-primary-foreground w-12">
                        #
                      </TableHead>
                      <TableHead className="font-semibold text-primary-foreground">
                        Name
                      </TableHead>
                      <TableHead className="font-semibold text-primary-foreground">
                        Phone Number
                      </TableHead>
                      <TableHead className="font-semibold text-primary-foreground">
                        Category
                      </TableHead>
                      <TableHead className="font-semibold text-primary-foreground">
                        Status
                      </TableHead>
                      <TableHead className="font-semibold text-primary-foreground text-right">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((h, i) => (
                      <TableRow
                        key={h.id}
                        className={cn(
                          "transition-colors",
                          i % 2 === 0
                            ? "bg-background hover:bg-muted/30"
                            : "bg-muted/20 hover:bg-muted/40",
                        )}
                        data-ocid={`helpline.item.${i + 1}`}
                      >
                        <TableCell className="text-muted-foreground text-sm">
                          {i + 1}
                        </TableCell>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            <span>{CATEGORY_ICON[h.category] ?? "📞"}</span>
                            {h.name}
                          </div>
                        </TableCell>
                        <TableCell>
                          <a
                            href={`tel:${h.phoneNumber}`}
                            className="text-accent hover:underline font-mono font-semibold"
                          >
                            {h.phoneNumber}
                          </a>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="text-xs">
                            {h.category}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={cn(
                              "text-xs",
                              h.status === "Active"
                                ? "bg-accent/15 text-accent border-accent/30"
                                : "bg-muted text-muted-foreground",
                            )}
                            variant="outline"
                          >
                            {h.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="min-h-[44px] min-w-[44px] hover:bg-primary/10 hover:text-primary"
                              onClick={() => openEdit(h)}
                              data-ocid={`helpline.edit_button.${i + 1}`}
                              aria-label={`Edit ${h.name}`}
                            >
                              <Pencil className="w-4 h-4" aria-hidden="true" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="min-h-[44px] min-w-[44px] hover:bg-destructive/10 hover:text-destructive"
                              onClick={() => setDeleteTarget(h)}
                              data-ocid={`helpline.delete_button.${i + 1}`}
                              aria-label={`Delete ${h.name}`}
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile cards */}
              <div className="md:hidden divide-y divide-border">
                {filtered.map((h, i) => (
                  <div
                    key={h.id}
                    className={cn(
                      "p-4 flex flex-col gap-2",
                      i % 2 !== 0 && "bg-muted/20",
                    )}
                    data-ocid={`helpline.item.${i + 1}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-base">
                            {CATEGORY_ICON[h.category] ?? "📞"}
                          </span>
                          <p className="font-semibold text-foreground truncate">
                            {h.name}
                          </p>
                        </div>
                        <a
                          href={`tel:${h.phoneNumber}`}
                          className="text-accent font-mono text-sm font-semibold hover:underline"
                        >
                          {h.phoneNumber}
                        </a>
                      </div>
                      <Badge
                        className={cn(
                          "text-xs shrink-0",
                          h.status === "Active"
                            ? "bg-accent/15 text-accent border-accent/30"
                            : "bg-muted text-muted-foreground",
                        )}
                        variant="outline"
                      >
                        {h.status}
                      </Badge>
                    </div>
                    <Badge variant="secondary" className="text-xs w-fit">
                      {h.category}
                    </Badge>
                    <div className="flex gap-2 mt-1">
                      <Button
                        variant="outline"
                        size="sm"
                        className="min-h-[44px] flex-1 text-xs"
                        onClick={() => openEdit(h)}
                        data-ocid={`helpline.edit_button.${i + 1}`}
                        aria-label={`Edit ${h.name}`}
                      >
                        <Pencil className="w-3 h-3 mr-1" aria-hidden="true" />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="min-h-[44px] flex-1 text-xs text-destructive hover:bg-destructive/10 border-destructive/30"
                        onClick={() => setDeleteTarget(h)}
                        data-ocid={`helpline.delete_button.${i + 1}`}
                        aria-label={`Delete ${h.name}`}
                      >
                        <Trash2 className="w-3 h-3 mr-1" aria-hidden="true" />
                        Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Add / Edit Modal */}
      <Dialog
        open={modalOpen}
        onOpenChange={(open) => {
          setModalOpen(open);
          if (!open) {
            setEditTarget(null);
            setErrors({});
            setSaveError(null);
          }
        }}
      >
        <DialogContent
          className="sm:max-w-[480px] w-[calc(100vw-2rem)] mx-4 max-h-[90vh] overflow-y-auto"
          data-ocid="helpline.dialog"
        >
          <DialogHeader>
            <DialogTitle>
              {editTarget ? "Edit Helpline" : "Add Helpline"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {/* Name */}
            <div className="space-y-1.5">
              <Label htmlFor="helpline-name">
                Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="helpline-name"
                placeholder="e.g. National Legal Aid Helpline"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={cn(
                  "input-legal min-h-[44px]",
                  errors.name && "border-destructive",
                )}
                style={{ fontSize: "16px" }}
                data-ocid="helpline.input"
                aria-describedby={errors.name ? "name-error" : undefined}
              />
              {errors.name && (
                <p
                  id="name-error"
                  className="text-xs text-destructive"
                  data-ocid="helpline.field_error"
                >
                  {errors.name}
                </p>
              )}
            </div>

            {/* Phone */}
            <div className="space-y-1.5">
              <Label htmlFor="helpline-phone">
                Phone Number <span className="text-destructive">*</span>
              </Label>
              <Input
                id="helpline-phone"
                placeholder="e.g. 15100 or +91-1800-XXX-XXXX"
                value={form.phoneNumber}
                onChange={(e) =>
                  setForm({ ...form, phoneNumber: e.target.value })
                }
                className={cn(
                  "input-legal min-h-[44px] font-mono",
                  errors.phoneNumber && "border-destructive",
                )}
                style={{ fontSize: "16px" }}
                inputMode="tel"
                maxLength={20}
                data-ocid="helpline.phone_input"
                aria-describedby={
                  errors.phoneNumber ? "phone-error" : undefined
                }
              />
              {errors.phoneNumber && (
                <p
                  id="phone-error"
                  className="text-xs text-destructive"
                  data-ocid="helpline.field_error"
                >
                  {errors.phoneNumber}
                </p>
              )}
            </div>

            {/* Category */}
            <div className="space-y-1.5">
              <Label htmlFor="helpline-category">
                Category <span className="text-destructive">*</span>
              </Label>
              <Select
                value={form.category}
                onValueChange={(v) => setForm({ ...form, category: v })}
              >
                <SelectTrigger
                  id="helpline-category"
                  className={cn(
                    "input-legal min-h-[44px]",
                    errors.category && "border-destructive",
                  )}
                  data-ocid="helpline.select"
                >
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      <span className="flex items-center gap-2">
                        <span>{CATEGORY_ICON[c] ?? "📞"}</span>
                        {c}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.category && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="helpline.field_error"
                >
                  {errors.category}
                </p>
              )}
            </div>

            {/* Status toggle */}
            <div className="flex items-center justify-between rounded-lg border border-border px-4 py-3 min-h-[52px]">
              <Label
                htmlFor="helpline-status"
                className="cursor-pointer select-none"
              >
                Status:{" "}
                <span
                  className={
                    form.status === "Active"
                      ? "text-accent font-semibold"
                      : "text-muted-foreground"
                  }
                >
                  {form.status}
                </span>
              </Label>
              <Switch
                id="helpline-status"
                checked={form.status === "Active"}
                onCheckedChange={(checked) =>
                  setForm({ ...form, status: checked ? "Active" : "Inactive" })
                }
                data-ocid="helpline.switch"
              />
            </div>
          </div>

          {saveError && (
            <p
              className="text-sm text-destructive bg-destructive/10 rounded-md px-3 py-2"
              data-ocid="helpline.error_state"
            >
              {saveError}
            </p>
          )}

          <DialogFooter className="gap-2 flex-col sm:flex-row">
            <Button
              variant="outline"
              className="min-h-[44px] flex-1 sm:flex-none"
              onClick={() => {
                setModalOpen(false);
                setEditTarget(null);
              }}
              data-ocid="helpline.cancel_button"
            >
              Cancel
            </Button>
            <Button
              className="btn-legal-primary min-h-[44px] flex-1 sm:flex-none"
              onClick={handleSubmit}
              disabled={isPending}
              data-ocid="helpline.submit_button"
            >
              {isPending
                ? "Saving…"
                : editTarget
                  ? "Save Changes"
                  : "Add Helpline"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent
          className="sm:max-w-sm w-[calc(100vw-2rem)] mx-4"
          data-ocid="helpline.dialog"
        >
          <DialogHeader>
            <DialogTitle>Delete Helpline</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground py-2">
            Are you sure you want to delete{" "}
            <strong className="text-foreground">
              &quot;{deleteTarget?.name}&quot;
            </strong>
            ? This cannot be undone.
          </p>
          <DialogFooter className="gap-2 flex-col sm:flex-row">
            <Button
              variant="outline"
              className="min-h-[44px] flex-1 sm:flex-none"
              onClick={() => setDeleteTarget(null)}
              data-ocid="helpline.cancel_button"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              className="min-h-[44px] flex-1 sm:flex-none"
              onClick={() =>
                deleteTarget && deleteMutation.mutate(deleteTarget.id)
              }
              disabled={deleteMutation.isPending}
              data-ocid="helpline.confirm_button"
            >
              {deleteMutation.isPending ? "Deleting…" : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
