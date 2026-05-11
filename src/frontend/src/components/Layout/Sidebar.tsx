import { cn } from "@/lib/utils";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  AlertCircle,
  BarChart2,
  BarChart3,
  Bell,
  BookOpen,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  FileText,
  LayoutDashboard,
  LineChart,
  Link2,
  MessageSquare,
  Phone,
  Scale,
  UserCog,
  UserPlus,
  Users,
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "../../hooks/use-auth";
import { BonoBrandLogo } from "../BonoBrandLogo";

interface NavItem {
  label: string;
  to: string;
  icon: React.ReactNode;
  ocid: string;
}

const USER_NAV: NavItem[] = [
  {
    label: "Dashboard",
    to: "/user/dashboard",
    icon: <LayoutDashboard className="w-5 h-5" />,
    ocid: "sidebar.dashboard.link",
  },
  {
    label: "My Cases",
    to: "/user/cases",
    icon: <Briefcase className="w-5 h-5" />,
    ocid: "sidebar.cases.link",
  },
  {
    label: "File a Case",
    to: "/user/file-case",
    icon: <FileText className="w-5 h-5" />,
    ocid: "sidebar.file_case.link",
  },
  {
    label: "Case Information",
    to: "/user/case-info",
    icon: <BookOpen className="w-5 h-5" />,
    ocid: "sidebar.case_info.link",
  },
  {
    label: "Complaints",
    to: "/user/complaints",
    icon: <AlertCircle className="w-5 h-5" />,
    ocid: "sidebar.complaints.link",
  },
  {
    label: "Request Lawyer",
    to: "/user/lawyer-request",
    icon: <UserPlus className="w-5 h-5" />,
    ocid: "sidebar.lawyer_request.link",
  },
];

const LAWYER_NAV: NavItem[] = [
  {
    label: "Dashboard",
    to: "/lawyer/dashboard",
    icon: <LayoutDashboard className="w-5 h-5" />,
    ocid: "sidebar.dashboard.link",
  },
  {
    label: "My Cases",
    to: "/lawyer/cases",
    icon: <Briefcase className="w-5 h-5" />,
    ocid: "sidebar.cases.link",
  },
];

// Admin nav — ordered: Dashboard, Cases, Lawyers, Users, Reports, User Management, Helplines, Analytics, Case Filing Links
const ADMIN_NAV: NavItem[] = [
  {
    label: "Dashboard",
    to: "/admin/dashboard",
    icon: <BarChart3 className="w-5 h-5" />,
    ocid: "sidebar.dashboard.link",
  },
  {
    label: "Cases",
    to: "/admin/cases",
    icon: <Briefcase className="w-5 h-5" />,
    ocid: "sidebar.cases.link",
  },
  {
    label: "Lawyers",
    to: "/admin/lawyers",
    icon: <Scale className="w-5 h-5" />,
    ocid: "sidebar.lawyers.link",
  },
  {
    label: "Users",
    to: "/admin/users",
    icon: <Users className="w-5 h-5" />,
    ocid: "sidebar.users.link",
  },
  {
    label: "Complaints",
    to: "/admin/complaints",
    icon: <MessageSquare className="w-5 h-5" />,
    ocid: "sidebar.complaints.link",
  },
  {
    label: "Reports",
    to: "/admin/reports",
    icon: <BarChart2 className="w-5 h-5" />,
    ocid: "sidebar.reports.link",
  },
  {
    label: "User Management",
    to: "/admin/user-management",
    icon: <UserCog className="w-5 h-5" />,
    ocid: "sidebar.user_management.link",
  },
  {
    label: "Helplines",
    to: "/admin/helplines",
    icon: <Phone className="w-5 h-5" />,
    ocid: "sidebar.helplines.link",
  },
  {
    label: "Analytics",
    to: "/admin/analytics",
    icon: <LineChart className="w-5 h-5" />,
    ocid: "sidebar.analytics.link",
  },
  {
    label: "Case Filing Links",
    to: "/admin/case-filing-links",
    icon: <Link2 className="w-5 h-5" />,
    ocid: "sidebar.case_filing_links.link",
  },
  {
    label: "Notifications",
    to: "/admin/notifications",
    icon: <Bell className="w-5 h-5" />,
    ocid: "sidebar.notifications.link",
  },
  {
    label: "Case Information",
    to: "/admin/case-info",
    icon: <BookOpen className="w-5 h-5" />,
    ocid: "sidebar.case_info.link",
  },
];

interface SidebarProps {
  mobileOpen?: boolean;
  onNavItemClick?: () => void;
}

export function Sidebar({ mobileOpen = false, onNavItemClick }: SidebarProps) {
  const { role } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  const navItems =
    role === "Admin" ? ADMIN_NAV : role === "Lawyer" ? LAWYER_NAV : USER_NAV;

  const roleLabel = role ?? "User";
  const roleColor =
    roleLabel === "Admin"
      ? "text-red-300"
      : roleLabel === "Lawyer"
        ? "text-teal-300"
        : "text-blue-300";

  return (
    <aside
      className={cn(
        // Base — always rendered; on desktop: in-flow; on mobile: fixed overlay
        "flex flex-col shrink-0",
        "transition-transform duration-200 ease-in-out",
        // Desktop: in-flow, respects collapsed state
        "md:relative md:translate-x-0 md:z-auto",
        collapsed ? "md:w-16" : "md:w-64",
        // Mobile: fixed drawer sliding in from left, below the 64px header
        "fixed top-16 bottom-0 left-0 z-40 w-72 md:w-auto md:top-auto md:bottom-auto md:h-auto",
        mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0",
        // Background: deep navy with clear contrast
        "bg-[oklch(0.22_0.065_248)] border-r border-[oklch(0.30_0.07_248)]",
        // Full height on desktop
        "md:min-h-[calc(100vh-64px)]",
      )}
      data-ocid="sidebar.panel"
    >
      {/* Sidebar header — logo + collapse toggle */}
      <div className="flex items-center justify-between px-3 py-3 border-b border-[oklch(0.30_0.07_248)] min-h-[56px]">
        {!collapsed && (
          <div className="flex-1 min-w-0">
            <BonoBrandLogo size="sm" onDark />
          </div>
        )}
        {/* Desktop collapse toggle — hidden on mobile */}
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          className="hidden md:flex p-1.5 rounded-md text-white/60 hover:text-white hover:bg-white/10 transition-colors ml-auto shrink-0"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          data-ocid="sidebar.toggle"
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Role indicator */}
      {!collapsed && (
        <div className="px-4 py-2.5 border-b border-[oklch(0.30_0.07_248)]">
          <p className="text-[10px] uppercase tracking-widest text-white/40 font-semibold mb-0.5">
            Signed in as
          </p>
          <p className={cn("text-sm font-bold", roleColor)}>{roleLabel}</p>
        </div>
      )}

      {/* Navigation */}
      <nav
        className="flex-1 overflow-y-auto py-2 px-2 scrollbar-thin"
        aria-label="Dashboard navigation"
      >
        <ul className="space-y-0.5">
          {navItems.map((item) => {
            const isActive =
              currentPath === item.to || currentPath.startsWith(`${item.to}/`);
            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  onClick={onNavItemClick}
                  className={cn(
                    "flex items-center gap-3 px-3 rounded-md text-sm font-medium transition-colors",
                    "min-h-[44px]",
                    isActive
                      ? // Active: teal accent bg, white text — high contrast
                        "bg-[oklch(0.52_0.18_190)] text-white shadow-sm font-semibold"
                      : // Inactive: white/75 text, subtle hover
                        "text-white/75 hover:text-white hover:bg-white/10",
                  )}
                  data-ocid={item.ocid}
                  title={collapsed ? item.label : undefined}
                >
                  <span className="shrink-0 w-5 h-5 flex items-center justify-center">
                    {item.icon}
                  </span>
                  {!collapsed && (
                    <span className="truncate leading-snug">{item.label}</span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer spacer for role info when collapsed */}
      {collapsed && (
        <div className="p-3 border-t border-[oklch(0.30_0.07_248)] flex justify-center">
          <div
            className={cn(
              "w-2 h-2 rounded-full",
              roleLabel === "Admin"
                ? "bg-red-400"
                : roleLabel === "Lawyer"
                  ? "bg-teal-400"
                  : "bg-blue-400",
            )}
            title={roleLabel}
          />
        </div>
      )}
    </aside>
  );
}
