import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
  CheckCircle2,
  FileText,
  Globe,
  HelpCircle,
  MapPin,
  Paperclip,
  Upload,
  User,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Spinner } from "../../components/ui/Spinner";
import { useAuth } from "../../hooks/use-auth";
import { apiCreateCase } from "../../lib/api";
import { useI18n } from "../../lib/i18n";
import type { CaseType } from "../../types";

interface FileCaseForm {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  title: string;
  description: string;
  category: string;
  offlineReason?: string;
}

const CATEGORIES = [
  { value: "Civil Case", label: "Civil Case" },
  { value: "Criminal Case", label: "Criminal Case" },
  { value: "Family Case", label: "Family Case" },
  { value: "Property Dispute", label: "Property Dispute" },
  { value: "Cyber Crime", label: "Cyber Crime" },
  { value: "Consumer Complaint", label: "Consumer Complaint" },
  { value: "Employment Issue", label: "Employment Issue" },
  { value: "Traffic Violation", label: "Traffic Violation" },
  { value: "Other", label: "Other" },
];

const MAX_FILE_SIZE = 10 * 1024 * 1024;

// Compact step indicator data
const STEPS = [
  { label: "Personal Info", shortLabel: "Personal", icon: User, num: "1" },
  { label: "Case Details", shortLabel: "Details", icon: FileText, num: "2" },
  { label: "Documents", shortLabel: "Docs", icon: Paperclip, num: "3" },
];

function FieldError({
  message,
  ocid,
}: {
  message: string | undefined;
  ocid: string;
}) {
  if (!message) return null;
  return (
    <p
      className="text-xs text-destructive flex items-center gap-1 mt-1"
      data-ocid={ocid}
    >
      <HelpCircle className="w-3 h-3 flex-shrink-0" />
      {message}
    </p>
  );
}

export default function FileCasePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { t, isTamil } = useI18n();
  const [activeTab, setActiveTab] = useState<CaseType>("Online");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Read pre-selected category from navigation state (set by chatbot action buttons)
  const preselectedCategory =
    typeof window !== "undefined" &&
    window.history.state &&
    typeof window.history.state === "object" &&
    "caseType" in window.history.state
      ? (window.history.state as Record<string, unknown>).caseType
      : undefined;

  useEffect(() => {
    document.title = "BONO - File a Case";
  }, []);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FileCaseForm>({
    defaultValues: {
      fullName: user?.name ?? "",
      phone: user?.phone ?? "",
      email: user?.email ?? "",
      category:
        typeof preselectedCategory === "string" ? preselectedCategory : "",
    },
  });

  const createCase = useMutation({
    mutationFn: async (data: FileCaseForm) => {
      const documentUrls = selectedFiles.map((f) => f.name);
      return apiCreateCase({
        title: data.title,
        description:
          activeTab === "Offline" && data.offlineReason
            ? `${data.description}\n\nReason for offline help: ${data.offlineReason}`
            : data.description,
        category: data.category,
        type: activeTab,
        userId: user?.id ?? "",
        phone: data.phone,
        address: data.address,
        documentUrls,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cases"] });
      toast.success(t("success.caseSubmitted"));
      reset();
      setSelectedFiles([]);
      navigate({ to: "/user/cases" });
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : t("error.generic")),
  });

  const addFiles = useCallback((files: FileList | null) => {
    if (!files) return;
    const valid: File[] = [];
    for (const f of Array.from(files)) {
      if (f.size > MAX_FILE_SIZE) {
        toast.error(`${f.name}: File too large (max 10MB)`);
        continue;
      }
      valid.push(f);
    }
    setSelectedFiles((prev) => [...prev, ...valid]);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragActive(false);
      addFiles(e.dataTransfer.files);
    },
    [addFiles],
  );

  const removeFile = (idx: number) =>
    setSelectedFiles((prev) => prev.filter((_, i) => i !== idx));

  return (
    <div className="min-h-screen bg-background" data-ocid="file_case.page">
      {/* Header Band */}
      <div className="bg-card border-b border-border px-4 sm:px-6 py-5 sm:py-6">
        <div className={`max-w-2xl mx-auto ${isTamil ? "text-tamil" : ""}`}>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center flex-shrink-0">
              <FileText className="w-5 h-5 text-accent" />
            </div>
            <div className="min-w-0">
              <h1
                className="font-display font-bold text-foreground leading-tight"
                style={{ fontSize: "clamp(1.2rem, 4vw, 1.5rem)" }}
              >
                {t("case.fileTitle")}
              </h1>
              <p className="text-muted-foreground text-xs sm:text-sm mt-0.5">
                {t("case.fileSubtitle")}
              </p>
            </div>
          </div>

          {/* Step Indicator — compact on mobile (numbers), full on sm+ */}
          <ol
            className="flex items-center gap-1 sm:gap-2 overflow-x-auto pb-1 list-none"
            aria-label="Form steps"
          >
            {STEPS.map((step, idx) => (
              <li
                key={step.label}
                className="flex items-center gap-1 sm:gap-2 flex-shrink-0"
              >
                <div className="flex items-center gap-1 sm:gap-1.5">
                  {/* Circle with number always visible */}
                  <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-bold text-accent">
                      {step.num}
                    </span>
                  </div>
                  {/* Full label on sm+, short on xs */}
                  <span className="text-xs font-medium text-muted-foreground hidden xs:block sm:hidden whitespace-nowrap">
                    {step.shortLabel}
                  </span>
                  <span className="text-xs font-medium text-muted-foreground hidden sm:block whitespace-nowrap">
                    {step.label}
                  </span>
                </div>
                {idx < STEPS.length - 1 && (
                  <div
                    className="w-4 sm:w-6 h-px bg-border flex-shrink-0"
                    aria-hidden="true"
                  />
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div
        className={`px-4 sm:px-6 py-5 sm:py-6 max-w-2xl mx-auto ${isTamil ? "text-tamil" : ""}`}
      >
        {/* Case Mode Toggle — full-width equal-split buttons */}
        <div
          className="flex gap-1 p-1 bg-muted rounded-xl mb-5"
          data-ocid="file_case.type.tabs"
        >
          {(["Online", "Offline"] as CaseType[]).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => {
                setActiveTab(type);
                reset({
                  fullName: user?.name ?? "",
                  phone: user?.phone ?? "",
                  email: user?.email ?? "",
                });
                setSelectedFiles([]);
              }}
              className={`flex-1 flex items-center justify-center gap-1.5 sm:gap-2 py-3 px-2 sm:px-4 rounded-lg text-xs sm:text-sm font-semibold transition-smooth min-h-[44px] ${
                activeTab === type
                  ? type === "Online"
                    ? "bg-accent text-accent-foreground shadow-sm"
                    : "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              data-ocid={`file_case.${type.toLowerCase()}_tab.tab`}
            >
              {type === "Online" ? (
                <Globe className="w-4 h-4 flex-shrink-0" />
              ) : (
                <MapPin className="w-4 h-4 flex-shrink-0" />
              )}
              <span>
                {type === "Online"
                  ? t("case.onlineCase")
                  : t("case.offlineCase")}
              </span>
            </button>
          ))}
        </div>

        {/* Mode info banner */}
        <div
          className={`flex items-start gap-3 p-3 sm:p-4 rounded-xl border mb-5 ${
            activeTab === "Online"
              ? "border-accent/30 bg-accent/5"
              : "border-primary/30 bg-primary/5"
          }`}
        >
          {activeTab === "Online" ? (
            <Globe className="w-4 h-4 sm:w-5 sm:h-5 text-accent mt-0.5 flex-shrink-0" />
          ) : (
            <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-primary mt-0.5 flex-shrink-0" />
          )}
          <div className="min-w-0">
            <p className="font-semibold text-foreground text-sm">
              {activeTab === "Online" ? "Online Filing" : "Offline Assistance"}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
              {activeTab === "Online"
                ? "Submit your case digitally. All communication, updates, and documents are handled through the platform."
                : "Request an in-person lawyer who will contact you directly. Ideal for complex legal matters requiring physical presence."}
            </p>
          </div>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit((d) => createCase.mutate(d))}
          className="space-y-4 sm:space-y-5"
          data-ocid="file_case.form"
          noValidate
        >
          {/* Section 1: Personal Info */}
          <Card className="border-border rounded-xl overflow-hidden">
            <div className="px-4 sm:px-5 py-3 bg-muted/40 border-b border-border flex items-center gap-2">
              <User className="w-4 h-4 text-accent flex-shrink-0" />
              <h3 className="text-sm font-semibold text-foreground">
                {t("case.personalInformation")}
              </h3>
            </div>
            <CardContent className="p-4 sm:p-5 space-y-4">
              {/* Full-width on mobile, 2-col on sm+ */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="fullName" className="text-legal text-sm">
                    {t("case.fullName")}{" "}
                    <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="fullName"
                    placeholder="e.g., Rahul Kumar"
                    className={`input-legal min-h-[44px] ${errors.fullName ? "border-destructive focus-visible:ring-destructive/30" : ""}`}
                    data-ocid="file_case.fullname.input"
                    {...register("fullName", {
                      required: t("error.requiredField"),
                      minLength: {
                        value: 3,
                        message: "Name must be at least 3 characters",
                      },
                    })}
                  />
                  <FieldError
                    message={errors.fullName?.message}
                    ocid="file_case.fullname.field_error"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="phone" className="text-legal text-sm">
                    {t("case.phoneNumber")}{" "}
                    <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="phone"
                    placeholder="+91 98765 43210"
                    className={`input-legal min-h-[44px] ${errors.phone ? "border-destructive focus-visible:ring-destructive/30" : ""}`}
                    data-ocid="file_case.phone.input"
                    {...register("phone", {
                      required: t("error.requiredField"),
                      validate: (v) => {
                        const digits = v.replace(/\D/g, "");
                        if (digits.length < 10)
                          return "Phone must have at least 10 digits";
                        return true;
                      },
                    })}
                  />
                  <FieldError
                    message={errors.phone?.message}
                    ocid="file_case.phone.field_error"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-legal text-sm">
                  {t("case.emailAddress")}{" "}
                  <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  className={`input-legal min-h-[44px] ${errors.email ? "border-destructive focus-visible:ring-destructive/30" : ""}`}
                  data-ocid="file_case.email.input"
                  {...register("email", {
                    required: t("error.requiredField"),
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: t("error.invalidEmail"),
                    },
                  })}
                />
                <FieldError
                  message={errors.email?.message}
                  ocid="file_case.email.field_error"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="address" className="text-legal text-sm">
                  {t("case.address")}{" "}
                  <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="address"
                  placeholder="123 Main St, Chennai, Tamil Nadu"
                  className={`input-legal min-h-[44px] ${errors.address ? "border-destructive focus-visible:ring-destructive/30" : ""}`}
                  data-ocid="file_case.address.input"
                  {...register("address", {
                    required: t("error.requiredField"),
                    minLength: {
                      value: 10,
                      message: "Please enter your full address (min 10 chars)",
                    },
                  })}
                />
                <FieldError
                  message={errors.address?.message}
                  ocid="file_case.address.field_error"
                />
              </div>
            </CardContent>
          </Card>

          {/* Section 2: Case Details */}
          <Card className="border-border rounded-xl overflow-hidden">
            <div className="px-4 sm:px-5 py-3 bg-muted/40 border-b border-border flex items-center gap-2">
              <FileText className="w-4 h-4 text-accent flex-shrink-0" />
              <h3 className="text-sm font-semibold text-foreground">
                {t("case.caseDetails")}
              </h3>
            </div>
            <CardContent className="p-4 sm:p-5 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="case-title" className="text-legal text-sm">
                  {t("case.caseTitle")}{" "}
                  <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="case-title"
                  placeholder="e.g., Property Dispute with Landlord"
                  className={`input-legal min-h-[44px] ${errors.title ? "border-destructive focus-visible:ring-destructive/30" : ""}`}
                  data-ocid="file_case.title.input"
                  {...register("title", {
                    required: t("error.requiredField"),
                    minLength: {
                      value: 5,
                      message: "Title must be at least 5 characters",
                    },
                  })}
                />
                <FieldError
                  message={errors.title?.message}
                  ocid="file_case.title.field_error"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="case-category" className="text-legal text-sm">
                  {t("case.category")}{" "}
                  <span className="text-destructive">*</span>
                </Label>
                {/* Native select — 16px min font-size prevents iOS zoom */}
                <select
                  id="case-category"
                  className={`input-legal w-full appearance-none bg-input min-h-[44px] ${errors.category ? "border-destructive" : ""}`}
                  defaultValue={
                    typeof preselectedCategory === "string"
                      ? preselectedCategory
                      : ""
                  }
                  data-ocid="file_case.category.select"
                  {...register("category", {
                    required: "Please select a category",
                    validate: (v) => v !== "" || "Please select a category",
                  })}
                  style={{ backgroundImage: "none" }}
                >
                  <option value="" disabled>
                    {t("case.caseTypeSelect")}
                  </option>
                  {CATEGORIES.map(({ value, label }) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
                <FieldError
                  message={errors.category?.message}
                  ocid="file_case.category.field_error"
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="case-description"
                  className="text-legal text-sm"
                >
                  {t("case.caseDescription")}{" "}
                  <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="case-description"
                  placeholder="Describe your legal situation in detail. Include relevant dates, parties involved, and what outcome you are seeking..."
                  className={`input-legal resize-none ${errors.description ? "border-destructive focus-visible:ring-destructive/30" : ""}`}
                  rows={5}
                  data-ocid="file_case.description.textarea"
                  {...register("description", {
                    required: t("error.requiredField"),
                    minLength: {
                      value: 20,
                      message:
                        "Please provide more detail (at least 20 characters)",
                    },
                  })}
                />
                <FieldError
                  message={errors.description?.message}
                  ocid="file_case.description.field_error"
                />
              </div>

              {activeTab === "Offline" && (
                <div className="space-y-1.5">
                  <Label
                    htmlFor="offline-reason"
                    className="text-legal text-sm"
                  >
                    {t("case.reasonForOfflineAssistance")}{" "}
                    <span className="text-destructive">*</span>
                  </Label>
                  <Textarea
                    id="offline-reason"
                    placeholder="Explain why you need in-person legal help..."
                    className={`input-legal resize-none ${errors.offlineReason ? "border-destructive focus-visible:ring-destructive/30" : ""}`}
                    rows={3}
                    data-ocid="file_case.offline_reason.textarea"
                    {...register("offlineReason", {
                      required:
                        activeTab === "Offline"
                          ? "Please explain why offline assistance is needed"
                          : false,
                      minLength:
                        activeTab === "Offline"
                          ? {
                              value: 20,
                              message:
                                "Please provide more detail (min 20 chars)",
                            }
                          : undefined,
                    })}
                  />
                  <FieldError
                    message={errors.offlineReason?.message}
                    ocid="file_case.offline_reason.field_error"
                  />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Section 3: File Upload */}
          <Card className="border-border rounded-xl overflow-hidden">
            <div className="px-4 sm:px-5 py-3 bg-muted/40 border-b border-border flex items-center gap-2">
              <Paperclip className="w-4 h-4 text-accent flex-shrink-0" />
              <h3 className="text-sm font-semibold text-foreground">
                {t("case.uploadDocuments")}
              </h3>
              <span className="text-xs font-normal text-muted-foreground ml-1">
                (Optional)
              </span>
            </div>
            <CardContent className="p-4 sm:p-5 space-y-3">
              {/* Upload Zone — min-height 100px, centered content */}
              <button
                type="button"
                className={`upload-zone w-full rounded-xl min-h-[100px] ${isDragActive ? "upload-zone-active" : ""}`}
                aria-label="Upload documents — drag and drop or click to browse"
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragActive(true);
                }}
                onDragLeave={() => setIsDragActive(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                data-ocid="file_case.documents.dropzone"
              >
                <div className="flex flex-col items-center justify-center px-4 py-6 text-center">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-accent/10 flex items-center justify-center mx-auto mb-2 sm:mb-3">
                    <Upload className="w-5 h-5 sm:w-6 sm:h-6 text-accent" />
                  </div>
                  <p className="text-sm font-medium text-foreground">
                    {isDragActive
                      ? "Drop files here..."
                      : "Drag & drop or click to browse"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    PDF, DOC, DOCX, JPG, PNG — max 10MB each
                  </p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  className="hidden"
                  onChange={(e) => addFiles(e.target.files)}
                  data-ocid="file_case.documents.upload_button"
                />
              </button>

              {selectedFiles.length > 0 && (
                <ul className="space-y-2" data-ocid="file_case.documents.list">
                  {selectedFiles.map((file, i) => (
                    <li
                      key={`${file.name}-${i}`}
                      className="flex items-center gap-2 sm:gap-3 p-2.5 sm:p-3 rounded-xl bg-muted/50 border border-border text-sm"
                      data-ocid={`file_case.documents.item.${i + 1}`}
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                          <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-accent" />
                        </div>
                        <span className="truncate text-foreground text-xs sm:text-sm">
                          {file.name}
                        </span>
                        <span className="text-xs text-muted-foreground flex-shrink-0">
                          ({(file.size / 1024).toFixed(0)} KB)
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile(i)}
                        className="text-muted-foreground hover:text-destructive transition-colors flex-shrink-0 min-h-[44px] min-w-[44px] flex items-center justify-center"
                        aria-label={`Remove ${file.name}`}
                        data-ocid={`file_case.documents.remove.${i + 1}`}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* Submit Actions — full width on mobile, side-by-side on sm+ */}
          <div className="flex flex-col sm:flex-row gap-3 pb-8">
            <Button
              type="submit"
              disabled={createCase.isPending}
              className="btn-user-primary gap-2 min-h-[48px] text-sm font-semibold w-full sm:flex-1"
              data-ocid="file_case.submit_button"
            >
              {createCase.isPending ? (
                <>
                  <Spinner size="sm" />
                  Submitting...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />
                  {activeTab === "Online"
                    ? t("case.submitOnlineCase")
                    : t("case.requestOfflineHelp")}
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate({ to: "/user/cases" })}
              className="min-h-[48px] px-6 w-full sm:w-auto"
              data-ocid="file_case.cancel.button"
            >
              {t("action.cancel")}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
