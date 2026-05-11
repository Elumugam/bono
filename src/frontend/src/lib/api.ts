/**
 * api.ts — localStorage-backed data layer.
 * No canister, no Supabase. All data lives in the browser.
 */

import type {
  AddCaseInfoRequest,
  AdminStats,
  Case,
  CaseCategory,
  CaseComment,
  CaseFilingLink,
  CaseInfo,
  CaseStatus,
  CaseType,
  Complaint,
  DocumentFile,
  EscalateChatbotCaseRequest,
  Helpline,
  LawyerCard,
  LawyerRegisterData,
  LawyerRequest,
  LoginCredentials,
  Message,
  Notification,
  RegisterData,
  User,
} from "../types";
import type { Lawyer } from "../types";
import type {
  Lawyer as StoredLawyer,
  StoredSession,
  StoredUser,
} from "../types/storage";
import { getLegalResponse } from "./legal-engine";
import { broadcastLawyersUpdate } from "./local-sync";
import {
  KEYS,
  addToCollection,
  findByField,
  findInCollection,
  generateId,
  getCollection,
  removeFromCollection,
  setCollection,
  updateInCollection,
} from "./storage";

// Re-export types for consumers
export type { Helpline, CaseFilingLink, LawyerCard } from "../types";

// ─── Helpers ─────────────────────────────────────────────────────────────

function getSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(KEYS.AUTH_SESSION);
    if (!raw) return null;
    return JSON.parse(raw) as StoredSession;
  } catch {
    return null;
  }
}

function getCurrentUserId(): string | null {
  const session = getSession();
  if (!session || session.expiresAt < Date.now()) return null;
  return session.userId;
}

function storedUserToUser(u: StoredUser): User {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    phone: u.phone,
    createdAt: u.createdAt,
    isFirstLogin: u.isFirstLogin,
    lawyerStatus: u.lawyerStatus,
  };
}

function storedLawyerToLawyer(l: StoredLawyer): Lawyer {
  return {
    id: l.id,
    name: l.name,
    email: l.email,
    role: "Lawyer",
    phone: l.phone,
    specialization: l.specialization,
    barNumber: l.barNumber,
    experience: l.experience,
    status: l.status,
    casesHandled: l.casesHandled,
    createdAt: l.createdAt,
    isFirstLogin: l.isFirstLogin,
    bio: l.bio,
    lawyerStatus: l.status,
  };
}

function addNotification(
  userId: string,
  title: string,
  message: string,
  type: Notification["type"] = "System",
): void {
  const notif: Notification = {
    id: generateId(),
    userId,
    title,
    message,
    type,
    read: false,
    createdAt: Date.now(),
  };
  addToCollection(KEYS.NOTIFICATIONS, notif);
}

// ─── CreateCaseData ────────────────────────────────────────────────────────

export interface CreateCaseData {
  title: string;
  description: string;
  category: string;
  type: CaseType;
  userId: string;
  phone?: string;
  address?: string;
  documentUrls?: string[];
}

// ─── Stubs for import compatibility ───────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function setApiBackend(_b: unknown): void {}
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function setApiToken(_t: string | null): void {}

// ─── Utilities ───────────────────────────────────────────────────────────────

export function detectLanguage(text: string): "ta" | "en" {
  if (!text || text.length === 0) return "en";
  const tamilChars = (text.match(/[\u0B80-\u0BFF]/g) ?? []).length;
  return tamilChars / text.length >= 0.1 ? "ta" : "en";
}

export function classifyIcError(_err: unknown): string | null {
  return null;
}

export function classifyCredentialError(errStr: string): {
  type: "not_found" | "invalid_password" | "email_exists" | "unknown";
  message: string;
} | null {
  const lower = errStr.toLowerCase();
  if (lower.includes("not found"))
    return {
      type: "not_found",
      message: "No account found with that email address.",
    };
  if (lower.includes("invalid password") || lower.includes("wrong password"))
    return {
      type: "invalid_password",
      message:
        "Invalid email or password. Please check your credentials and try again.",
    };
  if (
    lower.includes("email already exists") ||
    lower.includes("already registered")
  )
    return {
      type: "email_exists",
      message: "An account with this email already exists.",
    };
  return null;
}

// ─── Auth ─────────────────────────────────────────────────────────────────

export async function apiLogin(
  credentials: LoginCredentials,
): Promise<{ user: User; token: string }> {
  const email = credentials.email.trim().toLowerCase();
  const password = credentials.password;

  const users = getCollection<StoredUser>(KEYS.USERS);
  const found = users.find((u) => u.email.toLowerCase() === email);

  if (!found) throw new Error("Invalid email or password");
  if (found.passwordHash !== password)
    throw new Error("Invalid email or password");

  // Block pending/rejected lawyers
  if (found.role === "Lawyer") {
    const lawyer = findInCollection<StoredLawyer>(KEYS.LAWYERS, found.id);
    if (lawyer?.status === "Pending") {
      throw new Error("Your account is pending approval by the admin.");
    }
    if (lawyer?.status === "Rejected") {
      throw new Error("Your account has been rejected. Please contact admin.");
    }
  }

  const token = generateId();
  const session: StoredSession = {
    userId: found.id,
    token,
    expiresAt: Date.now() + 30 * 60 * 1000,
    role: found.role,
  };
  localStorage.setItem(KEYS.AUTH_TOKEN, token);
  localStorage.setItem(KEYS.AUTH_SESSION, JSON.stringify(session));

  return { user: storedUserToUser(found), token };
}

export async function apiRegister(
  data: RegisterData,
): Promise<{ user: User; token: string }> {
  const email = data.email.trim().toLowerCase();
  const users = getCollection<StoredUser>(KEYS.USERS);
  if (users.some((u) => u.email.toLowerCase() === email)) {
    throw new Error("An account with this email already exists.");
  }
  const now = Date.now();
  const newUser: StoredUser = {
    id: generateId(),
    email,
    name: data.name.trim(),
    passwordHash: data.password,
    role: "User",
    phone: data.phone,
    isFirstLogin: false,
    createdAt: now,
  };
  addToCollection(KEYS.USERS, newUser);

  const token = generateId();
  const session: StoredSession = {
    userId: newUser.id,
    token,
    expiresAt: Date.now() + 30 * 60 * 1000,
    role: "User",
  };
  localStorage.setItem(KEYS.AUTH_TOKEN, token);
  localStorage.setItem(KEYS.AUTH_SESSION, JSON.stringify(session));

  return { user: storedUserToUser(newUser), token };
}

export async function apiRegisterLawyer(
  data: LawyerRegisterData,
): Promise<{ success: boolean }> {
  const email = data.email.trim().toLowerCase();
  const users = getCollection<StoredUser>(KEYS.USERS);
  if (users.some((u) => u.email.toLowerCase() === email)) {
    throw new Error("An account with this email already exists.");
  }
  const now = Date.now();
  const id = generateId();

  const userRecord: StoredUser = {
    id,
    email,
    name: data.name.trim(),
    passwordHash: data.password,
    role: "Lawyer",
    phone: data.phone,
    isFirstLogin: false,
    lawyerStatus: "Pending",
    createdAt: now,
  };
  addToCollection(KEYS.USERS, userRecord);

  const lawyerRecord: StoredLawyer = {
    id,
    userId: id,
    email,
    name: data.name.trim(),
    passwordHash: data.password,
    role: "Lawyer",
    specialization: data.specialization,
    barNumber: data.barNumber,
    barCouncilId: data.barNumber,
    experience: data.experience,
    status: "Pending",
    phone: data.phone,
    isFirstLogin: false,
    casesHandled: 0,
    createdAt: now,
    bio: data.bio,
  };
  addToCollection(KEYS.LAWYERS, lawyerRecord);

  const admins = getCollection<StoredUser>(KEYS.USERS).filter(
    (u) => u.role === "Admin",
  );
  for (const admin of admins) {
    addNotification(
      admin.id,
      "New Lawyer Registration",
      `${data.name} has registered as a lawyer. Pending approval.`,
      "System",
    );
  }

  broadcastLawyersUpdate(await apiGetLawyers());
  return { success: true };
}

export async function apiLogout(): Promise<void> {
  localStorage.removeItem(KEYS.AUTH_TOKEN);
  localStorage.removeItem(KEYS.AUTH_SESSION);
}

export async function apiGetMe(): Promise<User | null> {
  const session = getSession();
  if (!session || session.expiresAt < Date.now()) return null;
  const user = findInCollection<StoredUser>(KEYS.USERS, session.userId);
  if (!user) return null;
  return storedUserToUser(user);
}

export async function apiChangePassword(
  _userId: string,
  oldPassword: string,
  newPassword: string,
): Promise<{ success: boolean }> {
  const uid = getCurrentUserId();
  if (!uid) throw new Error("Not authenticated");
  const user = findInCollection<StoredUser>(KEYS.USERS, uid);
  if (!user) throw new Error("User not found");
  if (user.passwordHash !== oldPassword)
    throw new Error("Current password is incorrect");
  updateInCollection<StoredUser>(KEYS.USERS, uid, {
    passwordHash: newPassword,
    isFirstLogin: false,
  });
  return { success: true };
}

// ─── Cases ────────────────────────────────────────────────────────────────

export async function apiGetCases(
  _userId?: string,
  _role?: string,
): Promise<Case[]> {
  const session = getSession();
  if (!session) return [];
  const all = getCollection<Case>(KEYS.CASES);
  if (session.role === "Admin") return all;
  if (session.role === "Lawyer")
    return all.filter((c) => c.lawyerId === session.userId);
  return all.filter((c) => c.userId === session.userId);
}

export async function apiGetCaseById(caseId: string): Promise<Case | null> {
  return findInCollection<Case>(KEYS.CASES, caseId) ?? null;
}

export async function apiGetLawyerCases(lawyerId: string): Promise<Case[]> {
  return getCollection<Case>(KEYS.CASES).filter((c) => c.lawyerId === lawyerId);
}

export async function apiCreateCase(data: CreateCaseData): Promise<Case> {
  const now = Date.now();
  const newCase: Case = {
    id: generateId(),
    title: data.title,
    description: data.description,
    category: data.category,
    status: "Pending",
    type: data.type,
    userId: data.userId,
    phone: data.phone,
    address: data.address,
    documentUrls: data.documentUrls ?? [],
    createdAt: now,
    updatedAt: now,
  };
  addToCollection(KEYS.CASES, newCase);

  const admins = getCollection<StoredUser>(KEYS.USERS).filter(
    (u) => u.role === "Admin",
  );
  const filer = findInCollection<StoredUser>(KEYS.USERS, data.userId);
  for (const admin of admins) {
    addNotification(
      admin.id,
      "New Case Filed",
      `Case "${data.title}" filed by ${filer?.name ?? "a user"}.`,
      "CaseUpdate",
    );
  }
  return newCase;
}

export async function apiFileCaseOnline(data: CreateCaseData): Promise<Case> {
  return apiCreateCase({ ...data, type: "Online" });
}

export async function apiFileCaseOffline(data: CreateCaseData): Promise<Case> {
  return apiCreateCase({ ...data, type: "Offline" });
}

export async function apiUpdateCaseStatus(
  caseId: string,
  status: CaseStatus,
  _comment?: string,
): Promise<Case> {
  const updated = updateInCollection<Case>(KEYS.CASES, caseId, {
    status,
    updatedAt: Date.now(),
  });
  if (!updated) throw new Error("Case not found");
  addNotification(
    updated.userId,
    "Case Status Updated",
    `Your case "${updated.title}" status changed to ${status}.`,
    "CaseUpdate",
  );
  return updated;
}

export async function apiAssignLawyer(
  caseId: string,
  lawyerId: string,
): Promise<Case> {
  const lawyer = findInCollection<StoredLawyer>(KEYS.LAWYERS, lawyerId);
  const updated = updateInCollection<Case>(KEYS.CASES, caseId, {
    lawyerId,
    lawyerName: lawyer?.name,
    status: "InProgress",
    updatedAt: Date.now(),
  });
  if (!updated) throw new Error("Case not found");
  addNotification(
    updated.userId,
    "Lawyer Assigned",
    `A lawyer has been assigned to your case "${updated.title}".`,
    "LawyerAssigned",
  );
  addNotification(
    lawyerId,
    "New Case Assigned",
    `You have been assigned to case "${updated.title}".`,
    "CaseUpdate",
  );
  return updated;
}

export async function apiSearchCases(query: string): Promise<Case[]> {
  const q = query.toLowerCase();
  const session = getSession();
  const all = getCollection<Case>(KEYS.CASES);
  const filtered =
    session?.role === "Admin"
      ? all
      : session?.role === "Lawyer"
        ? all.filter((c) => c.lawyerId === session.userId)
        : all.filter((c) => c.userId === session?.userId);
  if (!q) return filtered;
  return filtered.filter(
    (c) =>
      c.title.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q),
  );
}

export async function apiDeleteCase(caseId: string): Promise<void> {
  removeFromCollection(KEYS.CASES, caseId);
  const comments = getCollection<CaseComment>(KEYS.CASE_COMMENTS).filter(
    (c) => c.caseId !== caseId,
  );
  setCollection(KEYS.CASE_COMMENTS, comments);
  const messages = getCollection<Message>(KEYS.MESSAGES).filter(
    (m) => m.caseId !== caseId,
  );
  setCollection(KEYS.MESSAGES, messages);
}

// ─── Lawyer case actions ─────────────────────────────────────────────────────

export async function apiLawyerRespondToCase(
  caseId: string,
  action: "accept" | "reject",
  note = "",
): Promise<boolean> {
  const status: CaseStatus = action === "accept" ? "InProgress" : "Pending";
  updateInCollection<Case>(KEYS.CASES, caseId, {
    status,
    updatedAt: Date.now(),
  });
  if (note) {
    const uid = getCurrentUserId() ?? "";
    const user = findInCollection<StoredUser>(KEYS.USERS, uid);
    const comment: CaseComment = {
      id: generateId(),
      caseId,
      authorId: uid,
      authorName: user?.name ?? "Lawyer",
      authorRole: "Lawyer",
      content: note,
      createdAt: Date.now(),
    };
    addToCollection(KEYS.CASE_COMMENTS, comment);
  }
  return true;
}

export async function apiAddLawyerNote(
  caseId: string,
  _lawyerId: string,
  _lawyerName: string,
  note: string,
): Promise<CaseComment> {
  const uid = getCurrentUserId() ?? "";
  const user = findInCollection<StoredUser>(KEYS.USERS, uid);
  const comment: CaseComment = {
    id: generateId(),
    caseId,
    authorId: uid,
    authorName: user?.name ?? "Lawyer",
    authorRole: "Lawyer",
    content: note,
    createdAt: Date.now(),
  };
  addToCollection(KEYS.CASE_COMMENTS, comment);
  return comment;
}

// ─── Users ────────────────────────────────────────────────────────────────

export async function apiGetUsers(): Promise<User[]> {
  return getCollection<StoredUser>(KEYS.USERS)
    .filter((u) => u.role === "User")
    .map(storedUserToUser);
}

export async function apiDeleteUser(uid: string): Promise<void> {
  removeFromCollection(KEYS.USERS, uid);
  const notifs = getCollection<Notification>(KEYS.NOTIFICATIONS).filter(
    (n) => n.userId !== uid,
  );
  setCollection(KEYS.NOTIFICATIONS, notifs);
  const cases = getCollection<Case>(KEYS.CASES);
  for (const c of cases) {
    if (c.userId === uid) {
      updateInCollection<Case>(KEYS.CASES, c.id, {
        status: "Rejected",
        updatedAt: Date.now(),
      });
    }
  }
}

// ─── Lawyers ──────────────────────────────────────────────────────────────

export async function apiGetLawyers(): Promise<Lawyer[]> {
  const storedLawyers = getCollection<StoredLawyer>(KEYS.LAWYERS);
  const cases = getCollection<import("../types").Case>(KEYS.CASES);
  return storedLawyers.map((l) => ({
    ...storedLawyerToLawyer(l),
    caseCount: cases.filter((c) => c.lawyerId === l.id).length,
  }));
}

export async function apiGetApprovedLawyers(): Promise<Lawyer[]> {
  return getCollection<StoredLawyer>(KEYS.LAWYERS)
    .filter((l) => l.status === "Approved")
    .map(storedLawyerToLawyer);
}

export async function apiApproveLawyer(lawyerId: string): Promise<void> {
  updateInCollection<StoredLawyer>(KEYS.LAWYERS, lawyerId, {
    status: "Approved",
  });
  updateInCollection<StoredUser>(KEYS.USERS, lawyerId, {
    lawyerStatus: "Approved",
  });
  addNotification(
    lawyerId,
    "Account Approved",
    "Your lawyer account has been approved. You can now log in.",
    "System",
  );
  broadcastLawyersUpdate(await apiGetLawyers());
}

export async function apiRejectLawyer(
  lawyerId: string,
  reason?: string,
): Promise<void> {
  updateInCollection<StoredLawyer>(KEYS.LAWYERS, lawyerId, {
    status: "Rejected",
    rejectionReason: reason ?? "Does not meet requirements",
  });
  updateInCollection<StoredUser>(KEYS.USERS, lawyerId, {
    lawyerStatus: "Rejected",
  });
  addNotification(
    lawyerId,
    "Account Rejected",
    reason ?? "Your application has been rejected.",
    "System",
  );
  broadcastLawyersUpdate(await apiGetLawyers());
}

// ─── Messages ───────────────────────────────────────────────────────────────

export async function apiGetMessages(caseId: string): Promise<Message[]> {
  return getCollection<Message>(KEYS.MESSAGES).filter(
    (m) => m.caseId === caseId,
  );
}

export async function apiSendMessage(
  caseId: string,
  senderId: string,
  senderName: string,
  senderRole: User["role"],
  content: string,
): Promise<Message> {
  const msg: Message = {
    id: generateId(),
    caseId,
    senderId,
    senderName,
    senderRole,
    content,
    createdAt: Date.now(),
    read: false,
  };
  addToCollection(KEYS.MESSAGES, msg);
  return msg;
}

export async function apiMarkMessagesRead(caseId: string): Promise<void> {
  const messages = getCollection<Message>(KEYS.MESSAGES).map((m) =>
    m.caseId === caseId ? { ...m, read: true } : m,
  );
  setCollection(KEYS.MESSAGES, messages);
}

// ─── Case Comments ───────────────────────────────────────────────────────────

export async function apiGetCaseComments(
  caseId: string,
): Promise<CaseComment[]> {
  return getCollection<CaseComment>(KEYS.CASE_COMMENTS).filter(
    (c) => c.caseId === caseId,
  );
}

export async function apiAddCaseComment(
  caseId: string,
  authorId: string,
  authorName: string,
  authorRole: User["role"],
  content: string,
): Promise<CaseComment> {
  const comment: CaseComment = {
    id: generateId(),
    caseId,
    authorId,
    authorName,
    authorRole,
    content,
    createdAt: Date.now(),
  };
  addToCollection(KEYS.CASE_COMMENTS, comment);
  return comment;
}

// ─── Documents ──────────────────────────────────────────────────────────────

export async function apiGetDocuments(caseId: string): Promise<DocumentFile[]> {
  const c = findInCollection<Case>(KEYS.CASES, caseId);
  if (!c?.documentUrls?.length) return [];
  return c.documentUrls.map((url, i) => ({
    id: `${caseId}-doc-${i}`,
    caseId,
    name: url.startsWith("data:")
      ? `Document ${i + 1}`
      : (url.split("/").pop() ?? `Document ${i + 1}`),
    size: 0,
    type: "application/octet-stream",
    url,
    uploadedBy: c.userId,
    uploadedByName: "User",
    createdAt: c.createdAt,
  }));
}

export async function apiUploadDocument(
  caseId: string,
  file: File,
  uploadedBy: string,
  uploadedByName: string,
  onProgress?: (pct: number) => void,
): Promise<DocumentFile> {
  onProgress?.(50);
  const reader = new FileReader();
  const dataUrl = await new Promise<string>((resolve) => {
    reader.onload = (e) => resolve(e.target?.result as string);
    reader.readAsDataURL(file);
  });
  onProgress?.(100);
  const c = findInCollection<Case>(KEYS.CASES, caseId);
  if (c) {
    const urls = [...(c.documentUrls ?? []), dataUrl];
    updateInCollection<Case>(KEYS.CASES, caseId, {
      documentUrls: urls,
      updatedAt: Date.now(),
    });
  }
  return {
    id: generateId(),
    caseId,
    name: file.name,
    size: file.size,
    type: file.type,
    url: dataUrl,
    uploadedBy,
    uploadedByName,
    createdAt: Date.now(),
  };
}

// ─── Complaints ────────────────────────────────────────────────────────────

export async function apiGetComplaints(): Promise<Complaint[]> {
  const session = getSession();
  if (!session) return [];
  const all = getCollection<Complaint>(KEYS.COMPLAINTS);
  if (session.role === "Admin") return all;
  return all.filter((c) => c.userId === session.userId);
}

export async function apiSubmitComplaint(
  userId: string,
  userName: string,
  subject: string,
  description: string,
): Promise<Complaint> {
  const complaint: Complaint = {
    id: generateId(),
    userId,
    userName,
    subject,
    description,
    status: "Open",
    createdAt: Date.now(),
  };
  addToCollection(KEYS.COMPLAINTS, complaint);
  return complaint;
}

export async function apiUpdateComplaintStatus(
  id: string,
  status: Complaint["status"],
): Promise<boolean> {
  return !!updateInCollection<Complaint>(KEYS.COMPLAINTS, id, { status });
}

// ─── Lawyer Requests ─────────────────────────────────────────────────────

export async function apiGetLawyerRequests(): Promise<LawyerRequest[]> {
  return getCollection<LawyerRequest>(KEYS.LAWYER_REQUESTS);
}

export async function apiCreateLawyerRequest(
  userId: string,
  userName: string,
  caseDetails: string,
  phone: string,
): Promise<LawyerRequest> {
  const req: LawyerRequest = {
    id: generateId(),
    userId,
    userName,
    caseDetails,
    phone,
    status: "Pending",
    createdAt: Date.now(),
  };
  addToCollection(KEYS.LAWYER_REQUESTS, req);
  return req;
}

export async function apiUpdateLawyerRequestStatus(
  id: string,
  status: LawyerRequest["status"],
): Promise<boolean> {
  return !!updateInCollection<LawyerRequest>(KEYS.LAWYER_REQUESTS, id, {
    status,
  });
}

// ─── Notifications ─────────────────────────────────────────────────────────

export async function apiGetNotifications(
  uid?: string,
): Promise<Notification[]> {
  const session = getSession();
  const targetId = uid ?? session?.userId;
  if (!targetId) return [];
  if (session?.role === "Admin" && !uid) {
    return getCollection<Notification>(KEYS.NOTIFICATIONS);
  }
  return getCollection<Notification>(KEYS.NOTIFICATIONS).filter(
    (n) => n.userId === targetId,
  );
}

export async function apiMarkNotificationRead(
  notificationId: string,
): Promise<void> {
  updateInCollection<Notification>(KEYS.NOTIFICATIONS, notificationId, {
    read: true,
  });
}

export async function apiDeleteNotification(id: string): Promise<void> {
  removeFromCollection(KEYS.NOTIFICATIONS, id);
}

// ─── Helplines ──────────────────────────────────────────────────────────────

export async function apiGetHelplines(): Promise<Helpline[]> {
  return getCollection<Helpline>(KEYS.HELPLINES);
}

export async function apiAddHelpline(
  helpline: Omit<Helpline, "id">,
): Promise<Helpline> {
  const newHelpline: Helpline = { id: generateId(), ...helpline };
  addToCollection(KEYS.HELPLINES, newHelpline);
  return newHelpline;
}

export async function apiUpdateHelpline(
  id: string,
  updates: Partial<Omit<Helpline, "id">>,
): Promise<Helpline> {
  const updated = updateInCollection<Helpline>(KEYS.HELPLINES, id, updates);
  if (!updated) throw new Error("Helpline not found");
  return updated;
}

export async function apiDeleteHelpline(id: string): Promise<boolean> {
  return removeFromCollection(KEYS.HELPLINES, id);
}

// ─── Case Filing Links ──────────────────────────────────────────────────────

export async function apiGetCaseFilingLinks(): Promise<CaseFilingLink[]> {
  return getCollection<CaseFilingLink>(KEYS.CASE_FILING_LINKS);
}

export async function apiAddCaseFilingLink(
  link: Omit<CaseFilingLink, "id">,
): Promise<CaseFilingLink> {
  const newLink: CaseFilingLink = { id: generateId(), ...link };
  addToCollection(KEYS.CASE_FILING_LINKS, newLink);
  return newLink;
}

export async function apiUpdateCaseFilingLink(
  id: string,
  updates: Partial<Omit<CaseFilingLink, "id">>,
): Promise<CaseFilingLink> {
  const updated = updateInCollection<CaseFilingLink>(
    KEYS.CASE_FILING_LINKS,
    id,
    updates,
  );
  if (!updated) throw new Error("Case filing link not found");
  return updated;
}

export async function apiDeleteCaseFilingLink(id: string): Promise<boolean> {
  return removeFromCollection(KEYS.CASE_FILING_LINKS, id);
}

// ─── Case Info ──────────────────────────────────────────────────────────────

export async function apiGetCaseInfoList(): Promise<CaseInfo[]> {
  return getCollection<CaseInfo>(KEYS.CASE_INFO);
}

export async function apiGetCaseInfoById(id: number): Promise<CaseInfo | null> {
  return (
    getCollection<CaseInfo>(KEYS.CASE_INFO).find((c) => c.id === id) ?? null
  );
}

export async function apiGetCaseInfoByCategory(
  category: string,
): Promise<CaseInfo | null> {
  return (
    getCollection<CaseInfo>(KEYS.CASE_INFO).find(
      (c) => c.category.toLowerCase() === category.toLowerCase(),
    ) ?? null
  );
}

export async function apiAddCaseInfo(
  _tokenArg: string,
  req: AddCaseInfoRequest,
): Promise<{ ok: CaseInfo } | { err: string }> {
  const all = getCollection<CaseInfo>(KEYS.CASE_INFO);
  const nextId = all.length > 0 ? Math.max(...all.map((c) => c.id)) + 1 : 1;
  const now = Date.now();
  const item: CaseInfo = { id: nextId, ...req, createdAt: now, updatedAt: now };
  // CaseInfo uses numeric id but collection expects {id: string}; cast safely
  (getCollection<CaseInfo>(KEYS.CASE_INFO) as unknown as CaseInfo[]).push(item);
  setCollection(KEYS.CASE_INFO, [...all, item]);
  return { ok: item };
}

export async function apiUpdateCaseInfo(
  _tokenArg: string,
  id: number,
  req: Partial<AddCaseInfoRequest>,
): Promise<{ ok: CaseInfo } | { err: string }> {
  const all = getCollection<CaseInfo>(KEYS.CASE_INFO);
  const idx = all.findIndex((c) => c.id === id);
  if (idx === -1) return { err: "Not found" };
  const updated = { ...all[idx], ...req, updatedAt: Date.now() };
  all[idx] = updated;
  setCollection(KEYS.CASE_INFO, all);
  return { ok: updated };
}

export async function apiDeleteCaseInfo(
  _tokenArg: string,
  id: number,
): Promise<{ ok: null } | { err: string }> {
  setCollection(
    KEYS.CASE_INFO,
    getCollection<CaseInfo>(KEYS.CASE_INFO).filter((c) => c.id !== id),
  );
  return { ok: null };
}

// ─── Admin Stats ───────────────────────────────────────────────────────────

export async function apiGetAdminStats(): Promise<AdminStats> {
  const cases = getCollection<Case>(KEYS.CASES);
  const users = getCollection<StoredUser>(KEYS.USERS).filter(
    (u) => u.role === "User",
  );
  const lawyers = getCollection<StoredLawyer>(KEYS.LAWYERS);
  const complaints = getCollection<Complaint>(KEYS.COMPLAINTS);

  const pendingCases = cases.filter((c) => c.status === "Pending").length;
  const resolvedCases = cases.filter((c) => c.status === "Resolved").length;
  const activeCases = cases.filter(
    (c) => c.status === "InProgress" || c.status === "InReview",
  ).length;
  const pendingLawyers = lawyers.filter((l) => l.status === "Pending").length;

  const weeklyTrend = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const day = d.toLocaleDateString("en-US", { weekday: "short" });
    const start = new Date(d);
    start.setHours(0, 0, 0, 0);
    const end = new Date(d);
    end.setHours(23, 59, 59, 999);
    const count = cases.filter(
      (c) => c.createdAt >= start.getTime() && c.createdAt <= end.getTime(),
    ).length;
    return { day, count };
  });

  return {
    totalUsers: users.length,
    totalLawyers: lawyers.length,
    totalCases: cases.length,
    openCases: pendingCases + activeCases,
    resolvedCases,
    pendingLawyers,
    totalComplaints: complaints.length,
    pendingCases,
    activeCases,
    weeklyTrend,
  };
}

// ─── Lawyer Cards ───────────────────────────────────────────────────────────

export async function apiGetLawyerCard(
  lawyerId: string,
): Promise<LawyerCard | null> {
  return (
    findByField<LawyerCard>(KEYS.LAWYER_CARDS, "lawyerId", lawyerId) ?? null
  );
}

export async function apiGetAllLawyerCards(): Promise<LawyerCard[]> {
  return getCollection<LawyerCard>(KEYS.LAWYER_CARDS);
}

export async function apiSaveLawyerCard(
  lawyerId: string,
  cardData: Partial<LawyerCard>,
): Promise<LawyerCard> {
  const existing = findByField<LawyerCard>(
    KEYS.LAWYER_CARDS,
    "lawyerId",
    lawyerId,
  );
  const now = new Date().toISOString();
  if (existing) {
    const updated = updateInCollection<LawyerCard>(
      KEYS.LAWYER_CARDS,
      existing.id,
      { ...cardData, updatedAt: now },
    );
    if (!updated) throw new Error("Failed to update lawyer card");
    return updated;
  }
  const lawyer = findInCollection<StoredLawyer>(KEYS.LAWYERS, lawyerId);
  const newCard: LawyerCard = {
    id: generateId(),
    lawyerId,
    lawyerName: cardData.lawyerName ?? lawyer?.name ?? "",
    specialization: cardData.specialization ?? lawyer?.specialization ?? "",
    experience: cardData.experience ?? lawyer?.experience ?? "",
    contactEmail: cardData.contactEmail ?? lawyer?.email ?? "",
    contactPhone: cardData.contactPhone ?? lawyer?.phone ?? "",

    profileImageUrl: cardData.profileImageUrl ?? "", // Base64 data URL for persistent image storage
    bio: cardData.bio ?? lawyer?.bio ?? "",
    barCouncilId: cardData.barCouncilId ?? lawyer?.barCouncilId ?? "",
    createdAt: now,
    updatedAt: now,
  };
  addToCollection(KEYS.LAWYER_CARDS, newCard);
  return newCard;
}

export async function apiDeleteLawyerCard(lawyerId: string): Promise<boolean> {
  const card = findByField<LawyerCard>(KEYS.LAWYER_CARDS, "lawyerId", lawyerId);
  if (!card) return false;
  return removeFromCollection(KEYS.LAWYER_CARDS, card.id);
}

// ─── Chatbot & Escalation ──────────────────────────────────────────────────

export async function apiEscalateChatbotCase(
  req: EscalateChatbotCaseRequest,
): Promise<Case | null> {
  try {
    const users = getCollection<StoredUser>(KEYS.USERS);
    let uid = users.find(
      (u) => u.email.toLowerCase() === req.userEmail.toLowerCase(),
    )?.id;
    if (!uid) {
      const newUser: StoredUser = {
        id: generateId(),
        email: req.userEmail,
        name: req.userName,
        passwordHash: generateId(),
        role: "User",
        phone: req.userPhone,
        isFirstLogin: true,
        createdAt: Date.now(),
      };
      addToCollection(KEYS.USERS, newUser);
      uid = newUser.id;
    }
    return await apiCreateCase({
      title: `Chatbot Case: ${req.caseCategory}`,
      description: req.issueDescription,
      category: req.caseCategory as CaseCategory,
      type: "Online",
      userId: uid,
      phone: req.userPhone,
      address: req.location,
    });
  } catch {
    return null;
  }
}

export async function apiGetChatbotResponse(
  message: string,
  _sessionId: string,
  language: "en" | "ta" = "en",
): Promise<import("../types").ChatbotResponse | null> {
  const result = getLegalResponse(message);
  return {
    message: result.explanation,
    detectedLanguage: language,
    suggestedActions: [
      { actionType: "fileCaseButton", buttonLabel: "File a Case" },
      { actionType: "viewLawyersButton", buttonLabel: "View Lawyers" },
      { actionType: "contactHelplineButton", buttonLabel: "Contact Helpline" },
    ],
    followUpQuestions: result.keyPoints.slice(0, 3),
    detectedCategory: result.category,
  };
}

/** Stub — returns empty array (assignments are embedded in cases) */
export async function apiGetAllAssignments(): Promise<
  import("../types").Assignment[]
> {
  return [];
}

/** Returns the users assigned to a specific lawyer ID */
export async function apiGetAssignedUsersForLawyer(
  lawyerId: string,
): Promise<import("../types").User[]> {
  const cases = getCollection<Case>(KEYS.CASES).filter(
    (c) => c.lawyerId === lawyerId,
  );
  const userIds = [...new Set(cases.map((c) => c.userId))];
  return userIds
    .map((id) => {
      const u = findInCollection<StoredUser>(KEYS.USERS, id);
      return u ? storedUserToUser(u) : null;
    })
    .filter((u): u is User => u !== null);
}
