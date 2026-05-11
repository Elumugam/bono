import AuthTypes "../types/auth";
import SupportTypes "../types/support";
import AuthLib "../lib/auth";
import SupportLib "../lib/support";
import List "mo:core/List";
import Map "mo:core/Map";
import Int "mo:core/Int";

mixin (
  users : List.List<AuthTypes.User>,
  sessions : Map.Map<Text, AuthTypes.Session>,
  notifications : List.List<SupportTypes.Notification>,
) {

  // Register a new user account
  public func register(req : AuthTypes.RegisterRequest) : async { #ok : AuthTypes.UserPublic; #err : Text } {
    let nextId = SupportLib.nextId(users, func(u) = u.id);
    AuthLib.register(users, sessions, nextId, req);
  };

  // Login and receive a session token
  public func login(req : AuthTypes.LoginRequest) : async AuthTypes.LoginResult {
    AuthLib.login(users, sessions, req);
  };

  // Logout and invalidate session token
  public func logout(token : Text) : async Bool {
    AuthLib.logout(sessions, token);
  };

  // Change password (requires valid session token)
  public func changePassword(token : Text, req : AuthTypes.ChangePasswordRequest) : async { #ok; #err : Text } {
    AuthLib.changePassword(users, sessions, token, req);
  };

  // Get current authenticated user by token
  public query func getMe(token : Text) : async ?AuthTypes.UserPublic {
    switch (AuthLib.queryUserByToken(users, sessions, token)) {
      case null { null };
      case (?user) { ?AuthLib.toPublic(user) };
    };
  };

  // Get all users (admin only)
  public query func getUsers(token : Text) : async { #ok : [AuthTypes.UserPublic]; #err : Text } {
    switch (AuthLib.queryUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        if (caller.role != #Admin) {
          return #err "Admin access required";
        };
        let sorted = users.sort(func(a : AuthTypes.User, b : AuthTypes.User) : { #less; #equal; #greater } {
          Int.compare(b.createdAt, a.createdAt)
        });
        #ok(sorted.map<AuthTypes.User, AuthTypes.UserPublic>(func(u) { AuthLib.toPublic(u) }).toArray());
      };
    };
  };

  // Get user by id (admin or self)
  public query func getUserById(token : Text, userId : Nat) : async { #ok : AuthTypes.UserPublic; #err : Text } {
    switch (AuthLib.queryUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        if (caller.role != #Admin and caller.id != userId) {
          return #err "Access denied";
        };
        switch (users.find(func(u : AuthTypes.User) : Bool { u.id == userId })) {
          case null { #err "User not found" };
          case (?u) { #ok(AuthLib.toPublic(u)) };
        };
      };
    };
  };

  // Update user profile — admin can also update role
  public func updateUser(token : Text, userId : Nat, name : Text, phone : ?Text, role : ?AuthTypes.Role) : async { #ok : AuthTypes.UserPublic; #err : Text } {
    switch (AuthLib.getUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        if (caller.role != #Admin and caller.id != userId) {
          return #err "Access denied";
        };
        var updated : ?AuthTypes.UserPublic = null;
        users.mapInPlace(func(u : AuthTypes.User) : AuthTypes.User {
          if (u.id == userId) {
            // Only admin can change role
            let newRole : AuthTypes.Role = switch (role) {
              case (?r) {
                if (caller.role == #Admin) { r } else { u.role }
              };
              case null { u.role };
            };
            let upd : AuthTypes.User = { u with name = name; phone = phone; role = newRole };
            updated := ?AuthLib.toPublic(upd);
            upd;
          } else { u };
        });
        switch (updated) {
          case null { #err "User not found" };
          case (?pub) { #ok pub };
        };
      };
    };
  };

  // Delete user (admin only) — also removes all associated sessions
  public func deleteUser(token : Text, userId : Nat) : async { #ok; #err : Text } {
    switch (AuthLib.getUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        if (caller.role != #Admin) {
          return #err "Admin access required";
        };
        let sizeBefore = users.size();
        let kept = users.filter(func(u : AuthTypes.User) : Bool { u.id != userId });
        users.clear();
        users.append(kept);
        if (users.size() < sizeBefore) {
          // Remove all sessions belonging to the deleted user
          let toRemove : List.List<Text> = List.empty<Text>();
          for ((tok, sess) in sessions.entries()) {
            if (sess.userId == userId) { toRemove.add(tok) };
          };
          toRemove.forEach(func(tok : Text) { sessions.remove(tok) });
          // Remove orphaned notifications for the deleted user
          let keptNotifs = notifications.filter(func(n : SupportTypes.Notification) : Bool { n.userId != userId });
          notifications.clear();
          notifications.append(keptNotifs);
          #ok
        } else {
          #err "User not found"
        };
      };
    };
  };
};
