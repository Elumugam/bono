import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
} from "@tanstack/react-router";
import { Suspense, lazy, useEffect, useState } from "react";
import { Toaster } from "sonner";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { AdminLayout } from "./components/Layout/AdminLayout";
import { LawyerLayout } from "./components/Layout/LawyerLayout";
import { PublicLayout } from "./components/Layout/PublicLayout";
import { UserLayout } from "./components/Layout/UserLayout";
import { FullPageSpinner } from "./components/ui/Spinner";
import { useSyncBackend } from "./hooks/use-auth";
import { useAuthStore } from "./lib/auth-store";

// Lazy-loaded pages
const HomePage = lazy(() => import("./pages/HomePage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const HowItWorksPage = lazy(() => import("./pages/HowItWorksPage"));
const PrivacyPage = lazy(() => import("./pages/PrivacyPage"));
const TermsPage = lazy(() => import("./pages/TermsPage"));
const FaqPage = lazy(() => import("./pages/FaqPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));

// Auth pages
const LoginPage = lazy(() => import("./pages/auth/LoginPage"));
const RegisterPage = lazy(() => import("./pages/auth/RegisterPage"));
const LawyerRegisterPage = lazy(
  () => import("./pages/auth/LawyerRegisterPage"),
);
const ChangePasswordPage = lazy(
  () => import("./pages/auth/ChangePasswordPage"),
);

// User pages
const UserDashboard = lazy(() => import("./pages/user/DashboardPage"));
const UserCasesPage = lazy(() => import("./pages/user/CasesPage"));
const UserCaseDetailPage = lazy(() => import("./pages/user/CaseDetailPage"));
const UserFileCasePage = lazy(() => import("./pages/user/FileCasePage"));
const UserChatPage = lazy(() => import("./pages/user/ChatPage"));
const UserComplaintsPage = lazy(() => import("./pages/user/ComplaintsPage"));
const UserLawyerRequestPage = lazy(
  () => import("./pages/user/LawyerRequestPage"),
);
const UserLawyerDirectoryPage = lazy(
  () => import("./pages/user/LawyerDirectoryPage"),
);
const UserCaseInformationPage = lazy(
  () => import("./pages/user/CaseInformationPage"),
);

// Lawyer pages
const LawyerDashboard = lazy(() => import("./pages/lawyer/DashboardPage"));
const LawyerCasesPage = lazy(() => import("./pages/lawyer/CasesPage"));
const LawyerCaseDetailPage = lazy(
  () => import("./pages/lawyer/CaseDetailPage"),
);
const LawyerChatPage = lazy(() => import("./pages/lawyer/ChatPage"));
const LawyerBonoCardPage = lazy(() => import("./pages/lawyer/BonoCardPage"));

// Chatbot + Voice pages
const ChatbotPage = lazy(() => import("./pages/ChatbotPage"));
const VoiceChatPage = lazy(() => import("./pages/VoiceChatPage"));

// Admin pages
const AdminDashboard = lazy(() => import("./pages/admin/DashboardPage"));
const AdminUsersPage = lazy(() => import("./pages/admin/UsersPage"));
const AdminLawyersPage = lazy(() => import("./pages/admin/LawyersPage"));
const AdminCasesPage = lazy(() => import("./pages/admin/CasesPage"));
const AdminCaseDetailPage = lazy(() => import("./pages/admin/CaseDetailPage"));
const AdminComplaintsPage = lazy(() => import("./pages/admin/ComplaintsPage"));
const AdminReportsPage = lazy(() => import("./pages/admin/ReportsPage"));
const AdminUserManagementPage = lazy(
  () => import("./pages/admin/UserManagementPage"),
);
const AdminHelplinesPage = lazy(
  () => import("./pages/admin/HelplineManagementPage"),
);
const AdminAnalyticsPage = lazy(() => import("./pages/admin/AnalyticsPage"));
const AdminCaseFilingLinksPage = lazy(
  () => import("./pages/admin/CaseFilingLinksPage"),
);
const AdminNotificationsPage = lazy(
  () => import("./pages/admin/NotificationsPage"),
);
const AdminCaseInfoPage = lazy(() => import("./pages/admin/CaseInfoPage"));

// ─── Store accessors (safe to call outside React components) ─────────────────

function getRole() {
  return useAuthStore.getState().role;
}
function getUser() {
  return useAuthStore.getState().user;
}
function getIsHydrated() {
  return useAuthStore.getState().isHydrated;
}

function wrap(Component: React.LazyExoticComponent<() => React.ReactElement>) {
  return () => (
    <Suspense fallback={<FullPageSpinner />}>
      <Component />
    </Suspense>
  );
}

// ─── Root ───
const rootRoute = createRootRoute({
  component: () => <Outlet />,
});

// ─── Public Layout ───
const publicLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "public-layout",
  component: PublicLayout,
});

const indexRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: "/",
  component: wrap(HomePage),
});
const aboutRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: "/about",
  component: wrap(AboutPage),
});
const howItWorksRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: "/how-it-works",
  component: wrap(HowItWorksPage),
});
const privacyRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: "/privacy",
  component: wrap(PrivacyPage),
});
const termsRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: "/terms",
  component: wrap(TermsPage),
});
const faqRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: "/faq",
  component: wrap(FaqPage),
});

// Login route — redirects authenticated users to their correct dashboard
const loginRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: "/login",
  beforeLoad: () => {
    if (!getIsHydrated()) return;
    const user = getUser();
    const role = getRole();
    if (user && role) {
      const dest =
        role === "Admin"
          ? "/admin/dashboard"
          : role === "Lawyer"
            ? "/lawyer/dashboard"
            : "/user/dashboard";
      throw redirect({ to: dest, replace: true });
    }
  },
  component: wrap(LoginPage),
});

const registerRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: "/register",
  component: wrap(RegisterPage),
});
const lawyerRegisterRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: "/register/lawyer",
  component: wrap(LawyerRegisterPage),
});
const changePasswordRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: "/auth/change-password",
  component: wrap(ChangePasswordPage),
});
const chatbotRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: "/chatbot",
  component: wrap(ChatbotPage),
});
const notFoundRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: "*",
  component: wrap(NotFoundPage),
});

// ─── Admin Layout (protected — Admin role only) ───
const adminLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "admin-layout",
  component: AdminLayout,
  beforeLoad: ({ location }) => {
    if (!getIsHydrated()) return;
    const user = getUser();
    if (!user)
      throw redirect({
        to: "/login",
        search: { returnUrl: location.href },
        replace: true,
      });
    const role = getRole();
    if (role === "Lawyer")
      throw redirect({ to: "/lawyer/dashboard", replace: true });
    if (role === "User")
      throw redirect({ to: "/user/dashboard", replace: true });
  },
});

// ─── User Layout (protected — User role) ───
const userLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "user-layout",
  component: UserLayout,
  beforeLoad: ({ location }) => {
    if (!getIsHydrated()) return;
    const user = getUser();
    if (!user)
      throw redirect({
        to: "/login",
        search: { returnUrl: location.href },
        replace: true,
      });
    const role = getRole();
    if (role === "Admin")
      throw redirect({ to: "/admin/dashboard", replace: true });
    if (role === "Lawyer")
      throw redirect({ to: "/lawyer/dashboard", replace: true });
  },
});

// ─── Lawyer Layout (protected — Lawyer role) ───
const lawyerLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "lawyer-layout",
  component: LawyerLayout,
  beforeLoad: ({ location }) => {
    if (!getIsHydrated()) return;
    const user = getUser();
    if (!user)
      throw redirect({
        to: "/login",
        search: { returnUrl: location.href },
        replace: true,
      });
    const role = getRole();
    if (role === "Admin")
      throw redirect({ to: "/admin/dashboard", replace: true });
    if (role === "User")
      throw redirect({ to: "/user/dashboard", replace: true });
  },
});

// ─── User routes ───
const userDashboardRoute = createRoute({
  getParentRoute: () => userLayoutRoute,
  path: "/user/dashboard",
  beforeLoad: () => {
    if (!getIsHydrated()) return;
    const role = getRole();
    if (role === "Admin")
      throw redirect({ to: "/admin/dashboard", replace: true });
    if (role === "Lawyer")
      throw redirect({ to: "/lawyer/dashboard", replace: true });
  },
  component: wrap(UserDashboard),
});
const userCasesRoute = createRoute({
  getParentRoute: () => userLayoutRoute,
  path: "/user/cases",
  component: wrap(UserCasesPage),
});
const userCaseDetailRoute = createRoute({
  getParentRoute: () => userLayoutRoute,
  path: "/user/cases/$caseId",
  component: wrap(UserCaseDetailPage),
});
const userFileCaseRoute = createRoute({
  getParentRoute: () => userLayoutRoute,
  path: "/user/file-case",
  component: wrap(UserFileCasePage),
});
const userChatRoute = createRoute({
  getParentRoute: () => userLayoutRoute,
  path: "/user/chat/$caseId",
  component: wrap(UserChatPage),
});
const userComplaintsRoute = createRoute({
  getParentRoute: () => userLayoutRoute,
  path: "/user/complaints",
  component: wrap(UserComplaintsPage),
});
const userLawyerRequestRoute = createRoute({
  getParentRoute: () => userLayoutRoute,
  path: "/user/lawyer-request",
  component: wrap(UserLawyerRequestPage),
});
const userLawyerDirectoryRoute = createRoute({
  getParentRoute: () => userLayoutRoute,
  path: "/user/lawyers",
  component: wrap(UserLawyerDirectoryPage),
});
const userCaseInformationRoute = createRoute({
  getParentRoute: () => userLayoutRoute,
  path: "/user/case-info",
  component: wrap(UserCaseInformationPage),
});

// ─── Lawyer routes ───
const lawyerDashboardRoute = createRoute({
  getParentRoute: () => lawyerLayoutRoute,
  path: "/lawyer/dashboard",
  beforeLoad: () => {
    if (!getIsHydrated()) return;
    const role = getRole();
    if (role === "Admin")
      throw redirect({ to: "/admin/dashboard", replace: true });
    if (role === "User")
      throw redirect({ to: "/user/dashboard", replace: true });
  },
  component: wrap(LawyerDashboard),
});
const lawyerCasesRoute = createRoute({
  getParentRoute: () => lawyerLayoutRoute,
  path: "/lawyer/cases",
  component: wrap(LawyerCasesPage),
});
const lawyerCaseDetailRoute = createRoute({
  getParentRoute: () => lawyerLayoutRoute,
  path: "/lawyer/cases/$caseId",
  component: wrap(LawyerCaseDetailPage),
});
const lawyerBonoCardRoute = createRoute({
  getParentRoute: () => lawyerLayoutRoute,
  path: "/lawyer/bono-card",
  component: wrap(LawyerBonoCardPage),
});
const lawyerChatRoute = createRoute({
  getParentRoute: () => lawyerLayoutRoute,
  path: "/lawyer/chat/$caseId",
  component: wrap(LawyerChatPage),
});

// ─── Admin routes ───
const adminDashboardRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: "/admin/dashboard",
  beforeLoad: () => {
    if (!getIsHydrated()) return;
    const role = getRole();
    if (role === "User")
      throw redirect({ to: "/user/dashboard", replace: true });
    if (role === "Lawyer")
      throw redirect({ to: "/lawyer/dashboard", replace: true });
  },
  component: wrap(AdminDashboard),
});
const adminUsersRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: "/admin/users",
  component: wrap(AdminUsersPage),
});
const adminLawyersRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: "/admin/lawyers",
  component: wrap(AdminLawyersPage),
});
const adminCasesRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: "/admin/cases",
  component: wrap(AdminCasesPage),
});
const adminCaseDetailRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: "/admin/cases/$caseId",
  component: wrap(AdminCaseDetailPage),
});
const adminComplaintsRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: "/admin/complaints",
  component: wrap(AdminComplaintsPage),
});
const adminReportsRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: "/admin/reports",
  component: wrap(AdminReportsPage),
});
const adminUserManagementRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: "/admin/user-management",
  component: wrap(AdminUserManagementPage),
});
const adminHelplinesRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: "/admin/helplines",
  component: wrap(AdminHelplinesPage),
});
const adminAnalyticsRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: "/admin/analytics",
  component: wrap(AdminAnalyticsPage),
});
const adminCaseFilingLinksRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: "/admin/case-filing-links",
  component: wrap(AdminCaseFilingLinksPage),
});
const adminNotificationsRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: "/admin/notifications",
  component: wrap(AdminNotificationsPage),
});
const adminCaseInfoRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: "/admin/case-info",
  component: wrap(AdminCaseInfoPage),
});

// ─── Authenticated Layout (role-agnostic) ───
const authenticatedLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "authenticated-layout",
  component: PublicLayout,
  beforeLoad: ({ location }) => {
    if (!getIsHydrated()) return;
    const user = getUser();
    if (!user)
      throw redirect({
        to: "/login",
        search: { returnUrl: location.href },
        replace: true,
      });
  },
});
const voiceChatRoute = createRoute({
  getParentRoute: () => authenticatedLayoutRoute,
  path: "/voice-chat",
  component: wrap(VoiceChatPage),
});

const routeTree = rootRoute.addChildren([
  publicLayoutRoute.addChildren([
    indexRoute,
    aboutRoute,
    howItWorksRoute,
    privacyRoute,
    termsRoute,
    faqRoute,
    loginRoute,
    registerRoute,
    lawyerRegisterRoute,
    changePasswordRoute,
    chatbotRoute,
    notFoundRoute,
  ]),
  authenticatedLayoutRoute.addChildren([voiceChatRoute]),
  userLayoutRoute.addChildren([
    userDashboardRoute,
    userCasesRoute,
    userCaseDetailRoute,
    userFileCaseRoute,
    userChatRoute,
    userComplaintsRoute,
    userLawyerRequestRoute,
    userLawyerDirectoryRoute,
    userCaseInformationRoute,
  ]),
  lawyerLayoutRoute.addChildren([
    lawyerDashboardRoute,
    lawyerCasesRoute,
    lawyerCaseDetailRoute,
    lawyerChatRoute,
    lawyerBonoCardRoute,
  ]),
  adminLayoutRoute.addChildren([
    adminDashboardRoute,
    adminUsersRoute,
    adminLawyersRoute,
    adminCasesRoute,
    adminCaseDetailRoute,
    adminComplaintsRoute,
    adminReportsRoute,
    adminUserManagementRoute,
    adminHelplinesRoute,
    adminAnalyticsRoute,
    adminCaseFilingLinksRoute,
    adminNotificationsRoute,
    adminCaseInfoRoute,
  ]),
]);

const router = createRouter({
  routeTree,
  defaultNotFoundComponent: () => null,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

// ─── Hydration Gate ───────────────────────────────────────────────────────────

const HYDRATION_TIMEOUT_MS = 15_000;

function HydrationGate({ children }: { children: React.ReactNode }) {
  // Kick off canister session resolution; renders spinner until isHydrated=true
  useSyncBackend();
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const [timedOut, setTimedOut] = useState(false);

  // If hydration takes more than 15 seconds, show a fallback instead of
  // an infinite spinner so the user knows what's happening.
  useEffect(() => {
    if (isHydrated) return;
    const timer = setTimeout(() => setTimedOut(true), HYDRATION_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [isHydrated]);

  if (isHydrated) return <>{children}</>;

  if (timedOut) {
    return (
      <div
        className="min-h-screen flex items-center justify-center bg-background p-6"
        data-ocid="hydration_gate.timeout.page"
        role="alert"
      >
        <div className="text-center space-y-4 max-w-sm">
          <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mx-auto">
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-muted-foreground"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </div>
          <h2 className="font-display font-bold text-lg text-foreground">
            Unable to load
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            The application is taking too long to start. Please check your
            internet connection and refresh the page.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-colors min-h-[44px]"
            data-ocid="hydration_gate.refresh.button"
          >
            Refresh Page
          </button>
        </div>
      </div>
    );
  }

  return <FullPageSpinner />;
}

// ─── App Root ─────────────────────────────────────────────────────────────────

function AppRoot() {
  return (
    <ErrorBoundary>
      <HydrationGate>
        <RouterProvider router={router} />
        <Toaster position="top-right" richColors closeButton />
      </HydrationGate>
    </ErrorBoundary>
  );
}

export default function App() {
  return <AppRoot />;
}
