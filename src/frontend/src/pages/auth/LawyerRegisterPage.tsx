import { Button } from "@/components/ui/button";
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
import { Link, useNavigate } from "@tanstack/react-router";
import { AlertCircle, CheckCircle, Clock, Home, Scale } from "lucide-react";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { BonoLogo } from "../../components/ui/BonoLogo";
import { Spinner } from "../../components/ui/Spinner";
import { apiRegisterLawyer } from "../../lib/api";
import { broadcastLawyersUpdate } from "../../lib/local-sync";

const SPECIALIZATIONS = [
  "Family Law",
  "Criminal Law",
  "Civil Law",
  "Property Law",
  "Corporate Law",
  "Labour Law",
  "Consumer Law",
  "Cyber Law",
  "Constitutional Law",
  "Tax Law",
  "Environmental Law",
  "Other",
];

interface LawyerRegisterForm {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  specialization: string;
  barNumber: string;
  experience: string;
  bio: string;
}

function getPasswordStrength(password: string): {
  score: number;
  label: string;
  color: string;
} {
  if (!password) return { score: 0, label: "", color: "" };
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  if (score <= 1) return { score, label: "Weak", color: "bg-destructive" };
  if (score === 2) return { score, label: "Fair", color: "bg-yellow-500" };
  if (score === 3) return { score, label: "Good", color: "bg-blue-500" };
  return { score, label: "Strong", color: "bg-green-500" };
}

function parseRegisterError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();
  if (
    lower.includes("email already") ||
    lower.includes("already registered") ||
    lower.includes("already exists")
  ) {
    return "This email is already registered. Please sign in or use a different email.";
  }
  if (lower.includes("bar") && lower.includes("invalid")) {
    return "Invalid Bar Council registration number. Please provide your correct bar registration number.";
  }
  return raw || "Registration failed. Please try again.";
}

export default function LawyerRegisterPage() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    document.title = "BONO - Lawyer Registration";
  }, []);

  const {
    register,
    handleSubmit,
    watch,
    control,
    formState: { errors },
  } = useForm<LawyerRegisterForm>();

  const password = watch("password", "");
  const strength = getPasswordStrength(password);

  async function onSubmit(data: LawyerRegisterForm) {
    setIsLoading(true);
    setApiError(null);
    try {
      await apiRegisterLawyer({
        name: data.name,
        email: data.email,
        password: data.password,
        phone: data.phone,
        specialization: data.specialization,
        barNumber: data.barNumber,
        experience: data.experience,
        bio: data.bio || undefined,
      });
      toast.success("Registration submitted! Awaiting admin approval.");
      setSubmitted(true);
      setTimeout(() => {
        navigate({ to: "/login", replace: true });
      }, 4000);
    } catch (err) {
      setApiError(parseRegisterError(err));
    } finally {
      setIsLoading(false);
    }
  }

  if (submitted) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 bg-background">
        <div className="w-full max-w-md card-legal p-8 shadow-lg text-center">
          {/* Success icon */}
          <div className="w-20 h-20 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-10 h-10 text-accent" />
          </div>

          <h1 className="text-2xl font-display font-bold text-foreground mb-2">
            Registration Submitted!
          </h1>
          <p className="text-muted-foreground mb-4">
            Registration submitted! Awaiting admin approval. You will be
            redirected to the login page shortly.
          </p>

          {/* Status badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-yellow-500/10 border border-yellow-500/30 text-yellow-600 dark:text-yellow-400 text-sm font-semibold mb-6">
            <Clock className="w-4 h-4" />
            Pending Approval
          </div>

          {/* Instructions card */}
          <div className="text-left bg-muted/40 rounded-lg p-4 mb-6 space-y-2">
            <p className="text-sm font-medium text-foreground">
              What happens next?
            </p>
            <ul className="text-sm text-muted-foreground space-y-1.5 list-disc list-inside">
              <li>An admin will review your application.</li>
              <li>You will be able to log in once your account is approved.</li>
              <li>This typically takes 1–2 business days.</li>
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              asChild
              className="btn-legal-primary flex-1"
              data-ocid="lawyer_register.success.login_button"
            >
              <Link to="/login">Go to Login</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="flex-1"
              data-ocid="lawyer_register.success.home_button"
            >
              <Link to="/">
                <Home className="w-4 h-4 mr-1.5" />
                Home
              </Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 bg-background">
      <div className="w-full max-w-lg">
        <div className="card-legal p-8 shadow-lg">
          <div className="flex flex-col items-center mb-8 gap-3">
            <BonoLogo size="lg" />
            <div className="flex items-center gap-2 mt-1">
              <Scale className="w-4 h-4 text-accent" />
              <h1 className="text-xl font-semibold text-foreground">
                Lawyer Registration
              </h1>
            </div>
            <p className="text-sm text-muted-foreground text-center">
              Apply to join BONO as a pro bono legal professional
            </p>
          </div>

          {/* API error banner */}
          {apiError && (
            <div
              className="mb-5 flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3"
              data-ocid="lawyer_register.error_state"
              role="alert"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
              <p className="text-sm text-destructive">{apiError}</p>
            </div>
          )}

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4"
            data-ocid="lawyer_register.form"
            noValidate
          >
            {/* Name + Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-legal">
                  Full Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="name"
                  placeholder="Your full name"
                  className="input-legal"
                  data-ocid="lawyer_register.name.input"
                  {...register("name", {
                    required: "Full name is required",
                    minLength: {
                      value: 2,
                      message: "Name must be at least 2 characters",
                    },
                  })}
                />
                {errors.name && (
                  <p
                    className="text-xs text-destructive flex items-center gap-1"
                    data-ocid="lawyer_register.name.field_error"
                  >
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    {errors.name.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-legal">
                  Phone Number <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+91 98765 43210"
                  className="input-legal"
                  data-ocid="lawyer_register.phone.input"
                  {...register("phone", {
                    required: "Phone number is required",
                    validate: (v) => {
                      const digits = v.replace(/\D/g, "");
                      if (digits.length < 10)
                        return "Phone must be at least 10 digits";
                      return true;
                    },
                  })}
                />
                {errors.phone && (
                  <p
                    className="text-xs text-destructive flex items-center gap-1"
                    data-ocid="lawyer_register.phone.field_error"
                  >
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    {errors.phone.message}
                  </p>
                )}
              </div>
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-legal">
                Email Address <span className="text-destructive">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="lawyer@email.com"
                className="input-legal"
                data-ocid="lawyer_register.email.input"
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Invalid email format",
                  },
                })}
              />
              {errors.email && (
                <p
                  className="text-xs text-destructive flex items-center gap-1"
                  data-ocid="lawyer_register.email.field_error"
                >
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Specialization + Bar Number */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-legal">
                  Specialization <span className="text-destructive">*</span>
                </Label>
                <Controller
                  name="specialization"
                  control={control}
                  rules={{ required: "Please select a specialization" }}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger
                        className="input-legal"
                        data-ocid="lawyer_register.specialization.select"
                      >
                        <SelectValue placeholder="Select area..." />
                      </SelectTrigger>
                      <SelectContent>
                        {SPECIALIZATIONS.map((s) => (
                          <SelectItem key={s} value={s}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.specialization && (
                  <p
                    className="text-xs text-destructive flex items-center gap-1"
                    data-ocid="lawyer_register.specialization.field_error"
                  >
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    {errors.specialization.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="barNumber" className="text-legal">
                  Bar Council Number <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="barNumber"
                  placeholder="BAR-YYYY-XXX"
                  className="input-legal"
                  data-ocid="lawyer_register.bar_number.input"
                  {...register("barNumber", {
                    required: "Please provide your bar registration number",
                    minLength: {
                      value: 4,
                      message: "Please enter a valid bar registration number",
                    },
                  })}
                />
                {errors.barNumber && (
                  <p
                    className="text-xs text-destructive flex items-center gap-1"
                    data-ocid="lawyer_register.bar_number.field_error"
                  >
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    {errors.barNumber.message}
                  </p>
                )}
              </div>
            </div>

            {/* Experience */}
            <div className="space-y-2">
              <Label htmlFor="experience" className="text-legal">
                Years of Experience <span className="text-destructive">*</span>
              </Label>
              <Input
                id="experience"
                type="number"
                min="0"
                placeholder="0"
                className="input-legal"
                data-ocid="lawyer_register.experience.input"
                {...register("experience", {
                  required: "Years of experience is required",
                  min: { value: 0, message: "Invalid value" },
                })}
              />
              {errors.experience && (
                <p
                  className="text-xs text-destructive flex items-center gap-1"
                  data-ocid="lawyer_register.experience.field_error"
                >
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  {errors.experience.message}
                </p>
              )}
            </div>

            {/* Bio */}
            <div className="space-y-2">
              <Label htmlFor="bio" className="text-legal">
                Professional Bio{" "}
                <span className="text-muted-foreground font-normal">
                  (optional)
                </span>
              </Label>
              <Textarea
                id="bio"
                placeholder="Brief description of your expertise and background..."
                className="input-legal resize-none"
                rows={3}
                data-ocid="lawyer_register.bio.textarea"
                {...register("bio")}
              />
            </div>

            {/* Password */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="password" className="text-legal">
                  Password <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Create password"
                  className="input-legal"
                  autoComplete="new-password"
                  data-ocid="lawyer_register.password.input"
                  {...register("password", {
                    required: "Password is required",
                    minLength: {
                      value: 6,
                      message: "Password must be at least 6 characters",
                    },
                  })}
                />
                {password && (
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className={`h-1 flex-1 rounded-full transition-colors ${
                          i <= strength.score ? strength.color : "bg-border"
                        }`}
                      />
                    ))}
                  </div>
                )}
                {errors.password && (
                  <p
                    className="text-xs text-destructive flex items-center gap-1"
                    data-ocid="lawyer_register.password.field_error"
                  >
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    {errors.password.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-legal">
                  Confirm Password <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="Repeat password"
                  className="input-legal"
                  autoComplete="new-password"
                  data-ocid="lawyer_register.confirm_password.input"
                  {...register("confirmPassword", {
                    required: "Please confirm your password",
                    validate: (v) => v === password || "Passwords do not match",
                  })}
                />
                {errors.confirmPassword && (
                  <p
                    className="text-xs text-destructive flex items-center gap-1"
                    data-ocid="lawyer_register.confirm_password.field_error"
                  >
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full btn-legal-primary mt-2"
              data-ocid="lawyer_register.submit_button"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <Spinner size="sm" />
                  Submitting…
                </span>
              ) : (
                "Submit Application"
              )}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Already registered?{" "}
            <Link
              to="/login"
              className="text-primary hover:underline font-medium"
              data-ocid="lawyer_register.login.link"
            >
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
