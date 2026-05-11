# Design Brief — BONO Pro Bono Legal Platform

## Direction
BONO Legal Platform — three distinct, role-optimized interfaces (Admin sidebar dashboard with Reports/User Mgmt/Helplines/Analytics/Case Filing Links, User modern cards with Help & Support section, Lawyer professional sections). Premium minimalist legal services interface. Trust through clarity, authority through restraint. Mobile-first responsive (320px–1920px). Multilingual EN/TA support with compact pill-style toggle (36px height, positioned near profile icon). No mobile zoom on forms (16px minimum input font-size enforced).

## Tone
Professional, calm, refined. Navy (#1a2547) conveys legal authority; teal (#0d9488) signals active CTAs and progress. No decorative gradients; precision over flourish. Voice-first interaction patterns with large, tactile microphone buttons (64px+) and live listening indicators.

## Differentiation
Three distinct visual systems — one brand identity. Admin uses collapsible deep navy sidebar with teal highlights for efficiency; includes Reports, User Management, Helplines, Analytics, and Case Filing Links modules. User dashboard removes sidebar entirely for modern card-based experience with bright teal accents and Help & Support section featuring clickable helpline tel: cards. Lawyer interface maintains professional authority with navy header and card sections. BONO logo (⚖️ in "O") appears consistently. Compact EN/TA toggle pill (36px, rounded-full) positioned near profile icon; no mobile zoom on forms (16px input minimum enforced).

## Color Palette & Role Accents

| Token | Light OKLCH | Dark OKLCH | Purpose |
|-------|-------------|-----------|---------|
| Primary | 0.28 0.08 250 | 0.32 0.12 250 | Navy; authority, buttons, headers |
| Accent (std) | 0.52 0.18 190 | 0.68 0.18 190 | Teal; CTAs, active states |
| Accent User | 0.56 0.19 190 | 0.72 0.19 190 | Bright teal; User CTA emphasis |
| Accent Lawyer | 0.32 0.08 250 | 0.42 0.12 250 | Navy/indigo; Lawyer professional focus |
| Destructive | 0.5 0.22 25 | 0.62 0.19 22 | Red; reject, errors, dismiss |
| Background | 0.97 0.005 0 | 0.13 0.012 255 | Canvas; clean white → navy black |
| Foreground | 0.18 0.02 250 | 0.95 0.005 0 | Text; navy → white |
| Muted | 0.92 0.008 250 | 0.27 0.012 255 | Secondary content, disabled states |

## Typography & Responsive Scale

| Role | Font | Usage | Responsive Scale |
|------|------|-------|-------------------|
| Display | Figtree | Headers, hero text; geometric modern 600–700 weight | h1: clamp(1.5rem, 3.5vw + 0.25rem, 2.75rem) |
| Body | DM Sans | Forms, content, UI text; 400–600 weight, legible all sizes | p: 1rem, form labels: clamp(0.9rem, 1.5vw, 1.1rem) |
| Mono | JetBrains Mono | Case IDs, technical data; 400–500 weight | code: 0.875rem (no zoom on mobile) |
| Tamil | Noto Sans Tamil | Tamil UI text, forms, messages; auto-switched via EN/TA toggle | Inherits scale from Latin font |

## Elevation & Depth
Minimal shadow hierarchy: cards use subtle `shadow-xs` (1px 2px), interactive hovers use `shadow-elevated` (4px 6px). Depth through layering and card surfaces, never full-page gradients. Border strategy: all cards have crisp 1px borders (`border-border`), rounded corners at 0.75rem, with role-specific 4px left accent borders for User (teal) and Lawyer (navy) cards.

## Structural Zones & Surface Treatments

| Zone | Background | Border | Accent | Details |
|------|-----------|--------|--------|---------|
| Admin Header | bg-primary text-primary-foreground | border-b | — | Dark navy, logo + admin nav + compact EN/TA pill (36px); 72px desktop, 64px mobile |
| Admin Sidebar | bg-sidebar; hover:bg-sidebar-accent | border-r | Teal active | Deep navy sidebar with teal active items; includes Reports, User Mgmt, Helplines, Analytics, Case Filing Links; collapsible mobile, pinned desktop |
| User Header | bg-primary text-primary-foreground | border-b | Teal | Clean minimalist, logo + horizontal nav + compact EN/TA pill; 72px desktop, 64px mobile |
| User Cards | bg-card border-border; 4px left border | 1px | Teal (accent-user) | Whitespace-generous, rounded-xl, hover:shadow-elevated; no sidebar |
| User Help & Support | bg-muted/10 border-accent/20 | rounded-xl | Teal | Helpline cards grid (responsive: 1 col @<360px, 2 col @360px+, 3 col @768px+); each tel: link with name, number, category badge |
| Lawyer Header | bg-primary text-primary-foreground | border-b | Navy | Professional header, lawyer-specific nav links + compact EN/TA pill; 72px desktop |
| Lawyer Cards | bg-card border-border; 4px left border | 1px | Navy (accent-lawyer) | Clean sections for case assignment, status tracking |
| Forms | input-legal bg-input | focus:ring-2 ring-accent | Per role | Teal focus rings on User, navy on Lawyer; 16px minimum input font-size all breakpoints (iOS zoom prevention) |
| Helpline Cards | bg-card border-accent/10; hover:border-accent | rounded-lg | Teal accent hover | Clickable tel: links with name, phone (mono font), category badge; 44px+ tap targets |
| Chatbot | Message bubbles | rounded-lg px-4 py-2 | per role | User msgs: primary bg, bot msgs: muted bg; max-width 448px |
| Buttons | Per role (primary/secondary) | rounded-md | Per role | Admin: navy primary; User: bright teal; Lawyer: navy primary; min-height 44px all |

## Component Patterns & Hierarchy

| Pattern | Admin | User | Lawyer |
|---------|-------|------|--------|
| **Nav Style** | Sidebar + header; deep navy bg-sidebar | Header only; horizontal nav; no sidebar | Header + clean links; navy professional |
| **Card Design** | Dashboard analytics grid; rounded-xl shadow-sm | Case grid loose spacing; 4px teal left border; rounded-xl | Assignment cards; 4px navy left border; rounded-xl |
| **Buttons Primary** | Navy bg-primary (admin actions) | Bright teal bg-accent-user (file case, CTA) | Navy bg-accent-lawyer (accept/update case) |
| **Color Accent** | Teal active states in sidebar; nav highlights | Bright teal (#0d9488 equiv) on CTAs and progress | Navy/indigo on professional actions |
| **Menu Items** | Sidebar nav-items with Reports, User Mgmt | Horizontal breadcrumbs or links (Dashboard/My Cases/File Case) | Lawyer-specific links (My Cases, Assignments) |
| **Spacing Density** | High; compact grid, sidebar collapsed mobile | Loose; card-based, spacious margins 1.5rem+ | Medium; professional whitespace, clean sections |
| **Status Badges** | Semantic: pending=muted, in-review=blue, approved=accent, rejected=destructive | Same semantic mapping with teal emphasis | Same semantic mapping with navy emphasis |
| **Tap Targets** | ≥44px buttons; mobile-optimized | ≥44px all interactive elements | ≥44px all interactive elements |

## Motion & Transitions

| Element | Easing | Duration | Purpose |
|---------|--------|----------|---------|
| All interactive | cubic-bezier(0.4, 0, 0.2, 1) | 0.3s | Smooth, professional feel |
| Button press | scale(0.95) on active | 0.1s | Tactile feedback |
| Microphone pulse | pulse keyframe | 2s infinite | Listening state visual feedback |
| Message fade-in | fade-in keyframe | 0.3s | Chatbot message arrival |
| Status change | slide-in-bottom keyframe | 0.3s | Case update notification |
| Navigation slide | translateX on sidebar toggle | 0.3s | Dashboard reveal |
| Focus ring | outline 2px solid ring | immediate | Keyboard navigation clarity |

## Spacing & Rhythm
Grid: **8px base unit**. Mobile: 1rem margins, 1rem card padding, 0.5rem form gaps. Tablet: 1.5rem margins, 1.25rem padding. Desktop: 2rem margins, 1.5rem padding. Card padding uses `clamp(1rem, 2vw, 1.5rem)` for fluid scaling. All buttons and interactive elements minimum 44px height on mobile.

## Responsive Breakpoints
Mobile (320px–639px): Single column, collapsible sidebar drawer, stacked forms, no horizontal scroll. Tablet (640px–1023px): Two-column card grid, pinned sidebar, balanced density. Desktop (1024px+): Three-column grid, wide sidebar analytics, spacious card layouts. Typography uses clamp() for fluid scaling without breakpoint jumps.

## Constraints & Anti-Patterns
- No full-page gradients; depth through layering, card surfaces, and intentional borders
- No decorative animations; motion only for feedback and state change
- Maximum 2 Latin fonts: Figtree (display) + DM Sans (body); Tamil via Noto Sans Tamil
- Semantic tokens only; no arbitrary color mixing or raw hex/rgb literals
- Microphone buttons minimum 64px diameter, high contrast with accent per role
- **Input font-size enforced at 16px (max(1rem, 16px)) on all breakpoints to prevent iOS Safari auto-zoom**
- All headings: overflow-wrap: break-word; word-break: break-word for no text overflow
- Card radius: 0.75rem (rounded-xl); button radius: 0.5rem (rounded-md)
- User and Lawyer cards: 4px left accent border to differentiate role
- Focus ring: 2px solid ring token, 2px offset
- Button minimum height: 44px all viewports
- No sidebar in User or Lawyer layouts; header-based top nav only
- Role-specific accents: User (bright teal 0.56 0.19 190), Lawyer (navy 0.32 0.08 250)
- **Compact language toggle: 36px height, rounded-full pill, positioned near profile icon; active state uses accent teal**
- **Helpline cards: responsive grid (1 col <360px, 2 col @360px+, 3 col @768px+); clickable tel: links with name, mono phone number, category badge; 44px+ tap targets**
- **Admin sidebar includes Reports, User Management, Helplines, Analytics, Case Filing Links modules**

## Signature Detail
Admin sidebar (Reports, User Mgmt, Helplines, Analytics, Case Filing Links) with teal active states. User dashboard: bright teal CTAs, Help & Support section with clickable helpline tel: cards (responsive grid: 1 col @<360px, 2 col @360px+, 3 col @768px+). Lawyer: navy professional cards. Compact EN/TA toggle pill (36px rounded-full) near profile icon. Zero mobile zoom: inputs enforced at max(1rem, 16px). Fluid typography via clamp() prevents text overlap across 320px–1920px. All tap targets ≥44px. Voice-first: mic buttons 64px+ with pulsing indicators. BONO logo (⚖️ in "O") scales responsively. Mobile-first CSS, no sidebar on User/Lawyer layouts.
