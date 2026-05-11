import AuthTypes "../types/auth";
import SupportTypes "../types/support";
import CaseTypes "../types/cases";
import LawyerTypes "../types/lawyers";
import List "mo:core/List";
import Time "mo:core/Time";
import Int "mo:core/Int";


module {
  public type User = AuthTypes.User;
  public type Complaint = SupportTypes.Complaint;
  public type LawyerRequest = SupportTypes.LawyerRequest;
  public type Notification = SupportTypes.Notification;
  public type AdminStats = SupportTypes.AdminStats;
  public type SubmitComplaintRequest = SupportTypes.SubmitComplaintRequest;
  public type CreateLawyerRequestInput = SupportTypes.CreateLawyerRequestInput;
  public type Case = CaseTypes.Case;
  public type Lawyer = LawyerTypes.Lawyer;

  // Safe ID generator: max existing ID + 1, avoids collision after deletions
  public func nextId<T>(list : List.List<T>, getId : T -> Nat) : Nat {
    var maxId : Nat = 0;
    list.forEach(func(item : T) {
      let id = getId(item);
      if (id > maxId) { maxId := id };
    });
    maxId + 1;
  };

  public func submitComplaint(
    complaints : List.List<Complaint>,
    nextCompId : Nat,
    userId : Nat,
    req : SubmitComplaintRequest,
  ) : Complaint {
    let c : Complaint = {
      id = nextCompId;
      userId = userId;
      text = req.text;
      category = req.category;
      status = #Pending;
      createdAt = Time.now();
      resolvedAt = null;
    };
    complaints.add(c);
    c;
  };

  public func getAllComplaints(complaints : List.List<Complaint>) : [Complaint] {
    let sorted = complaints.sort(func(a : Complaint, b : Complaint) : { #less; #equal; #greater } {
      Int.compare(b.createdAt, a.createdAt)
    });
    sorted.toArray();
  };

  public func getComplaintsByUser(
    complaints : List.List<Complaint>,
    userId : Nat,
  ) : [Complaint] {
    let filtered = complaints.filter(func(c : Complaint) : Bool { c.userId == userId });
    let sorted = filtered.sort(func(a : Complaint, b : Complaint) : { #less; #equal; #greater } {
      Int.compare(b.createdAt, a.createdAt)
    });
    sorted.toArray();
  };

  public func updateComplaintStatus(
    complaints : List.List<Complaint>,
    complaintId : Nat,
    status : SupportTypes.ComplaintStatus,
  ) : { #ok : Complaint; #err : Text } {
    var result : { #ok : Complaint; #err : Text } = #err "Complaint not found";
    complaints.mapInPlace(func(c : Complaint) : Complaint {
      if (c.id == complaintId) {
        let resolvedAt : ?Int = if (status == #Resolved) { ?Time.now() } else { c.resolvedAt };
        let updated : Complaint = { c with status = status; resolvedAt = resolvedAt };
        result := #ok updated;
        updated;
      } else { c };
    });
    result;
  };

  public func createLawyerRequest(
    lawyerRequests : List.List<LawyerRequest>,
    nextReqId : Nat,
    userId : Nat,
    req : CreateLawyerRequestInput,
  ) : LawyerRequest {
    let lr : LawyerRequest = {
      id = nextReqId;
      userId = userId;
      username = req.username;
      caseDetails = req.caseDetails;
      status = #Pending;
      createdAt = Time.now();
    };
    lawyerRequests.add(lr);
    lr;
  };

  public func getAllLawyerRequests(lawyerRequests : List.List<LawyerRequest>) : [LawyerRequest] {
    let sorted = lawyerRequests.sort(func(a : LawyerRequest, b : LawyerRequest) : { #less; #equal; #greater } {
      Int.compare(b.createdAt, a.createdAt)
    });
    sorted.toArray();
  };

  public func updateLawyerRequestStatus(
    lawyerRequests : List.List<LawyerRequest>,
    requestId : Nat,
    status : SupportTypes.LawyerRequestStatus,
  ) : { #ok : LawyerRequest; #err : Text } {
    var result : { #ok : LawyerRequest; #err : Text } = #err "Lawyer request not found";
    lawyerRequests.mapInPlace(func(lr : LawyerRequest) : LawyerRequest {
      if (lr.id == requestId) {
        let updated : LawyerRequest = { lr with status = status };
        result := #ok updated;
        updated;
      } else { lr };
    });
    result;
  };

  public func createNotification(
    notifications : List.List<Notification>,
    nextNotifId : Nat,
    userId : Nat,
    message : Text,
  ) : Notification {
    let n : Notification = {
      id = nextNotifId;
      userId = userId;
      message = message;
      isRead = false;
      createdAt = Time.now();
    };
    notifications.add(n);
    n;
  };

  public func getNotificationsByUser(
    notifications : List.List<Notification>,
    userId : Nat,
  ) : [Notification] {
    let filtered = notifications.filter(func(n : Notification) : Bool { n.userId == userId });
    let sorted = filtered.sort(func(a : Notification, b : Notification) : { #less; #equal; #greater } {
      Int.compare(b.createdAt, a.createdAt)
    });
    sorted.toArray();
  };

  public func markNotificationRead(
    notifications : List.List<Notification>,
    notificationId : Nat,
    userId : Nat,
  ) : { #ok; #err : Text } {
    var found = false;
    notifications.mapInPlace(func(n : Notification) : Notification {
      if (n.id == notificationId and n.userId == userId) {
        found := true;
        { n with isRead = true };
      } else { n };
    });
    if (found) { #ok } else { #err "Notification not found" };
  };

  public func getAdminStats(
    users : List.List<User>,
    lawyers : List.List<Lawyer>,
    cases : List.List<Case>,
    complaints : List.List<Complaint>,
    _lawyerRequests : List.List<LawyerRequest>,
  ) : AdminStats {
    let totalUsers = users.size();
    let totalLawyers = lawyers.size();
    let totalCases = cases.size();
    let totalComplaints = complaints.size();
    let pendingCases = cases.filter(func(c : Case) : Bool { c.status == #Pending }).size();
    let assignedCases = cases.filter(func(c : Case) : Bool { c.status == #InProgress }).size();
    let resolvedCases = cases.filter(func(c : Case) : Bool {
      c.status == #Resolved or c.status == #Approved
    }).size();
    let pendingLawyers = lawyers.filter(func(l : Lawyer) : Bool { l.status == #Pending }).size();
    let pendingComplaints = complaints.filter(func(c : Complaint) : Bool { c.status == #Pending }).size();
    {
      totalUsers = totalUsers;
      totalLawyers = totalLawyers;
      totalCases = totalCases;
      totalComplaints = totalComplaints;
      pendingCases = pendingCases;
      assignedCases = assignedCases;
      resolvedCases = resolvedCases;
      pendingLawyers = pendingLawyers;
      pendingComplaints = pendingComplaints;
    };
  };
};
