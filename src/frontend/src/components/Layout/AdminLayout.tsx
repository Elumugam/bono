/**
 * AdminLayout — sidebar-based layout exclusively for Admin role.
 * Deep navy sidebar, teal active items, collapsible on desktop, drawer on mobile.
 * Auth guard redirects non-admins to /login.
 */
import { Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "../../hooks/use-auth";
import { FullPageSpinner } from "../ui/Spinner";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";

export function AdminLayout() {
  const { isAuthenticated, isLoading, isAdmin, isLawyer } = useAuth();
  const navigate = useNavigate();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      void navigate({ to: "/login", replace: true });
    } else if (!isAdmin) {
      const destination = isLawyer ? "/lawyer/dashboard" : "/user/dashboard";
      void navigate({ to: destination, replace: true });
    }
  }, [isAuthenticated, isLoading, isAdmin, isLawyer, navigate]);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (mobileSidebarOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileSidebarOpen]);

  // Close drawer on Escape key
  useEffect(() => {
    if (!mobileSidebarOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setMobileSidebarOpen(false);
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [mobileSidebarOpen]);

  if (isLoading) return <FullPageSpinner />;
  if (!isAuthenticated || !isAdmin) return <FullPageSpinner />;

  return (
    <div
      className="min-h-screen flex flex-col bg-background"
      data-ocid="admin.layout.panel"
    >
      {/* Sticky header — 64px height */}
      <Header
        showNav={false}
        onHamburgerClick={() => setMobileSidebarOpen((v) => !v)}
        layoutType="admin"
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Mobile overlay backdrop */}
        {mobileSidebarOpen && (
          <div
            className="fixed inset-0 top-16 z-30 bg-black/50 md:hidden"
            onClick={() => setMobileSidebarOpen(false)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setMobileSidebarOpen(false);
            }}
            role="button"
            tabIndex={-1}
            aria-label="Close navigation"
            data-ocid="admin.sidebar.backdrop"
          />
        )}

        <Sidebar
          mobileOpen={mobileSidebarOpen}
          onNavItemClick={() => setMobileSidebarOpen(false)}
        />

        {/* Main content — offset by sidebar width on desktop; full-width on mobile */}
        <main
          className="flex-1 overflow-y-auto overflow-x-hidden bg-background min-w-0"
          data-ocid="admin.main.panel"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
