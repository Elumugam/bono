import CommonTypes "common";

module {
  public type UserId = CommonTypes.UserId;
  public type Timestamp = CommonTypes.Timestamp;
  public type CaseType = CommonTypes.CaseType;
  public type CaseStatus = CommonTypes.CaseStatus;
  public type CaseCategory = CommonTypes.CaseCategory;

  public type Case = {
    id : Nat;
    userId : UserId;
    lawyerId : ?UserId;
    title : Text;
    description : Text;
    category : Text;
    caseType : CaseType;
    status : CaseStatus;
    createdAt : Timestamp;
    updatedAt : Timestamp;
  };

  // Updated: added phone, address, category (typed), documentUrls, isEscalatedFromChatbot
  public type CreateCaseRequest = {
    title : Text;
    description : Text;
    category : CaseCategory;
    caseType : CaseType;
    phone : Text;
    address : Text;
    documentUrls : [Text];
    isEscalatedFromChatbot : ?Bool;  // null for normal filing, ?true for chatbot escalation
  };

  public type UpdateCaseStatusRequest = {
    caseId : Nat;
    status : CaseStatus;
  };

  public type AssignLawyerRequest = {
    caseId : Nat;
    lawyerId : UserId;
  };

  public type ChatMessage = {
    id : Nat;
    caseId : Nat;
    senderId : UserId;
    text : Text;
    timestamp : Timestamp;
    isRead : Bool;
  };

  public type SendMessageRequest = {
    caseId : Nat;
    text : Text;
  };

  // New: document file attachment record
  public type DocumentFile = {
    id : Nat;
    caseId : Nat;
    uploaderId : UserId;
    fileName : Text;
    fileSize : Nat;
    fileUrl : Text;
    uploadedAt : Timestamp;
  };
};
