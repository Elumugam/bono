import LawyerTypes "../types/lawyers";
import AuthTypes "../types/auth";
import SupportTypes "../types/support";
import CaseTypes "../types/cases";
import AuthLib "../lib/auth";
import LawyersLib "../lib/lawyers";
import SupportLib "../lib/support";
import List "mo:core/List";
import Map "mo:core/Map";

mixin (
  lawyers : List.List<LawyerTypes.Lawyer>,
  users : List.List<AuthTypes.User>,
  sessions : Map.Map<Text, AuthTypes.Session>,
  notifications : List.List<SupportTypes.Notification>,
  cases : List.List<CaseTypes.Case>,
) {

  // Get lawyers filtered by status text: "all" | "pending" | "approved" | "rejected"
  public query func getLawyersByStatus(token : Text, statusFilter : Text) : async { #ok : [LawyerTypes.Lawyer]; #err : Text } {
    switch (AuthLib.queryUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        if (caller.role != #Admin) {
          return #err "Admin access required";
        };
        let all = LawyersLib.getAllLawyers(lawyers);
        let result = if (statusFilter == "pending") {
          all.filter(func(l : LawyerTypes.Lawyer) : Bool { l.status == #Pending })
        } else if (statusFilter == "approved") {
          all.filter(func(l : LawyerTypes.Lawyer) : Bool { l.status == #Approved })
        } else if (statusFilter == "rejected") {
          all.filter(func(l : LawyerTypes.Lawyer) : Bool { l.status == #Rejected })
        } else { all };
        #ok result;
      };
    };
  };

  // Register as a lawyer (creates pending profile)
  public func registerLawyer(req : LawyerTypes.RegisterLawyerRequest) : async { #ok : LawyerTypes.Lawyer; #err : Text } {
    let nextLawyerId = SupportLib.nextId(lawyers, func(l) = l.id);
    let nextUserId = SupportLib.nextId(users, func(u) = u.id);
    let result = LawyersLib.registerLawyer(lawyers, users, nextLawyerId, nextUserId, req);
    switch (result) {
      case (#ok _) {
        let nextNotifId = SupportLib.nextId(notifications, func(n) = n.id);
        ignore SupportLib.createNotification(notifications, nextNotifId, 1, "New lawyer registration pending approval: " # req.name);
      };
      case (#err _) {};
    };
    result;
  };

  // Get all lawyers (admin) or pending only
  public query func getLawyers(token : Text, pendingOnly : Bool) : async { #ok : [LawyerTypes.Lawyer]; #err : Text } {
    switch (AuthLib.queryUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        if (caller.role != #Admin) {
          return #err "Admin access required";
        };
        if (pendingOnly) {
          #ok(LawyersLib.getPendingLawyers(lawyers));
        } else {
          #ok(LawyersLib.getAllLawyers(lawyers));
        };
      };
    };
  };

  // Get approved lawyers (public — no token required)
  public query func getApprovedLawyers() : async [LawyerTypes.LawyerPublic] {
    LawyersLib.getApprovedLawyers(lawyers);
  };

  // Get lawyer by id
  public query func getLawyerById(token : Text, lawyerId : Nat) : async { #ok : LawyerTypes.Lawyer; #err : Text } {
    switch (AuthLib.queryUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?_) {
        switch (LawyersLib.getLawyerById(lawyers, lawyerId)) {
          case null { #err "Lawyer not found" };
          case (?l) { #ok l };
        };
      };
    };
  };

  // Approve a lawyer (admin only)
  public func approveLawyer(token : Text, lawyerId : Nat) : async { #ok : LawyerTypes.Lawyer; #err : Text } {
    switch (AuthLib.getUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        if (caller.role != #Admin) {
          return #err "Admin access required";
        };
        let result = LawyersLib.approveLawyer(lawyers, users, lawyerId);
        switch (result) {
          case (#ok lawyer) {
            let nextNotifId = SupportLib.nextId(notifications, func(n) = n.id);
            ignore SupportLib.createNotification(notifications, nextNotifId, lawyer.userId, "Your lawyer registration has been approved. You can now log in.");
          };
          case (#err _) {};
        };
        result;
      };
    };
  };

  // Reject a lawyer (admin only)
  public func rejectLawyer(token : Text, lawyerId : Nat) : async { #ok : LawyerTypes.Lawyer; #err : Text } {
    switch (AuthLib.getUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        if (caller.role != #Admin) {
          return #err "Admin access required";
        };
        let result = LawyersLib.rejectLawyer(lawyers, users, lawyerId);
        switch (result) {
          case (#ok lawyer) {
            let nextNotifId = SupportLib.nextId(notifications, func(n) = n.id);
            ignore SupportLib.createNotification(notifications, nextNotifId, lawyer.userId, "Your lawyer registration has been rejected. Please contact admin for further information.");
          };
          case (#err _) {};
        };
        result;
      };
    };
  };

  // Get assigned users + case details for a lawyer (lawyer sees their own clients; admin sees any)
  public query func getAssignedUsersForLawyer(
    token : Text,
    lawyerId : Nat,
  ) : async { #ok : [{ userId : Nat; userName : Text; userEmail : Text; userPhone : ?Text; caseId : Nat; caseTitle : Text; caseCategory : Text; caseStatus : Text }]; #err : Text } {
    switch (AuthLib.queryUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        if (caller.role != #Admin and caller.role != #Lawyer) {
          return #err "Access denied";
        };
        let entries = cases.filterMap<CaseTypes.Case, { userId : Nat; userName : Text; userEmail : Text; userPhone : ?Text; caseId : Nat; caseTitle : Text; caseCategory : Text; caseStatus : Text }>(func(c) {
          let matches = switch (c.lawyerId) {
            case (?lid) { lid == lawyerId };
            case null { false };
          };
          if (not matches) { return null };
          let userOpt = users.find(func(u : AuthTypes.User) : Bool { u.id == c.userId });
          switch (userOpt) {
            case null { null };
            case (?u) {
              let statusText = switch (c.status) {
                case (#Pending) { "Pending" };
                case (#InProgress) { "In Progress" };
                case (#Resolved) { "Resolved" };
                case (#InReview) { "In Review" };
                case (#Approved) { "Approved" };
                case (#Rejected) { "Rejected" };
              };
              ?{
                userId = u.id;
                userName = u.name;
                userEmail = u.email;
                userPhone = u.phone;
                caseId = c.id;
                caseTitle = c.title;
                caseCategory = c.category;
                caseStatus = statusText;
              };
            };
          };
        });
        #ok(entries.toArray());
      };
    };
  };
};
