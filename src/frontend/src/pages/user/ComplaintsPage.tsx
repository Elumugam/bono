import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileText,
  MessageSquare,
  Plus,
  X,
} from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Spinner } from "../../components/ui/Spinner";
import { useAuth } from "../../hooks/use-auth";
import { useRealtimeTable } from "../../hooks/use-realtime";
import { apiGetComplaints, apiSubmitComplaint } from "../../lib/api";
import type { ComplaintStatus } from "../../types";

const COMPLAINT_CATEGORIES = [
  "Service Issue",
  "Lawyer Issue",
  "Case Issue",
  "Technical Issue",
  "Other",
] as const;

type ComplaintCategory = (typeof COMPLAINT_CATEGORIES)[number];

const STATUS_CONFIG: Record<
  ComplaintStatus,
  { label: string; cls: string; icon: React.ElementType; dotCls: string }
> = {
  Open: {
    label: "Pending",
    cls: "bg-yellow-500/15 text-yellow-700 border-yellow-500/30",
    icon: Clock,
    dotCls: "bg-yellow-500",
  },
  Pending: {
    label: "Pending",
    cls: "bg-yellow-500/15 text-yellow-700 border-yellow-500/30",
    icon: Clock,
    dotCls: "bg-yellow-500",
  },
  Resolved: {
    label: "Resolved",
    cls: "bg-green-500/15 text-green-700 border-green-500/30",
    icon: CheckCircle2,
    dotCls: "bg-green-500",
  },
  Closed: {
    label: "Closed",
    cls: "bg-muted text-muted-foreground border-border",
    icon: AlertCircle,
    dotCls: "bg-muted-foreground",
  },
};

interface ComplaintForm {
  subject: string;
  category: ComplaintCategory;
  description: string;
  referenceId?: string;
}

export default function UserComplaintsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);

  const {
    data: complaints = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["complaints"],
    queryFn: apiGetComplaints,
    refetchInterval: 30000,
  });

  const myComplaints = complaints.filter((c) => c.userId === user?.id);

  // Real-time subscription to track complaint status changes
  useRealtimeTable("complaints", () => {
    void refetch();
  });

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<ComplaintForm>({
    defaultValues: { category: "Service Issue" },
  });

  const descValue = watch("description") ?? "";
  const MIN_DESC = 20;

  const submit = useMutation({
    mutationFn: (data: ComplaintForm) => {
      const fullSubject = data.referenceId
        ? `[${data.category}] ${data.subject} (Ref: ${data.referenceId})`
        : `[${data.category}] ${data.subject}`;
      return apiSubmitComplaint(
        user?.id ?? "",
        user?.name ?? "",
        fullSubject,
        data.description,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["complaints"] });
      toast.success("Complaint submitted successfully.");
      reset({ category: "Service Issue" });
      setShowForm(false);
    },
    onError: () => toast.error("Failed to submit complaint. Please try again."),
  });

  const openCount = myComplaints.filter((c) => c.status === "Open").length;
  const resolvedCount = myComplaints.filter(
    (c) => c.status === "Resolved",
  ).length;

  return (
    <div
      className="min-h-screen bg-background"
      data-ocid="user_complaints.page"
    >
      {/* Header Band */}
      <div className="bg-card border-b border-border px-4 sm:px-6 py-5 sm:py-6">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center flex-shrink-0">
                <MessageSquare className="w-5 h-5 text-accent" />
              </div>
              <div>
                <h1
                  className="font-display font-bold text-foreground"
                  style={{ fontSize: "clamp(1.2rem, 4vw, 1.5rem)" }}
                >
                  Complaints
                </h1>
                <p className="text-muted-foreground text-xs sm:text-sm mt-0.5">
                  Submit and track your complaints
                </p>
              </div>
            </div>
            {!showForm && (
              <Button
                className="btn-user-primary gap-2 min-h-[44px]"
                onClick={() => setShowForm(true)}
                data-ocid="user_complaints.new.open_modal_button"
              >
                <Plus className="w-4 h-4" />
                New Complaint
              </Button>
            )}
          </div>

          {/* Stats Row — 3 equal columns, responsive */}
          {myComplaints.length > 0 && (
            <div className="grid grid-cols-3 gap-2 sm:gap-3 mt-4">
              {[
                {
                  label: "Total",
                  value: myComplaints.length,
                  cls: "text-foreground",
                  bg: "bg-muted/50",
                },
                {
                  label: "Pending",
                  value: openCount,
                  cls: "text-yellow-700",
                  bg: "bg-yellow-500/5",
                },
                {
                  label: "Resolved",
                  value: resolvedCount,
                  cls: "text-green-700",
                  bg: "bg-green-500/5",
                },
              ].map((s) => (
                <div
                  key={s.label}
                  className={`rounded-xl p-2.5 sm:p-3 text-center ${s.bg} border border-border`}
                >
                  <p
                    className={`font-display font-bold ${s.cls}`}
                    style={{ fontSize: "clamp(1.2rem, 4vw, 1.5rem)" }}
                  >
                    {s.value}
                  </p>
                  <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5">
                    {s.label}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="px-4 sm:px-6 py-5 max-w-3xl mx-auto space-y-4">
        {/* Inline Complaint Form */}
        {showForm && (
          <Card
            className="border-accent/30 rounded-xl shadow-elevated animate-fade-in-up"
            data-ocid="user_complaints.form.dialog"
          >
            <CardHeader className="pb-3 border-b border-border px-4 sm:px-6">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm sm:text-base font-semibold font-display flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-accent" />
                  Submit a Complaint
                </CardTitle>
                <button
                  type="button"
                  onClick={() => {
                    reset({ category: "Service Issue" });
                    setShowForm(false);
                  }}
                  className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
                  aria-label="Close form"
                  data-ocid="user_complaints.close_button"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </CardHeader>
            <CardContent className="pt-4 px-4 sm:px-6">
              <form
                onSubmit={handleSubmit((d) => submit.mutate(d))}
                className="space-y-4"
                data-ocid="user_complaints.form"
                noValidate
              >
                {/* Category */}
                <div className="space-y-1.5">
                  <Label
                    htmlFor="complaint-category"
                    className="text-legal text-sm"
                  >
                    Category <span className="text-destructive">*</span>
                  </Label>
                  <select
                    id="complaint-category"
                    className={`input-legal w-full min-h-[44px] ${errors.category ? "border-destructive" : ""}`}
                    data-ocid="user_complaints.category.select"
                    {...register("category", {
                      required: "Please select a category",
                    })}
                  >
                    {COMPLAINT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  {errors.category && (
                    <p
                      className="text-xs text-destructive"
                      data-ocid="user_complaints.category.field_error"
                    >
                      {errors.category.message}
                    </p>
                  )}
                </div>

                {/* Subject */}
                <div className="space-y-1.5">
                  <Label
                    htmlFor="complaint-subject"
                    className="text-legal text-sm"
                  >
                    Subject <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="complaint-subject"
                    placeholder="Brief subject of your complaint"
                    className={`input-legal min-h-[44px] ${errors.subject ? "border-destructive focus-visible:ring-destructive/30" : ""}`}
                    data-ocid="user_complaints.subject.input"
                    {...register("subject", {
                      required: "Subject is required",
                      minLength: {
                        value: 5,
                        message: "Subject must be at least 5 characters",
                      },
                    })}
                  />
                  {errors.subject && (
                    <p
                      className="text-xs text-destructive"
                      data-ocid="user_complaints.subject.field_error"
                    >
                      {errors.subject.message}
                    </p>
                  )}
                </div>

                {/* Reference Case ID */}
                <div className="space-y-1.5">
                  <Label htmlFor="complaint-ref" className="text-legal text-sm">
                    Reference Case ID{" "}
                    <span className="text-muted-foreground text-xs font-normal">
                      (optional)
                    </span>
                  </Label>
                  <Input
                    id="complaint-ref"
                    placeholder="e.g. CASE-1234 (if related to a specific case)"
                    className="input-legal min-h-[44px]"
                    data-ocid="user_complaints.reference_id.input"
                    {...register("referenceId")}
                  />
                </div>

                {/* Description */}
                <div className="space-y-1.5">
                  <Label
                    htmlFor="complaint-desc"
                    className="text-legal text-sm"
                  >
                    Description <span className="text-destructive">*</span>
                  </Label>
                  <Textarea
                    id="complaint-desc"
                    rows={4}
                    placeholder="Describe your complaint in detail. Include relevant dates, parties involved, and what outcome you are seeking..."
                    className={`input-legal resize-none ${errors.description ? "border-destructive focus-visible:ring-destructive/30" : ""}`}
                    data-ocid="user_complaints.description.textarea"
                    {...register("description", {
                      required: "Description is required",
                      minLength: {
                        value: MIN_DESC,
                        message: `Please provide at least ${MIN_DESC} characters of detail`,
                      },
                    })}
                  />
                  <div className="flex items-center justify-between">
                    {errors.description ? (
                      <p
                        className="text-xs text-destructive"
                        data-ocid="user_complaints.description.field_error"
                      >
                        {errors.description.message}
                      </p>
                    ) : (
                      <span />
                    )}
                    <span
                      className={`text-xs tabular-nums ${descValue.length >= MIN_DESC ? "text-green-600" : "text-muted-foreground"}`}
                    >
                      {descValue.length} / {MIN_DESC} min
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <Button
                    type="submit"
                    disabled={submit.isPending}
                    className="btn-user-primary w-full sm:flex-1 min-h-[44px]"
                    data-ocid="user_complaints.submit_button"
                  >
                    {submit.isPending ? (
                      <span className="flex items-center gap-2">
                        <Spinner size="sm" /> Submitting...
                      </span>
                    ) : (
                      "Submit Complaint"
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      reset({ category: "Service Issue" });
                      setShowForm(false);
                    }}
                    className="min-h-[44px] w-full sm:w-auto"
                    data-ocid="user_complaints.cancel_button"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Complaints List */}
        <Card className="border-border rounded-xl">
          <CardHeader className="pb-3 border-b border-border px-4 sm:px-6">
            <CardTitle className="text-sm sm:text-base font-semibold flex items-center justify-between">
              <span>My Complaints</span>
              {myComplaints.length > 0 && (
                <Badge className="bg-muted text-muted-foreground border-border text-xs">
                  {myComplaints.length}
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4 px-4 sm:px-6">
            {isLoading ? (
              <div
                className="space-y-3"
                data-ocid="user_complaints.loading_state"
              >
                {[1, 2].map((i) => (
                  <div
                    key={i}
                    className="p-4 border border-border rounded-xl space-y-2"
                  >
                    <Skeleton className="h-5 w-2/3" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-3 w-1/4" />
                  </div>
                ))}
              </div>
            ) : myComplaints.length === 0 ? (
              <div
                className="py-10 sm:py-12 flex flex-col items-center text-center"
                data-ocid="user_complaints.empty_state"
              >
                <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mb-4">
                  <FileText className="w-7 h-7 text-muted-foreground/40" />
                </div>
                <p className="font-semibold text-foreground mb-1 text-base sm:text-lg">
                  No complaints yet
                </p>
                <p className="text-xs sm:text-sm text-muted-foreground mb-5 max-w-xs">
                  If you have an issue with a service, lawyer, or case outcome,
                  submit a complaint and our team will review it.
                </p>
                <Button
                  type="button"
                  size="sm"
                  className="btn-user-primary min-h-[44px]"
                  onClick={() => setShowForm(true)}
                  data-ocid="user_complaints.empty_state.new_button"
                >
                  Submit First Complaint
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {myComplaints.map((c, i) => {
                  const cfg = STATUS_CONFIG[c.status];
                  return (
                    <div
                      key={c.id}
                      className="user-layout-card rounded-xl"
                      data-ocid={`user_complaints.item.${i + 1}`}
                    >
                      <div className="flex items-start justify-between gap-2 sm:gap-3">
                        <div className="flex items-start gap-2.5 flex-1 min-w-0">
                          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-accent/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <cfg.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-accent" />
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-semibold text-foreground text-xs sm:text-sm break-words">
                              {c.subject}
                            </h3>
                            <p className="text-xs sm:text-sm text-muted-foreground mt-1 line-clamp-2">
                              {c.description}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1.5">
                              {formatDistanceToNow(c.createdAt, {
                                addSuffix: true,
                              })}
                            </p>
                          </div>
                        </div>
                        <Badge
                          variant="outline"
                          className={`text-[10px] sm:text-xs flex-shrink-0 flex items-center gap-1 ${cfg.cls}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${cfg.dotCls}`}
                          />
                          {cfg.label}
                        </Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
