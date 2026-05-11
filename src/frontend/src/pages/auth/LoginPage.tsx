import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import {
  AlertCircle,
  AlertTriangle,
  Eye,
  EyeOff,
  Scale,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { BonoBrandLogo } from "../../components/BonoBrandLogo";
import { Spinner } from "../../components/ui/Spinner";
import { apiLogin } from "../../lib/api";
import { useAuthStore } from "../../lib/auth-store";

interface LoginForm {
  email: string;
  password: string;
  rememberEmail: boolean;
}

const REMEMBER_EMAIL_KEY = "bono-remember-email";

type InlineBanner =
  | { kind: "pending"; message: string }
  | { kind: "rejected"; message: string }
  | null;

/**
 * Classifies a caught login error into one of:
 *  - "pending"  → amber warning banner
 *  - "rejected" → red error banner
 *  - "toast"    → dismissible red toast
 */
function classifyLoginError(err: unknown): {
  bannerType: "pending" | "rejected" | "toast";
  message: string;
} {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();

  // Pending approval (lawyer)
  if (
    lower.includes("pending admin approval") ||
    lower.includes("pending approval") ||
    lower.includes("awaiting approval") ||
    lower.includes("not yet approved")
  ) {
    return {
      bannerType: "pending",
      message:
        "Your account is awaiting admin approval. Please wait for approval before logging in.",
    };
  }

  // Rejected (lawyer)
  if (
    lower.includes("rejected") ||
    lower.includes("account has been rejected") ||
    lower.includes("application rejected")
  ) {
    return {
      bannerType: "rejected",
      message:
        "Your registration has been rejected. Please contact the admin for assistance.",
    };
  }

  // Invalid credentials
  if (
    lower.includes("invalid email or password") ||
    lower.includes("invalid password") ||
    lower.includes("incorrect password") ||
    lower.includes("wrong password") ||
    lower.includes("password")
  ) {
    return {
      bannerType: "toast",
      message: "Invalid email or password. Please try again.",
    };
  }

  // User not found
  if (
    lower.includes("user not found") ||
    lower.includes("no account found") ||
    lower.includes("not found") ||
    lower.includes("no user")
  ) {
    return {
      bannerType: "toast",
      message: "No account found with that email address.",
    };
  }

  // Network / service errors
  if (
    lower.includes("not ready") ||
    lower.includes("not initialized") ||
    lower.includes("canister") ||
    lower.includes("service")
  ) {
    return {
      bannerType: "toast",
      message: "Service is temporarily unavailable. Please try again.",
    };
  }

  // Fallback
  return {
    bannerType: "toast",
    message: raw || "Login failed. Please try again.",
  };
}

export default function LoginPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [inlineBanner, setInlineBanner] = useState<InlineBanner>(null);

  useEffect(() => {
    document.title = "BONO - Sign In";
  }, []);

  const search = useSearch({ strict: false }) as { returnUrl?: string };
  const returnUrl = search.returnUrl;

  const savedEmail =
    typeof window !== "undefined"
      ? (localStorage.getItem(REMEMBER_EMAIL_KEY) ?? "")
      : "";

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    defaultValues: {
      email: savedEmail,
      rememberEmail: !!savedEmail,
    },
  });

  async function onSubmit(data: LoginForm) {
    setIsLoading(true);
    setInlineBanner(null);

    try {
      if (data.rememberEmail) {
        localStorage.setItem(REMEMBER_EMAIL_KEY, data.email);
      } else {
        localStorage.removeItem(REMEMBER_EMAIL_KEY);
      }

      const { user, token } = await apiLogin({
        email: data.email,
        password: data.password,
      });

      // Check lawyer pending/rejected status
      if (user.lawyerStatus === "Pending") {
        setInlineBanner({
          kind: "pending",
          message:
            "Your account is awaiting admin approval. Please wait for approval before logging in.",
        });
        setIsLoading(false);
        return;
      }
      if (user.lawyerStatus === "Rejected") {
        setInlineBanner({
          kind: "rejected",
          message:
            "Your registration has been rejected. Please contact the admin for assistance.",
        });
        setIsLoading(false);
        return;
      }

      useAuthStore.getState().setUser(user, token);

      toast.success(`Welcome back, ${user.name || user.email}!`);

      let dest: string;
      if (user.role === "Admin") {
        dest = "/admin/dashboard";
      } else if (user.role === "Lawyer") {
        dest = "/lawyer/dashboard";
      } else {
        dest = "/user/dashboard";
      }

      if (returnUrl?.startsWith("/") && !returnUrl.startsWith("/login")) {
        navigate({
          to: returnUrl as Parameters<typeof navigate>[0]["to"],
          replace: true,
        });
      } else {
        navigate({
          to: dest as
            | "/admin/dashboard"
            | "/lawyer/dashboard"
            | "/user/dashboard",
          replace: true,
        });
      }
    } catch (err) {
      const { bannerType, message } = classifyLoginError(err);
      if (bannerType === "pending") {
        setInlineBanner({ kind: "pending", message });
      } else if (bannerType === "rejected") {
        setInlineBanner({ kind: "rejected", message });
      } else {
        toast.error(message);
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 bg-background">
      <div className="w-full max-w-md">
        <div className="card-legal p-8 shadow-lg">
          {/* Branding */}
          <div className="flex flex-col items-center mb-8 gap-3">
            <BonoBrandLogo size="lg" />
            <div className="flex items-center gap-2 mt-1">
              <Scale className="w-4 h-4 text-accent" />
              <h1 className="text-xl font-semibold text-foreground">
                Sign In to Your Account
              </h1>
            </div>
            <p className="text-sm text-muted-foreground text-center">
              Access your dashboard to manage cases and legal services
            </p>
          </div>

          {/* Pending approval banner — amber */}
          {inlineBanner?.kind === "pending" && (
            <div
              className="mb-5 flex items-start gap-3 rounded-lg border border-yellow-500/40 bg-yellow-500/10 px-4 py-3"
              data-ocid="login.pending_state"
              role="alert"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-yellow-600 dark:text-yellow-400" />
              <div className="space-y-0.5">
                <p className="text-sm font-medium text-yellow-700 dark:text-yellow-300">
                  Account Pending Approval
                </p>
                <p className="text-xs text-yellow-600 dark:text-yellow-400">
                  {inlineBanner.message}
                </p>
              </div>
            </div>
          )}

          {/* Rejected banner — red */}
          {inlineBanner?.kind === "rejected" && (
            <div
              className="mb-5 flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3"
              data-ocid="login.error_state"
              role="alert"
            >
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
              <div className="space-y-0.5">
                <p className="text-sm font-medium text-destructive">
                  Registration Rejected
                </p>
                <p className="text-xs text-destructive/80">
                  {inlineBanner.message}
                </p>
              </div>
            </div>
          )}

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5"
            data-ocid="login.form"
            noValidate
          >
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
                data-ocid="login.email.input"
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Invalid email address",
                  },
                })}
              />
              {errors.email && (
                <p
                  className="text-xs text-destructive mt-1 flex items-center gap-1"
                  data-ocid="login.email.field_error"
                >
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  {errors.email.message}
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
                  placeholder="Enter your password"
                  className="input-legal pr-10"
                  autoComplete="current-password"
                  data-ocid="login.password.input"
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
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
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
              {errors.password && (
                <p
                  className="text-xs text-destructive mt-1 flex items-center gap-1"
                  data-ocid="login.password.field_error"
                >
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Remember me */}
            <div className="flex items-center gap-2">
              <Checkbox
                id="rememberEmail"
                data-ocid="login.remember_me.checkbox"
                {...register("rememberEmail")}
                onCheckedChange={(checked) => {
                  if (!checked) localStorage.removeItem(REMEMBER_EMAIL_KEY);
                }}
              />
              <Label
                htmlFor="rememberEmail"
                className="text-sm text-muted-foreground cursor-pointer select-none"
              >
                Remember my email
              </Label>
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full btn-legal-primary"
              data-ocid="login.submit_button"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <Spinner size="sm" />
                  Signing in…
                </span>
              ) : (
                "Sign In"
              )}
            </Button>
          </form>

          {/* Divider */}
          <div className="mt-6 relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-card px-2 text-muted-foreground">or</span>
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <p className="text-center text-sm text-muted-foreground">
              Don&apos;t have an account?{" "}
              <Link
                to="/register"
                className="text-primary hover:underline font-medium"
                data-ocid="login.register.link"
              >
                Register as User
              </Link>
            </p>
            <p className="text-center text-sm text-muted-foreground">
              Are you a lawyer?{" "}
              <Link
                to="/register/lawyer"
                className="text-accent hover:underline font-medium"
                data-ocid="login.lawyer_register.link"
              >
                Apply as Lawyer
              </Link>
            </p>
          </div>

          {/* Demo credentials */}
          <div className="mt-6 p-3 rounded-lg bg-muted/50 border border-border space-y-1">
            <div className="flex items-center gap-1.5 mb-1">
              <ShieldCheck className="w-3.5 h-3.5 text-accent" />
              <p className="text-xs font-semibold text-foreground">
                Demo Credentials
              </p>
            </div>
            <p className="text-xs text-muted-foreground">
              Admin: admin@gmail.com / admin@123
            </p>
            <p className="text-xs text-muted-foreground">
              Lawyer: priya@bono.law / lawyer123
            </p>
            <p className="text-xs text-muted-foreground">
              User: Register a free account to get started
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
