import { Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "../../hooks/use-auth";
import { FullPageSpinner } from "../ui/Spinner";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";

export function DashboardLayout() {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      void navigate({ to: "/login", replace: true });
    }
  }, [isAuthenticated, isLoading, navigate]);

  // Close sidebar on route change on mobile
  function handleNavItemClick() {
    setMobileSidebarOpen(false);
  }

  if (isLoading) return <FullPageSpinner />;
  if (!isAuthenticated) return <FullPageSpinner />;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header
        showNav={false}
        onHamburgerClick={() => setMobileSidebarOpen((v) => !v)}
      />
      <div className="flex flex-1 overflow-hidden">
        {/* Mobile backdrop overlay */}
        {mobileSidebarOpen && (
          <div
            className="fixed inset-0 z-30 bg-foreground/40 md:hidden"
            onClick={() => setMobileSidebarOpen(false)}
            onKeyDown={(e) => e.key === "Escape" && setMobileSidebarOpen(false)}
            aria-hidden="true"
            data-ocid="sidebar.backdrop"
          />
        )}

        <Sidebar
          mobileOpen={mobileSidebarOpen}
          onNavItemClick={handleNavItemClick}
        />

        <main
          className="flex-1 overflow-y-auto bg-background"
          data-ocid="dashboard.main.panel"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
