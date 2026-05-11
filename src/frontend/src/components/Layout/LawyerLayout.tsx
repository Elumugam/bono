/**
 * LawyerLayout — professional header-only top-nav layout for the Lawyer role.
 * NO sidebar. Distinct visual identity from UserLayout (navy header accent).
 * Auth guard redirects non-lawyers to /login.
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
import { ChevronDown, CreditCard, LogOut, Menu } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { BonoBrandLogo } from "../../components/BonoBrandLogo";
import { useAuth } from "../../hooks/use-auth";
import { apiLogout } from "../../lib/api";
import { useI18n } from "../../lib/i18n";
import { LanguageToggle } from "../ui/LanguageToggle";
import { NotificationBell } from "../ui/NotificationBell";
import { FullPageSpinner } from "../ui/Spinner";

const LAWYER_NAV_LINKS = [
  { labelEn: "Dashboard", to: "/lawyer/dashboard", icon: null },
  { labelEn: "My Cases", to: "/lawyer/cases", icon: null },
  { labelEn: "BONO Card", to: "/lawyer/bono-card", icon: CreditCard },
];

export function LawyerLayout() {
  const { isAuthenticated, isLoading, isAdmin, isUser, user, logout } =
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
    } else if (isUser) {
      void navigate({ to: "/user/dashboard", replace: true });
    }
  }, [isAuthenticated, isLoading, isAdmin, isUser, navigate]);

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
      data-ocid="lawyer.layout.panel"
    >
      {/* ── Lawyer top nav — navy-accented header (distinct from UserLayout) ── */}
      <header
        className="sticky top-0 z-50 border-b shadow-subtle h-16 flex items-center"
        style={{
          background: "var(--color-lawyer-header)",
          borderColor: "oklch(0.30 0.07 248)",
        }}
        data-ocid="lawyer.header.panel"
      >
        <div className="container-legal w-full flex items-center justify-between gap-2">
          {/* Logo (on-dark variant for navy background) */}
          <Link
            to="/lawyer/dashboard"
            className="shrink-0"
            data-ocid="lawyer.header.logo.link"
          >
            <BonoBrandLogo size="md" onDark />
          </Link>

          {/* Desktop nav links */}
          <nav
            className="hidden md:flex items-center gap-1"
            aria-label="Lawyer navigation"
          >
            {LAWYER_NAV_LINKS.map((link) => {
              const isActive =
                currentPath === link.to ||
                currentPath.startsWith(`${link.to}/`);
              const Icon = link.icon;
              return (
                <Link
                  key={link.labelEn}
                  to={link.to}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors min-h-[36px] flex items-center gap-1.5 ${
                    isActive
                      ? "bg-white/15 text-white font-semibold"
                      : "text-white/70 hover:text-white hover:bg-white/10"
                  }`}
                  data-ocid={`lawyer.header.${link.labelEn.toLowerCase().replace(/\s/g, "_")}.link`}
                >
                  {Icon && <Icon className="w-3.5 h-3.5" />}
                  {link.labelEn}
                </Link>
              );
            })}
          </nav>

          {/* Right controls */}
          <div className="flex items-center gap-1 sm:gap-1.5 ml-auto md:ml-0 shrink-0">
            {/* Language toggle — onDark for readable contrast on navy header */}
            <LanguageToggle onDark />
            <NotificationBell />

            {/* Lawyer avatar dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="flex items-center gap-1 px-1.5 h-10 text-white hover:bg-white/10 hover:text-white"
                  data-ocid="lawyer.header.user_menu.toggle"
                >
                  <Avatar className="w-8 h-8">
                    <AvatarFallback className="bg-accent text-accent-foreground text-xs font-semibold">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden sm:block text-sm font-medium max-w-[80px] truncate text-white">
                    {user?.name}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-white/60 shrink-0" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-52"
                data-ocid="lawyer.header.user_menu.dropdown_menu"
              >
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col gap-1">
                    <p className="font-semibold text-sm">{user?.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {user?.email}
                    </p>
                    <Badge
                      variant="outline"
                      className="w-fit text-xs mt-1"
                      style={{
                        background: "oklch(0.52 0.18 190 / 0.12)",
                        color: "oklch(0.36 0.14 190)",
                        borderColor: "oklch(0.52 0.18 190 / 0.3)",
                      }}
                    >
                      Lawyer
                    </Badge>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => void handleLogout()}
                  className="text-destructive focus:text-destructive"
                  data-ocid="lawyer.header.logout.button"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  {t("auth.logout")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Mobile hamburger */}
            <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden shrink-0 w-10 h-10 text-white hover:bg-white/10 hover:text-white"
                  aria-label="Open navigation"
                  data-ocid="lawyer.header.hamburger.button"
                >
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="left"
                className="w-72 p-0"
                style={{ background: "var(--color-lawyer-header)" }}
              >
                <div className="px-5 py-4 border-b border-white/15">
                  <BonoBrandLogo size="md" onDark />
                </div>
                <nav
                  className="flex flex-col py-3 px-3"
                  aria-label="Mobile lawyer navigation"
                >
                  {LAWYER_NAV_LINKS.map((link) => {
                    const isActive =
                      currentPath === link.to ||
                      currentPath.startsWith(`${link.to}/`);
                    const Icon = link.icon;
                    return (
                      <Link
                        key={link.labelEn}
                        to={link.to}
                        onClick={() => setSheetOpen(false)}
                        className={`flex items-center gap-2 px-3 py-3 rounded-md text-sm font-medium transition-colors min-h-[44px] ${
                          isActive
                            ? "bg-white/15 text-white font-semibold"
                            : "text-white/70 hover:text-white hover:bg-white/10"
                        }`}
                        data-ocid={`lawyer.mobile_nav.${link.labelEn.toLowerCase().replace(/\s/g, "_")}.link`}
                      >
                        {Icon && <Icon className="w-4 h-4" />}
                        {link.labelEn}
                      </Link>
                    );
                  })}
                  <div className="mt-4 pt-4 border-t border-white/15 px-1">
                    <button
                      type="button"
                      onClick={() => {
                        setSheetOpen(false);
                        void handleLogout();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-3 rounded-md text-sm font-medium text-red-300 hover:bg-white/10 transition-colors min-h-[44px]"
                      data-ocid="lawyer.mobile_nav.logout.button"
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

      {/* ── Main content — slightly off-white for professional feel ── */}
      <main
        className="flex-1 overflow-x-hidden"
        style={{ background: "oklch(0.96 0.006 250)" }}
        data-ocid="lawyer.main.panel"
      >
        <Outlet />
      </main>
    </div>
  );
}
