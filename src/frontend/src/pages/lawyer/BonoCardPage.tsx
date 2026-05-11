import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Edit3,
  IdCard,
  Mail,
  Phone,
  Save,
  Scale,
  Trash2,
  Upload,
  User,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Spinner } from "../../components/ui/Spinner";
import { useAuth } from "../../hooks/use-auth";
import {
  apiDeleteLawyerCard,
  apiGetLawyerCard,
  apiSaveLawyerCard,
} from "../../lib/api";
import type { LawyerCard } from "../../types";

const EMPTY_FORM: Partial<LawyerCard> = {
  lawyerName: "",
  specialization: "",
  experience: "",
  barCouncilId: "",
  contactPhone: "",
  contactEmail: "",
  bio: "",
  profileImageUrl: "",
};

export default function BonoCardPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Partial<LawyerCard>>(EMPTY_FORM);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    document.title = "BONO - My Lawyer Card";
  }, []);

  const lawyerId = user?.id ?? "";

  const { data: card, isLoading } = useQuery({
    queryKey: ["lawyer-card", lawyerId],
    queryFn: () => apiGetLawyerCard(lawyerId),
    enabled: !!lawyerId,
  });

  // Sync form when card loads or on edit start
  useEffect(() => {
    if (card && !editing) {
      setForm({
        lawyerName: card.lawyerName,
        specialization: card.specialization,
        experience: card.experience,
        barCouncilId: card.barCouncilId ?? "",
        contactPhone: card.contactPhone,
        contactEmail: card.contactEmail,
        bio: card.bio ?? "",
        profileImageUrl: card.profileImageUrl ?? "",
      });
    }
  }, [card, editing]);

  const saveCard = useMutation({
    mutationFn: () => apiSaveLawyerCard(lawyerId, form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lawyer-card", lawyerId] });
      toast.success("BONO Card saved successfully!");
      setEditing(false);
    },
    onError: () => toast.error("Failed to save BONO Card. Please try again."),
  });

  const deleteCard = useMutation({
    mutationFn: () => apiDeleteLawyerCard(lawyerId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lawyer-card", lawyerId] });
      toast.success("BONO Card deleted.");
      setShowDeleteConfirm(false);
      setForm(EMPTY_FORM);
    },
    onError: () => toast.error("Failed to delete card."),
  });


function handleImageUpload(file: File) {
  if (file.size > 2 * 1024 * 1024) {
    toast.error("Image must be under 2MB.");
    return;
  }

  // Store Base64 data URL so image persists after save and refresh
  const reader = new FileReader();
  reader.onload = (e) => {
    const dataUrl = e.target?.result as string;
    setForm((prev) => ({
      ...prev,
      profileImageUrl: dataUrl,
    } as any));
  };
  reader.readAsDataURL(file);
}


  function handleStartEdit() {
    if (card) {
      setForm({
        lawyerName: card.lawyerName,
        specialization: card.specialization,
        experience: card.experience,
        barCouncilId: card.barCouncilId ?? "",
        contactPhone: card.contactPhone,
        contactEmail: card.contactEmail,
        bio: card.bio ?? "",
        profileImageUrl: card.profileImageUrl ?? "",
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setEditing(true);
  }

  const hasCard = !!card;
  const canSave = !!(form.lawyerName?.trim() && form.specialization?.trim());

  return (
    <div
      className="max-w-3xl mx-auto space-y-6 p-4 sm:p-6"
      data-ocid="bono_card.page"
    >
      {/* Breadcrumb */}
      <div className="flex items-center gap-2">
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="gap-1.5 -ml-2 min-h-[44px]"
          data-ocid="bono_card.back.button"
        >
          <Link to="/lawyer/dashboard">
            <ArrowLeft className="w-4 h-4" />
            Dashboard
          </Link>
        </Button>
      </div>

      {/* Header */}
      <div
        className="relative rounded-2xl overflow-hidden p-5 sm:p-8"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.18 0.10 250) 0%, oklch(0.28 0.10 250) 45%, oklch(0.36 0.14 220) 100%)",
        }}
      >
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          aria-hidden
          style={{
            backgroundImage:
              "radial-gradient(circle at 80% 20%, oklch(0.70 0.20 190) 0%, transparent 55%)",
          }}
        />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <IdCard
                className="w-4 h-4"
                style={{ color: "oklch(0.72 0.16 190)" }}
              />
              <span
                className="text-xs font-semibold tracking-widest uppercase"
                style={{ color: "oklch(0.72 0.14 190)" }}
              >
                Lawyer Identity
              </span>
            </div>
            <h1
              className="font-display font-bold leading-tight mb-1"
              style={{
                color: "oklch(0.97 0.005 0)",
                fontSize: "clamp(1.25rem, 4vw, 1.75rem)",
              }}
            >
              My BONO Lawyer Card
            </h1>
            <p
              className="text-xs sm:text-sm"
              style={{ color: "oklch(0.80 0.03 250)" }}
            >
              Your professional identity visible to clients and admin.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {hasCard && (
              <Badge
                className="text-xs px-3 py-1"
                style={{
                  background: "oklch(0.52 0.18 190 / 0.25)",
                  color: "oklch(0.78 0.16 190)",
                  border: "1px solid oklch(0.52 0.18 190 / 0.35)",
                }}
              >
                <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                Published
              </Badge>
            )}
            {!editing && (
              <Button
                onClick={handleStartEdit}
                className="gap-2 font-semibold min-h-[44px]"
                style={{
                  background: "oklch(0.52 0.18 190)",
                  color: "oklch(0.98 0.005 0)",
                  border: "none",
                }}
                data-ocid="bono_card.edit.button"
              >
                <Edit3 className="w-4 h-4" />
                {hasCard ? "Edit Card" : "Create Card"}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <Card className="border-border">
          <CardContent className="p-6 space-y-4">
            <div className="flex items-center gap-4">
              <Skeleton className="w-20 h-20 rounded-full flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-4 w-32" />
              </div>
            </div>
            <Skeleton className="h-16 w-full rounded-lg" />
            <div className="flex gap-4">
              <Skeleton className="h-10 w-40" />
              <Skeleton className="h-10 w-40" />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Card Preview — when not editing */}
      {!isLoading && !editing && hasCard && card && (
        <Card
          className="border-border"
          style={{ borderLeft: "4px solid oklch(0.52 0.18 190)" }}
          data-ocid="bono_card.preview.card"
        >
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-start gap-5">
              {/* Avatar */}
              <div
                className="w-20 h-20 rounded-full overflow-hidden flex items-center justify-center flex-shrink-0"
                style={{
                  background: "oklch(0.52 0.18 190 / 0.10)",
                  border: "3px solid oklch(0.52 0.18 190 / 0.30)",
                }}
              >
                {card.profileImageUrl ? (
                  <img
                    src={card.profileImageUrl.startsWith("data:")
                      ? card.profileImageUrl
                      : `/assets/${card.profileImageUrl}`}
                    alt={card.lawyerName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span
                    className="text-2xl font-black"
                    style={{ color: "oklch(0.52 0.18 190)" }}
                  >
                    {card.lawyerName.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>

              {/* Details */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-start gap-2 mb-1">
                  <h2 className="font-display font-bold text-foreground text-xl">
                    {card.lawyerName}
                  </h2>
                  <Badge
                    variant="outline"
                    className="text-xs bg-green-500/10 text-green-700 border-green-500/20"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1 inline-block" />
                    Active
                  </Badge>
                </div>
                <div className="flex items-center gap-1.5 mb-1">
                  <Scale className="w-3.5 h-3.5 text-accent" />
                  <p className="text-sm text-accent font-medium">
                    {card.specialization}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 mb-3">
                  <Award className="w-3.5 h-3.5 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    {card.experience} experience
                  </p>
                </div>

                {card.bio && (
                  <p className="text-sm text-muted-foreground leading-relaxed mb-4 bg-muted/30 rounded-lg p-3">
                    {card.bio}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {card.contactEmail && (
                    <a
                      href={`mailto:${card.contactEmail}`}
                      className="flex items-center gap-2 text-xs text-muted-foreground hover:text-accent transition-colors p-2 rounded-lg bg-muted/20 border border-border"
                      data-ocid="bono_card.preview.email_link"
                    >
                      <Mail className="w-3.5 h-3.5 text-accent flex-shrink-0" />
                      <span className="truncate">{card.contactEmail}</span>
                    </a>
                  )}
                  {card.contactPhone && (
                    <a
                      href={`tel:${card.contactPhone}`}
                      className="flex items-center gap-2 text-xs text-muted-foreground hover:text-accent transition-colors p-2 rounded-lg bg-muted/20 border border-border"
                      data-ocid="bono_card.preview.phone_link"
                    >
                      <Phone className="w-3.5 h-3.5 text-accent flex-shrink-0" />
                      <span>{card.contactPhone}</span>
                    </a>
                  )}
                  {card.barCouncilId && (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground p-2 rounded-lg bg-muted/20 border border-border">
                      <IdCard className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                      <span className="truncate">
                        Bar Council: {card.barCouncilId}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Card actions */}
            <div className="flex flex-wrap gap-3 mt-5 pt-4 border-t border-border">
              <Button
                onClick={handleStartEdit}
                variant="outline"
                className="gap-2 min-h-[44px]"
                data-ocid="bono_card.preview.edit_button"
              >
                <Edit3 className="w-4 h-4" />
                Edit Card
              </Button>
              {!showDeleteConfirm ? (
                <Button
                  variant="outline"
                  className="gap-2 border-destructive/30 text-destructive hover:bg-destructive/10 min-h-[44px]"
                  onClick={() => setShowDeleteConfirm(true)}
                  data-ocid="bono_card.delete.button"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete Card
                </Button>
              ) : (
                <div
                  className="flex items-center gap-2 p-2 rounded-lg bg-destructive/10 border border-destructive/20"
                  data-ocid="bono_card.delete.confirm_panel"
                >
                  <span className="text-sm text-destructive font-medium">
                    Delete permanently?
                  </span>
                  <Button
                    size="sm"
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90 gap-1.5 min-h-[36px]"
                    disabled={deleteCard.isPending}
                    onClick={() => deleteCard.mutate()}
                    data-ocid="bono_card.delete.confirm_button"
                  >
                    {deleteCard.isPending ? (
                      <Spinner size="sm" />
                    ) : (
                      "Yes, delete"
                    )}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="min-h-[36px]"
                    onClick={() => setShowDeleteConfirm(false)}
                    data-ocid="bono_card.delete.cancel_button"
                  >
                    <X className="w-3.5 h-3.5" />
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty state */}
      {!isLoading && !editing && !hasCard && (
        <Card
          className="border-dashed border-border"
          data-ocid="bono_card.empty_state"
        >
          <CardContent className="p-10 sm:p-12 flex flex-col items-center text-center">
            <div
              className="w-20 h-20 rounded-2xl flex items-center justify-center mb-4"
              style={{ background: "oklch(0.52 0.18 190 / 0.08)" }}
            >
              <IdCard
                className="w-10 h-10"
                style={{ color: "oklch(0.52 0.18 190 / 0.50)" }}
              />
            </div>
            <h2 className="font-display font-semibold text-foreground text-lg mb-2">
              Create Your BONO Lawyer Card
            </h2>
            <p className="text-sm text-muted-foreground max-w-sm mb-6">
              Build your professional profile so clients can learn about you,
              view your specializations, and contact you directly.
            </p>
            <Button
              onClick={handleStartEdit}
              className="btn-lawyer-primary gap-2 min-h-[44px]"
              data-ocid="bono_card.empty.create_button"
            >
              <IdCard className="w-4 h-4" />
              Create BONO Card
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Edit / Create Form */}
      {editing && (
        <Card className="border-border" data-ocid="bono_card.form.card">
          <CardContent className="p-6 space-y-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display font-semibold text-foreground flex items-center gap-2">
                <IdCard className="w-5 h-5 text-accent" />
                {hasCard ? "Edit BONO Card" : "Create BONO Card"}
              </h2>
              <Button
                variant="ghost"
                size="sm"
                className="min-h-[44px] min-w-[44px] p-0"
                onClick={() => setEditing(false)}
                aria-label="Close form"
                data-ocid="bono_card.form.close_button"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>

            {/* Profile image upload */}
            <div className="flex items-center gap-4">
              <div
                className="w-20 h-20 rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center border-2"
                style={{
                  background: "oklch(0.52 0.18 190 / 0.08)",
                  borderColor: "oklch(0.52 0.18 190 / 0.25)",
                }}
              >

                {form.profileImageUrl ? (
                  <img
                    src={form.profileImageUrl.startsWith("data:")
                      ? form.profileImageUrl
                      : `/assets/${form.profileImageUrl}`}
                    alt="Profile preview"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const img = e.currentTarget;
                      img.src = "";
                    }}
                  />
                ) : (
                  <User className="w-8 h-8 text-muted-foreground/40" />
                )}
              </div>
              <div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="gap-2 min-h-[44px]"
                  onClick={() => fileInputRef.current?.click()}
                  data-ocid="bono_card.form.upload_button"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Upload Photo
                </Button>
                <p className="text-xs text-muted-foreground mt-1">
                  JPG, PNG — max 2MB
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleImageUpload(f);
                  }}
                />
                {form.profileImageUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({ ...p, profileImageUrl: "" }))
                    }
                    className="text-xs text-destructive hover:underline mt-1 block"
                    data-ocid="bono_card.form.remove_image.button"
                  >
                    Remove photo
                  </button>
                )}
              </div>
            </div>

            {/* Form fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">
                  Full Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  value={form.lawyerName ?? ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, lawyerName: e.target.value }))
                  }
                  placeholder="Adv. Priya Sharma"
                  className="input-legal"
                  data-ocid="bono_card.form.name.input"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">
                  Specialization <span className="text-destructive">*</span>
                </Label>
                <Input
                  value={form.specialization ?? ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, specialization: e.target.value }))
                  }
                  placeholder="Criminal Law, Family Law…"
                  className="input-legal"
                  data-ocid="bono_card.form.specialization.input"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">
                  Years of Experience
                </Label>
                <Input
                  value={form.experience ?? ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, experience: e.target.value }))
                  }
                  placeholder="8 years"
                  className="input-legal"
                  data-ocid="bono_card.form.experience.input"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">
                  Bar Council ID
                </Label>
                <Input
                  value={form.barCouncilId ?? ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, barCouncilId: e.target.value }))
                  }
                  placeholder="MH/12345/2015"
                  className="input-legal"
                  data-ocid="bono_card.form.bar_council_id.input"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">
                  Contact Email
                </Label>
                <Input
                  type="email"
                  value={form.contactEmail ?? ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, contactEmail: e.target.value }))
                  }
                  placeholder="lawyer@example.com"
                  className="input-legal"
                  data-ocid="bono_card.form.email.input"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">
                  Contact Phone
                </Label>
                <Input
                  value={form.contactPhone ?? ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, contactPhone: e.target.value }))
                  }
                  placeholder="+91 98765 43210"
                  className="input-legal"
                  data-ocid="bono_card.form.phone.input"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">
                Professional Bio
              </Label>
              <Textarea
                value={form.bio ?? ""}
                onChange={(e) =>
                  setForm((p) => ({ ...p, bio: e.target.value }))
                }
                placeholder="Brief professional summary — expertise, notable cases, approach…"
                className="input-legal resize-none"
                rows={4}
                data-ocid="bono_card.form.bio.textarea"
              />
            </div>

            {!canSave && (
              <p
                className="text-xs text-muted-foreground"
                data-ocid="bono_card.form.validation_hint"
              >
                Full Name and Specialization are required to save.
              </p>
            )}

            <div className="flex flex-wrap gap-3">
              <Button
                className="btn-lawyer-primary gap-2 min-h-[44px]"
                disabled={!canSave || saveCard.isPending}
                onClick={() => saveCard.mutate()}
                data-ocid="bono_card.form.save_button"
              >
                {saveCard.isPending ? (
                  <Spinner size="sm" />
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Save BONO Card
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                className="min-h-[44px]"
                onClick={() => setEditing(false)}
                data-ocid="bono_card.form.cancel_button"
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Visibility Info */}
      <Card className="border-border bg-muted/20">
        <CardContent className="p-4 flex items-start gap-3">
          <Scale className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-foreground">
              How your BONO Card is used
            </p>
            <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
              Your card is shown to users assigned to your cases and is visible
              to admin. It helps clients identify and contact you
              professionally. Keep your contact details and specialization up to
              date.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
