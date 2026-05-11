import CaseTypes "../types/cases";
import AuthTypes "../types/auth";
import LawyerTypes "../types/lawyers";
import SupportTypes "../types/support";
import AuthLib "../lib/auth";
import CasesLib "../lib/cases";
import SupportLib "../lib/support";
import List "mo:core/List";
import Map "mo:core/Map";
import Int "mo:core/Int";

mixin (
  cases : List.List<CaseTypes.Case>,
  messages : List.List<CaseTypes.ChatMessage>,
  users : List.List<AuthTypes.User>,
  sessions : Map.Map<Text, AuthTypes.Session>,
  lawyers : List.List<LawyerTypes.Lawyer>,
  notifications : List.List<SupportTypes.Notification>,
) {

  // Create a new case (user)
  public func createCase(token : Text, req : CaseTypes.CreateCaseRequest) : async { #ok : CaseTypes.Case; #err : Text } {
    switch (AuthLib.getUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        let nextCaseId = SupportLib.nextId(cases, func(c) = c.id);
        let newCase = CasesLib.createCase(cases, nextCaseId, caller.id, req);
        let nextNotifId = SupportLib.nextId(notifications, func(n) = n.id);
        ignore SupportLib.createNotification(notifications, nextNotifId, 1, "New case filed: " # req.title);
        #ok newCase;
      };
    };
  };

  // Get all cases (admin) or by userId (user/lawyer)
  public query func getCases(token : Text, userId : ?Nat) : async { #ok : [CaseTypes.Case]; #err : Text } {
    switch (AuthLib.queryUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        switch (caller.role) {
          case (#Admin) {
            #ok(CasesLib.searchCases(cases, "", userId));
          };
          case (#Lawyer) {
            let assigned = cases.filter(func(c : CaseTypes.Case) : Bool {
              switch (c.lawyerId) {
                case (?lid) { lid == caller.id };
                case null { false };
              };
            });
            let sorted = assigned.sort(func(a : CaseTypes.Case, b : CaseTypes.Case) : { #less; #equal; #greater } {
              Int.compare(b.createdAt, a.createdAt)
            });
            #ok(sorted.toArray());
          };
          case (#User) {
            #ok(CasesLib.getCasesByUser(cases, caller.id));
          };
        };
      };
    };
  };

  // Get case by id
  public query func getCaseById(token : Text, caseId : Nat) : async { #ok : CaseTypes.Case; #err : Text } {
    switch (AuthLib.queryUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?_) {
        switch (CasesLib.getCaseById(cases, caseId)) {
          case null { #err "Case not found" };
          case (?c) { #ok c };
        };
      };
    };
  };

  // Assign a lawyer to a case (admin only)
  public func assignLawyer(token : Text, req : CaseTypes.AssignLawyerRequest) : async { #ok : CaseTypes.Case; #err : Text } {
    switch (AuthLib.getUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        if (caller.role != #Admin) {
          return #err "Admin access required";
        };
        // Validate that the lawyer exists and has Approved status
        let lawyerOpt = lawyers.find(func(l : LawyerTypes.Lawyer) : Bool { l.id == req.lawyerId });
        switch (lawyerOpt) {
          case null { return #err "Lawyer not found" };
          case (?lawyer) {
            if (lawyer.status != #Approved) {
              return #err "Cannot assign case to a lawyer who is not approved";
            };
          };
        };
        let result = CasesLib.assignLawyer(cases, req);
        switch (result) {
          case (#ok updatedCase) {
            let nextNotifId1 = SupportLib.nextId(notifications, func(n) = n.id);
            ignore SupportLib.createNotification(notifications, nextNotifId1, req.lawyerId, "New case assigned to you: " # updatedCase.title);
            let nextNotifId2 = SupportLib.nextId(notifications, func(n) = n.id);
            ignore SupportLib.createNotification(notifications, nextNotifId2, updatedCase.userId, "A lawyer has been assigned to your case: " # updatedCase.title);
          };
          case (#err _) {};
        };
        result;
      };
    };
  };

  // Update case status (admin or lawyer)
  public func updateCaseStatus(token : Text, req : CaseTypes.UpdateCaseStatusRequest) : async { #ok : CaseTypes.Case; #err : Text } {
    switch (AuthLib.getUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        if (caller.role != #Admin and caller.role != #Lawyer) {
          return #err "Admin or Lawyer access required";
        };
        let result = CasesLib.updateCaseStatus(cases, req);
        switch (result) {
          case (#ok updatedCase) {
            let statusText = switch (req.status) {
              case (#Pending) { "Pending" };
              case (#InProgress) { "In Progress" };
              case (#Resolved) { "Resolved" };
              case (#InReview) { "In Review" };
              case (#Approved) { "Approved" };
              case (#Rejected) { "Rejected" };
            };
            let nextNotifId = SupportLib.nextId(notifications, func(n) = n.id);
            ignore SupportLib.createNotification(notifications, nextNotifId, updatedCase.userId, "Your case status has been updated to: " # statusText);
          };
          case (#err _) {};
        };
        result;
      };
    };
  };

  // Search cases by keyword and optional userId filter
  public query func searchCases(token : Text, keyword : Text, userId : ?Nat) : async { #ok : [CaseTypes.Case]; #err : Text } {
    switch (AuthLib.queryUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        let effectiveUserId = switch (caller.role) {
          case (#Admin) { userId };
          case (#User) { ?caller.id };
          case (#Lawyer) { userId };
        };
        #ok(CasesLib.searchCases(cases, keyword, effectiveUserId));
      };
    };
  };

  // Send a chat message to a case (user/lawyer)
  public func sendMessage(token : Text, req : CaseTypes.SendMessageRequest) : async { #ok : CaseTypes.ChatMessage; #err : Text } {
    switch (AuthLib.getUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        let nextMessageId = SupportLib.nextId(messages, func(m) = m.id);
        let result = CasesLib.sendMessage(messages, cases, nextMessageId, caller.id, req);
        switch (result) {
          case (#ok _) {
            switch (CasesLib.getCaseById(cases, req.caseId)) {
              case null {};
              case (?c) {
                let recipientId = if (caller.id == c.userId) {
                  switch (c.lawyerId) {
                    case (?lid) { lid };
                    case null { 1 };
                  };
                } else {
                  c.userId;
                };
                let nextNotifId = SupportLib.nextId(notifications, func(n) = n.id);
                ignore SupportLib.createNotification(notifications, nextNotifId, recipientId, "New message received in your case: " # c.title);
              };
            };
          };
          case (#err _) {};
        };
        result;
      };
    };
  };

  // Get messages by case id
  public query func getMessages(token : Text, caseId : Nat) : async { #ok : [CaseTypes.ChatMessage]; #err : Text } {
    switch (AuthLib.queryUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?_) {
        #ok(CasesLib.getMessages(messages, caseId));
      };
    };
  };

  // Mark messages in a case as read for a user
  public func markMessagesRead(token : Text, caseId : Nat) : async { #ok : Nat; #err : Text } {
    switch (AuthLib.getUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        #ok(CasesLib.markMessagesRead(messages, caseId, caller.id));
      };
    };
  };
};
