import AuthTypes "../types/auth";
import List "mo:core/List";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Int "mo:core/Int";
import Text "mo:core/Text";

module {
  public type User = AuthTypes.User;
  public type Session = AuthTypes.Session;
  public type UserPublic = AuthTypes.UserPublic;
  public type RegisterRequest = AuthTypes.RegisterRequest;
  public type LoginRequest = AuthTypes.LoginRequest;
  public type LoginResult = AuthTypes.LoginResult;
  public type ChangePasswordRequest = AuthTypes.ChangePasswordRequest;

  // Iterative hash fold: produces a deterministic string digest
  func foldHash(input : Text) : Text {
    var h1 : Nat = 2166136261;
    var h2 : Nat = 16777619;
    for (c in input.toIter()) {
      let n = c.toNat32().toNat();
      h1 := ((h1 + n) * 16777619) % 4294967295;
      h2 := ((h2 * 31) + n) % 4294967295;
    };
    h1.toText() # "_" # h2.toText()
  };

  public func hashPassword(password : Text, salt : Text) : Text {
    var acc = password # ":" # salt # ":bono_2024";
    var i = 0;
    while (i < 100) {
      acc := foldHash(acc # password # salt);
      i += 1;
    };
    "ph2_" # acc
  };

  // Generate a unique per-user salt from time + userId + fixed entropy
  public func generateSalt(userId : Nat) : Text {
    let t : Int = Time.now();
    let raw = t.toText() # "_" # userId.toText() # "_bono_entropy_9k3x";
    "s_" # foldHash(raw)
  };

  // Token: combine userId + time + second fold pass for non-predictability
  public func generateToken(userId : Nat) : Text {
    let t : Int = Time.now();
    let base = userId.toText() # "_" # t.toText() # "_bono_tok_seed";
    let pass1 = foldHash(base);
    let pass2 = foldHash(pass1 # base);
    let pass3 = foldHash(pass2 # pass1);
    "bt3_" # pass1 # "_" # pass2 # "_" # pass3
  };

  // 30-minute expiry in nanoseconds
  public func sessionDuration() : Int { 30 * 60 * 1_000_000_000 };

  public func register(
    users : List.List<User>,
    _sessions : Map.Map<Text, Session>,
    nextId : Nat,
    req : RegisterRequest,
  ) : { #ok : UserPublic; #err : Text } {
    let emailLower = req.email.toLower();
    switch (users.find(func(u : User) : Bool { u.email.toLower() == emailLower })) {
      case (?_) { return #err "Email already registered" };
      case null {};
    };
    let salt = generateSalt(nextId);
    let newUser : User = {
      id = nextId;
      email = req.email;
      passwordHash = hashPassword(req.password, salt);
      salt = salt;
      role = req.role;
      name = req.name;
      phone = req.phone;
      createdAt = Time.now();
      isFirstLogin = false;
      lawyerStatus = null;
    };
    users.add(newUser);
    #ok(toPublic(newUser));
  };

  public func login(
    users : List.List<User>,
    sessions : Map.Map<Text, Session>,
    req : LoginRequest,
  ) : LoginResult {
    let emailLower = req.email.toLower();
    switch (users.find(func(u : User) : Bool { u.email.toLower() == emailLower })) {
      case null { #err "Invalid email or password" };
      case (?user) {
        let expected = hashPassword(req.password, user.salt);
        if (user.passwordHash != expected) {
          return #err "Invalid email or password";
        };
        // Block unapproved lawyers from logging in
        if (user.role == #Lawyer) {
          switch (user.lawyerStatus) {
            case (?#Pending) {
              return #err "Your lawyer account is pending admin approval. Please wait for approval before logging in.";
            };
            case (?#Rejected) {
              return #err "Your lawyer account has been rejected. Please contact admin or re-register.";
            };
            case _ {};
          };
        };
        // Lazy session cleanup: collect expired tokens for this user and remove them
        let now = Time.now();
        let expiredTokens = List.empty<Text>();
        sessions.forEach(func(tok : Text, s : Session) {
          if (s.userId == user.id and s.expiresAt < now) {
            expiredTokens.add(tok);
          };
        });
        expiredTokens.forEach(func(tok : Text) {
          sessions.remove(tok);
        });
        let token = generateToken(user.id);
        let session : Session = {
          token = token;
          userId = user.id;
          expiresAt = now + sessionDuration();
        };
        sessions.add(token, session);
        #ok { token = token; user = toPublic(user) };
      };
    };
  };

  public func logout(
    sessions : Map.Map<Text, Session>,
    token : Text,
  ) : Bool {
    switch (sessions.get(token)) {
      case null { false };
      case (?_) {
        sessions.remove(token);
        true;
      };
    };
  };

  public func changePassword(
    users : List.List<User>,
    sessions : Map.Map<Text, Session>,
    token : Text,
    req : ChangePasswordRequest,
  ) : { #ok; #err : Text } {
    switch (getUserByToken(users, sessions, token)) {
      case null { #err "Invalid or expired session" };
      case (?user) {
        if (user.passwordHash != hashPassword(req.oldPassword, user.salt)) {
          return #err "Old password is incorrect";
        };
        let newSalt = generateSalt(user.id);
        let newHash = hashPassword(req.newPassword, newSalt);
        users.mapInPlace(func(u : User) : User {
          if (u.id == user.id) {
            { u with passwordHash = newHash; salt = newSalt; isFirstLogin = false }
          } else { u };
        });
        #ok;
      };
    };
  };

  // Used in update functions: removes expired session lazily
  public func getUserByToken(
    users : List.List<User>,
    sessions : Map.Map<Text, Session>,
    token : Text,
  ) : ?User {
    switch (sessions.get(token)) {
      case null { null };
      case (?session) {
        if (session.expiresAt < Time.now()) {
          // Lazy cleanup: remove expired session
          sessions.remove(token);
          null;
        } else {
          users.find(func(u : User) : Bool { u.id == session.userId });
        };
      };
    };
  };

  // Used in query functions: no state mutation, just checks validity
  public func queryUserByToken(
    users : List.List<User>,
    sessions : Map.Map<Text, Session>,
    token : Text,
  ) : ?User {
    switch (sessions.get(token)) {
      case null { null };
      case (?session) {
        if (session.expiresAt < Time.now()) {
          null;
        } else {
          users.find(func(u : User) : Bool { u.id == session.userId });
        };
      };
    };
  };

  public func toPublic(user : User) : UserPublic {
    {
      id = user.id;
      email = user.email;
      role = user.role;
      name = user.name;
      phone = user.phone;
      createdAt = user.createdAt;
      isFirstLogin = user.isFirstLogin;
      lawyerStatus = user.lawyerStatus;
    };
  };
};
