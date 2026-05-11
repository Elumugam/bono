import CommonTypes "common";

module {
  public type UserId = CommonTypes.UserId;
  public type Timestamp = CommonTypes.Timestamp;
  public type Role = CommonTypes.Role;
  public type CaseCategory = CommonTypes.CaseCategory;

  // ── Action button types ──────────────────────────────────────────

  public type ActionButtonType = {
    #fileCaseButton;
    #viewLawyersButton;
    #contactHelplineButton;
    #caseInfoButton;
  };

  public type ActionButton = {
    actionType : ActionButtonType;
    buttonLabel : Text;
  };

  // ── Chatbot types ────────────────────────────────────────────────

  public type ChatbotMessage = {
    id : Nat;
    sessionId : Text;
    role : Text;        // "user" | "assistant" | "escalation"
    content : Text;
    language : Text;    // "en" | "ta"
    timestamp : Timestamp;
  };

  public type ChatbotRequest = {
    sessionId : Text;
    message : Text;
    language : Text;    // "en" | "ta"
    // Wizard steps: greeting -> intent_detection -> name -> phone -> email
    //               -> address -> case_title -> description -> case_type -> mode -> confirm -> complete
    wizardStep : ?Text;
  };

  // messageType variants (text / variant) returned to frontend
  public type MessageType = {
    #greeting;
    #guidance;
    #followUp;
    #wizard;
    #escalation;
    #error;
    #confirmation;
  };

  // detectedLanguage variant returned to frontend
  public type DetectedLanguage = {
    #English;
    #Tamil;
  };

  public type ChatbotResponse = {
    message : Text;
    messageType : MessageType;
    disclaimer : ?Text;               // present only for guidance messages
    followUpQuestions : [Text];
    wizardStep : ?Text;               // current wizard step user should answer next
    detectedLanguage : DetectedLanguage;
    suggestedActions : [ActionButton]; // quick-action buttons shown below the message
    detectedCategory : ?CaseCategory;  // detected legal category for frontend routing
  };

  // ── Escalation ───────────────────────────────────────────────────

  public type EscalateChatbotCaseRequest = {
    sessionId : Text;
    userName : Text;
    userEmail : Text;
    userPhone : Text;
    issueDescription : Text;
    location : Text;
    caseCategory : CaseCategory;
    chatHistory : [Text];
  };

  // ── Rate limiting ────────────────────────────────────────────────

  public type EscalationRateEntry = {
    userId : UserId;
    count : Nat;
    windowStart : Timestamp;  // nanoseconds
  };

  // Per-session chatbot query rate limit entry
  public type ChatRateEntry = {
    sessionId : Text;
    count : Nat;
    windowStart : Timestamp;  // nanoseconds
  };

  // ── Case comment & lawyer action types ──────────────────────────

  public type CaseComment = {
    id : Nat;
    caseId : Nat;
    authorId : UserId;
    authorRole : Role;
    content : Text;
    createdAt : Timestamp;
  };

  public type AddCommentRequest = {
    caseId : Nat;
    content : Text;
  };

  public type LawyerAction = {
    #Accept;
    #Reject;
  };

  public type LawyerRespondRequest = {
    caseId : Nat;
    action : LawyerAction;
    note : Text;
  };

  public type AddLawyerNoteRequest = {
    caseId : Nat;
    note : Text;
  };
};
