import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { Textarea } from "@/components/ui/textarea";
import {
  type CaseFilingLink,
  apiAddCaseFilingLink,
  apiDeleteCaseFilingLink,
  apiGetCaseFilingLinks,
  apiUpdateCaseFilingLink,
} from "@/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  ExternalLink,
  Info,
  Link2,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useRealtimeTable } from "../../hooks/use-realtime";

const CASE_TYPES = [
  "Civil Case",
  "Criminal Case",
  "Family Case",
  "Property Dispute",
  "Cyber Crime",
  "Consumer Complaint",
  "Employment Issue",
  "Traffic Violation",
  "Other",
];

const CASE_TYPE_BADGE: Record<string, string> = {
  "Civil Case": "bg-primary/10 text-primary border-primary/20",
  "Criminal Case": "bg-destructive/10 text-destructive border-destructive/20",
  "Family Case": "bg-purple-500/10 text-purple-700 border-purple-500/20",
  "Property Dispute": "bg-green-500/10 text-green-700 border-green-500/20",
  "Cyber Crime": "bg-orange-500/10 text-orange-700 border-orange-500/20",
  "Consumer Complaint": "bg-yellow-500/10 text-yellow-700 border-yellow-500/20",
  "Employment Issue": "bg-accent/10 text-accent border-accent/20",
  "Traffic Violation": "bg-pink-500/10 text-pink-700 border-pink-500/20",
  Other: "bg-muted text-muted-foreground border-border",
};

type FormState = Omit<CaseFilingLink, "id">;
const emptyForm: FormState = {
  caseType: "",
  title: "",
  url: "",
  description: "",
};

function isValidUrl(val: string) {
  try {
    const u = new URL(val);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

function truncateDomain(url: string): string {
  try {
    const u = new URL(url);
    return `${u.hostname}/...`;
  } catch {
    return url;
  }
}

const HELPER_MESSAGE =
  "Add a verified case filing link that helps users directly access official legal or government portals. Ensure the link is accurate, secure, and relevant to the selected case type.";

export default function CaseFilingLinksPage() {
  const qc = useQueryClient();

  const {
    data: links = [],
    isLoading,
    refetch,
  } = useQuery<CaseFilingLink[]>({
    queryKey: ["case-filing-links"],
    queryFn: apiGetCaseFilingLinks,
  });

  // Real-time subscription
  useRealtimeTable("case_filing_links", () => {
    void refetch();
  });

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<CaseFilingLink | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<CaseFilingLink | null>(null);
  const [errors, setErrors] = useState<
    Partial<Record<keyof FormState, string>>
  >({});
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    if (editTarget) {
      const { id: _id, ...rest } = editTarget;
      setForm(rest);
    } else {
      setForm(emptyForm);
    }
    setErrors({});
    setSaveError("");
  }, [editTarget]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return links;
    return links.filter(
      (l) =>
        l.title.toLowerCase().includes(q) ||
        l.caseType.toLowerCase().includes(q) ||
        l.description.toLowerCase().includes(q),
    );
  }, [links, search]);

  const validate = (): boolean => {
    const e: Partial<Record<keyof FormState, string>> = {};
    if (!form.caseType) e.caseType = "Case type is required";
    if (!form.title.trim()) e.title = "Title is required";
    if (!form.url.trim()) {
      e.url = "URL is required";
    } else if (!isValidUrl(form.url)) {
      e.url = "Please enter a valid URL starting with http:// or https://";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const addMutation = useMutation({
    mutationFn: (data: Omit<CaseFilingLink, "id">) =>
      apiAddCaseFilingLink(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["case-filing-links"] });
      toast.success("Link added");
      setModalOpen(false);
    },
    onError: () => setSaveError("Failed to save. Please try again."),
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: { id: string; data: Partial<Omit<CaseFilingLink, "id">> }) =>
      apiUpdateCaseFilingLink(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["case-filing-links"] });
      toast.success("Link updated");
      setModalOpen(false);
      setEditTarget(null);
    },
    onError: () => setSaveError("Failed to save. Please try again."),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiDeleteCaseFilingLink(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["case-filing-links"] });
      toast.success("Link deleted");
      setDeleteTarget(null);
    },
    onError: () => toast.error("Failed to delete link"),
  });

  const handleSubmit = () => {
    setSaveError("");
    if (!validate()) return;
    if (editTarget) {
      updateMutation.mutate({ id: editTarget.id, data: form });
    } else {
      addMutation.mutate(form);
    }
  };

  const isPending = addMutation.isPending || updateMutation.isPending;

  const openAdd = () => {
    setEditTarget(null);
    setForm(emptyForm);
    setErrors({});
    setSaveError("");
    setModalOpen(true);
  };

  return (
    <div
      className="p-4 md:p-6 space-y-6 max-w-6xl mx-auto overflow-x-hidden"
      data-ocid="case_links.page"
    >
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1
            className="font-display font-bold text-foreground flex items-center gap-2"
            style={{ fontSize: "clamp(1.375rem, 3vw + 0.25rem, 1.875rem)" }}
          >
            <Link2 className="w-6 h-6 text-accent" />
            Case Filing Links
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage official legal portal links for case filing
          </p>
        </div>
        <Button
          className="btn-legal-primary min-h-[44px] shrink-0"
          onClick={openAdd}
          data-ocid="case_links.open_modal_button"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Link
        </Button>
      </div>

      {/* Helper Message Banner */}
      <div
        className="flex gap-3 items-start p-4 rounded-lg bg-accent/5 border-l-4 border-accent border border-accent/20"
        data-ocid="case_links.section"
      >
        <Info className="w-5 h-5 text-accent shrink-0 mt-0.5" />
        <p className="text-sm text-foreground/80 leading-relaxed">
          {HELPER_MESSAGE}
        </p>
      </div>

      {/* Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <div className="relative w-full sm:max-w-[400px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Search by case type, title, or keyword..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-legal pl-9 pr-9 min-h-[44px]"
            style={{ fontSize: "16px" }}
            data-ocid="case_links.search_input"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors min-w-[24px] min-h-[24px] flex items-center justify-center"
              aria-label="Clear search"
              data-ocid="case_links.toggle"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <div className="flex gap-2 shrink-0">
          <Badge variant="secondary" className="px-3 py-1 text-sm rounded-full">
            {links.length} total
          </Badge>
          {search && (
            <Badge
              variant="outline"
              className="px-3 py-1 text-sm rounded-full border-accent/40 text-accent"
            >
              {filtered.length} matching
            </Badge>
          )}
        </div>
      </div>

      {/* Links Table / List */}
      <Card className="rounded-2xl border border-border overflow-hidden">
        {isLoading ? (
          <div
            className="flex items-center justify-center py-16 text-muted-foreground"
            data-ocid="case_links.loading_state"
          >
            Loading links…
          </div>
        ) : filtered.length === 0 ? (
          <CardContent className="p-0">
            <div
              className="flex flex-col items-center justify-center py-16 gap-3 px-4"
              data-ocid="case_links.empty_state"
            >
              <AlertCircle className="w-10 h-10 text-muted-foreground/40" />
              <p className="text-muted-foreground text-sm text-center">
                {search
                  ? `No matching links found for "${search}".`
                  : "No case filing links added yet."}
              </p>
              {search ? (
                <Button
                  variant="outline"
                  size="sm"
                  className="min-h-[44px]"
                  onClick={() => setSearch("")}
                  data-ocid="case_links.secondary_button"
                >
                  <X className="w-4 h-4 mr-1" />
                  Clear search
                </Button>
              ) : (
                <Button
                  size="sm"
                  className="btn-legal-primary min-h-[44px]"
                  onClick={openAdd}
                  data-ocid="case_links.add_button"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Link
                </Button>
              )}
            </div>
          </CardContent>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-primary text-primary-foreground">
                    <th className="px-5 py-3 text-left font-semibold whitespace-nowrap">
                      Case Type
                    </th>
                    <th className="px-5 py-3 text-left font-semibold">Title</th>
                    <th className="px-5 py-3 text-left font-semibold">URL</th>
                    <th className="px-5 py-3 text-left font-semibold">
                      Description
                    </th>
                    <th className="px-5 py-3 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((link, i) => (
                    <tr
                      key={link.id}
                      className={i % 2 === 0 ? "bg-background" : "bg-muted/20"}
                      data-ocid={`case_links.row.${i + 1}`}
                    >
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${CASE_TYPE_BADGE[link.caseType] ?? CASE_TYPE_BADGE.Other}`}
                        >
                          {link.caseType}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-medium text-foreground max-w-[160px]">
                        <span className="line-clamp-1">{link.title}</span>
                      </td>
                      <td className="px-5 py-3.5 max-w-[180px]">
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={link.url}
                          className="flex items-center gap-1 text-accent hover:underline truncate"
                          data-ocid={`case_links.link.${i + 1}`}
                        >
                          <ExternalLink className="w-3 h-3 shrink-0" />
                          <span className="truncate">
                            {truncateDomain(link.url)}
                          </span>
                        </a>
                      </td>
                      <td className="px-5 py-3.5 text-muted-foreground max-w-[220px]">
                        <span className="line-clamp-2 text-xs">
                          {link.description || "—"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="min-h-[44px] px-3"
                            onClick={() => {
                              setEditTarget(link);
                              setModalOpen(true);
                            }}
                            aria-label={`Edit ${link.title}`}
                            data-ocid={`case_links.edit_button.${i + 1}`}
                          >
                            <Pencil className="w-3.5 h-3.5 mr-1" />
                            Edit
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="min-h-[44px] px-3 text-destructive hover:bg-destructive/10 border-destructive/30"
                            onClick={() => setDeleteTarget(link)}
                            aria-label={`Delete ${link.title}`}
                            data-ocid={`case_links.delete_button.${i + 1}`}
                          >
                            <Trash2 className="w-3.5 h-3.5 mr-1" />
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile card stack */}
            <div className="md:hidden divide-y divide-border">
              {filtered.map((link, i) => (
                <div
                  key={link.id}
                  className="p-4 space-y-3"
                  data-ocid={`case_links.item.${i + 1}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${CASE_TYPE_BADGE[link.caseType] ?? CASE_TYPE_BADGE.Other}`}
                      >
                        {link.caseType}
                      </span>
                      <h3 className="text-sm font-semibold text-foreground">
                        {link.title}
                      </h3>
                    </div>
                  </div>
                  <div className="space-y-1.5 text-xs text-muted-foreground">
                    <div className="flex gap-2">
                      <span className="font-medium text-foreground/70 shrink-0 w-24">
                        URL
                      </span>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={link.url}
                        className="text-accent hover:underline flex items-center gap-1 truncate"
                      >
                        <ExternalLink className="w-3 h-3 shrink-0" />
                        <span className="truncate">
                          {truncateDomain(link.url)}
                        </span>
                      </a>
                    </div>
                    {link.description && (
                      <div className="flex gap-2">
                        <span className="font-medium text-foreground/70 shrink-0 w-24">
                          Description
                        </span>
                        <span className="line-clamp-2">{link.description}</span>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2 pt-1">
                    <Button
                      variant="outline"
                      size="sm"
                      className="min-h-[44px] flex-1 text-xs"
                      onClick={() => {
                        setEditTarget(link);
                        setModalOpen(true);
                      }}
                      aria-label={`Edit ${link.title}`}
                      data-ocid={`case_links.edit_button.${i + 1}`}
                    >
                      <Pencil className="w-3.5 h-3.5 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="min-h-[44px] flex-1 text-xs text-destructive hover:bg-destructive/10 border-destructive/30"
                      onClick={() => setDeleteTarget(link)}
                      aria-label={`Delete ${link.title}`}
                      data-ocid={`case_links.delete_button.${i + 1}`}
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-1" />
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </Card>

      {/* Add / Edit Modal */}
      <Dialog
        open={modalOpen}
        onOpenChange={(open) => {
          setModalOpen(open);
          if (!open) setEditTarget(null);
        }}
      >
        <DialogContent
          className="sm:max-w-lg w-[calc(100vw-2rem)] mx-4 max-h-[90vh] overflow-y-auto"
          data-ocid="case_links.dialog"
        >
          <DialogHeader>
            <DialogTitle>
              {editTarget ? "Edit Case Filing Link" : "Add Case Filing Link"}
            </DialogTitle>
          </DialogHeader>

          {/* Helper note in modal */}
          <div className="flex gap-2 items-start p-3 rounded-lg bg-muted/50 border border-border text-xs text-muted-foreground">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-accent" />
            {HELPER_MESSAGE}
          </div>

          <div className="space-y-4 py-1">
            {/* Case Type */}
            <div className="space-y-1.5">
              <Label htmlFor="link-casetype">
                Case Type <span className="text-destructive">*</span>
              </Label>
              <Select
                value={form.caseType}
                onValueChange={(v) => {
                  setForm({ ...form, caseType: v });
                  if (errors.caseType)
                    setErrors({ ...errors, caseType: undefined });
                }}
              >
                <SelectTrigger
                  id="link-casetype"
                  className="input-legal min-h-[44px]"
                  data-ocid="case_links.select"
                >
                  <SelectValue placeholder="Select case type" />
                </SelectTrigger>
                <SelectContent>
                  {CASE_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.caseType && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="case_links.field_error"
                >
                  {errors.caseType}
                </p>
              )}
            </div>

            {/* Title */}
            <div className="space-y-1.5">
              <Label htmlFor="link-title">
                Title <span className="text-destructive">*</span>
              </Label>
              <Input
                id="link-title"
                placeholder="e.g. Delhi High Court Case Filing"
                value={form.title}
                onChange={(e) => {
                  setForm({ ...form, title: e.target.value });
                  if (errors.title) setErrors({ ...errors, title: undefined });
                }}
                className="input-legal min-h-[44px]"
                style={{ fontSize: "16px" }}
                data-ocid="case_links.input"
              />
              {errors.title && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="case_links.field_error"
                >
                  {errors.title}
                </p>
              )}
            </div>

            {/* URL */}
            <div className="space-y-1.5">
              <Label htmlFor="link-url">
                URL <span className="text-destructive">*</span>
              </Label>
              <Input
                id="link-url"
                type="url"
                placeholder="https://..."
                value={form.url}
                onChange={(e) => {
                  setForm({ ...form, url: e.target.value });
                  if (errors.url) setErrors({ ...errors, url: undefined });
                }}
                className="input-legal min-h-[44px] font-mono text-sm"
                style={{ fontSize: "16px" }}
                data-ocid="case_links.url_input"
              />
              {errors.url && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="case_links.field_error"
                >
                  {errors.url}
                </p>
              )}
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <Label htmlFor="link-desc">
                Description{" "}
                <span className="text-muted-foreground font-normal">
                  (optional)
                </span>
              </Label>
              <Textarea
                id="link-desc"
                placeholder="Brief description of this portal..."
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className="input-legal min-h-[88px] resize-none"
                style={{ fontSize: "16px" }}
                data-ocid="case_links.textarea"
              />
            </div>
          </div>

          {saveError && (
            <p
              className="text-xs text-destructive flex items-center gap-1"
              data-ocid="case_links.error_state"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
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
              data-ocid="case_links.cancel_button"
            >
              Cancel
            </Button>
            <Button
              className="btn-legal-primary min-h-[44px] flex-1 sm:flex-none"
              onClick={handleSubmit}
              disabled={isPending}
              data-ocid="case_links.submit_button"
            >
              {isPending ? "Saving…" : "Save Link"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent
          className="sm:max-w-sm w-[calc(100vw-2rem)] mx-4"
          data-ocid="case_links.dialog"
        >
          <DialogHeader>
            <DialogTitle>Delete Link</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground py-2">
            Are you sure you want to delete{" "}
            <strong className="text-foreground">"{deleteTarget?.title}"</strong>
            ? This action cannot be undone.
          </p>
          <DialogFooter className="gap-2 flex-col sm:flex-row">
            <Button
              variant="outline"
              className="min-h-[44px] flex-1 sm:flex-none"
              onClick={() => setDeleteTarget(null)}
              data-ocid="case_links.cancel_button"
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
              data-ocid="case_links.confirm_button"
            >
              {deleteMutation.isPending ? "Deleting…" : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
