/**
 * AdminCaseInfoPage — CRUD management for case information categories.
 * Matches the existing admin page style (HelplineManagementPage pattern).
 */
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
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  BookOpen,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useRealtimeTable } from "../../hooks/use-realtime";
import {
  apiAddCaseInfo,
  apiDeleteCaseInfo,
  apiGetCaseInfoList,
  apiUpdateCaseInfo,
} from "../../lib/api";

// ─── Types ────────────────────────────────────────────────────────────────────

interface CaseInfo {
  id: string;
  category: string;
  definition: string;
  legalSections: string;
  solutions: string;
  steps: string;
  requiredDocs: string;
}

type FormState = Omit<CaseInfo, "id">;

const EMPTY_FORM: FormState = {
  category: "",
  definition: "",
  legalSections: "",
  solutions: "",
  steps: "",
  requiredDocs: "",
};

// ─── API helpers ──────────────────────────────────────────────────────────────

async function fetchCaseInfoList(): Promise<CaseInfo[]> {
  const list = await apiGetCaseInfoList();
  return list.map((c) => ({
    id: String(c.id),
    category: c.category,
    definition: c.definition,
    legalSections: c.legalSections,
    solutions: c.solutions,
    steps: c.steps,
    requiredDocs: c.requiredDocs,
  }));
}

async function addCaseInfo(form: FormState): Promise<CaseInfo> {
  const result = await apiAddCaseInfo("", form);
  if ("err" in result) throw new Error(result.err);
  const c = result.ok;
  return {
    id: String(c.id),
    category: c.category,
    definition: c.definition,
    legalSections: c.legalSections,
    solutions: c.solutions,
    steps: c.steps,
    requiredDocs: c.requiredDocs,
  };
}

async function updateCaseInfo(
  id: string,
  form: Partial<FormState>,
): Promise<CaseInfo> {
  const result = await apiUpdateCaseInfo("", Number(id), form);
  if ("err" in result) throw new Error(result.err);
  const c = result.ok;
  return {
    id: String(c.id),
    category: c.category,
    definition: c.definition,
    legalSections: c.legalSections,
    solutions: c.solutions,
    steps: c.steps,
    requiredDocs: c.requiredDocs,
  };
}

async function deleteCaseInfo(id: string): Promise<boolean> {
  const result = await apiDeleteCaseInfo("", Number(id));
  if ("err" in result) throw new Error(result.err);
  return true;
}

// ─── Form field component ─────────────────────────────────────────────────────

function FormField({
  id,
  label,
  required,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>
        {label} {required && <span className="text-destructive">*</span>}
      </Label>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      {children}
      {error && (
        <p
          className="text-xs text-destructive"
          data-ocid="case_info.field_error"
        >
          {error}
        </p>
      )}
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function AdminCaseInfoPage() {
  const qc = useQueryClient();

  const {
    data: caseInfoList = [],
    isLoading,
    isError,
    refetch,
  } = useQuery<CaseInfo[]>({
    queryKey: ["admin-case-info"],
    queryFn: fetchCaseInfoList,
  });

  // Real-time subscription
  useRealtimeTable("case_info", () => {
    void refetch();
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<CaseInfo | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<CaseInfo | null>(null);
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
      setForm(EMPTY_FORM);
    }
    setErrors({});
    setSaveError(null);
  }, [editTarget]);

  const filtered = caseInfoList.filter((c) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      c.category.toLowerCase().includes(q) ||
      c.definition.toLowerCase().includes(q)
    );
  });

  function validate(): boolean {
    const e: Partial<Record<keyof FormState, string>> = {};
    if (!form.category.trim()) e.category = "Category name is required";
    if (!form.definition.trim()) e.definition = "Definition is required";
    if (!form.legalSections.trim())
      e.legalSections = "Legal sections are required";
    if (!form.solutions.trim()) e.solutions = "Solutions are required";
    if (!form.steps.trim()) e.steps = "Steps are required";
    if (!form.requiredDocs.trim())
      e.requiredDocs = "Required documents are required";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  const addMutation = useMutation({
    mutationFn: addCaseInfo,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-case-info"] });
      qc.invalidateQueries({ queryKey: ["case-info-list"] });
      toast.success("Case information added successfully");
      setModalOpen(false);
    },
    onError: () => setSaveError("Failed to save. Please try again."),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<FormState> }) =>
      updateCaseInfo(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-case-info"] });
      qc.invalidateQueries({ queryKey: ["case-info-list"] });
      toast.success("Case information updated");
      setModalOpen(false);
      setEditTarget(null);
    },
    onError: () => setSaveError("Failed to update. Please try again."),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteCaseInfo(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-case-info"] });
      qc.invalidateQueries({ queryKey: ["case-info-list"] });
      toast.success("Entry deleted");
      setDeleteTarget(null);
    },
    onError: () => toast.error("Failed to delete entry"),
  });

  function handleSubmit() {
    setSaveError(null);
    if (!validate()) return;
    if (editTarget) {
      updateMutation.mutate({ id: editTarget.id, data: form });
    } else {
      addMutation.mutate(form);
    }
  }

  function openAdd() {
    setEditTarget(null);
    setModalOpen(true);
  }

  function openEdit(c: CaseInfo) {
    setEditTarget(c);
    setModalOpen(true);
  }

  const isSaving = addMutation.isPending || updateMutation.isPending;

  return (
    <div
      className="p-4 md:p-6 space-y-6 overflow-x-hidden"
      data-ocid="admin_case_info.page"
    >
      {/* ── Page header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1
            className="font-display font-bold text-foreground flex items-center gap-2"
            style={{ fontSize: "clamp(1.375rem, 3vw + 0.25rem, 1.875rem)" }}
          >
            <BookOpen className="w-6 h-6 text-accent" aria-hidden="true" />
            Case Information
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage legal case categories and guidance shown to users
          </p>
        </div>
        <Button
          className="btn-legal-primary min-h-[44px] shrink-0"
          onClick={openAdd}
          data-ocid="admin_case_info.open_modal_button"
        >
          <Plus className="w-4 h-4 mr-2" aria-hidden="true" />
          Add Category
        </Button>
      </div>

      {/* ── Stats row ── */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {[
          {
            label: "Total Categories",
            value: caseInfoList.length,
            icon: "📚",
            bg: "bg-muted/30",
          },
          {
            label: "Active Guides",
            value: caseInfoList.length,
            icon: "✅",
            bg: "bg-accent/5",
          },
          {
            label: "Search Results",
            value: search ? filtered.length : caseInfoList.length,
            icon: "🔍",
            bg: "bg-primary/5",
          },
        ].map((s, i) => (
          <div
            key={s.label}
            className={`card-legal p-4 ${s.bg}`}
            data-ocid={`admin_case_info.stat.${i + 1}`}
          >
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold truncate">
                {s.label}
              </p>
              <span className="text-base shrink-0 ml-1">{s.icon}</span>
            </div>
            <p
              className="font-display font-black text-foreground"
              style={{ fontSize: "clamp(1.5rem, 3.5vw, 2rem)" }}
            >
              {s.value}
            </p>
          </div>
        ))}
      </div>

      {/* ── Table card ── */}
      <Card className="rounded-2xl border border-border overflow-hidden">
        <CardHeader className="px-4 md:px-6 py-4 border-b border-border bg-muted/30">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <CardTitle className="text-base flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-accent" aria-hidden="true" />
              Case Categories
              <Badge variant="secondary" className="text-xs">
                {caseInfoList.length}
              </Badge>
            </CardTitle>
            <div className="relative w-full sm:w-64">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none"
                aria-hidden="true"
              />
              <Input
                placeholder="Search categories…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 min-h-[44px] input-legal"
                style={{ fontSize: "16px" }}
                data-ocid="admin_case_info.search_input"
              />
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {isLoading ? (
            <div
              className="p-4 space-y-3"
              data-ocid="admin_case_info.loading_state"
            >
              {(["s1", "s2", "s3", "s4"] as const).map((k) => (
                <Skeleton key={k} className="h-16 w-full rounded-xl" />
              ))}
            </div>
          ) : isError ? (
            <div
              className="flex flex-col items-center justify-center py-16 gap-3 text-center"
              data-ocid="admin_case_info.error_state"
            >
              <AlertCircle
                className="w-10 h-10 text-destructive/50"
                aria-hidden="true"
              />
              <p className="text-muted-foreground text-sm">
                Failed to load case information.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="min-h-[44px]"
                onClick={() => void refetch()}
              >
                Retry
              </Button>
            </div>
          ) : caseInfoList.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center py-16 gap-3 text-center"
              data-ocid="admin_case_info.empty_state"
            >
              <BookOpen
                className="w-12 h-12 text-muted-foreground/40"
                aria-hidden="true"
              />
              <p className="font-semibold text-foreground">
                No case categories yet
              </p>
              <p className="text-sm text-muted-foreground">
                Add a category to start building legal guides for users.
              </p>
              <Button
                className="btn-legal-primary min-h-[44px]"
                onClick={openAdd}
                data-ocid="admin_case_info.add_button"
              >
                <Plus className="w-4 h-4 mr-1" aria-hidden="true" />
                Add First Category
              </Button>
            </div>
          ) : filtered.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center py-12 gap-2 text-center"
              data-ocid="admin_case_info.empty_state"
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
            <div className="divide-y divide-border">
              {filtered.map((info, i) => (
                <div
                  key={info.id}
                  className={cn(
                    "p-4 md:p-5 flex flex-col sm:flex-row sm:items-start gap-3 transition-colors",
                    i % 2 !== 0 ? "bg-muted/20" : "bg-background",
                    "hover:bg-muted/30",
                  )}
                  data-ocid={`admin_case_info.item.${i + 1}`}
                >
                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="font-semibold text-foreground text-sm">
                        {info.category}
                      </span>
                      <Badge variant="outline" className="text-xs bg-muted/40">
                        Case Guide
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                      {info.definition}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {[
                        info.legalSections && "Legal Sections",
                        info.solutions && "Solutions",
                        info.steps && "Filing Steps",
                        info.requiredDocs && "Documents",
                      ]
                        .filter(Boolean)
                        .map((tag) => (
                          <Badge
                            key={tag as string}
                            variant="secondary"
                            className="text-[10px] py-0"
                          >
                            {tag}
                          </Badge>
                        ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="min-h-[44px] min-w-[44px] hover:bg-primary/10 hover:text-primary"
                      onClick={() => openEdit(info)}
                      aria-label={`Edit ${info.category}`}
                      data-ocid={`admin_case_info.edit_button.${i + 1}`}
                    >
                      <Pencil className="w-4 h-4" aria-hidden="true" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="min-h-[44px] min-w-[44px] hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => setDeleteTarget(info)}
                      aria-label={`Delete ${info.category}`}
                      data-ocid={`admin_case_info.delete_button.${i + 1}`}
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* ── Add / Edit modal ── */}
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
          className="sm:max-w-[560px] w-[calc(100vw-2rem)] mx-4 max-h-[90vh] overflow-y-auto"
          data-ocid="admin_case_info.dialog"
        >
          <DialogHeader>
            <DialogTitle>
              {editTarget ? "Edit Case Category" : "Add Case Category"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <FormField
              id="ci-category"
              label="Category Name"
              required
              error={errors.category}
            >
              <Input
                id="ci-category"
                placeholder="e.g. Cybercrime, Family Disputes"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={cn(
                  "input-legal min-h-[44px]",
                  errors.category && "border-destructive",
                )}
                style={{ fontSize: "16px" }}
                data-ocid="admin_case_info.category_input"
              />
            </FormField>

            <FormField
              id="ci-definition"
              label="Definition"
              required
              error={errors.definition}
              hint="Explain what this type of case is and when it applies."
            >
              <Textarea
                id="ci-definition"
                placeholder="What is this type of case? When does it apply?"
                value={form.definition}
                onChange={(e) =>
                  setForm({ ...form, definition: e.target.value })
                }
                className={cn(
                  "input-legal min-h-[80px] resize-y",
                  errors.definition && "border-destructive",
                )}
                style={{ fontSize: "16px" }}
                data-ocid="admin_case_info.definition_input"
              />
            </FormField>

            <FormField
              id="ci-legal"
              label="Applicable Legal Sections"
              required
              error={errors.legalSections}
              hint="Separate entries with a new line or comma."
            >
              <Textarea
                id="ci-legal"
                placeholder="e.g. IPC Section 420, IT Act Section 66C"
                value={form.legalSections}
                onChange={(e) =>
                  setForm({ ...form, legalSections: e.target.value })
                }
                className={cn(
                  "input-legal min-h-[80px] resize-y",
                  errors.legalSections && "border-destructive",
                )}
                style={{ fontSize: "16px" }}
                data-ocid="admin_case_info.legal_sections_input"
              />
            </FormField>

            <FormField
              id="ci-solutions"
              label="Solutions / Actions to Take"
              required
              error={errors.solutions}
              hint="What should the victim do? Separate with new lines."
            >
              <Textarea
                id="ci-solutions"
                placeholder="e.g. Collect evidence, Contact cybercrime helpline"
                value={form.solutions}
                onChange={(e) =>
                  setForm({ ...form, solutions: e.target.value })
                }
                className={cn(
                  "input-legal min-h-[80px] resize-y",
                  errors.solutions && "border-destructive",
                )}
                style={{ fontSize: "16px" }}
                data-ocid="admin_case_info.solutions_input"
              />
            </FormField>

            <FormField
              id="ci-steps"
              label="Steps to File Complaint"
              required
              error={errors.steps}
              hint="List steps in order, separated by new lines."
            >
              <Textarea
                id="ci-steps"
                placeholder="1. Visit nearest police station&#10;2. Submit written complaint&#10;3. Obtain FIR copy"
                value={form.steps}
                onChange={(e) => setForm({ ...form, steps: e.target.value })}
                className={cn(
                  "input-legal min-h-[90px] resize-y",
                  errors.steps && "border-destructive",
                )}
                style={{ fontSize: "16px" }}
                data-ocid="admin_case_info.steps_input"
              />
            </FormField>

            <FormField
              id="ci-docs"
              label="Required Documents"
              required
              error={errors.requiredDocs}
              hint="Separate documents with a new line or comma."
            >
              <Textarea
                id="ci-docs"
                placeholder="e.g. Aadhar card, FIR copy, Bank statements"
                value={form.requiredDocs}
                onChange={(e) =>
                  setForm({ ...form, requiredDocs: e.target.value })
                }
                className={cn(
                  "input-legal min-h-[70px] resize-y",
                  errors.requiredDocs && "border-destructive",
                )}
                style={{ fontSize: "16px" }}
                data-ocid="admin_case_info.docs_input"
              />
            </FormField>
          </div>

          {saveError && (
            <p
              className="text-sm text-destructive bg-destructive/10 rounded-md px-3 py-2"
              data-ocid="admin_case_info.error_state"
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
              data-ocid="admin_case_info.cancel_button"
            >
              Cancel
            </Button>
            <Button
              className="btn-legal-primary min-h-[44px] flex-1 sm:flex-none"
              onClick={handleSubmit}
              disabled={isSaving}
              data-ocid="admin_case_info.submit_button"
            >
              {isSaving
                ? "Saving…"
                : editTarget
                  ? "Save Changes"
                  : "Add Category"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Delete confirmation ── */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent
          className="sm:max-w-sm w-[calc(100vw-2rem)] mx-4"
          data-ocid="admin_case_info.dialog"
        >
          <DialogHeader>
            <DialogTitle>Delete Case Category</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground py-2">
            Are you sure you want to delete{" "}
            <strong className="text-foreground">
              &quot;{deleteTarget?.category}&quot;
            </strong>
            ? This will remove the legal guide from the user-facing section.
          </p>
          <DialogFooter className="gap-2 flex-col sm:flex-row">
            <Button
              variant="outline"
              className="min-h-[44px] flex-1 sm:flex-none"
              onClick={() => setDeleteTarget(null)}
              data-ocid="admin_case_info.cancel_button"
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
              data-ocid="admin_case_info.confirm_button"
            >
              {deleteMutation.isPending ? "Deleting…" : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
