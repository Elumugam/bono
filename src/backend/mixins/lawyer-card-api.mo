import LawyerCardTypes "../types/lawyer-card";
import AuthTypes "../types/auth";
import LawyerTypes "../types/lawyers";
import AuthLib "../lib/auth";
import LawyerCardLib "../lib/lawyer-card";
import LawyersLib "../lib/lawyers";
import SupportLib "../lib/support";
import SupportTypes "../types/support";
import List "mo:core/List";
import Map "mo:core/Map";

mixin (
  lawyerCards : List.List<LawyerCardTypes.LawyerCard>,
  lawyers : List.List<LawyerTypes.Lawyer>,
  users : List.List<AuthTypes.User>,
  sessions : Map.Map<Text, AuthTypes.Session>,
) {

  // Create or update a BONO Lawyer Card (approved lawyer only)
  public func createOrUpdateLawyerCard(
    token : Text,
    lawyerId : Nat,
    card : LawyerCardTypes.LawyerCardInput,
  ) : async { #ok : LawyerCardTypes.LawyerCard; #err : Text } {
    switch (AuthLib.getUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        if (caller.role != #Admin) {
          if (caller.role != #Lawyer) { return #err "Unauthorized" };
          let lawyerOpt = LawyersLib.getLawyerByUserId(lawyers, caller.id);
          switch (lawyerOpt) {
            case null { return #err "Lawyer profile not found" };
            case (?l) {
              if (l.id != lawyerId) { return #err "Access denied" };
              if (l.status != #Approved) { return #err "Only approved lawyers can create a BONO card" };
            };
          };
        };
        let nextId = SupportLib.nextId(lawyerCards, func(c : LawyerCardTypes.LawyerCard) : Nat { c.id });
        LawyerCardLib.createOrUpdate(lawyerCards, nextId, lawyerId, card);
      };
    };
  };

  // Get own lawyer card (approved lawyer)
  public query func getMyLawyerCard(
    token : Text,
    lawyerId : Nat,
  ) : async { #ok : ?LawyerCardTypes.LawyerCard; #err : Text } {
    switch (AuthLib.queryUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        if (caller.role != #Admin) {
          let lawyerOpt = LawyersLib.getLawyerByUserId(lawyers, caller.id);
          switch (lawyerOpt) {
            case null { return #err "Lawyer profile not found" };
            case (?l) {
              if (l.id != lawyerId) { return #err "Access denied" };
            };
          };
        };
        #ok(LawyerCardLib.getByLawyerId(lawyerCards, lawyerId));
      };
    };
  };

  // Get a lawyer card by lawyerId (admin or authenticated user)
  public query func getLawyerCardByLawyerId(
    token : Text,
    lawyerId : Nat,
  ) : async { #ok : ?LawyerCardTypes.LawyerCard; #err : Text } {
    switch (AuthLib.queryUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?_) {
        #ok(LawyerCardLib.getByLawyerId(lawyerCards, lawyerId));
      };
    };
  };

  // Get all lawyer cards (admin only)
  public query func getAllLawyerCards(
    token : Text,
  ) : async { #ok : [LawyerCardTypes.LawyerCard]; #err : Text } {
    switch (AuthLib.queryUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        if (caller.role != #Admin) {
          return #err "Admin access required";
        };
        #ok(LawyerCardLib.getAll(lawyerCards));
      };
    };
  };

  // Delete a lawyer card (owner lawyer or admin)
  public func deleteLawyerCard(
    token : Text,
    lawyerId : Nat,
  ) : async { #ok : (); #err : Text } {
    switch (AuthLib.getUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        if (caller.role != #Admin) {
          let lawyerOpt = LawyersLib.getLawyerByUserId(lawyers, caller.id);
          switch (lawyerOpt) {
            case null { return #err "Lawyer profile not found" };
            case (?l) {
              if (l.id != lawyerId) { return #err "Access denied" };
            };
          };
        };
        LawyerCardLib.delete(lawyerCards, lawyerId);
      };
    };
  };
};
