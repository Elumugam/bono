import Types "../types/helplines-and-case-links";
import AuthTypes "../types/auth";
import HelplineLib "../lib/helplines-and-case-links";
import AuthLib "../lib/auth";
import List "mo:core/List";
import Map "mo:core/Map";

mixin (
  helplines : List.List<Types.Helpline>,
  caseFilingLinks : List.List<Types.CaseFilingLink>,
  users : List.List<AuthTypes.User>,
  sessions : Map.Map<Text, AuthTypes.Session>
) {

  // --- Helpline CRUD ---

  public func addHelpline(token : Text, payload : Types.AddHelplinePayload) : async { #ok : Types.Helpline; #err : Text } {
    switch (AuthLib.getUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        if (caller.role != #Admin) {
          return #err "Admin access required";
        };
        #ok(HelplineLib.addHelpline(helplines, payload));
      };
    };
  };

  public func updateHelpline(token : Text, payload : Types.UpdateHelplinePayload) : async { #ok : Bool; #err : Text } {
    switch (AuthLib.getUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        if (caller.role != #Admin) {
          return #err "Admin access required";
        };
        #ok(HelplineLib.updateHelpline(helplines, payload));
      };
    };
  };

  public func deleteHelpline(token : Text, id : Types.HelplineId) : async { #ok : Bool; #err : Text } {
    switch (AuthLib.getUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        if (caller.role != #Admin) {
          return #err "Admin access required";
        };
        #ok(HelplineLib.deleteHelpline(helplines, id));
      };
    };
  };

  /// Admin (with valid token): returns all helplines (active + inactive).
  /// Public (no token or non-admin): returns only active helplines.
  public query func getHelplines(token : ?Text) : async [Types.Helpline] {
    let isAdmin = switch (token) {
      case null { false };
      case (?t) {
        switch (AuthLib.queryUserByToken(users, sessions, t)) {
          case null { false };
          case (?u) { u.role == #Admin };
        };
      };
    };
    if (isAdmin) {
      HelplineLib.getAllHelplines(helplines);
    } else {
      HelplineLib.getActiveHelplines(helplines);
    };
  };

  // --- CaseFilingLink CRUD ---

  public func addCaseFilingLink(token : Text, payload : Types.AddCaseFilingLinkPayload) : async { #ok : Types.CaseFilingLink; #err : Text } {
    switch (AuthLib.getUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        if (caller.role != #Admin) {
          return #err "Admin access required";
        };
        #ok(HelplineLib.addCaseFilingLink(caseFilingLinks, payload));
      };
    };
  };

  public func updateCaseFilingLink(token : Text, payload : Types.UpdateCaseFilingLinkPayload) : async { #ok : Bool; #err : Text } {
    switch (AuthLib.getUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        if (caller.role != #Admin) {
          return #err "Admin access required";
        };
        #ok(HelplineLib.updateCaseFilingLink(caseFilingLinks, payload));
      };
    };
  };

  public func deleteCaseFilingLink(token : Text, id : Types.CaseFilingLinkId) : async { #ok : Bool; #err : Text } {
    switch (AuthLib.getUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        if (caller.role != #Admin) {
          return #err "Admin access required";
        };
        #ok(HelplineLib.deleteCaseFilingLink(caseFilingLinks, id));
      };
    };
  };

  public query func getCaseFilingLinks() : async [Types.CaseFilingLink] {
    HelplineLib.getAllCaseFilingLinks(caseFilingLinks);
  };
};
