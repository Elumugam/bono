import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface UserPublic {
    id: UserId;
    name: string;
    createdAt: Timestamp;
    role: Role;
    email: string;
    isFirstLogin: boolean;
    phone?: string;
    lawyerStatus?: LawyerStatus;
}
export interface LawyerRequest {
    id: bigint;
    status: LawyerRequestStatus;
    username: string;
    userId: UserId;
    createdAt: Timestamp;
    caseDetails: string;
}
export interface LawyerPublic {
    id: bigint;
    status: LawyerStatus;
    name: string;
    email: string;
    experience: string;
    specialization: string;
    phone: string;
}
export interface LawyerRespondRequest {
    action: LawyerAction;
    note: string;
    caseId: bigint;
}
export interface SendMessageRequest {
    text: string;
    caseId: bigint;
}
export interface Lawyer {
    id: bigint;
    status: LawyerStatus;
    userId: UserId;
    approvedAt?: Timestamp;
    name: string;
    createdAt: Timestamp;
    email: string;
    experience: string;
    specialization: string;
    phone: string;
}
export interface RegisterRequest {
    password: string;
    name: string;
    role: Role;
    email: string;
    phone?: string;
}
export interface ChatMessage {
    id: bigint;
    text: string;
    isRead: boolean;
    timestamp: Timestamp;
    caseId: bigint;
    senderId: UserId;
}
export interface RegisterLawyerRequest {
    password: string;
    name: string;
    email: string;
    experience: string;
    specialization: string;
    phone: string;
}
export interface AddCommentRequest {
    content: string;
    caseId: bigint;
}
export interface CaseInfo {
    id: CaseInfoId;
    createdAt: bigint;
    updatedAt: bigint;
    steps: string;
    requiredDocs: string;
    legalSections: string;
    category: string;
    definition: string;
    solutions: string;
}
export interface CreateLawyerRequestInput {
    username: string;
    caseDetails: string;
}
export interface AddCaseFilingLinkPayload {
    url: string;
    title: string;
    caseType: string;
    description: string;
}
export type UserId = bigint;
export interface AdminStats {
    totalCases: bigint;
    pendingComplaints: bigint;
    assignedCases: bigint;
    totalComplaints: bigint;
    totalUsers: bigint;
    pendingLawyers: bigint;
    totalLawyers: bigint;
    resolvedCases: bigint;
    pendingCases: bigint;
}
export interface CaseComment {
    id: bigint;
    content: string;
    authorId: UserId;
    createdAt: Timestamp;
    authorRole: Role;
    caseId: bigint;
}
export type HelplineId = bigint;
export interface Notification {
    id: bigint;
    userId: UserId;
    createdAt: Timestamp;
    isRead: boolean;
    message: string;
}
export type CaseInfoId = bigint;
export type LoginResult = {
    __kind__: "ok";
    ok: {
        token: string;
        user: UserPublic;
    };
} | {
    __kind__: "err";
    err: string;
};
export interface ChatbotRequest {
    wizardStep?: string;
    language: string;
    message: string;
    sessionId: string;
}
export interface UpdateCaseInfoRequest {
    steps?: string;
    requiredDocs?: string;
    legalSections?: string;
    category?: string;
    definition?: string;
    solutions?: string;
}
export type CaseFilingLinkId = bigint;
export interface Case {
    id: bigint;
    status: CaseStatus;
    title: string;
    caseType: CaseType;
    userId: UserId;
    createdAt: Timestamp;
    description: string;
    lawyerId?: UserId;
    updatedAt: Timestamp;
    category: string;
}
export interface CaseFilingLink {
    id: CaseFilingLinkId;
    url: string;
    title: string;
    caseType: string;
    description: string;
}
export interface AddCaseInfoRequest {
    steps: string;
    requiredDocs: string;
    legalSections: string;
    category: string;
    definition: string;
    solutions: string;
}
export interface ChatbotResponse {
    wizardStep?: string;
    messageType: MessageType;
    followUpQuestions: Array<string>;
    message: string;
    suggestedActions: Array<ActionButton>;
    disclaimer?: string;
    detectedLanguage: DetectedLanguage;
    detectedCategory?: CaseCategory;
}
export type Timestamp = bigint;
export interface ChatbotMessage {
    id: bigint;
    content: string;
    role: string;
    language: string;
    timestamp: Timestamp;
    sessionId: string;
}
export interface SubmitComplaintRequest {
    text: string;
    category: string;
}
export interface AddHelplinePayload {
    status: string;
    name: string;
    category: string;
    phoneNumber: string;
}
export interface ActionButton {
    actionType: ActionButtonType;
    buttonLabel: string;
}
export interface UpdateCaseFilingLinkPayload {
    id: CaseFilingLinkId;
    url: string;
    title: string;
    caseType: string;
    description: string;
}
export interface CreateCaseRequest {
    title: string;
    documentUrls: Array<string>;
    isEscalatedFromChatbot?: boolean;
    caseType: CaseType;
    description: string;
    address: string;
    category: CaseCategory;
    phone: string;
}
export interface Helpline {
    id: HelplineId;
    status: string;
    name: string;
    category: string;
    phoneNumber: string;
}
export interface EscalateChatbotCaseRequest {
    userName: string;
    userEmail: string;
    issueDescription: string;
    caseCategory: CaseCategory;
    userPhone: string;
    sessionId: string;
    location: string;
    chatHistory: Array<string>;
}
export interface ChangePasswordRequest {
    newPassword: string;
    oldPassword: string;
}
export interface LoginRequest {
    password: string;
    email: string;
}
export interface AssignLawyerRequest {
    lawyerId: UserId;
    caseId: bigint;
}
export interface UpdateCaseStatusRequest {
    status: CaseStatus;
    caseId: bigint;
}
export interface AddLawyerNoteRequest {
    note: string;
    caseId: bigint;
}
export interface UpdateHelplinePayload {
    id: HelplineId;
    status: string;
    name: string;
    category: string;
    phoneNumber: string;
}
export interface LawyerCard {
    id: bigint;
    createdAt: bigint;
    fullName: string;
    description: string;
    lawyerId: bigint;
    experience: string;
    updatedAt: bigint;
    contactEmail: string;
    specialization: string;
    profileImageUrl: string;
    barCouncilId: string;
    contactPhone: string;
}
export interface Complaint {
    id: bigint;
    status: ComplaintStatus;
    userId: UserId;
    createdAt: Timestamp;
    text: string;
    category: string;
    resolvedAt?: Timestamp;
}
export interface LawyerCardInput {
    fullName: string;
    description: string;
    experience: string;
    contactEmail: string;
    specialization: string;
    profileImageUrl: string;
    barCouncilId: string;
    contactPhone: string;
}
export enum ActionButtonType {
    fileCaseButton = "fileCaseButton",
    viewLawyersButton = "viewLawyersButton",
    contactHelplineButton = "contactHelplineButton",
    caseInfoButton = "caseInfoButton"
}
export enum CaseCategory {
    EmploymentIssue = "EmploymentIssue",
    Family = "Family",
    TrafficViolation = "TrafficViolation",
    ConsumerComplaint = "ConsumerComplaint",
    Criminal = "Criminal",
    CyberCrime = "CyberCrime",
    Other = "Other",
    Civil = "Civil",
    PropertyDispute = "PropertyDispute"
}
export enum CaseStatus {
    Approved = "Approved",
    InReview = "InReview",
    Rejected = "Rejected",
    InProgress = "InProgress",
    Resolved = "Resolved",
    Pending = "Pending"
}
export enum CaseType {
    Online = "Online",
    Offline = "Offline"
}
export enum ComplaintStatus {
    Resolved = "Resolved",
    Pending = "Pending"
}
export enum DetectedLanguage {
    Tamil = "Tamil",
    English = "English"
}
export enum LawyerAction {
    Reject = "Reject",
    Accept = "Accept"
}
export enum LawyerStatus {
    Approved = "Approved",
    Rejected = "Rejected",
    Pending = "Pending"
}
export enum MessageType {
    wizard = "wizard",
    greeting = "greeting",
    error = "error",
    followUp = "followUp",
    confirmation = "confirmation",
    guidance = "guidance",
    escalation = "escalation"
}
export enum Role {
    User = "User",
    Lawyer = "Lawyer",
    Admin = "Admin"
}
export interface backendInterface {
    addCaseComment(token: string, req: AddCommentRequest): Promise<{
        __kind__: "ok";
        ok: CaseComment;
    } | {
        __kind__: "err";
        err: string;
    }>;
    addCaseFilingLink(token: string, payload: AddCaseFilingLinkPayload): Promise<{
        __kind__: "ok";
        ok: CaseFilingLink;
    } | {
        __kind__: "err";
        err: string;
    }>;
    addCaseInfo(token: string, req: AddCaseInfoRequest): Promise<{
        __kind__: "ok";
        ok: CaseInfo;
    } | {
        __kind__: "err";
        err: string;
    }>;
    addHelpline(token: string, payload: AddHelplinePayload): Promise<{
        __kind__: "ok";
        ok: Helpline;
    } | {
        __kind__: "err";
        err: string;
    }>;
    addLawyerNote(token: string, req: AddLawyerNoteRequest): Promise<{
        __kind__: "ok";
        ok: CaseComment;
    } | {
        __kind__: "err";
        err: string;
    }>;
    approveLawyer(token: string, lawyerId: bigint): Promise<{
        __kind__: "ok";
        ok: Lawyer;
    } | {
        __kind__: "err";
        err: string;
    }>;
    assignLawyer(token: string, req: AssignLawyerRequest): Promise<{
        __kind__: "ok";
        ok: Case;
    } | {
        __kind__: "err";
        err: string;
    }>;
    changePassword(token: string, req: ChangePasswordRequest): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    chatbotQuery(req: ChatbotRequest): Promise<{
        __kind__: "ok";
        ok: ChatbotResponse;
    } | {
        __kind__: "err";
        err: string;
    }>;
    createCase(token: string, req: CreateCaseRequest): Promise<{
        __kind__: "ok";
        ok: Case;
    } | {
        __kind__: "err";
        err: string;
    }>;
    createLawyerRequest(token: string, req: CreateLawyerRequestInput): Promise<{
        __kind__: "ok";
        ok: LawyerRequest;
    } | {
        __kind__: "err";
        err: string;
    }>;
    createOrUpdateLawyerCard(token: string, lawyerId: bigint, card: LawyerCardInput): Promise<{
        __kind__: "ok";
        ok: LawyerCard;
    } | {
        __kind__: "err";
        err: string;
    }>;
    deleteCaseFilingLink(token: string, id: CaseFilingLinkId): Promise<{
        __kind__: "ok";
        ok: boolean;
    } | {
        __kind__: "err";
        err: string;
    }>;
    deleteCaseInfo(token: string, id: bigint): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    deleteHelpline(token: string, id: HelplineId): Promise<{
        __kind__: "ok";
        ok: boolean;
    } | {
        __kind__: "err";
        err: string;
    }>;
    deleteLawyerCard(token: string, lawyerId: bigint): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    deleteUser(token: string, userId: bigint): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    escalateChatbotCase(token: string, req: EscalateChatbotCaseRequest): Promise<{
        __kind__: "ok";
        ok: Case;
    } | {
        __kind__: "err";
        err: string;
    }>;
    getAdminStats(token: string): Promise<{
        __kind__: "ok";
        ok: AdminStats;
    } | {
        __kind__: "err";
        err: string;
    }>;
    getAllLawyerCards(token: string): Promise<{
        __kind__: "ok";
        ok: Array<LawyerCard>;
    } | {
        __kind__: "err";
        err: string;
    }>;
    getApprovedLawyers(): Promise<Array<LawyerPublic>>;
    getAssignedUsersForLawyer(token: string, lawyerId: bigint): Promise<{
        __kind__: "ok";
        ok: Array<{
            userName: string;
            userEmail: string;
            userId: bigint;
            caseCategory: string;
            userPhone?: string;
            caseStatus: string;
            caseId: bigint;
            caseTitle: string;
        }>;
    } | {
        __kind__: "err";
        err: string;
    }>;
    getCaseById(token: string, caseId: bigint): Promise<{
        __kind__: "ok";
        ok: Case;
    } | {
        __kind__: "err";
        err: string;
    }>;
    getCaseComments(token: string, caseId: bigint): Promise<{
        __kind__: "ok";
        ok: Array<CaseComment>;
    } | {
        __kind__: "err";
        err: string;
    }>;
    getCaseFilingLinks(): Promise<Array<CaseFilingLink>>;
    getCaseInfoByCategory(category: string): Promise<CaseInfo | null>;
    getCaseInfoById(id: bigint): Promise<CaseInfo | null>;
    getCaseInfoList(): Promise<Array<CaseInfo>>;
    getCases(token: string, userId: bigint | null): Promise<{
        __kind__: "ok";
        ok: Array<Case>;
    } | {
        __kind__: "err";
        err: string;
    }>;
    getChatbotHistory(sessionId: string): Promise<Array<ChatbotMessage>>;
    getComplaints(token: string, userId: bigint | null): Promise<{
        __kind__: "ok";
        ok: Array<Complaint>;
    } | {
        __kind__: "err";
        err: string;
    }>;
    getHelplines(token: string | null): Promise<Array<Helpline>>;
    getLawyerById(token: string, lawyerId: bigint): Promise<{
        __kind__: "ok";
        ok: Lawyer;
    } | {
        __kind__: "err";
        err: string;
    }>;
    getLawyerCardByLawyerId(token: string, lawyerId: bigint): Promise<{
        __kind__: "ok";
        ok: LawyerCard | null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    getLawyerRequests(token: string, statusFilter: string | null): Promise<{
        __kind__: "ok";
        ok: Array<LawyerRequest>;
    } | {
        __kind__: "err";
        err: string;
    }>;
    getLawyers(token: string, pendingOnly: boolean): Promise<{
        __kind__: "ok";
        ok: Array<Lawyer>;
    } | {
        __kind__: "err";
        err: string;
    }>;
    getLawyersByStatus(token: string, statusFilter: string): Promise<{
        __kind__: "ok";
        ok: Array<Lawyer>;
    } | {
        __kind__: "err";
        err: string;
    }>;
    getMe(token: string): Promise<UserPublic | null>;
    getMessages(token: string, caseId: bigint): Promise<{
        __kind__: "ok";
        ok: Array<ChatMessage>;
    } | {
        __kind__: "err";
        err: string;
    }>;
    getMyLawyerCard(token: string, lawyerId: bigint): Promise<{
        __kind__: "ok";
        ok: LawyerCard | null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    getNotifications(token: string): Promise<{
        __kind__: "ok";
        ok: Array<Notification>;
    } | {
        __kind__: "err";
        err: string;
    }>;
    getUserById(token: string, userId: bigint): Promise<{
        __kind__: "ok";
        ok: UserPublic;
    } | {
        __kind__: "err";
        err: string;
    }>;
    getUsers(token: string): Promise<{
        __kind__: "ok";
        ok: Array<UserPublic>;
    } | {
        __kind__: "err";
        err: string;
    }>;
    lawyerRespondToCase(token: string, req: LawyerRespondRequest): Promise<{
        __kind__: "ok";
        ok: Case;
    } | {
        __kind__: "err";
        err: string;
    }>;
    login(req: LoginRequest): Promise<LoginResult>;
    logout(token: string): Promise<boolean>;
    markMessagesRead(token: string, caseId: bigint): Promise<{
        __kind__: "ok";
        ok: bigint;
    } | {
        __kind__: "err";
        err: string;
    }>;
    markNotificationRead(token: string, notificationId: bigint): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    register(req: RegisterRequest): Promise<{
        __kind__: "ok";
        ok: UserPublic;
    } | {
        __kind__: "err";
        err: string;
    }>;
    registerLawyer(req: RegisterLawyerRequest): Promise<{
        __kind__: "ok";
        ok: Lawyer;
    } | {
        __kind__: "err";
        err: string;
    }>;
    rejectLawyer(token: string, lawyerId: bigint): Promise<{
        __kind__: "ok";
        ok: Lawyer;
    } | {
        __kind__: "err";
        err: string;
    }>;
    searchCases(token: string, keyword: string, userId: bigint | null): Promise<{
        __kind__: "ok";
        ok: Array<Case>;
    } | {
        __kind__: "err";
        err: string;
    }>;
    sendMessage(token: string, req: SendMessageRequest): Promise<{
        __kind__: "ok";
        ok: ChatMessage;
    } | {
        __kind__: "err";
        err: string;
    }>;
    submitComplaint(token: string, req: SubmitComplaintRequest): Promise<{
        __kind__: "ok";
        ok: Complaint;
    } | {
        __kind__: "err";
        err: string;
    }>;
    updateCaseFilingLink(token: string, payload: UpdateCaseFilingLinkPayload): Promise<{
        __kind__: "ok";
        ok: boolean;
    } | {
        __kind__: "err";
        err: string;
    }>;
    updateCaseInfo(token: string, id: bigint, req: UpdateCaseInfoRequest): Promise<{
        __kind__: "ok";
        ok: CaseInfo;
    } | {
        __kind__: "err";
        err: string;
    }>;
    updateCaseStatus(token: string, req: UpdateCaseStatusRequest): Promise<{
        __kind__: "ok";
        ok: Case;
    } | {
        __kind__: "err";
        err: string;
    }>;
    updateComplaintStatus(token: string, complaintId: bigint, status: ComplaintStatus): Promise<{
        __kind__: "ok";
        ok: Complaint;
    } | {
        __kind__: "err";
        err: string;
    }>;
    updateHelpline(token: string, payload: UpdateHelplinePayload): Promise<{
        __kind__: "ok";
        ok: boolean;
    } | {
        __kind__: "err";
        err: string;
    }>;
    updateLawyerRequestStatus(token: string, requestId: bigint, status: LawyerRequestStatus): Promise<{
        __kind__: "ok";
        ok: LawyerRequest;
    } | {
        __kind__: "err";
        err: string;
    }>;
    updateUser(token: string, userId: bigint, name: string, phone: string | null, role: Role | null): Promise<{
        __kind__: "ok";
        ok: UserPublic;
    } | {
        __kind__: "err";
        err: string;
    }>;
}
