import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Briefcase,
  Mail,
  Phone,
  Scale,
  Search,
  UserCheck,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../hooks/use-auth";
import { useRealtimeTable } from "../../hooks/use-realtime";
import { apiGetAllLawyerCards, apiGetApprovedLawyers } from "../../lib/api";
import type { Lawyer, LawyerCard as LawyerCardType } from "../../types";

// Map case types to legal specializations for filtering
const SPECIALIZATION_FILTERS: { label: string; value: string }[] = [
  { label: "All Specializations", value: "all" },
  { label: "Family Law", value: "Family Law" },
  { label: "Criminal Law", value: "Criminal Law" },
  { label: "Civil Law", value: "Civil Law" },
  { label: "Property Law", value: "Property Law" },
  { label: "Cyber Law", value: "Cyber Law" },
  { label: "Consumer Law", value: "Consumer Law" },
  { label: "Corporate Law", value: "Corporate Law" },
  { label: "Labour Law", value: "Labour Law" },
  { label: "Constitutional Law", value: "Constitutional Law" },
  { label: "Tax Law", value: "Tax Law" },
  { label: "Environmental Law", value: "Environmental Law" },
  { label: "Other", value: "Other" },
];

function LawyerCardSkeleton() {
  return (
    <div className="card-legal p-5 space-y-4">
      <div className="flex items-start gap-3">
        <Skeleton className="w-12 h-12 rounded-xl flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-3/4" />
      <div className="flex gap-2">
        <Skeleton className="h-9 flex-1 rounded-lg" />
        <Skeleton className="h-9 flex-1 rounded-lg" />
      </div>
    </div>
  );
}

interface LawyerCardProps {
  lawyer: Lawyer;
  index: number;
  bonoCard?: LawyerCardType | null;
  onContact: (lawyer: Lawyer) => void;
  isLoggedIn: boolean;
}

function LawyerCard({
  lawyer,
  index,
  bonoCard,
  onContact,
  isLoggedIn,
}: LawyerCardProps) {
  const imageUrl = bonoCard?.profileImageUrl;
  const displayName = bonoCard?.lawyerName || lawyer.name;
  const displaySpec = bonoCard?.specialization || lawyer.specialization;
  const displayExp = bonoCard?.experience || lawyer.experience;

  return (
    <div
      className="card-legal p-5 flex flex-col gap-4 hover:shadow-elevated transition-smooth"
      data-ocid={`lawyer_directory.item.${index + 1}`}
    >
      {/* Header */}
      <div className="flex items-start gap-3">
        <div className="w-14 h-14 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center flex-shrink-0 overflow-hidden">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={displayName}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-xl font-bold text-accent">
              {displayName.charAt(0).toUpperCase()}
            </span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-foreground text-sm sm:text-base truncate">
            {displayName}
          </h3>
          <div className="flex items-center gap-1 mt-0.5">
            <Scale className="w-3 h-3 text-accent flex-shrink-0" />
            <span className="text-xs text-accent font-medium truncate">
              {displaySpec}
            </span>
          </div>
        </div>
        <Badge
          variant="outline"
          className="text-xs bg-green-500/10 text-green-700 border-green-500/20 flex-shrink-0"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1" />
          Available
        </Badge>
      </div>

      {/* Experience */}
      {displayExp && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Briefcase className="w-3.5 h-3.5 flex-shrink-0" />
          <span>{displayExp} experience</span>
        </div>
      )}

      {/* Bio snippet from BONO card */}
      {bonoCard?.bio && (
        <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
          {bonoCard.bio}
        </p>
      )}

      {/* Contact info */}
      <div className="space-y-1.5">
        {lawyer.phone && (
          <a
            href={`tel:${lawyer.phone}`}
            className="flex items-center gap-2 text-xs text-muted-foreground hover:text-accent transition-colors group"
            data-ocid={`lawyer_directory.phone.${index + 1}`}
          >
            <div className="w-6 h-6 rounded-md bg-accent/10 flex items-center justify-center flex-shrink-0 group-hover:bg-accent/20 transition-colors">
              <Phone className="w-3 h-3 text-accent" />
            </div>
            <span className="truncate">{lawyer.phone}</span>
          </a>
        )}
        {lawyer.email && (
          <a
            href={`mailto:${lawyer.email}`}
            className="flex items-center gap-2 text-xs text-muted-foreground hover:text-primary transition-colors group"
            data-ocid={`lawyer_directory.email.${index + 1}`}
          >
            <div className="w-6 h-6 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors">
              <Mail className="w-3 h-3 text-primary" />
            </div>
            <span className="truncate">{lawyer.email}</span>
          </a>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-2 mt-auto pt-1 border-t border-border">
        {lawyer.phone && (
          <Button
            asChild
            size="sm"
            className="flex-1 btn-user-primary min-h-[40px] text-xs"
            data-ocid={`lawyer_directory.call.${index + 1}`}
          >
            <a href={`tel:${lawyer.phone}`}>
              <Phone className="w-3.5 h-3.5 mr-1" />
              Call
            </a>
          </Button>
        )}
        <Button
          size="sm"
          variant="outline"
          className="flex-1 min-h-[40px] text-xs"
          onClick={() => onContact(lawyer)}
          data-ocid={`lawyer_directory.contact.${index + 1}`}
        >
          <Mail className="w-3.5 h-3.5 mr-1" />
          {isLoggedIn ? "Contact" : "Sign In to Contact"}
        </Button>
      </div>
    </div>
  );
}

export default function LawyerDirectoryPage() {
  const [search, setSearch] = useState("");
  const [specialization, setSpecialization] = useState("all");
  const [selectedLawyer, setSelectedLawyer] = useState<Lawyer | null>(null);
  const { isAuthenticated, isUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "BONO - Lawyer Directory";
  }, []);

  const {
    data: allLawyers = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["approvedLawyers"],
    queryFn: apiGetApprovedLawyers,
    staleTime: 30_000,
  });

  const { data: allBonoCards = [] } = useQuery({
    queryKey: ["all-lawyer-cards"],
    queryFn: apiGetAllLawyerCards,
    staleTime: 60_000,
  });

  const bonoCardMap = useMemo(() => {
    const map = new Map<string, LawyerCardType>();
    for (const card of allBonoCards) map.set(card.lawyerId, card);
    return map;
  }, [allBonoCards]);

  // Real-time subscription so lawyer cards appear instantly when approved
  useRealtimeTable("lawyers", () => {
    void refetch();
  });

  const approvedLawyers = useMemo(
    () => allLawyers.filter((l) => l.status === "Approved"),
    [allLawyers],
  );

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return approvedLawyers.filter((l) => {
      const matchSearch =
        !q ||
        l.name.toLowerCase().includes(q) ||
        l.specialization.toLowerCase().includes(q) ||
        (l.email?.toLowerCase().includes(q) ?? false);
      const matchSpec =
        specialization === "all" || l.specialization === specialization;
      return matchSearch && matchSpec;
    });
  }, [approvedLawyers, search, specialization]);

  const hasFilters = search.trim() || specialization !== "all";

  function clearFilters() {
    setSearch("");
    setSpecialization("all");
  }

  function handleContact(lawyer: Lawyer) {
    if (!isAuthenticated) {
      // Redirect to login with return URL
      void navigate({
        to: "/login",
        search: { returnUrl: "/user/lawyers" },
        replace: false,
      });
      return;
    }
    if (!isUser) {
      // Admins and lawyers can still see the modal
      setSelectedLawyer(lawyer);
      return;
    }
    // For user role: show contact modal with option to file a lawyer request
    setSelectedLawyer(lawyer);
  }

  return (
    <div className="p-4 sm:p-6 space-y-6" data-ocid="lawyer_directory.page">
      {/* Header */}
      <div>
        <h1
          className="font-display font-bold text-foreground"
          style={{ fontSize: "clamp(1.375rem, 3vw + 0.25rem, 1.875rem)" }}
        >
          Lawyer Directory
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Browse and contact approved legal professionals
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or specialization…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-legal pl-9"
            data-ocid="lawyer_directory.search.input"
          />
        </div>
        <Select value={specialization} onValueChange={setSpecialization}>
          <SelectTrigger
            className="input-legal w-full sm:w-56"
            data-ocid="lawyer_directory.specialization.select"
          >
            <SelectValue placeholder="Filter by specialization" />
          </SelectTrigger>
          <SelectContent>
            {SPECIALIZATION_FILTERS.map((f) => (
              <SelectItem key={f.value} value={f.value}>
                {f.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground min-h-[40px]"
            data-ocid="lawyer_directory.clear_filters.button"
          >
            <X className="w-3.5 h-3.5" />
            Clear
          </Button>
        )}
      </div>

      {/* Count label */}
      {!isLoading && (
        <p className="text-xs text-muted-foreground">
          {filtered.length} lawyer{filtered.length !== 1 ? "s" : ""} found
          {hasFilters ? " for your search" : ""}
        </p>
      )}

      {/* Grid */}
      {isLoading ? (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          data-ocid="lawyer_directory.loading_state"
        >
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <LawyerCardSkeleton key={i} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div
          className="card-legal p-12 text-center"
          data-ocid="lawyer_directory.empty_state"
        >
          <div className="w-16 h-16 rounded-2xl bg-muted/60 flex items-center justify-center mx-auto mb-4">
            <UserCheck className="w-8 h-8 text-muted-foreground/40" />
          </div>
          <h3 className="font-semibold text-foreground mb-2">
            {hasFilters
              ? "No lawyers match your search"
              : "No lawyers available"}
          </h3>
          <p className="text-sm text-muted-foreground mb-5 max-w-xs mx-auto">
            {hasFilters
              ? "Try a different name or remove the specialization filter."
              : "Our team of legal professionals will be listed here once approved."}
          </p>
          {hasFilters && (
            <Button
              variant="outline"
              size="sm"
              onClick={clearFilters}
              data-ocid="lawyer_directory.empty.clear_button"
            >
              Clear Filters
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((lawyer: Lawyer, i: number) => (
            <LawyerCard
              key={lawyer.id}
              lawyer={lawyer}
              index={i}
              bonoCard={bonoCardMap.get(lawyer.id)}
              onContact={handleContact}
              isLoggedIn={isAuthenticated}
            />
          ))}
        </div>
      )}

      {/* Contact Lawyer Modal */}
      <Dialog
        open={!!selectedLawyer}
        onOpenChange={(open) => {
          if (!open) setSelectedLawyer(null);
        }}
      >
        <DialogContent
          className="sm:max-w-md"
          data-ocid="lawyer_directory.contact.dialog"
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Scale className="w-5 h-5 text-accent" />
              Contact {selectedLawyer?.name}
            </DialogTitle>
            <DialogDescription>
              {selectedLawyer?.specialization} ·{" "}
              {selectedLawyer?.experience ?? "N/A"} experience
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Direct contact options */}
            <div className="space-y-2">
              {selectedLawyer?.phone && (
                <a
                  href={`tel:${selectedLawyer.phone}`}
                  className="flex items-center gap-3 p-3 rounded-xl bg-accent/5 border border-accent/20 hover:bg-accent/10 transition-colors min-h-[52px]"
                  data-ocid="lawyer_directory.contact.phone_link"
                >
                  <div className="w-9 h-9 rounded-lg bg-accent/15 flex items-center justify-center flex-shrink-0">
                    <Phone className="w-4 h-4 text-accent" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Call Direct
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {selectedLawyer.phone}
                    </p>
                  </div>
                </a>
              )}
              {selectedLawyer?.email && (
                <a
                  href={`mailto:${selectedLawyer.email}`}
                  className="flex items-center gap-3 p-3 rounded-xl bg-primary/5 border border-primary/20 hover:bg-primary/10 transition-colors min-h-[52px]"
                  data-ocid="lawyer_directory.contact.email_link"
                >
                  <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center flex-shrink-0">
                    <Mail className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Send Email
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {selectedLawyer.email}
                    </p>
                  </div>
                </a>
              )}
            </div>

            {/* Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-background px-2 text-muted-foreground">
                  or
                </span>
              </div>
            </div>

            {/* Request through BONO platform */}
            {isUser && (
              <Button
                asChild
                className="w-full btn-user-primary min-h-[44px]"
                data-ocid="lawyer_directory.contact.request_button"
              >
                <Link
                  to="/user/lawyer-request"
                  onClick={() => setSelectedLawyer(null)}
                >
                  Request Lawyer via BONO
                </Link>
              </Button>
            )}

            <Button
              variant="outline"
              className="w-full min-h-[44px]"
              onClick={() => setSelectedLawyer(null)}
              data-ocid="lawyer_directory.contact.close_button"
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
