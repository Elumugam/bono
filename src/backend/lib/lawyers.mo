import AuthTypes "../types/auth";
import LawyerTypes "../types/lawyers";
import AuthLib "auth";
import List "mo:core/List";
import Time "mo:core/Time";
import Int "mo:core/Int";

module {
  public type User = AuthTypes.User;
  public type Lawyer = LawyerTypes.Lawyer;
  public type RegisterLawyerRequest = LawyerTypes.RegisterLawyerRequest;

  public func registerLawyer(
    lawyers : List.List<Lawyer>,
    users : List.List<User>,
    nextLawyerId : Nat,
    nextUserId : Nat,
    req : RegisterLawyerRequest,
  ) : { #ok : Lawyer; #err : Text } {
    switch (users.find(func(u : User) : Bool { u.email == req.email })) {
      case (?_) { return #err "Email already registered" };
      case null {};
    };
    let now = Time.now();
    let salt = AuthLib.generateSalt(nextUserId);
    let newUser : User = {
      id = nextUserId;
      email = req.email;
      passwordHash = AuthLib.hashPassword(req.password, salt);
      salt = salt;
      role = #Lawyer;
      name = req.name;
      phone = ?req.phone;
      createdAt = now;
      isFirstLogin = false;
      lawyerStatus = ?#Pending;
    };
    users.add(newUser);
    let newLawyer : Lawyer = {
      id = nextLawyerId;
      userId = nextUserId;
      name = req.name;
      email = req.email;
      specialization = req.specialization;
      phone = req.phone;
      experience = req.experience;
      status = #Pending;
      createdAt = now;
      approvedAt = null;
    };
    lawyers.add(newLawyer);
    #ok newLawyer;
  };

  public func getLawyerById(
    lawyers : List.List<Lawyer>,
    lawyerId : Nat,
  ) : ?Lawyer {
    lawyers.find(func(l : Lawyer) : Bool { l.id == lawyerId });
  };

  public func getLawyerByUserId(
    lawyers : List.List<Lawyer>,
    userId : Nat,
  ) : ?Lawyer {
    lawyers.find(func(l : Lawyer) : Bool { l.userId == userId });
  };

  public func getAllLawyers(lawyers : List.List<Lawyer>) : [Lawyer] {
    let sorted = lawyers.sort(func(a : Lawyer, b : Lawyer) : { #less; #equal; #greater } {
      Int.compare(b.createdAt, a.createdAt)
    });
    sorted.toArray();
  };

  public func getPendingLawyers(lawyers : List.List<Lawyer>) : [Lawyer] {
    let filtered = lawyers.filter(func(l : Lawyer) : Bool { l.status == #Pending });
    let sorted = filtered.sort(func(a : Lawyer, b : Lawyer) : { #less; #equal; #greater } {
      Int.compare(b.createdAt, a.createdAt)
    });
    sorted.toArray();
  };

  public func getApprovedLawyers(lawyers : List.List<Lawyer>) : [LawyerTypes.LawyerPublic] {
    let filtered = lawyers.filter(func(l : Lawyer) : Bool { l.status == #Approved });
    let sorted = filtered.sort(func(a : Lawyer, b : Lawyer) : { #less; #equal; #greater } {
      Int.compare(b.createdAt, a.createdAt)
    });
    sorted.map<Lawyer, LawyerTypes.LawyerPublic>(func(l) {
      { id = l.id; name = l.name; email = l.email; specialization = l.specialization; experience = l.experience; phone = l.phone; status = l.status }
    }).toArray();
  };

  public func approveLawyer(
    lawyers : List.List<Lawyer>,
    users : List.List<User>,
    lawyerId : Nat,
  ) : { #ok : Lawyer; #err : Text } {
    var result : { #ok : Lawyer; #err : Text } = #err "Lawyer not found";
    lawyers.mapInPlace(func(l : Lawyer) : Lawyer {
      if (l.id == lawyerId) {
        let updated : Lawyer = { l with status = #Approved; approvedAt = ?Time.now() };
        result := #ok updated;
        updated;
      } else { l };
    });
    // Sync user lawyerStatus when approve succeeds
    switch (result) {
      case (#ok lawyer) {
        users.mapInPlace(func(u : User) : User {
          if (u.id == lawyer.userId) { { u with lawyerStatus = ?#Approved } } else { u };
        });
      };
      case (#err _) {};
    };
    result;
  };

  public func rejectLawyer(
    lawyers : List.List<Lawyer>,
    users : List.List<User>,
    lawyerId : Nat,
  ) : { #ok : Lawyer; #err : Text } {
    var result : { #ok : Lawyer; #err : Text } = #err "Lawyer not found";
    lawyers.mapInPlace(func(l : Lawyer) : Lawyer {
      if (l.id == lawyerId) {
        let updated : Lawyer = { l with status = #Rejected };
        result := #ok updated;
        updated;
      } else { l };
    });
    // Sync user lawyerStatus when reject succeeds
    switch (result) {
      case (#ok lawyer) {
        users.mapInPlace(func(u : User) : User {
          if (u.id == lawyer.userId) { { u with lawyerStatus = ?#Rejected } } else { u };
        });
      };
      case (#err _) {};
    };
    result;
  };
};
