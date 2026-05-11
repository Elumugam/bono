import List "mo:core/List";
import CaseInfoTypes "../types/case-info";
import CaseInfoLib "../lib/case-info";
import AuthTypes "../types/auth";
import AuthLib "../lib/auth";
import Map "mo:core/Map";

mixin (
  caseInfoStore : List.List<CaseInfoTypes.CaseInfo>,
  users : List.List<AuthTypes.User>,
  sessions : Map.Map<Text, AuthTypes.Session>,
) {
  public query func getCaseInfoList() : async [CaseInfoTypes.CaseInfo] {
    CaseInfoLib.listAll(caseInfoStore);
  };

  public query func getCaseInfoById(id : Nat) : async ?CaseInfoTypes.CaseInfo {
    CaseInfoLib.getById(caseInfoStore, id);
  };

  public query func getCaseInfoByCategory(category : Text) : async ?CaseInfoTypes.CaseInfo {
    CaseInfoLib.getByCategory(caseInfoStore, category);
  };

  public func addCaseInfo(token : Text, req : CaseInfoTypes.AddCaseInfoRequest) : async { #ok : CaseInfoTypes.CaseInfo; #err : Text } {
    switch (AuthLib.getUserByToken(users, sessions, token)) {
      case null { #err "Invalid or expired session" };
      case (?user) {
        if (user.role != #Admin) {
          return #err "Unauthorized: admin access required";
        };
        let nextId = caseInfoStore.size() + 1;
        let newEntry = CaseInfoLib.add(caseInfoStore, nextId, req);
        #ok newEntry;
      };
    };
  };

  public func updateCaseInfo(token : Text, id : Nat, req : CaseInfoTypes.UpdateCaseInfoRequest) : async { #ok : CaseInfoTypes.CaseInfo; #err : Text } {
    switch (AuthLib.getUserByToken(users, sessions, token)) {
      case null { #err "Invalid or expired session" };
      case (?user) {
        if (user.role != #Admin) {
          return #err "Unauthorized: admin access required";
        };
        switch (CaseInfoLib.update(caseInfoStore, id, req)) {
          case null { #err "Case info not found" };
          case (?updated) { #ok updated };
        };
      };
    };
  };

  public func deleteCaseInfo(token : Text, id : Nat) : async { #ok; #err : Text } {
    switch (AuthLib.getUserByToken(users, sessions, token)) {
      case null { #err "Invalid or expired session" };
      case (?user) {
        if (user.role != #Admin) {
          return #err "Unauthorized: admin access required";
        };
        if (CaseInfoLib.remove(caseInfoStore, id)) {
          #ok;
        } else {
          #err "Case info not found";
        };
      };
    };
  };
};
