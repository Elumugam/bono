import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { Link, useSearch } from "@tanstack/react-router";
import { formatDistanceToNow } from "date-fns";
import {
  Briefcase,
  Calendar,
  MessageSquare,
  Plus,
  Scale,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "../../hooks/use-auth";
import { useRealtimeTable } from "../../hooks/use-realtime";
import { apiGetCases } from "../../lib/api";
import type { CaseStatus } from "../../types";

const STATUS_CONFIG: Record<
  CaseStatus,
  { label: string; cls: string; dot: string }
> = {
  Pending: {
    label: "Pending",
    cls: "bg-yellow-500/15 text-yellow-700 border-yellow-400/40",
    dot: "bg-yellow-500",
  },
  InProgress: {
    label: "In Progress",
    cls: "bg-accent/15 text-accent border-accent/30",
    dot: "bg-accent",
  },
  InReview: {
    label: "In Review",
    cls: "bg-purple-500/15 text-purple-700 border-purple-400/40",
    dot: "bg-purple-500",
  },
  Approved: {
    label: "Approved",
    cls: "bg-green-500/15 text-green-700 border-green-400/40",
    dot: "bg-green-500",
  },
  Rejected: {
    label: "Rejected",
    cls: "bg-destructive/15 text-destructive border-destructive/30",
    dot: "bg-destructive",
  },
  Resolved: {
    label: "Resolved",
    cls: "bg-green-500/15 text-green-700 border-green-400/40",
    dot: "bg-green-500",
  },
};

const FILTER_TABS: Array<{ key: CaseStatus | "All"; label: string }> = [
  { key: "All", label: "All" },
  { key: "Pending", label: "Pending" },
  { key: "InProgress", label: "In Progress" },
  { key: "Approved", label: "Approved" },
  { key: "Rejected", label: "Rejected" },
];

const PAGE_SIZE = 10;

export default function UserCasesPage() {
  const { user } = useAuth();

  const searchParams = useSearch({ strict: false }) as Record<string, string>;
  const initialStatus = (searchParams?.status as CaseStatus | "All") ?? "All";

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<CaseStatus | "All">(
    initialStatus,
  );
  const [page, setPage] = useState(1);

  useEffect(() => {
    setStatusFilter(initialStatus);
  }, [initialStatus]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const filterKey = `${statusFilter}|${debouncedSearch}`;
  const prevFilterKey = useRef(filterKey);
  if (prevFilterKey.current !== filterKey) {
    prevFilterKey.current = filterKey;
    setPage(1);
  }

  const {
    data: allCases = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["cases", "user", user?.id],
    queryFn: () => apiGetCases(user?.id, "User"),
    enabled: !!user,
    refetchInterval: 30000,
  });

  // Real-time subscription filtered by user_id
  useRealtimeTable(
    "cases",
    () => {
      void refetch();
    },
    user?.id ? { column: "user_id", value: user.id } : undefined,
  );

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return allCases.filter((c) => {
      const matchStatus = statusFilter === "All" || c.status === statusFilter;
      const matchSearch =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.status.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [allCases, statusFilter, debouncedSearch]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const countByStatus = useMemo(() => {
    const counts: Record<string, number> = { All: allCases.length };
    for (const c of allCases) {
      counts[c.status] = (counts[c.status] ?? 0) + 1;
    }
    return counts;
  }, [allCases]);

  return (
    <div className="min-h-screen bg-background" data-ocid="user_cases.page">
      {/* Page Header Band */}
      <div className="bg-card border-b border-border px-4 sm:px-6 py-5 sm:py-6">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center flex-shrink-0">
                <Scale className="w-5 h-5 text-accent" />
              </div>
              <div>
                <h1
                  className="font-display font-bold text-foreground"
                  style={{ fontSize: "clamp(1.2rem, 4vw, 1.5rem)" }}
                >
                  My Cases
                </h1>
                <p className="text-muted-foreground text-xs sm:text-sm mt-0.5">
                  {allCases.length} total case{allCases.length !== 1 ? "s" : ""}
                </p>
              </div>
            </div>
            <Button
              asChild
              className="btn-user-primary gap-2 min-h-[44px]"
              data-ocid="user_cases.file_case.button"
            >
              <Link to="/user/file-case">
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">File New Case</span>
                <span className="sm:hidden">New</span>
              </Link>
            </Button>
          </div>

          {/* Search Bar */}
          <div className="relative mt-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="Search cases by title, description, or category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 input-legal bg-background min-h-[44px]"
              data-ocid="user_cases.search.input"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors text-xs w-6 h-6 flex items-center justify-center rounded"
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>

          {/* Filter Tabs */}
          <div
            className="flex gap-1 p-1 bg-muted rounded-lg overflow-x-auto scrollbar-thin mt-3"
            data-ocid="user_cases.status_filter.tabs"
          >
            {FILTER_TABS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => setStatusFilter(key)}
                className={`flex items-center gap-1.5 whitespace-nowrap py-1.5 px-2.5 sm:px-3 rounded-md text-xs sm:text-sm font-medium transition-smooth flex-shrink-0 min-h-[40px] ${
                  statusFilter === key
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                data-ocid={`user_cases.filter_${key.toLowerCase()}.tab`}
              >
                {label}
                {countByStatus[key] != null && (
                  <span
                    className={`text-xs rounded-full px-1.5 py-0.5 font-semibold ${statusFilter === key ? "bg-accent/10 text-accent" : "bg-muted-foreground/10 text-muted-foreground"}`}
                  >
                    {countByStatus[key]}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Cases List */}
      <div className="px-4 sm:px-6 py-5 max-w-5xl mx-auto">
        {debouncedSearch && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
            <SlidersHorizontal className="w-4 h-4" />
            <span>
              {filtered.length} result{filtered.length !== 1 ? "s" : ""} for
              &ldquo;{debouncedSearch}&rdquo;
            </span>
          </div>
        )}

        {isLoading ? (
          <div className="space-y-3" data-ocid="user_cases.loading_state">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i} className="border-border rounded-xl">
                <CardContent className="p-4 sm:p-5 flex items-start gap-4">
                  <Skeleton className="w-10 h-10 rounded-xl flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-2/3" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-3 w-1/3" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : paginated.length === 0 ? (
          <Card
            className="border-dashed border-border rounded-xl"
            data-ocid="user_cases.empty_state"
          >
            <CardContent className="p-10 sm:p-12 flex flex-col items-center text-center">
              <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center mb-4">
                <Briefcase className="w-7 h-7 text-accent/40" />
              </div>
              <p className="font-semibold text-foreground mb-2 text-base sm:text-lg">
                No cases found
              </p>
              <p className="text-sm text-muted-foreground mb-5 max-w-xs">
                {allCases.length === 0
                  ? "You haven't filed any cases yet. File your first case to get started."
                  : "No cases match your current search or filter."}
              </p>
              {allCases.length === 0 ? (
                <Button
                  asChild
                  size="sm"
                  className="btn-user-primary min-h-[44px]"
                  data-ocid="user_cases.file_first.button"
                >
                  <Link to="/user/file-case">File Your First Case</Link>
                </Button>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("All");
                  }}
                  className="min-h-[44px]"
                >
                  Clear Filters
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="space-y-3">
              {paginated.map((c, i) => {
                const pos = (page - 1) * PAGE_SIZE + i + 1;
                return (
                  <div
                    key={c.id}
                    className="user-layout-card hover:shadow-elevated transition-smooth rounded-xl"
                    data-ocid={`user_cases.item.${pos}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-accent/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Briefcase className="w-4 h-4 sm:w-5 sm:h-5 text-accent" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 flex-wrap">
                          <h3 className="font-semibold text-foreground leading-snug text-sm sm:text-base break-words">
                            {c.title}
                          </h3>
                          <Badge
                            variant="outline"
                            className={`text-[10px] sm:text-xs flex-shrink-0 flex items-center gap-1 ${STATUS_CONFIG[c.status].cls}`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${STATUS_CONFIG[c.status].dot}`}
                            />
                            {STATUS_CONFIG[c.status].label}
                          </Badge>
                        </div>
                        <p className="text-xs sm:text-sm text-muted-foreground mt-1 line-clamp-2">
                          {c.description}
                        </p>
                        <div className="flex items-center gap-2 mt-2 flex-wrap">
                          <span className="text-xs px-1.5 py-0.5 rounded-md bg-muted text-muted-foreground font-medium">
                            {c.category}
                          </span>
                          <span
                            className={`text-xs px-1.5 py-0.5 rounded-md font-medium ${c.type === "Online" ? "bg-accent/10 text-accent" : "bg-primary/10 text-primary"}`}
                          >
                            {c.type}
                          </span>
                          {c.lawyerName && (
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Scale className="w-3 h-3" />
                              <span className="truncate max-w-[100px]">
                                {c.lawyerName}
                              </span>
                            </span>
                          )}
                          <span className="text-xs text-muted-foreground flex items-center gap-1 ml-auto">
                            <Calendar className="w-3 h-3" />
                            {formatDistanceToNow(c.updatedAt, {
                              addSuffix: true,
                            })}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-3">
                          <Button
                            asChild
                            size="sm"
                            variant="outline"
                            className="min-h-[44px] flex-1 sm:flex-none"
                            data-ocid={`user_cases.view.${pos}`}
                          >
                            <Link
                              to="/user/cases/$caseId"
                              params={{ caseId: c.id }}
                            >
                              View Details
                            </Link>
                          </Button>
                          {c.status === "InProgress" && c.lawyerId && (
                            <Button
                              asChild
                              size="sm"
                              className="btn-user-primary gap-1 min-h-[44px] flex-1 sm:flex-none"
                              data-ocid={`user_cases.chat.${pos}`}
                            >
                              <Link
                                to="/user/chat/$caseId"
                                params={{ caseId: c.id }}
                              >
                                <MessageSquare className="w-3 h-3" />
                                Chat
                              </Link>
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-5">
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Showing {(page - 1) * PAGE_SIZE + 1}–
                  {Math.min(page * PAGE_SIZE, filtered.length)} of{" "}
                  {filtered.length}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="min-h-[44px]"
                    data-ocid="user_cases.pagination_prev"
                  >
                    Previous
                  </Button>
                  <span className="text-sm text-muted-foreground px-1">
                    {page} / {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="min-h-[44px]"
                    data-ocid="user_cases.pagination_next"
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
