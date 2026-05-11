import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate } from "@tanstack/react-router";
import { AlertCircle, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { BonoLogo } from "../../components/ui/BonoLogo";
import { Spinner } from "../../components/ui/Spinner";
import { useAuth } from "../../hooks/use-auth";
import { apiChangePassword } from "../../lib/api";

interface ChangePasswordForm {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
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

export default function ChangePasswordPage() {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ChangePasswordForm>();

  const newPassword = watch("newPassword", "");
  const strength = getPasswordStrength(newPassword);

  async function onSubmit(data: ChangePasswordForm) {
    if (!user) return;
    setIsLoading(true);
    try {
      await apiChangePassword(user.id, data.oldPassword, data.newPassword);
      updateUser({ isFirstLogin: false });
      toast.success("Password changed successfully!");
      if (user.role === "Admin") {
        navigate({ to: "/admin/dashboard", replace: true });
      } else if (user.role === "Lawyer") {
        navigate({ to: "/lawyer/dashboard", replace: true });
      } else {
        navigate({ to: "/user/dashboard", replace: true });
      }
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to change password. Please try again.",
      );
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
              <ShieldCheck className="w-4 h-4 text-accent" />
              <h1 className="text-xl font-semibold text-foreground">
                Change Your Password
              </h1>
            </div>
            <p className="text-sm text-muted-foreground text-center">
              For security, please set a new password before continuing
            </p>
          </div>

          {user?.isFirstLogin && (
            <div className="p-3 mb-5 rounded-lg bg-primary/10 border border-primary/20">
              <p className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-primary" />
                Security Notice
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                You are required to change your default password before
                accessing the dashboard. This keeps your account secure.
              </p>
            </div>
          )}

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5"
            data-ocid="change_password.form"
          >
            {/* Current Password */}
            <div className="space-y-2">
              <Label htmlFor="oldPassword" className="text-legal">
                Current Password
              </Label>
              <div className="relative">
                <Input
                  id="oldPassword"
                  type={showOld ? "text" : "password"}
                  placeholder="Your current password"
                  className="input-legal pr-10"
                  autoComplete="current-password"
                  data-ocid="change_password.old_password.input"
                  {...register("oldPassword", {
                    required: "Current password is required",
                  })}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  onClick={() => setShowOld(!showOld)}
                  aria-label={showOld ? "Hide password" : "Show password"}
                >
                  {showOld ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {errors.oldPassword && (
                <p
                  className="text-xs text-destructive flex items-center gap-1"
                  data-ocid="change_password.old_password.field_error"
                >
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  {errors.oldPassword.message}
                </p>
              )}
            </div>

            {/* New Password */}
            <div className="space-y-2">
              <Label htmlFor="newPassword" className="text-legal">
                New Password
              </Label>
              <div className="relative">
                <Input
                  id="newPassword"
                  type={showNew ? "text" : "password"}
                  placeholder="Create a strong password"
                  className="input-legal pr-10"
                  autoComplete="new-password"
                  data-ocid="change_password.new_password.input"
                  {...register("newPassword", {
                    required: "New password is required",
                    minLength: {
                      value: 6,
                      message: "Minimum 6 characters required",
                    },
                    validate: (v) =>
                      v !== watch("oldPassword") ||
                      "New password must be different from current password",
                  })}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  onClick={() => setShowNew(!showNew)}
                  aria-label={showNew ? "Hide password" : "Show password"}
                >
                  {showNew ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {/* Strength indicator */}
              {newPassword && (
                <div className="space-y-1">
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
              {errors.newPassword && (
                <p
                  className="text-xs text-destructive flex items-center gap-1"
                  data-ocid="change_password.new_password.field_error"
                >
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  {errors.newPassword.message}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-legal">
                Confirm New Password
              </Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Repeat your new password"
                className="input-legal"
                autoComplete="new-password"
                data-ocid="change_password.confirm_password.input"
                {...register("confirmPassword", {
                  required: "Please confirm your password",
                  validate: (v) =>
                    v === newPassword || "Passwords do not match",
                })}
              />
              {errors.confirmPassword && (
                <p
                  className="text-xs text-destructive flex items-center gap-1"
                  data-ocid="change_password.confirm_password.field_error"
                >
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full btn-legal-primary"
              data-ocid="change_password.submit_button"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <Spinner size="sm" />
                  Changing Password…
                </span>
              ) : (
                "Change Password & Continue"
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
