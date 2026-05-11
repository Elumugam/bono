import CaseTypes "../types/cases";
import List "mo:core/List";
import Time "mo:core/Time";
import Int "mo:core/Int";

module {
  public type Case = CaseTypes.Case;
  public type ChatMessage = CaseTypes.ChatMessage;
  public type CreateCaseRequest = CaseTypes.CreateCaseRequest;
  public type UpdateCaseStatusRequest = CaseTypes.UpdateCaseStatusRequest;
  public type AssignLawyerRequest = CaseTypes.AssignLawyerRequest;
  public type SendMessageRequest = CaseTypes.SendMessageRequest;

  // Converts CaseCategory enum to a human-readable string
  public func categoryToText(cat : CaseTypes.CaseCategory) : Text {
    switch (cat) {
      case (#Civil) { "Civil" };
      case (#Criminal) { "Criminal" };
      case (#Family) { "Family" };
      case (#PropertyDispute) { "Property Dispute" };
      case (#CyberCrime) { "Cyber Crime" };
      case (#ConsumerComplaint) { "Consumer Complaint" };
      case (#EmploymentIssue) { "Employment Issue" };
      case (#TrafficViolation) { "Traffic Violation" };
      case (#Other) { "Other" };
    };
  };

  public func createCase(
    cases : List.List<Case>,
    nextId : Nat,
    userId : Nat,
    req : CreateCaseRequest,
  ) : Case {
    let now = Time.now();
    let newCase : Case = {
      id = nextId;
      userId = userId;
      lawyerId = null;
      title = req.title;
      description = req.description;
      category = categoryToText(req.category);
      caseType = req.caseType;
      status = #Pending;
      createdAt = now;
      updatedAt = now;
    };
    cases.add(newCase);
    newCase;
  };

  public func getCaseById(
    cases : List.List<Case>,
    caseId : Nat,
  ) : ?Case {
    cases.find(func(c : Case) : Bool { c.id == caseId });
  };

  public func getCasesByUser(
    cases : List.List<Case>,
    userId : Nat,
  ) : [Case] {
    let filtered = cases.filter(func(c : Case) : Bool { c.userId == userId });
    let sorted = filtered.sort(func(a : Case, b : Case) : { #less; #equal; #greater } {
      Int.compare(b.createdAt, a.createdAt)
    });
    sorted.toArray();
  };

  public func getAllCases(cases : List.List<Case>) : [Case] {
    let sorted = cases.sort(func(a : Case, b : Case) : { #less; #equal; #greater } {
      Int.compare(b.createdAt, a.createdAt)
    });
    sorted.toArray();
  };

  public func assignLawyer(
    cases : List.List<Case>,
    req : AssignLawyerRequest,
  ) : { #ok : Case; #err : Text } {
    var result : { #ok : Case; #err : Text } = #err "Case not found";
    cases.mapInPlace(func(c : Case) : Case {
      if (c.id == req.caseId) {
        let updated : Case = { c with lawyerId = ?req.lawyerId; updatedAt = Time.now(); status = #InProgress };
        result := #ok updated;
        updated;
      } else { c };
    });
    result;
  };

  public func updateCaseStatus(
    cases : List.List<Case>,
    req : UpdateCaseStatusRequest,
  ) : { #ok : Case; #err : Text } {
    var result : { #ok : Case; #err : Text } = #err "Case not found";
    cases.mapInPlace(func(c : Case) : Case {
      if (c.id == req.caseId) {
        let updated : Case = { c with status = req.status; updatedAt = Time.now() };
        result := #ok updated;
        updated;
      } else { c };
    });
    result;
  };

  public func searchCases(
    cases : List.List<Case>,
    keyword : Text,
    userId : ?Nat,
  ) : [Case] {
    let lower = keyword.toLower();
    let filtered = cases.filter(func(c : Case) : Bool {
      let matchesUser = switch (userId) {
        case null { true };
        case (?uid) { c.userId == uid };
      };
      let matchesKeyword = lower == "" or
        c.title.toLower().contains(#text lower) or
        c.description.toLower().contains(#text lower) or
        c.category.toLower().contains(#text lower);
      matchesUser and matchesKeyword;
    });
    let sorted = filtered.sort(func(a : Case, b : Case) : { #less; #equal; #greater } {
      Int.compare(b.createdAt, a.createdAt)
    });
    sorted.toArray();
  };

  public func sendMessage(
    messages : List.List<ChatMessage>,
    cases : List.List<Case>,
    nextId : Nat,
    senderId : Nat,
    req : SendMessageRequest,
  ) : { #ok : ChatMessage; #err : Text } {
    switch (cases.find(func(c : Case) : Bool { c.id == req.caseId })) {
      case null { #err "Case not found" };
      case (?_) {
        let msg : ChatMessage = {
          id = nextId;
          caseId = req.caseId;
          senderId = senderId;
          text = req.text;
          timestamp = Time.now();
          isRead = false;
        };
        messages.add(msg);
        #ok msg;
      };
    };
  };

  public func getMessages(
    messages : List.List<ChatMessage>,
    caseId : Nat,
  ) : [ChatMessage] {
    let filtered = messages.filter(func(m : ChatMessage) : Bool { m.caseId == caseId });
    let sorted = filtered.sort(func(a : ChatMessage, b : ChatMessage) : { #less; #equal; #greater } {
      Int.compare(a.timestamp, b.timestamp)
    });
    sorted.toArray();
  };

  public func markMessagesRead(
    messages : List.List<ChatMessage>,
    caseId : Nat,
    userId : Nat,
  ) : Nat {
    var count = 0;
    messages.mapInPlace(func(m : ChatMessage) : ChatMessage {
      if (m.caseId == caseId and m.senderId != userId and not m.isRead) {
        count += 1;
        { m with isRead = true };
      } else { m };
    });
    count;
  };
};
