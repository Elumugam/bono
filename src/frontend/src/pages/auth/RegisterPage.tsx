import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useNavigate } from "@tanstack/react-router";
import { AlertCircle, CheckCircle2, Eye, EyeOff, UserPlus } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { BonoLogo } from "../../components/ui/BonoLogo";
import { Spinner } from "../../components/ui/Spinner";
import { apiRegister } from "../../lib/api";

interface RegisterForm {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  terms: boolean;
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
    lower.includes("already exists") ||
    lower.includes("duplicate")
  ) {
    return "This email is already registered. Please sign in instead.";
  }
  if (
    lower.includes("phone") &&
    (lower.includes("invalid") || lower.includes("format"))
  ) {
    return "Phone must be a valid 10-digit number.";
  }
  if (lower.includes("password")) {
    return "Password does not meet requirements. Please choose a stronger password.";
  }
  return raw || "Registration failed. Please try again.";
}

export default function RegisterPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    document.title = "BONO - Create Account";
  }, []);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<RegisterForm>({ defaultValues: { terms: false } });

  const password = watch("password", "");
  const termsAccepted = watch("terms", false);
  const strength = getPasswordStrength(password);

  async function onSubmit(data: RegisterForm) {
    if (!data.terms) {
      setApiError("Please accept the terms and conditions to continue.");
      return;
    }
    setIsLoading(true);
    setApiError(null);
    try {
      await apiRegister({
        name: data.name,
        email: data.email,
        password: data.password,
        phone: data.phone || undefined,
      });
      setSuccessMsg("Account created! Please log in to continue.");
      setTimeout(() => {
        navigate({ to: "/login", replace: true });
      }, 1800);
    } catch (err) {
      setApiError(parseRegisterError(err));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 bg-background">
      <div className="w-full max-w-md">
        <div className="card-legal p-8 shadow-lg">
          <div className="flex flex-col items-center mb-8 gap-3">
            <BonoLogo size="lg" />
            <div className="flex items-center gap-2 mt-1">
              <UserPlus className="w-4 h-4 text-accent" />
              <h1 className="text-xl font-semibold text-foreground">
                Create Your Account
              </h1>
            </div>
            <p className="text-sm text-muted-foreground text-center">
              Join BONO to access free pro bono legal services
            </p>
          </div>

          {/* Success banner */}
          {successMsg && (
            <div
              className="mb-5 flex items-start gap-3 rounded-lg border border-green-500/40 bg-green-500/10 px-4 py-3"
              data-ocid="register.success_state"
              aria-live="polite"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-600 dark:text-green-400" />
              <p className="text-sm font-medium text-green-700 dark:text-green-300">
                {successMsg}
              </p>
            </div>
          )}

          {/* API error banner */}
          {apiError && (
            <div
              className="mb-5 flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3"
              data-ocid="register.error_state"
              role="alert"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
              <p className="text-sm text-destructive">{apiError}</p>
            </div>
          )}

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4"
            data-ocid="register.form"
            noValidate
          >
            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="name" className="text-legal">
                Full Name
              </Label>
              <Input
                id="name"
                placeholder="Your full name"
                className="input-legal"
                data-ocid="register.name.input"
                {...register("name", {
                  required: "Name is required",
                  minLength: {
                    value: 2,
                    message: "Name must be at least 2 characters",
                  },
                })}
              />
              {errors.name && (
                <p
                  className="text-xs text-destructive flex items-center gap-1"
                  data-ocid="register.name.field_error"
                >
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-legal">
                Email Address
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="your@email.com"
                className="input-legal"
                autoComplete="email"
                data-ocid="register.email.input"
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
                  data-ocid="register.email.field_error"
                >
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Phone */}
            <div className="space-y-2">
              <Label htmlFor="phone" className="text-legal">
                Phone Number{" "}
                <span className="text-muted-foreground font-normal">
                  (optional)
                </span>
              </Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+91 98765 43210"
                className="input-legal"
                data-ocid="register.phone.input"
                {...register("phone", {
                  validate: (v) => {
                    if (!v) return true;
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
                  data-ocid="register.phone.field_error"
                >
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  {errors.phone.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="password" className="text-legal">
                Password
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a strong password (min 6 characters)"
                  className="input-legal pr-10"
                  autoComplete="new-password"
                  data-ocid="register.password.input"
                  {...register("password", {
                    required: "Password is required",
                    minLength: {
                      value: 6,
                      message: "Password must be at least 6 characters",
                    },
                  })}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {/* Password strength */}
              {password && (
                <div
                  className="space-y-1"
                  data-ocid="register.password_strength"
                >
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
                  <p
                    className={`text-xs font-medium ${
                      strength.score <= 1
                        ? "text-destructive"
                        : strength.score === 2
                          ? "text-yellow-500"
                          : strength.score === 3
                            ? "text-blue-500"
                            : "text-green-500"
                    }`}
                  >
                    {strength.label} password
                  </p>
                </div>
              )}
              {errors.password && (
                <p
                  className="text-xs text-destructive flex items-center gap-1"
                  data-ocid="register.password.field_error"
                >
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-legal">
                Confirm Password
              </Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Repeat your password"
                className="input-legal"
                autoComplete="new-password"
                data-ocid="register.confirm_password.input"
                {...register("confirmPassword", {
                  required: "Please confirm your password",
                  validate: (v) => v === password || "Passwords do not match",
                })}
              />
              {errors.confirmPassword && (
                <p
                  className="text-xs text-destructive flex items-center gap-1"
                  data-ocid="register.confirm_password.field_error"
                >
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            {/* Terms */}
            <div className="flex items-start gap-3 pt-1">
              <Checkbox
                id="terms"
                checked={termsAccepted}
                onCheckedChange={(checked) => setValue("terms", !!checked)}
                data-ocid="register.terms.checkbox"
              />
              <Label
                htmlFor="terms"
                className="text-sm text-muted-foreground leading-relaxed cursor-pointer"
              >
                I agree to the{" "}
                <Link
                  to="/terms"
                  className="text-primary hover:underline font-medium"
                >
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link
                  to="/privacy"
                  className="text-primary hover:underline font-medium"
                >
                  Privacy Policy
                </Link>
              </Label>
            </div>

            <Button
              type="submit"
              disabled={isLoading || !termsAccepted || !!successMsg}
              className="w-full btn-legal-primary mt-2"
              data-ocid="register.submit_button"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <Spinner size="sm" />
                  Creating Account…
                </span>
              ) : (
                "Create Account"
              )}
            </Button>
          </form>

          <div className="mt-5 space-y-2">
            <p className="text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link
                to="/login"
                className="text-primary hover:underline font-medium"
                data-ocid="register.login.link"
              >
                Sign In
              </Link>
            </p>
            <p className="text-center text-sm text-muted-foreground">
              Are you a lawyer?{" "}
              <Link
                to="/register/lawyer"
                className="text-accent hover:underline font-medium"
                data-ocid="register.lawyer.link"
              >
                Apply as Lawyer
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
