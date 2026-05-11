/**
 * UserLayout — header-only top-nav layout for the User role.
 * NO sidebar. Clean, card-based, modern. Teal CTAs.
 * Auth guard redirects unauthenticated users to /login.
 */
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
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  Link,
  Outlet,
  useNavigate,
  useRouterState,
} from "@tanstack/react-router";
import { ChevronDown, LogOut, Menu } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { BonoBrandLogo } from "../../components/BonoBrandLogo";
import { useAuth } from "../../hooks/use-auth";
import { apiLogout } from "../../lib/api";
import { useI18n } from "../../lib/i18n";
import { LanguageToggle } from "../ui/LanguageToggle";
import { NotificationBell } from "../ui/NotificationBell";
import { FullPageSpinner } from "../ui/Spinner";

const USER_NAV_LINKS = [
  { labelEn: "Dashboard", to: "/user/dashboard" },
  { labelEn: "My Cases", to: "/user/cases" },
  { labelEn: "File a Case", to: "/user/file-case" },
  { labelEn: "Case Info", to: "/user/case-info" },
  { labelEn: "Support", to: "/user/complaints" },
];

export function UserLayout() {
  const { isAuthenticated, isLoading, isAdmin, isLawyer, user, logout } =
    useAuth();
  const navigate = useNavigate();
  const { t } = useI18n();
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      void navigate({ to: "/login", replace: true });
    } else if (isAdmin) {
      void navigate({ to: "/admin/dashboard", replace: true });
    } else if (isLawyer) {
      void navigate({ to: "/lawyer/dashboard", replace: true });
    }
  }, [isAuthenticated, isLoading, isAdmin, isLawyer, navigate]);

  if (isLoading) return <FullPageSpinner />;
  if (!isAuthenticated) return <FullPageSpinner />;

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "?";

  async function handleLogout() {
    try {
      await apiLogout();
    } catch {
      /* ignore */
    }
    logout();
    toast.success(t("success.logout"));
    // Prevent back navigation to protected pages after logout
    window.history.replaceState(null, "", "/login");
    void navigate({ to: "/login", replace: true });
  }

  return (
    <div
      className="min-h-screen flex flex-col bg-background"
      data-ocid="user.layout.panel"
    >
      {/* ── User top nav header — teal-accented ── */}
      <header
        className="sticky top-0 z-50 border-b shadow-subtle h-16 flex items-center"
        style={{
          background: "oklch(0.97 0.008 190)",
          borderColor: "oklch(0.85 0.04 190)",
        }}
        data-ocid="user.header.panel"
      >
        <div className="container-legal w-full flex items-center justify-between gap-2">
          {/* Logo */}
          <Link
            to="/user/dashboard"
            className="shrink-0"
            data-ocid="user.header.logo.link"
          >
            <BonoBrandLogo size="md" />
          </Link>

          {/* Desktop nav links */}
          <nav
            className="hidden md:flex items-center gap-1"
            aria-label="User navigation"
          >
            {USER_NAV_LINKS.map((link) => {
              const isActive =
                currentPath === link.to ||
                currentPath.startsWith(`${link.to}/`);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors min-h-[36px] flex items-center ${
                    isActive
                      ? "bg-accent/15 text-accent font-semibold"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                  data-ocid={`user.header.${link.labelEn.toLowerCase().replace(/\s/g, "_")}.link`}
                >
                  {link.labelEn}
                </Link>
              );
            })}
          </nav>

          {/* Right controls */}
          <div className="flex items-center gap-1 sm:gap-1.5 ml-auto md:ml-0 shrink-0">
            <LanguageToggle />
            <NotificationBell />

            {/* User avatar dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="flex items-center gap-1 px-1.5 h-10"
                  data-ocid="user.header.user_menu.toggle"
                >
                  <Avatar className="w-8 h-8">
                    <AvatarFallback className="bg-accent text-accent-foreground text-xs font-semibold">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden sm:block text-sm font-medium max-w-[80px] truncate">
                    {user?.name}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-52"
                data-ocid="user.header.user_menu.dropdown_menu"
              >
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col gap-1">
                    <p className="font-semibold text-sm">{user?.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {user?.email}
                    </p>
                    <Badge
                      variant="outline"
                      className="w-fit text-xs mt-1 bg-accent/10 text-accent border-accent/30"
                    >
                      User
                    </Badge>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => void handleLogout()}
                  className="text-destructive focus:text-destructive"
                  data-ocid="user.header.logout.button"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  {t("auth.logout")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Mobile hamburger — placed last to appear rightmost on mobile */}
            <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden shrink-0 w-10 h-10"
                  aria-label="Open navigation"
                  data-ocid="user.header.hamburger.button"
                >
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 p-0 bg-card">
                <div className="px-5 py-4 border-b border-border">
                  <BonoBrandLogo size="md" />
                </div>
                <nav
                  className="flex flex-col py-3 px-3"
                  aria-label="Mobile user navigation"
                >
                  {USER_NAV_LINKS.map((link) => {
                    const isActive =
                      currentPath === link.to ||
                      currentPath.startsWith(`${link.to}/`);
                    return (
                      <Link
                        key={link.to}
                        to={link.to}
                        onClick={() => setSheetOpen(false)}
                        className={`flex items-center px-3 py-3 rounded-md text-sm font-medium transition-colors min-h-[44px] ${
                          isActive
                            ? "bg-accent/15 text-accent font-semibold"
                            : "text-muted-foreground hover:text-foreground hover:bg-muted"
                        }`}
                        data-ocid={`user.mobile_nav.${link.labelEn.toLowerCase().replace(/\s/g, "_")}.link`}
                      >
                        {link.labelEn}
                      </Link>
                    );
                  })}
                  <div className="mt-4 pt-4 border-t border-border px-1">
                    <button
                      type="button"
                      onClick={() => {
                        setSheetOpen(false);
                        void handleLogout();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-3 rounded-md text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors min-h-[44px]"
                      data-ocid="user.mobile_nav.logout.button"
                    >
                      <LogOut className="w-4 h-4" />
                      {t("auth.logout")}
                    </button>
                  </div>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* ── Main content ── */}
      <main
        className="flex-1 bg-background overflow-x-hidden"
        data-ocid="user.main.panel"
      >
        <Outlet />
      </main>
    </div>
  );
}
