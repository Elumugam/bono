import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  AlertCircle,
  BookOpen,
  ChevronRight,
  ClipboardList,
  FileText,
  Gavel,
  Lightbulb,
  Scale,
  Search,
  Shield,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import { useRealtimeTable } from "../../hooks/use-realtime";
import { apiGetCaseInfoList } from "../../lib/api";
import type { CaseInfo } from "../../types";

// ─── Category metadata ────────────────────────────────────────────────────────

const CATEGORY_META: Record<
  string,
  { icon: React.ReactNode; color: string; bg: string; specialization: string }
> = {
  Cybercrime: {
    icon: <Shield className="w-6 h-6" />,
    color: "text-blue-600",
    bg: "bg-blue-50 border-blue-200",
    specialization: "Cyber Crime",
  },
  "Family Disputes": {
    icon: <Users className="w-6 h-6" />,
    color: "text-rose-600",
    bg: "bg-rose-50 border-rose-200",
    specialization: "Family Law",
  },
  "Property Issues": {
    icon: <FileText className="w-6 h-6" />,
    color: "text-amber-600",
    bg: "bg-amber-50 border-amber-200",
    specialization: "Property Dispute",
  },
  "Criminal Cases": {
    icon: <Gavel className="w-6 h-6" />,
    color: "text-red-600",
    bg: "bg-red-50 border-red-200",
    specialization: "Criminal",
  },
  "Consumer Complaints": {
    icon: <Scale className="w-6 h-6" />,
    color: "text-green-600",
    bg: "bg-green-50 border-green-200",
    specialization: "Consumer",
  },
};

function getCategoryMeta(category: string) {
  return (
    CATEGORY_META[category] ?? {
      icon: <BookOpen className="w-6 h-6" />,
      color: "text-accent",
      bg: "bg-accent/5 border-accent/20",
      specialization: "",
    }
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function parseList(text: string): string[] {
  if (!text.trim()) return [];
  return text
    .split(/\n|;|,(?!\s*\d)/)
    .map((s) => s.replace(/^[-•*\d.)\s]+/, "").trim())
    .filter(Boolean);
}

function firstSentence(text: string): string {
  const match = text.match(/^[^.!?]*[.!?]/);
  return match ? match[0] : text.slice(0, 120) + (text.length > 120 ? "…" : "");
}

// ─── Section component for detail view ───────────────────────────────────────

function DetailSection({
  icon,
  title,
  items,
  numbered = false,
}: {
  icon: React.ReactNode;
  title: string;
  items: string[];
  numbered?: boolean;
}) {
  if (!items.length) return null;
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className="text-accent">{icon}</span>
        <h4 className="font-semibold text-foreground text-sm">{title}</h4>
      </div>
      <ul className="space-y-1.5 pl-2">
        {items.map((item, idx) => (
          <li
            key={item}
            className="flex items-start gap-2 text-sm text-foreground/80"
          >
            {numbered ? (
              <span className="shrink-0 w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center mt-0.5">
                {idx + 1}
              </span>
            ) : (
              <ChevronRight className="shrink-0 w-4 h-4 text-accent mt-0.5" />
            )}
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ─── Card skeleton ────────────────────────────────────────────────────────────

function CaseCardSkeleton() {
  return (
    <div className="card-legal p-5 space-y-3 rounded-2xl">
      <Skeleton className="h-10 w-10 rounded-xl" />
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-2/3" />
      <div className="flex gap-2 pt-2">
        <Skeleton className="h-9 flex-1" />
        <Skeleton className="h-9 flex-1" />
      </div>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function CaseInformationPage() {
  const navigate = useNavigate();
  const {
    data: caseInfoList = [],
    isLoading,
    isError,
    refetch,
  } = useQuery<CaseInfo[]>({
    queryKey: ["case-info-list"],
    queryFn: apiGetCaseInfoList,
    retry: 1,
  });

  // Real-time subscription so case info guides update instantly when admin edits them
  useRealtimeTable("case_info", () => {
    void refetch();
  });

  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<CaseInfo | null>(null);

  const filtered = caseInfoList.filter((c) =>
    c.category.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div
      className="p-4 md:p-6 space-y-6 overflow-x-hidden"
      data-ocid="case_info.page"
    >
      {/* ── Page header ── */}
      <div
        className="rounded-2xl p-6 md:p-8"
        style={{
          background:
            "linear-gradient(135deg, #001f3f 0%, #003366 60%, #005080 100%)",
        }}
      >
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-xl bg-white/10 shrink-0">
            <BookOpen className="w-7 h-7 text-white" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1
              className="font-display font-bold text-white"
              style={{ fontSize: "clamp(1.375rem, 3vw + 0.25rem, 1.875rem)" }}
            >
              Case Information
            </h1>
            <p className="text-white/75 text-sm mt-1 leading-relaxed">
              Understand your legal situation. Browse case categories, learn
              your rights, and find the right path forward.
            </p>
          </div>
        </div>
      </div>

      {/* ── Search bar ── */}
      <div className="relative max-w-md" data-ocid="case_info.search_input">
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none"
          aria-hidden="true"
        />
        <Input
          placeholder="Search case categories…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 min-h-[44px] input-legal"
          style={{ fontSize: "16px" }}
          aria-label="Search case categories"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* ── Loading state ── */}
      {isLoading && (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          data-ocid="case_info.loading_state"
        >
          {(["sk-0", "sk-1", "sk-2", "sk-3", "sk-4"] as const).map((k) => (
            <CaseCardSkeleton key={k} />
          ))}
        </div>
      )}

      {/* ── Error state ── */}
      {isError && !isLoading && (
        <div
          className="flex flex-col items-center justify-center py-16 gap-4 text-center"
          data-ocid="case_info.error_state"
        >
          <div className="p-4 rounded-full bg-destructive/10">
            <AlertCircle
              className="w-10 h-10 text-destructive"
              aria-hidden="true"
            />
          </div>
          <div>
            <p className="font-semibold text-foreground">
              Unable to load case information
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              The service may be temporarily unavailable.
            </p>
          </div>
          <Button
            className="btn-legal-primary min-h-[44px]"
            onClick={() => void refetch()}
            data-ocid="case_info.retry_button"
          >
            Try Again
          </Button>
        </div>
      )}

      {/* ── Empty state (after search) ── */}
      {!isLoading &&
        !isError &&
        filtered.length === 0 &&
        caseInfoList.length > 0 && (
          <div
            className="flex flex-col items-center justify-center py-12 gap-3 text-center"
            data-ocid="case_info.empty_state"
          >
            <Search
              className="w-10 h-10 text-muted-foreground/40"
              aria-hidden="true"
            />
            <p className="text-muted-foreground font-medium">
              No categories match &quot;{search}&quot;
            </p>
            <Button
              variant="ghost"
              size="sm"
              className="text-sm text-muted-foreground"
              onClick={() => setSearch("")}
            >
              Clear search
            </Button>
          </div>
        )}

      {/* ── Empty state (no data) ── */}
      {!isLoading && !isError && caseInfoList.length === 0 && (
        <div
          className="flex flex-col items-center justify-center py-16 gap-3 text-center"
          data-ocid="case_info.empty_state"
        >
          <BookOpen
            className="w-12 h-12 text-muted-foreground/40"
            aria-hidden="true"
          />
          <p className="font-semibold text-foreground">
            No case information available yet
          </p>
          <p className="text-sm text-muted-foreground">
            Case categories will appear here once added by the admin.
          </p>
        </div>
      )}

      {/* ── Card grid ── */}
      {!isLoading && !isError && filtered.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((info, i) => {
            const meta = getCategoryMeta(info.category);
            const snippet = firstSentence(info.definition);
            return (
              <Card
                key={info.id}
                className="rounded-2xl border border-border hover:shadow-md transition-shadow duration-200 flex flex-col"
                data-ocid={`case_info.item.${i + 1}`}
              >
                <CardContent className="p-5 flex flex-col flex-1 gap-4">
                  {/* Icon + category */}
                  <div className="flex items-start gap-3">
                    <div
                      className={`p-2.5 rounded-xl border ${meta.bg} ${meta.color} shrink-0`}
                    >
                      {meta.icon}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-foreground text-base leading-tight">
                        {info.category}
                      </h3>
                      <Badge
                        variant="outline"
                        className="text-xs mt-1 bg-muted/40 border-border"
                      >
                        Legal Guide
                      </Badge>
                    </div>
                  </div>

                  {/* Snippet */}
                  <p className="text-sm text-muted-foreground leading-relaxed flex-1 line-clamp-3">
                    {snippet}
                  </p>

                  {/* Actions */}
                  <div className="flex gap-2 pt-1">
                    <Button
                      className="flex-1 min-h-[44px] btn-legal-primary text-xs"
                      onClick={() => setSelected(info)}
                      data-ocid={`case_info.view_button.${i + 1}`}
                    >
                      View Details
                    </Button>
                    <Link
                      to="/user/lawyer-request"
                      className="flex-1"
                      data-ocid={`case_info.find_lawyer.${i + 1}`}
                    >
                      <Button
                        variant="outline"
                        className="w-full min-h-[44px] text-xs border-primary/30 text-primary hover:bg-primary/5"
                      >
                        Find Lawyer
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* ── Detail Modal ── */}
      <Dialog
        open={!!selected}
        onOpenChange={(open) => !open && setSelected(null)}
      >
        <DialogContent
          className="sm:max-w-[640px] w-[calc(100vw-2rem)] mx-4 max-h-[85vh] overflow-y-auto"
          data-ocid="case_info.dialog"
        >
          {selected &&
            (() => {
              const meta = getCategoryMeta(selected.category);
              return (
                <>
                  <DialogHeader>
                    <div className="flex items-center gap-3">
                      <div
                        className={`p-2.5 rounded-xl border ${meta.bg} ${meta.color} shrink-0`}
                      >
                        {meta.icon}
                      </div>
                      <DialogTitle className="text-xl font-display font-bold leading-tight">
                        {selected.category}
                      </DialogTitle>
                    </div>
                  </DialogHeader>

                  <div className="space-y-5 py-2">
                    {/* Definition */}
                    <div className="rounded-xl bg-muted/30 p-4 border border-border">
                      <div className="flex items-center gap-2 mb-2">
                        <BookOpen
                          className="w-4 h-4 text-accent"
                          aria-hidden="true"
                        />
                        <h4 className="font-semibold text-foreground text-sm">
                          Definition
                        </h4>
                      </div>
                      <p className="text-sm text-foreground/80 leading-relaxed">
                        {selected.definition}
                      </p>
                    </div>

                    <DetailSection
                      icon={<Gavel className="w-4 h-4" />}
                      title="Applicable Legal Sections"
                      items={parseList(selected.legalSections)}
                    />
                    <DetailSection
                      icon={<Lightbulb className="w-4 h-4" />}
                      title="Solutions & Actions to Take"
                      items={parseList(selected.solutions)}
                    />
                    <DetailSection
                      icon={<ClipboardList className="w-4 h-4" />}
                      title="Steps to File Complaint"
                      items={parseList(selected.steps)}
                      numbered
                    />
                    <DetailSection
                      icon={<FileText className="w-4 h-4" />}
                      title="Required Documents"
                      items={parseList(selected.requiredDocs)}
                    />
                  </div>

                  {/* CTA footer */}
                  <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-border">
                    <Button
                      className="flex-1 btn-legal-primary min-h-[44px]"
                      onClick={() => {
                        setSelected(null);
                        navigate({
                          to: "/user/file-case",
                          state: { caseType: selected.category },
                        } as Parameters<typeof navigate>[0]);
                      }}
                      data-ocid="case_info.file_case_button"
                    >
                      <FileText className="w-4 h-4 mr-2" aria-hidden="true" />
                      File a Case with this Category
                    </Button>
                    <Link
                      to="/user/lawyer-request"
                      className="flex-1"
                      data-ocid="case_info.find_lawyer_detail_button"
                    >
                      <Button
                        variant="outline"
                        className="w-full min-h-[44px] border-primary/30 text-primary hover:bg-primary/5"
                      >
                        <Users className="w-4 h-4 mr-2" aria-hidden="true" />
                        Find a Lawyer
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      className="min-h-[44px] sm:w-auto"
                      onClick={() => setSelected(null)}
                      data-ocid="case_info.close_button"
                    >
                      Close
                    </Button>
                  </div>
                </>
              );
            })()}
        </DialogContent>
      </Dialog>
    </div>
  );
}
