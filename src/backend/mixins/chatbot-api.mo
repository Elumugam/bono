import ChatbotTypes "../types/chatbot";
import CaseTypes "../types/cases";
import AuthTypes "../types/auth";
import SupportTypes "../types/support";
import CaseInfoTypes "../types/case-info";
import LawyerTypes "../types/lawyers";
import HelplineTypes "../types/helplines-and-case-links";
import AuthLib "../lib/auth";
import ChatbotLib "../lib/chatbot";
import SupportLib "../lib/support";
import CasesLib "../lib/cases";
import List "mo:core/List";
import Map "mo:core/Map";
import Nat "mo:core/Nat";

mixin (
  chatbotMessages : List.List<ChatbotTypes.ChatbotMessage>,
  caseComments : List.List<ChatbotTypes.CaseComment>,
  cases : List.List<CaseTypes.Case>,
  users : List.List<AuthTypes.User>,
  sessions : Map.Map<Text, AuthTypes.Session>,
  notifications : List.List<SupportTypes.Notification>,
  escalationRateLimits : Map.Map<Nat, ChatbotTypes.EscalationRateEntry>,
  chatQueryRateLimits : Map.Map<Text, ChatbotTypes.ChatRateEntry>,
  caseInfoStore : List.List<CaseInfoTypes.CaseInfo>,
  lawyers : List.List<LawyerTypes.Lawyer>,
  helplines : List.List<HelplineTypes.Helpline>,
) {

  // ── Case comments ────────────────────────────────────────────────

  // Add a comment to a case (user, lawyer, or admin)
  public func addCaseComment(token : Text, req : ChatbotTypes.AddCommentRequest) : async { #ok : ChatbotTypes.CaseComment; #err : Text } {
    switch (AuthLib.getUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        switch (CasesLib.getCaseById(cases, req.caseId)) {
          case null { #err "Case not found" };
          case (?c) {
            let nextId = SupportLib.nextId(caseComments, func(x) = x.id);
            let comment = ChatbotLib.addComment(caseComments, nextId, req.caseId, caller.id, caller.role, req.content);
            if (caller.id != c.userId) {
              let nextNotifId = SupportLib.nextId(notifications, func(n) = n.id);
              ignore SupportLib.createNotification(notifications, nextNotifId, c.userId, "New comment added to your case: " # c.title);
            };
            #ok comment;
          };
        };
      };
    };
  };

  // Get all comments for a case
  public query func getCaseComments(token : Text, caseId : Nat) : async { #ok : [ChatbotTypes.CaseComment]; #err : Text } {
    switch (AuthLib.queryUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?_) {
        #ok(ChatbotLib.getCommentsByCaseId(caseComments, caseId));
      };
    };
  };

  // ── Lawyer actions ───────────────────────────────────────────────

  // Lawyer accepts or rejects an assigned case
  public func lawyerRespondToCase(token : Text, req : ChatbotTypes.LawyerRespondRequest) : async { #ok : CaseTypes.Case; #err : Text } {
    switch (AuthLib.getUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        if (caller.role != #Lawyer) {
          return #err "Lawyer access required";
        };
        switch (CasesLib.getCaseById(cases, req.caseId)) {
          case null { #err "Case not found" };
          case (?c) {
            switch (c.lawyerId) {
              case null { return #err "Case is not assigned to you" };
              case (?lid) {
                if (lid != caller.id) { return #err "Case is not assigned to you" };
              };
            };
            let newStatus : CaseTypes.CaseStatus = switch (req.action) {
              case (#Accept) { #InProgress };
              case (#Reject) { #Rejected };
            };
            let statusReq : CaseTypes.UpdateCaseStatusRequest = { caseId = req.caseId; status = newStatus };
            let result = CasesLib.updateCaseStatus(cases, statusReq);
            switch (result) {
              case (#ok updatedCase) {
                if (req.note != "") {
                  let nextCommentId = SupportLib.nextId(caseComments, func(x) = x.id);
                  ignore ChatbotLib.addComment(caseComments, nextCommentId, req.caseId, caller.id, #Lawyer, req.note);
                };
                let actionText = switch (req.action) {
                  case (#Accept) { "accepted" };
                  case (#Reject) { "rejected" };
                };
                let nextNotifId = SupportLib.nextId(notifications, func(n) = n.id);
                ignore SupportLib.createNotification(notifications, nextNotifId, c.userId, "Your case has been " # actionText # " by the assigned lawyer: " # c.title);
                #ok updatedCase;
              };
              case (#err e) { #err e };
            };
          };
        };
      };
    };
  };

  // Lawyer adds a progress note to a case
  public func addLawyerNote(token : Text, req : ChatbotTypes.AddLawyerNoteRequest) : async { #ok : ChatbotTypes.CaseComment; #err : Text } {
    switch (AuthLib.getUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        if (caller.role != #Lawyer) {
          return #err "Lawyer access required";
        };
        switch (CasesLib.getCaseById(cases, req.caseId)) {
          case null { #err "Case not found" };
          case (?c) {
            switch (c.lawyerId) {
              case null { return #err "Case is not assigned to you" };
              case (?lid) {
                if (lid != caller.id) { return #err "Case is not assigned to you" };
              };
            };
            let nextId = SupportLib.nextId(caseComments, func(x) = x.id);
            let comment = ChatbotLib.addComment(caseComments, nextId, req.caseId, caller.id, #Lawyer, req.note);
            let nextNotifId = SupportLib.nextId(notifications, func(n) = n.id);
            ignore SupportLib.createNotification(notifications, nextNotifId, c.userId, "Your lawyer added an update to your case: " # c.title);
            #ok comment;
          };
        };
      };
    };
  };

  // ── Chatbot query ────────────────────────────────────────────────

  // Rule-based legal chatbot query. Uses the internal knowledge base — no external API dependency.
  public func chatbotQuery(req : ChatbotTypes.ChatbotRequest) : async { #ok : ChatbotTypes.ChatbotResponse; #err : Text } {
    // Validate: sessionId must not be empty
    let trimmedSession = req.sessionId.trim(#text " ");
    if (trimmedSession == "") {
      return #err "Session ID cannot be empty";
    };

    // Validate: message must not be empty
    let trimmedMsg = req.message.trim(#text " ");
    if (trimmedMsg == "") {
      return #err "Message cannot be empty";
    };

    // Validate: message length must not exceed 2000 characters
    if (trimmedMsg.size() > 2000) {
      let detectedLang = ChatbotLib.detectLanguage(trimmedMsg);
      let msg = switch (detectedLang) {
        case (#Tamil) { "செய்தி மிக நீளமாக உள்ளது. அதிகபட்சம் 2000 எழுத்துகள் மட்டுமே அனுமதிக்கப்படுகின்றன." };
        case (#English) { "Message is too long. Maximum 2000 characters allowed." };
      };
      return #err msg;
    };

    // Validate wizard step if provided
    switch (req.wizardStep) {
      case (?step) {
        if (not ChatbotLib.isValidWizardStep(step)) {
          return #err "Invalid wizard step value";
        };
      };
      case null {};
    };

    // Rate limit: max 20 queries per session per 10 minutes
    let rateLimitOk = ChatbotLib.checkAndUpdateChatRate(chatQueryRateLimits, trimmedSession);
    if (not rateLimitOk) {
      let detectedLang = ChatbotLib.detectLanguage(trimmedMsg);
      let msg = switch (detectedLang) {
        case (#Tamil) { "அதிகமான கோரிக்கைகள். சிறிது நேரம் காத்திருக்கவும்." };
        case (#English) { "Too many requests. Please wait a moment before sending more messages." };
      };
      return #ok {
        message = msg;
        messageType = #error;
        disclaimer = null;
        followUpQuestions = [];
        wizardStep = null;
        detectedLanguage = detectedLang;
        suggestedActions = [];
        detectedCategory = null;
      };
    };

    // Sanitize input — use trimmedSession for consistent session ID
    let sanitizedReq : ChatbotTypes.ChatbotRequest = {
      sessionId = trimmedSession;
      message = ChatbotLib.sanitizeMessage(trimmedMsg);
      language = req.language;
      wizardStep = req.wizardStep;
    };

    // Always use the rule-based knowledge base engine
    let response : ChatbotTypes.ChatbotResponse = ChatbotLib.buildKeywordResponse(sanitizedReq, chatbotMessages);

    // Detect effective language for storage
    let langText = switch (response.detectedLanguage) {
      case (#Tamil) { "ta" };
      case (#English) { "en" };
    };

    // Store user message in history
    let nextUserMsgId = SupportLib.nextId(chatbotMessages, func(m) = m.id);
    ignore ChatbotLib.addUserMessage(chatbotMessages, nextUserMsgId, trimmedSession, sanitizedReq.message, langText);

    // Store assistant response in history
    let nextAssistantMsgId = SupportLib.nextId(chatbotMessages, func(m) = m.id);
    ignore ChatbotLib.addAssistantMessage(chatbotMessages, nextAssistantMsgId, trimmedSession, response.message, langText);

    #ok response;
  };

  // Get chatbot session history — returns empty array (not error) when no history exists
  public query func getChatbotHistory(sessionId : Text) : async [ChatbotTypes.ChatbotMessage] {
    let trimmedSession = sessionId.trim(#text " ");
    if (trimmedSession == "") {
      return [];
    };
    ChatbotLib.getHistory(chatbotMessages, trimmedSession);
  };

  // ── Escalate chatbot case ────────────────────────────────────────

  // Validate and escalate: creates a real Case record from chatbot-collected data
  public func escalateChatbotCase(token : Text, req : ChatbotTypes.EscalateChatbotCaseRequest) : async { #ok : CaseTypes.Case; #err : Text } {
    switch (AuthLib.getUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {

        // ── Input validation ────────────────────────────────────────
        let trimmedName = req.userName.trim(#text " ");
        if (trimmedName == "") {
          return #err "User name is required";
        };
        let trimmedDescription = req.issueDescription.trim(#text " ");
        if (trimmedDescription.size() < 10) {
          return #err "Issue description must be at least 10 characters";
        };

        // ── Rate limiting ───────────────────────────────────────────
        let allowed = ChatbotLib.checkAndUpdateEscalationRate(escalationRateLimits, caller.id);
        if (not allowed) {
          return #err "Too many escalation requests. Please wait before submitting again (max 5 per hour).";
        };

        // ── Build escalation summary ────────────────────────────────
        let chatSummary = if (req.chatHistory.size() > 0) {
          "\n\nChat Summary:\n" # req.chatHistory.foldLeft("", func(acc : Text, line : Text) : Text {
            acc # "• " # line # "\n"
          })
        } else { "" };

        let fullDescription = trimmedDescription #
          "\n\nLocation: " # req.location #
          "\nContact Email: " # req.userEmail #
          "\nContact Phone: " # req.userPhone #
          chatSummary;

        let createReq : CaseTypes.CreateCaseRequest = {
          title = "Chatbot Escalation: " # trimmedName;
          description = fullDescription;
          category = req.caseCategory;
          caseType = #Online;
          phone = req.userPhone;
          address = req.location;
          documentUrls = [];
          isEscalatedFromChatbot = ?true;
        };

        let nextCaseId = SupportLib.nextId(cases, func(c) = c.id);
        let newCase = CasesLib.createCase(cases, nextCaseId, caller.id, createReq);

        // ── Store escalation message in chatbot history ─────────────
        let escalationSummary = "Case escalated to admin. Case #" # newCase.id.toText() #
          " | User: " # trimmedName #
          " | Category: " # CasesLib.categoryToText(req.caseCategory) #
          " | Session: " # req.sessionId;
        let nextEscMsgId = SupportLib.nextId(chatbotMessages, func(m) = m.id);
        ignore ChatbotLib.addEscalationMessage(
          chatbotMessages,
          nextEscMsgId,
          req.sessionId,
          escalationSummary,
          "en",
        );

        // ── Add escalation comment on the case ──────────────────────
        let nextCommentId = SupportLib.nextId(caseComments, func(x) = x.id);
        ignore ChatbotLib.addComment(
          caseComments,
          nextCommentId,
          newCase.id,
          caller.id,
          #User,
          "Escalated from AI chatbot assistant. Session: " # req.sessionId #
            "\nUser language preference captured during session.",
        );

        // ── Notify all admins ───────────────────────────────────────
        users.forEach(func(u : AuthTypes.User) {
          if (u.role == #Admin) {
            let notifId = SupportLib.nextId(notifications, func(n) = n.id);
            ignore SupportLib.createNotification(
              notifications,
              notifId,
              u.id,
              "⚠️ New chatbot escalation: Case #" # newCase.id.toText() #
                " from " # trimmedName #
                " | Category: " # CasesLib.categoryToText(req.caseCategory) #
                " | Email: " # req.userEmail,
            );
          };
        });

        // ── Notify the user ─────────────────────────────────────────
        let userNotifId = SupportLib.nextId(notifications, func(n) = n.id);
        ignore SupportLib.createNotification(
          notifications,
          userNotifId,
          caller.id,
          "Your case has been forwarded to an admin for further assistance. Case #" # newCase.id.toText() #
            ". An admin will review your case and contact you shortly.",
        );

        #ok newCase;
      };
    };
  };
};
