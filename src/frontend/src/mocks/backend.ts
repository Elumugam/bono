import { LawyerCard, LawyerCardInput } from "../backend";
import type { 
  AdminStats,
  Case,
  CaseComment,
  CaseFilingLink,
  CaseInfo,
  CaseStatus,
  CaseType,
  ChatMessage,
  ChatbotMessage,
  ChatbotResponse,
  Complaint,
  ComplaintStatus,
  EscalateChatbotCaseRequest,
  Helpline,
  Lawyer,
  LawyerPublic,
  LawyerRequest,
  LoginResult,
  Notification,
  Role,
  UserPublic,
  backendInterface,
 } from "../backend";

const mockUser: UserPublic = {
  id: BigInt(1),
  name: "Arjun Kumar",
  createdAt: BigInt(Date.now()),
  role: "User" as unknown as Role,
  email: "arjun@example.com",
  isFirstLogin: false,
  phone: "+91 9876543210",
};

const mockLawyer: Lawyer = {
  id: BigInt(1),
  status: "Approved" as unknown as Lawyer["status"],
  userId: BigInt(2),
  name: "Advocate Priya Nair",
  createdAt: BigInt(Date.now()),
  email: "priya.nair@lawfirm.com",
  specialization: "Criminal Law",
  phone: "+91 9876543211",
  experience: "5",
};

const mockLawyerPublic: LawyerPublic = {
  id: BigInt(1),
  status: "Approved" as unknown as LawyerPublic["status"],
  name: "Advocate Priya Nair",
  email: "priya.nair@lawfirm.com",
  specialization: "Criminal Law",
  phone: "+91 9876543211",
  experience: "5",
};

const mockCase: Case = {
  id: BigInt(1),
  status: "Pending" as unknown as CaseStatus,
  title: "Property Dispute Resolution",
  caseType: "Online" as unknown as CaseType,
  userId: BigInt(1),
  createdAt: BigInt(Date.now() - 86400000),
  description: "Dispute regarding property ownership documents in Chennai district.",
  updatedAt: BigInt(Date.now()),
  category: "Property",
};

const mockCase2: Case = {
  id: BigInt(2),
  status: "InProgress" as unknown as CaseStatus,
  title: "Labour Rights Violation",
  caseType: "Offline" as unknown as CaseType,
  userId: BigInt(1),
  lawyerId: BigInt(2),
  createdAt: BigInt(Date.now() - 172800000),
  description: "Wrongful termination from employment without proper notice.",
  updatedAt: BigInt(Date.now()),
  category: "Labour",
};

const mockComplaint: Complaint = {
  id: BigInt(1),
  status: "Pending" as unknown as ComplaintStatus,
  userId: BigInt(1),
  createdAt: BigInt(Date.now()),
  text: "Delay in processing my case application.",
  category: "Service",
};

const mockLawyerRequest: LawyerRequest = {
  id: BigInt(1),
  status: "Pending" as unknown as LawyerRequest["status"],
  username: "arjun_kumar",
  userId: BigInt(1),
  createdAt: BigInt(Date.now()),
  caseDetails: "Need help with property documents verification and legal counsel.",
};

const mockNotification: Notification = {
  id: BigInt(1),
  userId: BigInt(1),
  createdAt: BigInt(Date.now()),
  isRead: false,
  message: "Your case has been submitted successfully.",
};

const mockMessage: ChatMessage = {
  id: BigInt(1),
  text: "Hello, I have reviewed your case documents.",
  isRead: true,
  timestamp: BigInt(Date.now()),
  caseId: BigInt(2),
  senderId: BigInt(2),
};

const mockAdminStats: AdminStats = {
  totalCases: BigInt(48),
  pendingComplaints: BigInt(5),
  assignedCases: BigInt(10),
  totalComplaints: BigInt(12),
  totalUsers: BigInt(124),
  pendingLawyers: BigInt(3),
  totalLawyers: BigInt(18),
  resolvedCases: BigInt(24),
  pendingCases: BigInt(14),
};

const mockCaseComment: CaseComment = {
  id: BigInt(1),
  content: "Your case documents have been reviewed and accepted.",
  authorId: BigInt(1),
  createdAt: BigInt(Date.now()),
  authorRole: "Admin" as unknown as Role,
  caseId: BigInt(1),
};

const mockChatbotResponse: ChatbotResponse = {
  messageType: "guidance" as unknown as ChatbotResponse["messageType"],
  followUpQuestions: ["Would you like more details?", "Do you need legal representation?"],
  message: "Based on the information provided, you may have a valid legal claim. Please consult a registered advocate for formal legal advice.",
  disclaimer: "This is general legal information, not professional legal advice.",
  detectedLanguage: "English" as unknown as ChatbotResponse["detectedLanguage"],
  suggestedActions: [],
  wizardStep: undefined,
  detectedCategory: undefined,
};

const mockChatbotMessage: ChatbotMessage = {
  id: BigInt(1),
  content: "What are my tenant rights?",
  role: "user",
  language: "en",
  timestamp: BigInt(Date.now()),
  sessionId: "mock-session-1",
};

const mockHelpline: Helpline = {
  id: BigInt(1),
  status: "Active",
  name: "Legal Aid Helpline",
  category: "Legal",
  phoneNumber: "1516",
};

const mockCaseFilingLink: CaseFilingLink = {
  id: BigInt(1),
  url: "https://ecourts.gov.in",
  title: "eCourts India",
  caseType: "Civil",
  description: "Official portal for filing civil cases online.",
};

const mockCaseInfo: CaseInfo = {
  id: BigInt(1),
  category: "Cyber Crime",
  definition: "Cybercrime refers to criminal activities carried out using computers, networks, or the internet.",
  legalSections: "IT Act 2000, Section 66, Section 67",
  solutions: "Report to cybercrime portal, preserve evidence, contact your bank immediately.",
  steps: "1. Document the incident. 2. File complaint at cybercrime.gov.in. 3. Contact local police.",
  requiredDocs: "Screenshots, transaction records, email/chat logs, ID proof",
  createdAt: BigInt(Date.now()),
  updatedAt: BigInt(Date.now()),
};

export const mockBackend: backendInterface = {
  addCaseComment: async (_token, _req) => ({ __kind__: "ok", ok: mockCaseComment }),
  addCaseFilingLink: async (_token, _payload) => ({ __kind__: "ok", ok: mockCaseFilingLink }),
  addCaseInfo: async (_token, _req) => ({ __kind__: "ok", ok: mockCaseInfo }),
  addHelpline: async (_token, _payload) => ({ __kind__: "ok", ok: mockHelpline }),
  addLawyerNote: async (_token, _req) => ({ __kind__: "ok", ok: mockCaseComment }),
  approveLawyer: async (_token, _lawyerId) => ({ __kind__: "ok", ok: mockLawyer }),
  assignLawyer: async (_token, _req) => ({ __kind__: "ok", ok: { ...mockCase, lawyerId: BigInt(2) } }),
  changePassword: async (_token, _req) => ({ __kind__: "ok", ok: null }),
  chatbotQuery: async (_req) => ({ __kind__: "ok", ok: mockChatbotResponse }),
  createCase: async (_token, _req) => ({ __kind__: "ok", ok: mockCase }),
  createLawyerRequest: async (_token, _req) => ({ __kind__: "ok", ok: mockLawyerRequest }),
  deleteCaseFilingLink: async (_token, _id) => ({ __kind__: "ok", ok: true }),
  deleteCaseInfo: async (_token, _id) => ({ __kind__: "ok", ok: null }),
  deleteHelpline: async (_token, _id) => ({ __kind__: "ok", ok: true }),
  deleteUser: async (_token, _userId) => ({ __kind__: "ok", ok: null }),
  getAdminStats: async (_token) => ({ __kind__: "ok", ok: mockAdminStats }),
  getCaseById: async (_token, _caseId) => ({ __kind__: "ok", ok: mockCase }),
  getCaseComments: async (_token, _caseId) => ({ __kind__: "ok", ok: [mockCaseComment] }),
  getCaseFilingLinks: async () => [mockCaseFilingLink],
  getCaseInfoByCategory: async (_category) => mockCaseInfo,
  getCaseInfoById: async (_id) => mockCaseInfo,
  getCaseInfoList: async () => [mockCaseInfo],
  getCases: async (_token, _userId) => ({ __kind__: "ok", ok: [mockCase, mockCase2] }),
  getChatbotHistory: async (_sessionId) => [mockChatbotMessage],
  getComplaints: async (_token, _userId) => ({ __kind__: "ok", ok: [mockComplaint] }),
  getHelplines: async (_token) => [mockHelpline],
  getLawyerById: async (_token, _lawyerId) => ({ __kind__: "ok", ok: mockLawyer }),
  getLawyerRequests: async (_token) => ({ __kind__: "ok", ok: [mockLawyerRequest] }),
  getLawyers: async (_token, _pendingOnly) => ({ __kind__: "ok", ok: [mockLawyer] }),
  getMe: async (_token) => mockUser,
  getMessages: async (_token, _caseId) => ({ __kind__: "ok", ok: [mockMessage] }),
  getNotifications: async (_token) => ({ __kind__: "ok", ok: [mockNotification] }),
  getUserById: async (_token, _userId) => ({ __kind__: "ok", ok: mockUser }),
  getUsers: async (_token) => ({ __kind__: "ok", ok: [mockUser] }),
  lawyerRespondToCase: async (_token, _req) => ({ __kind__: "ok", ok: mockCase }),
  login: async (_req): Promise<LoginResult> => ({
    __kind__: "ok",
    ok: { token: "mock-token-admin", user: { ...mockUser, role: "Admin" as unknown as Role } },
  }),
  logout: async (_token) => true,
  markMessagesRead: async (_token, _caseId) => ({ __kind__: "ok", ok: BigInt(1) }),
  markNotificationRead: async (_token, _notificationId) => ({ __kind__: "ok", ok: null }),
  register: async (_req) => ({ __kind__: "ok", ok: mockUser }),
  registerLawyer: async (_req) => ({ __kind__: "ok", ok: mockLawyer }),
  rejectLawyer: async (_token, _lawyerId) => ({ __kind__: "ok", ok: { ...mockLawyer, status: "Rejected" as unknown as Lawyer["status"] } }),
  searchCases: async (_token, _keyword, _userId) => ({ __kind__: "ok", ok: [mockCase, mockCase2] }),
  sendMessage: async (_token, _req) => ({ __kind__: "ok", ok: mockMessage }),
  submitComplaint: async (_token, _req) => ({ __kind__: "ok", ok: mockComplaint }),
  updateCaseFilingLink: async (_token, _payload) => ({ __kind__: "ok", ok: true }),
  updateCaseInfo: async (_token, _id, _req) => ({ __kind__: "ok", ok: mockCaseInfo }),
  updateCaseStatus: async (_token, _req) => ({ __kind__: "ok", ok: mockCase }),
  updateComplaintStatus: async (_token, _complaintId, _status) => ({ __kind__: "ok", ok: mockComplaint }),
  updateHelpline: async (_token, _payload) => ({ __kind__: "ok", ok: true }),
  updateLawyerRequestStatus: async (_token, _requestId, _status) => ({ __kind__: "ok", ok: mockLawyerRequest }),
  updateUser: async (_token, _userId, _name, _phone) => ({ __kind__: "ok", ok: mockUser }),
  escalateChatbotCase: async (_token: string, _req: EscalateChatbotCaseRequest) => ({ __kind__: "ok", ok: mockCase }),
  getApprovedLawyers: async () => [mockLawyerPublic],
  createOrUpdateLawyerCard: async (_token: string, _lawyerId: bigint, _card: LawyerCardInput) => ({
    __kind__: "ok",
    ok: {
      id: BigInt(1), lawyerId: BigInt(2), fullName: "Advocate Priya Nair",
      description: "Experienced criminal lawyer", experience: "5 years",
      specialization: "Criminal Law", barCouncilId: "BAR-2020-001",
      contactPhone: "+91 9876543211", contactEmail: "priya.nair@lawfirm.com",
      profileImageUrl: "", createdAt: BigInt(Date.now()), updatedAt: BigInt(Date.now()),
    } as LawyerCard,
  }),
  deleteLawyerCard: async (_token: string, _lawyerId: bigint) => ({ __kind__: "ok", ok: null }),
  getAllLawyerCards: async (_token: string) => ({ __kind__: "ok", ok: [] }),
  getLawyerCardByLawyerId: async (_token: string, _lawyerId: bigint) => ({ __kind__: "ok", ok: null }),
  getMyLawyerCard: async (_token: string, _lawyerId: bigint) => ({ __kind__: "ok", ok: null }),
  getAssignedUsersForLawyer: async (_token: string, _lawyerId: bigint) => ({ __kind__: "ok", ok: [] }),
  getLawyersByStatus: async (_token: string, _statusFilter: string) => ({ __kind__: "ok", ok: [mockLawyer] }),
};
