import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link, useRouter } from "@tanstack/react-router";
import { ChevronDown, LogOut, Menu, User } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../../hooks/use-auth";
import { apiLogout } from "../../lib/api";
import { useI18n } from "../../lib/i18n";
import { BonoBrandLogo } from "../BonoBrandLogo";
import { LanguageToggle } from "../ui/LanguageToggle";
import { NotificationBell } from "../ui/NotificationBell";

const ROLE_COLORS: Record<string, string> = {
  Admin: "bg-destructive/20 text-destructive border-destructive/30",
  Lawyer: "bg-accent/20 text-accent border-accent/30",
  User: "bg-primary/20 text-primary border-primary/30",
};

interface HeaderProps {
  showNav?: boolean;
  /** Called when the hamburger button is clicked (mobile sidebar toggle) */
  onHamburgerClick?: () => void;
  /** Layout context — adjusts visual style */
  layoutType?: "public" | "admin" | "user" | "lawyer";
}

export function Header({
  showNav = true,
  onHamburgerClick,
  layoutType: _layoutType = "public",
}: HeaderProps) {
  const { user, isAuthenticated, logout, isAdmin, isLawyer } = useAuth();
  const router = useRouter();
  const { t } = useI18n();

  async function handleLogout() {
    try {
      await apiLogout();
    } catch {
      // ignore — apiLogout never throws, but be safe
    }
    logout();
    // Explicitly clear the persisted auth key from localStorage so the back button
    // cannot restore a stale session after navigating away from login.
    try {
      localStorage.removeItem("bono-auth");
    } catch {
      // ignore
    }
    toast.success(t("success.logout"));
    // Replace the current history entry AND push /login so that pressing the
    // browser back button always lands on /login, never on a protected route.
    window.history.replaceState(null, "", "/login");
    window.history.pushState(null, "", "/login");
    void router.navigate({ to: "/login", replace: true });
  }

  function getDashboardPath() {
    if (isAdmin) return "/admin/dashboard";
    if (isLawyer) return "/lawyer/dashboard";
    return "/user/dashboard";
  }

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "?";

  return (
    <header className="sticky top-0 z-50 bg-card border-b border-border shadow-subtle h-16 flex items-center">
      <div className="w-full px-3 sm:px-5 flex items-center justify-between gap-2">
        {/* Left: hamburger (mobile, dashboard only) + logo */}
        <div className="flex items-center gap-2 min-w-0">
          {/* Hamburger — only shown in dashboard context (when onHamburgerClick provided) on mobile */}
          {onHamburgerClick && (
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden shrink-0 w-10 h-10 text-foreground hover:bg-muted"
              onClick={onHamburgerClick}
              aria-label="Toggle navigation menu"
              data-ocid="header.hamburger.button"
            >
              <Menu className="w-5 h-5" />
            </Button>
          )}

          <Link to="/" data-ocid="header.logo.link" className="flex-shrink-0">
            <BonoBrandLogo size="md" />
          </Link>
        </div>

        {/* Center nav (public pages, desktop only) */}
        {showNav && (
          <nav
            className="hidden md:flex items-center gap-6"
            aria-label="Main navigation"
          >
            {!isAuthenticated && (
              <>
                <Link
                  to="/about"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  data-ocid="header.about.link"
                >
                  {t("nav.about")}
                </Link>
                <Link
                  to="/how-it-works"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  data-ocid="header.how_it_works.link"
                >
                  {t("nav.howItWorks")}
                </Link>
                <Link
                  to="/faq"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  data-ocid="header.faq.link"
                >
                  {t("nav.faq")}
                </Link>
              </>
            )}
          </nav>
        )}

        {/* Right: language toggle + user actions */}
        <div className="flex items-center gap-1.5 ml-auto shrink-0">
          <LanguageToggle />

          {isAuthenticated && user ? (
            <>
              <NotificationBell />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="flex items-center gap-1 px-1.5 h-10"
                    data-ocid="header.user_menu.toggle"
                  >
                    <Avatar className="w-8 h-8">
                      <AvatarFallback className="bg-primary text-primary-foreground text-xs font-semibold">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden sm:block text-sm font-medium max-w-[90px] truncate">
                      {user.name}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-56"
                  data-ocid="header.user_menu.dropdown_menu"
                >
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col gap-1">
                      <p className="font-semibold text-sm">{user.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {user.email}
                      </p>
                      <Badge
                        variant="outline"
                        className={`w-fit text-xs mt-1 ${ROLE_COLORS[user.role] ?? ""}`}
                      >
                        {user.role}
                      </Badge>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link
                      to={getDashboardPath()}
                      data-ocid="header.dashboard.link"
                    >
                      <User className="w-4 h-4 mr-2" />
                      {t("nav.dashboard")}
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => void handleLogout()}
                    className="text-destructive focus:text-destructive"
                    data-ocid="header.logout.button"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    {t("auth.logout")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="flex items-center gap-1.5">
              <Button
                variant="ghost"
                asChild
                size="sm"
                data-ocid="header.login.button"
              >
                <Link to="/login">{t("nav.signIn")}</Link>
              </Button>
              <Button
                asChild
                size="sm"
                className="btn-legal-primary"
                data-ocid="header.register.button"
              >
                <Link to="/register">{t("nav.getStarted")}</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
