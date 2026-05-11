/**
 * storage.ts — Central localStorage data layer.
 * All app data lives here. No canister, no Supabase.
 */

import type {
  Case,
  CaseComment,
  CaseFilingLink,
  CaseInfo,
  Complaint,
  Helpline,
  LawyerCard,
  LawyerRequest,
  Notification,
} from "../types";
import type { Lawyer, StoredUser } from "../types/storage";

// ─── Storage Keys ─────────────────────────────────────────────────────────────

export const KEYS = {
  USERS: "bono_users",
  LAWYERS: "bono_lawyers",
  LAWYER_CARDS: "bono_lawyer_cards",
  CASES: "bono_cases",
  CASE_COMMENTS: "bono_case_comments",
  MESSAGES: "bono_messages",
  HELPLINES: "bono_helplines",
  CASE_FILING_LINKS: "bono_case_filing_links",
  CASE_INFO: "bono_case_info",
  NOTIFICATIONS: "bono_notifications",
  COMPLAINTS: "bono_complaints",
  LAWYER_REQUESTS: "bono_lawyer_requests",
  CHATBOT_MESSAGES: "bono_chatbot_messages",
  AUTH_TOKEN: "bono_auth_token",
  AUTH_SESSION: "bono_auth_session",
  I18N: "bono-i18n",
} as const;

// ─── ID Generation ────────────────────────────────────────────────────────────

export function generateId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

// ─── Language preference ──────────────────────────────────────────────────────

export function getLanguage(): string {
  return localStorage.getItem(KEYS.I18N) ?? "en";
}

export function setLanguage(lang: string): void {
  localStorage.setItem(KEYS.I18N, lang);
}

// ─── CRUD Helpers ─────────────────────────────────────────────────────────────

export function getCollection<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function setCollection<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data));
}

export function addToCollection<T extends { id: string }>(
  key: string,
  item: T,
): T {
  const col = getCollection<T>(key);
  col.push(item);
  setCollection(key, col);
  return item;
}

export function updateInCollection<T extends { id: string }>(
  key: string,
  id: string,
  updates: Partial<T>,
): T | null {
  const col = getCollection<T>(key);
  const idx = col.findIndex((item) => item.id === id);
  if (idx === -1) return null;
  col[idx] = { ...col[idx], ...updates };
  setCollection(key, col);
  return col[idx];
}

export function removeFromCollection(key: string, id: string): boolean {
  const col = getCollection<{ id: string }>(key);
  const idx = col.findIndex((item) => item.id === id);
  if (idx === -1) return false;
  col.splice(idx, 1);
  setCollection(key, col);
  return true;
}

export function findInCollection<T extends { id: string }>(
  key: string,
  id: string,
): T | undefined {
  return getCollection<T>(key).find((item) => item.id === id);
}

export function findByField<T>(
  key: string,
  field: string,
  value: unknown,
): T | undefined {
  return getCollection<T>(key).find(
    (item) => (item as Record<string, unknown>)[field] === value,
  );
}

// ─── Seed Data ────────────────────────────────────────────────────────────────

const LAWYER_SEEDS: Array<{
  id: string;
  name: string;
  email: string;
  specialization: string;
  experience: string;
  barCouncilId: string;
}> = [
  {
    id: "lawyer-001",
    name: "Priya Sharma",
    email: "priya@bono.law",
    specialization: "Criminal Law",
    experience: "8 years",
    barCouncilId: "BAR001",
  },
  {
    id: "lawyer-002",
    name: "Arun Kumar",
    email: "arun.kumar@bono.law",
    specialization: "Civil Law",
    experience: "12 years",
    barCouncilId: "BAR002",
  },
  {
    id: "lawyer-003",
    name: "Meera Nair",
    email: "meera.nair@bono.law",
    specialization: "Family Law",
    experience: "6 years",
    barCouncilId: "BAR003",
  },
  {
    id: "lawyer-004",
    name: "Vikram Singh",
    email: "vikram.singh@bono.law",
    specialization: "Property Law",
    experience: "10 years",
    barCouncilId: "BAR004",
  },
  {
    id: "lawyer-005",
    name: "Sunita Patel",
    email: "sunita.patel@bono.law",
    specialization: "Consumer Law",
    experience: "7 years",
    barCouncilId: "BAR005",
  },
  {
    id: "lawyer-006",
    name: "Rajesh Iyer",
    email: "rajesh.iyer@bono.law",
    specialization: "Cyber Law",
    experience: "9 years",
    barCouncilId: "BAR006",
  },
];

export function initializeSeedData(): void {
  // Only seed if users collection is empty
  if (getCollection<StoredUser>(KEYS.USERS).length > 0) return;

  const now = Date.now();

  // Seed admin user
  const adminUser: StoredUser = {
    id: "admin-001",
    email: "admin@gmail.com",
    name: "Admin",
    passwordHash: "admin@123",
    role: "Admin",
    isFirstLogin: false,
    phone: "9999999999",
    createdAt: now,
  };
  const users: StoredUser[] = [adminUser];

  // Seed lawyers
  const lawyerUsers: StoredUser[] = LAWYER_SEEDS.map((l) => ({
    id: l.id,
    email: l.email,
    name: l.name,
    passwordHash: "lawyer123",
    role: "Lawyer" as const,
    isFirstLogin: false,
    phone: "9900000000",
    createdAt: now,
    lawyerStatus: "Approved" as const,
  }));

  const lawyers: Lawyer[] = LAWYER_SEEDS.map((l) => ({
    id: l.id,
    userId: l.id,
    email: l.email,
    name: l.name,
    passwordHash: "lawyer123",
    role: "Lawyer" as const,
    specialization: l.specialization,
    barNumber: l.barCouncilId,
    barCouncilId: l.barCouncilId,
    experience: l.experience,
    status: "Approved" as const,
    phone: "9900000000",
    isFirstLogin: false,
    casesHandled: 0,
    createdAt: now,
  }));

  setCollection(KEYS.USERS, [...users, ...lawyerUsers]);
  setCollection(KEYS.LAWYERS, lawyers);

  // Seed helplines
  const helplines: Helpline[] = [
    {
      id: "h1",
      name: "Police Emergency",
      phoneNumber: "100",
      category: "Emergency",
      status: "Active",
    },
    {
      id: "h2",
      name: "Women Helpline",
      phoneNumber: "1091",
      category: "Women Safety",
      status: "Active",
    },
    {
      id: "h3",
      name: "Child Helpline",
      phoneNumber: "1098",
      category: "Child Protection",
      status: "Active",
    },
    {
      id: "h4",
      name: "Cyber Crime",
      phoneNumber: "1930",
      category: "Cyber Crime",
      status: "Active",
    },
    {
      id: "h5",
      name: "Consumer Helpline",
      phoneNumber: "1800-11-4000",
      category: "Consumer Rights",
      status: "Active",
    },
    {
      id: "h6",
      name: "Legal Aid",
      phoneNumber: "15100",
      category: "Legal Aid",
      status: "Active",
    },
  ];
  setCollection(KEYS.HELPLINES, helplines);

  // Seed case info
  const caseInfoItems: CaseInfo[] = [
    {
      id: 1,
      category: "Cybercrime",
      definition:
        "Cybercrime includes any criminal activity that involves a computer, networked device, or a network. In India, cybercrimes are governed primarily by the Information Technology Act, 2000.",
      legalSections:
        "IT Act 2000: Section 43 (damage to computer), Section 66 (computer related offences), Section 66B-66F (identity theft, cheating by impersonation, violation of privacy), Section 67 (publishing obscene material). IPC: Section 420 (cheating), Section 465 (forgery).",
      solutions:
        "File a complaint at cybercrime.gov.in or nearest cyber cell. Preserve all digital evidence. Contact your bank immediately if financial fraud occurred.",
      steps:
        "1. Document the evidence (screenshots, emails). 2. File complaint at cybercrime.gov.in. 3. Visit nearest police station. 4. Obtain FIR copy. 5. Consult a cyber lawyer.",
      requiredDocs:
        "Screenshots of evidence, Bank statements (if financial fraud), Email headers, Device information, ID proof, Complaint letter",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 2,
      category: "Family Disputes",
      definition:
        "Family disputes cover legal conflicts within families including divorce, maintenance, custody, inheritance, and domestic violence matters.",
      legalSections:
        "Hindu Marriage Act, 1955. Special Marriage Act, 1954. Hindu Succession Act, 1956. Protection of Women from Domestic Violence Act, 2005. Muslim Personal Law. Indian Divorce Act, 1869.",
      solutions:
        "Seek mediation first. File petition in Family Court. Apply for interim relief (maintenance/custody) if urgent. Contact Legal Aid services for free legal help.",
      steps:
        "1. Consult a family lawyer. 2. Attempt mediation/counselling. 3. File petition in Family Court. 4. Serve notice to the other party. 5. Attend hearings and present evidence.",
      requiredDocs:
        "Marriage certificate, Birth certificates, Income proof, Property documents, ID proof, Evidence of dispute",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 3,
      category: "Property Issues",
      definition:
        "Property disputes involve conflicts over ownership, possession, boundaries, and transfer of immovable property. Governed by multiple Indian acts.",
      legalSections:
        "Transfer of Property Act, 1882. Registration Act, 1908. Indian Stamp Act, 1899. Land Acquisition Act, 2013. Specific Relief Act, 1963. IPC Sections 441-460 (trespass, theft of property).",
      solutions:
        "Get all documents verified by a lawyer. Register the property properly. File civil suit for recovery of possession if unlawfully dispossessed.",
      steps:
        "1. Gather all title documents. 2. Consult a property lawyer. 3. Send legal notice to disputing party. 4. File civil suit in appropriate court. 5. Apply for injunction if needed.",
      requiredDocs:
        "Title deed, Sale agreement, Encumbrance certificate, Tax receipts, Survey records, ID proof",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 4,
      category: "Criminal Cases",
      definition:
        "Criminal cases involve offences against the state and society, punishable under IPC and CrPC. Ranges from petty offences to serious crimes.",
      legalSections:
        "Indian Penal Code (IPC) 1860 — various sections for specific offences. Code of Criminal Procedure (CrPC) 1973 — governs procedure for investigation and trial. Evidence Act, 1872.",
      solutions:
        "File FIR at nearest police station for cognizable offences. Consult a criminal lawyer immediately. Apply for anticipatory bail if arrest is apprehended.",
      steps:
        "1. File FIR at police station. 2. Obtain FIR copy. 3. Consult criminal lawyer. 4. Attend police investigation. 5. Appear in court as required.",
      requiredDocs:
        "FIR copy, ID proof, Witness statements, Medical reports (if applicable), Evidence documents",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 5,
      category: "Consumer Complaints",
      definition:
        "Consumer protection law protects buyers of goods and services from unfair trade practices, defective products, and deficiency in services.",
      legalSections:
        "Consumer Protection Act, 2019. District Consumer Disputes Redressal Commission (for claims up to Rs. 1 crore). State Commission (up to Rs. 10 crore). National Commission (above Rs. 10 crore).",
      solutions:
        "Send written complaint to seller/service provider first. File complaint at consumer forum (online at edaakhil.nic.in). Seek compensation, replacement, or refund.",
      steps:
        "1. Send written complaint to company. 2. If unresolved, file at edaakhil.nic.in. 3. Pay nominal filing fee. 4. Attend hearings. 5. Receive forum order.",
      requiredDocs:
        "Purchase receipt, Warranty card, Complaint letters sent to seller, ID proof, Evidence of defect/deficiency",
      createdAt: now,
      updatedAt: now,
    },
  ];
  setCollection(KEYS.CASE_INFO, caseInfoItems);

  // Seed default case filing links
  const links: CaseFilingLink[] = [
    {
      id: "l1",
      caseType: "Cyber Crime",
      title: "Cyber Crime Portal",
      url: "https://cybercrime.gov.in",
      description: "Official government portal to report cyber crimes",
    },
    {
      id: "l2",
      caseType: "Consumer Complaint",
      title: "Consumer Forum e-Daakhil",
      url: "https://edaakhil.nic.in",
      description: "File consumer complaints online",
    },
    {
      id: "l3",
      caseType: "Criminal Case",
      title: "NCRB Crime Reporting",
      url: "https://ncrb.gov.in",
      description: "National Crime Records Bureau",
    },
  ];
  setCollection(KEYS.CASE_FILING_LINKS, links);
}

// Re-export unused-import suppressors
export type {
  Case,
  CaseComment,
  Complaint,
  LawyerCard,
  LawyerRequest,
  Notification,
};
