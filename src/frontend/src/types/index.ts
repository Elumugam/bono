import type { LegalResponse } from "@/lib/legal-engine";

export type UserRole = "Admin" | "User" | "Lawyer";

export type CaseStatus =
  | "Pending"
  | "InProgress"
  | "InReview"
  | "Approved"
  | "Rejected"
  | "Resolved";

export type CaseType = "Online" | "Offline";

export type CaseCategory =
  | "Civil Case"
  | "Criminal Case"
  | "Family Case"
  | "Property Dispute"
  | "Cyber Crime"
  | "Consumer Complaint"
  | "Employment Issue"
  | "Traffic Violation"
  | "Other";

export type LawyerStatus = "Pending" | "Approved" | "Rejected";
export type ComplaintStatus = "Open" | "Resolved" | "Closed" | "Pending";
export type NotificationType =
  | "CaseUpdate"
  | "LawyerAssigned"
  | "Message"
  | "System";

export type ChatbotMessageType =
  | "general"
  | "guidance"
  | "wizard_start"
  | "wizard_step"
  | "escalation_offer"
  | "escalation_success"
  | "quick_prompts"
  | "category_info"
  | "follow_up";

export type WizardStep =
  | "greeting"
  | "name"
  | "phone"
  | "email"
  | "address"
  | "caseTitle"
  | "description"
  | "caseType"
  | "mode"
  | "documents"
  | "confirm"
  | "complete"
  | "issue"
  | "location";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  createdAt: number;
  isFirstLogin?: boolean;
  lawyerStatus?: LawyerStatus;
}

export interface Lawyer extends User {
  specialization: string;
  barNumber: string;
  status: LawyerStatus;
  experience: string;
  bio?: string;
  casesHandled: number;
  caseCount?: number;
}

export interface CaseInfo {
  id: number;
  category: string;
  definition: string;
  legalSections: string;
  solutions: string;
  steps: string;
  requiredDocs: string;
  createdAt: number;
  updatedAt: number;
}

export interface AddCaseInfoRequest {
  category: string;
  definition: string;
  legalSections: string;
  solutions: string;
  steps: string;
  requiredDocs: string;
}

export interface Case {
  id: string;
  title: string;
  description: string;
  category: string;
  status: CaseStatus;
  type: CaseType;
  userId: string;
  phone?: string;
  address?: string;
  documentUrls?: string[];
  lawyerId?: string;
  lawyerName?: string;
  createdAt: number;
  updatedAt: number;
}

export interface Message {
  id: string;
  caseId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  content: string;
  createdAt: number;
  read: boolean;
}

export interface Complaint {
  id: string;
  userId: string;
  userName: string;
  subject: string;
  description: string;
  status: ComplaintStatus;
  createdAt: number;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  createdAt: number;
}

export interface LawyerRequest {
  id: string;
  userId: string;
  userName: string;
  caseDetails: string;
  phone: string;
  status: "Pending" | "Approved" | "Rejected";
  createdAt: number;
}

export interface AdminStats {
  totalUsers: number;
  totalLawyers: number;
  totalCases: number;
  openCases: number;
  resolvedCases: number;
  pendingLawyers: number;
  totalComplaints: number;
  pendingCases?: number;
  activeCases?: number;
  weeklyTrend?: { day: string; count: number }[];
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

export interface LawyerRegisterData extends RegisterData {
  specialization: string;
  barNumber: string;
  experience: string;
  bio?: string;
}

export interface DocumentFile {
  id: string;
  caseId: string;
  name: string;
  size: number;
  type: string;
  url: string;
  uploadedBy: string;
  uploadedByName: string;
  createdAt: number;
}

export interface CaseComment {
  id: string;
  caseId: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  content: string;
  createdAt: number;
}

export type ChatbotActionType =
  | "fileCaseButton"
  | "viewLawyersButton"
  | "contactHelplineButton"
  | "caseInfoButton";

export interface ChatbotActionButton {
  actionType: ChatbotActionType;
  buttonLabel: string;
}

export interface ChatbotMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: number;
  isVoice?: boolean;
  messageType?: ChatbotMessageType;
  wizardStep?: WizardStep;
  disclaimer?: boolean;
  followUpQuestions?: string[];
  suggestedActions?: ChatbotActionButton[];
  detectedCategory?: string;
  legalResponse?: LegalResponse;
}

export interface ChatbotRequest {
  message: string;
  language?: "en" | "ta";
  conversationId?: string;
  wizardStep?: WizardStep;
}

export interface WizardData {
  name?: string;
  phone?: string;
  email?: string;
  address?: string;
  caseTitle?: string;
  description?: string;
  caseType?: CaseCategory;
  mode?: CaseType;
  documents?: string[];
}

export interface ChatbotSession {
  sessionId: string;
  language: "en" | "ta";
  wizardStep?: WizardStep;
  wizardData: WizardData;
  messages: ChatbotMessage[];
  lastUpdated: number;
}

export interface ChatbotResponse {
  message: string;
  suggestions?: string[];
  followUp?: string;
  messageType?: ChatbotMessageType;
  wizardStep?: WizardStep;
  disclaimer?: boolean;
  followUpQuestions?: string[];
  detectedLanguage?: "en" | "ta";
  suggestedActions?: ChatbotActionButton[];
  detectedCategory?: string;
}

export interface EscalateChatbotCaseRequest {
  sessionId: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  issueDescription: string;
  location: string;
  caseCategory: string;
  chatHistory: ChatbotMessage[];
}

export interface CreateCaseRequest {
  title: string;
  description: string;
  category: CaseCategory | string;
  type: CaseType;
  userId: string;
  phone?: string;
  address?: string;
  documentUrls?: string[];
}

export interface Helpline {
  id: string;
  name: string;
  phoneNumber: string;
  category: string;
  status: "Active" | "Inactive";
}

export interface CaseFilingLink {
  id: string;
  caseType: string;
  title: string;
  url: string;
  description: string;
}

export interface LawyerCard {
  id: string;
  lawyerId: string;
  lawyerName: string;
  specialization: string;
  experience: string;
  contactEmail: string;
  contactPhone: string;
  profileImageUrl?: string;
  bio?: string;
  barCouncilId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Assignment {
  id: string;
  caseId: string;
  userId: string;
  lawyerId: string;
  status: "active" | "completed";
  createdAt: string;
}

