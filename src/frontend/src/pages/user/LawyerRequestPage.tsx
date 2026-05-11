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
  ArrowRight,
  CheckCircle2,
  Clock,
  Info,
  Plus,
  Scale,
  User,
  UserPlus,
  X,
} from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Spinner } from "../../components/ui/Spinner";
import { useAuth } from "../../hooks/use-auth";
import { useRealtimeTable } from "../../hooks/use-realtime";
import { apiCreateLawyerRequest, apiGetLawyerRequests } from "../../lib/api";

const STATUS_CONFIG = {
  Pending: {
    label: "Pending",
    cls: "bg-yellow-500/15 text-yellow-700 border-yellow-500/30",
    dot: "bg-yellow-500",
    icon: Clock,
  },
  Approved: {
    label: "Approved",
    cls: "bg-green-500/15 text-green-700 border-green-500/30",
    dot: "bg-green-500",
    icon: CheckCircle2,
  },
  Rejected: {
    label: "Rejected",
    cls: "bg-destructive/15 text-destructive border-destructive/30",
    dot: "bg-destructive",
    icon: X,
  },
};

const SPECIALIZATIONS = [
  "Family",
  "Criminal",
  "Civil",
  "Property Dispute",
  "Cyber Crime",
  "Employment",
  "Consumer",
] as const;

const HOW_IT_WORKS = [
  {
    step: "1",
    title: "Submit Request",
    desc: "Fill in your case details and preferred lawyer specialization",
  },
  {
    step: "2",
    title: "Admin Reviews",
    desc: "Our team reviews your request and assigns a qualified lawyer",
  },
  {
    step: "3",
    title: "Lawyer Contacts You",
    desc: "Your assigned lawyer reaches out for in-person legal assistance",
  },
];

interface RequestForm {
  fullName: string;
  caseDetails: string;
  specialization: string;
  reason: string;
}

export default function LawyerRequestPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);

  const {
    data: requests = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["lawyer-requests"],
    queryFn: apiGetLawyerRequests,
    refetchInterval: 30000,
  });

  const myRequests = requests.filter((r) => r.userId === user?.id);
  const hasPending = myRequests.some((r) => r.status === "Pending");

  // Real-time subscription for lawyer request status updates
  useRealtimeTable("lawyer_requests", () => {
    void refetch();
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RequestForm>({
    defaultValues: {
      fullName: user?.name ?? "",
      specialization: "Civil",
    },
  });

  const submit = useMutation({
    mutationFn: (data: RequestForm) => {
      const details = `[${data.specialization}] ${data.caseDetails}\n\nReason: ${data.reason}`;
      return apiCreateLawyerRequest(user?.id ?? "", data.fullName, details, "");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lawyer-requests"] });
      toast.success(
        "Request submitted! An admin will assign a qualified lawyer to your case.",
      );
      reset({ fullName: user?.name ?? "", specialization: "Civil" });
      setShowForm(false);
    },
    onError: () => toast.error("Failed to submit request. Please try again."),
  });

  return (
    <div className="min-h-screen bg-background" data-ocid="lawyer_request.page">
      {/* Header Band */}
      <div className="bg-card border-b border-border px-4 sm:px-6 py-5 sm:py-6">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center flex-shrink-0">
                <Scale className="w-5 h-5 text-accent" />
              </div>
              <div>
                <h1
                  className="font-display font-bold text-foreground"
                  style={{ fontSize: "clamp(1.2rem, 4vw, 1.5rem)" }}
                >
                  Request a Lawyer
                </h1>
                <p className="text-muted-foreground text-xs sm:text-sm mt-0.5">
                  Request direct lawyer assistance for offline legal matters
                </p>
              </div>
            </div>
            {hasPending ? (
              <div
                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-yellow-500/10 border border-yellow-500/30 text-yellow-700 text-xs sm:text-sm"
                data-ocid="lawyer_request.pending_notice"
              >
                <Clock className="w-4 h-4 flex-shrink-0" />
                <span>Pending request</span>
              </div>
            ) : (
              <Button
                type="button"
                onClick={() => setShowForm(!showForm)}
                className={
                  showForm
                    ? "btn-legal-secondary gap-2 min-h-[44px]"
                    : "btn-user-primary gap-2 min-h-[44px]"
                }
                data-ocid="lawyer_request.new.button"
              >
                {showForm ? (
                  <>
                    <X className="w-4 h-4" />
                    Cancel
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    New Request
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="px-4 sm:px-6 py-5 max-w-3xl mx-auto space-y-4">
        {/* Pending banner */}
        {hasPending && (
          <Card className="border-yellow-500/30 bg-yellow-500/5 rounded-xl">
            <CardContent className="p-3 sm:p-4 flex items-start gap-3">
              <Info className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs sm:text-sm font-semibold text-foreground">
                  Request Under Review
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  You already have a pending lawyer request. You can submit a
                  new one once the current request is resolved by the admin.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* How it works — grid-cols-1 on mobile, 3-col on sm+ */}
        {!showForm && myRequests.length === 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {HOW_IT_WORKS.map((item, idx) => (
              <div
                key={item.step}
                className="relative user-layout-card text-center animate-fade-in-up rounded-xl"
                style={{ animationDelay: `${idx * 0.1}s` }}
              >
                <div className="w-10 h-10 rounded-full bg-accent text-accent-foreground text-sm font-bold flex items-center justify-center mx-auto mb-3">
                  {item.step}
                </div>
                <h3 className="font-semibold text-foreground text-sm mb-1">
                  {item.title}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {item.desc}
                </p>
                {idx < HOW_IT_WORKS.length - 1 && (
                  <ArrowRight className="hidden sm:block absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40 z-10" />
                )}
              </div>
            ))}
          </div>
        )}

        {/* Request Form */}
        {showForm && !hasPending && (
          <Card className="border-accent/30 bg-accent/5 rounded-xl shadow-elevated animate-fade-in-up">
            <CardHeader className="pb-3 border-b border-border px-4 sm:px-6">
              <CardTitle className="text-sm sm:text-base font-semibold flex items-center gap-2">
                <UserPlus className="w-4 h-4 sm:w-5 sm:h-5 text-accent" />
                Request Lawyer Assistance
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 px-4 sm:px-6">
              <form
                onSubmit={handleSubmit((d) => submit.mutate(d))}
                className="space-y-4"
                data-ocid="lawyer_request.form"
                noValidate
              >
                {/* Full Name */}
                <div className="space-y-1.5">
                  <Label htmlFor="req-name" className="text-legal text-sm">
                    Full Name <span className="text-destructive">*</span>
                  </Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    <Input
                      id="req-name"
                      type="text"
                      placeholder="Your full name"
                      className={`input-legal pl-9 min-h-[44px] w-full ${errors.fullName ? "border-destructive focus-visible:ring-destructive/30" : ""}`}
                      data-ocid="lawyer_request.name.input"
                      {...register("fullName", {
                        required: "Full name is required",
                        minLength: {
                          value: 2,
                          message: "Name must be at least 2 characters",
                        },
                      })}
                    />
                  </div>
                  {errors.fullName && (
                    <p
                      className="text-xs text-destructive"
                      data-ocid="lawyer_request.name.field_error"
                    >
                      {errors.fullName.message}
                    </p>
                  )}
                </div>

                {/* Specialization */}
                <div className="space-y-1.5">
                  <Label
                    htmlFor="req-specialization"
                    className="text-legal text-sm"
                  >
                    Preferred Specialization{" "}
                    <span className="text-destructive">*</span>
                  </Label>
                  <div className="relative">
                    <Scale className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    <select
                      id="req-specialization"
                      className={`input-legal pl-9 w-full min-h-[44px] ${errors.specialization ? "border-destructive" : ""}`}
                      data-ocid="lawyer_request.specialization.select"
                      {...register("specialization", {
                        required: "Please select a specialization",
                      })}
                    >
                      {SPECIALIZATIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  {errors.specialization && (
                    <p
                      className="text-xs text-destructive"
                      data-ocid="lawyer_request.specialization.field_error"
                    >
                      {errors.specialization.message}
                    </p>
                  )}
                </div>

                {/* Case Details */}
                <div className="space-y-1.5">
                  <Label htmlFor="req-details" className="text-legal text-sm">
                    Case Details <span className="text-destructive">*</span>
                  </Label>
                  <Textarea
                    id="req-details"
                    rows={4}
                    placeholder="Describe your legal situation in detail. Include relevant dates, parties involved, and the nature of your case..."
                    className={`input-legal resize-none w-full ${errors.caseDetails ? "border-destructive focus-visible:ring-destructive/30" : ""}`}
                    data-ocid="lawyer_request.details.textarea"
                    {...register("caseDetails", {
                      required: "Case details are required",
                      minLength: {
                        value: 20,
                        message:
                          "Please provide more details (at least 20 characters)",
                      },
                    })}
                  />
                  {errors.caseDetails && (
                    <p
                      className="text-xs text-destructive"
                      data-ocid="lawyer_request.details.field_error"
                    >
                      {errors.caseDetails.message}
                    </p>
                  )}
                </div>

                {/* Reason */}
                <div className="space-y-1.5">
                  <Label htmlFor="req-reason" className="text-legal text-sm">
                    Reason for Request{" "}
                    <span className="text-destructive">*</span>
                  </Label>
                  <Textarea
                    id="req-reason"
                    rows={3}
                    placeholder="Why do you need a lawyer? E.g., I need help with a court hearing, contract review, or legal consultation..."
                    className={`input-legal resize-none w-full ${errors.reason ? "border-destructive focus-visible:ring-destructive/30" : ""}`}
                    data-ocid="lawyer_request.reason.textarea"
                    {...register("reason", {
                      required: "Reason is required",
                      minLength: {
                        value: 10,
                        message:
                          "Please provide more detail (at least 10 characters)",
                      },
                    })}
                  />
                  {errors.reason && (
                    <p
                      className="text-xs text-destructive"
                      data-ocid="lawyer_request.reason.field_error"
                    >
                      {errors.reason.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <Button
                    type="submit"
                    disabled={submit.isPending}
                    className="btn-user-primary w-full sm:flex-1 min-h-[44px]"
                    data-ocid="lawyer_request.submit_button"
                  >
                    {submit.isPending ? (
                      <span className="flex items-center gap-2">
                        <Spinner size="sm" /> Submitting…
                      </span>
                    ) : (
                      "Submit Request"
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      reset({
                        fullName: user?.name ?? "",
                        specialization: "Civil",
                      });
                      setShowForm(false);
                    }}
                    className="min-h-[44px] w-full sm:w-auto"
                    data-ocid="lawyer_request.cancel.button"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Requests History */}
        <Card className="border-border rounded-xl">
          <CardHeader className="pb-3 border-b border-border px-4 sm:px-6">
            <CardTitle className="text-sm sm:text-base font-semibold flex items-center justify-between">
              <span>Your Requests</span>
              {myRequests.length > 0 && (
                <Badge className="bg-muted text-muted-foreground border-border text-xs">
                  {myRequests.length}
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4 px-4 sm:px-6">
            {isLoading ? (
              <div
                className="space-y-3"
                data-ocid="lawyer_request.loading_state"
              >
                {[1, 2].map((i) => (
                  <div
                    key={i}
                    className="p-4 border border-border rounded-xl space-y-2"
                  >
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/4" />
                  </div>
                ))}
              </div>
            ) : myRequests.length === 0 ? (
              <div
                className="py-10 sm:py-12 flex flex-col items-center text-center"
                data-ocid="lawyer_request.empty_state"
              >
                <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center mb-4">
                  <UserPlus className="w-7 h-7 text-accent/50" />
                </div>
                <p className="font-semibold text-foreground mb-1 text-base sm:text-lg">
                  No requests yet
                </p>
                <p className="text-xs sm:text-sm text-muted-foreground mb-5 max-w-xs">
                  Submit a request to get in-person legal assistance from a
                  qualified lawyer
                </p>
                <Button
                  type="button"
                  size="sm"
                  className="btn-user-primary min-h-[44px]"
                  onClick={() => setShowForm(true)}
                  data-ocid="lawyer_request.empty_state.new_button"
                >
                  Submit First Request
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {myRequests.map((r, i) => {
                  const cfg = STATUS_CONFIG[r.status];
                  const Icon = cfg.icon;
                  return (
                    <div
                      key={r.id}
                      className="user-layout-card rounded-xl"
                      data-ocid={`lawyer_request.item.${i + 1}`}
                    >
                      <div className="flex items-start justify-between gap-2 sm:gap-3">
                        <div className="flex items-start gap-2.5 flex-1 min-w-0">
                          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-accent/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <Scale className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-accent" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs sm:text-sm text-foreground font-medium line-clamp-2 mb-1.5 break-words">
                              {r.caseDetails}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {formatDistanceToNow(r.createdAt, {
                                addSuffix: true,
                              })}
                            </p>
                            {r.status === "Approved" && (
                              <p className="text-xs text-green-600 mt-1.5 font-medium flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3" />A lawyer has
                                been assigned and will contact you
                              </p>
                            )}
                            {r.status === "Rejected" && (
                              <p className="text-xs text-destructive mt-1.5 flex items-center gap-1">
                                <AlertCircle className="w-3 h-3" />
                                Request was not approved. Please submit a new
                                request or file an online case.
                              </p>
                            )}
                          </div>
                        </div>
                        <Badge
                          variant="outline"
                          className={`text-[10px] sm:text-xs flex-shrink-0 flex items-center gap-1 ${cfg.cls}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`}
                          />
                          <Icon className="w-3 h-3" />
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
