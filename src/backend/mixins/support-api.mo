import SupportTypes "../types/support";
import AuthTypes "../types/auth";
import CaseTypes "../types/cases";
import LawyerTypes "../types/lawyers";
import AuthLib "../lib/auth";
import SupportLib "../lib/support";
import List "mo:core/List";
import Map "mo:core/Map";

mixin (
  complaints : List.List<SupportTypes.Complaint>,
  lawyerRequests : List.List<SupportTypes.LawyerRequest>,
  notifications : List.List<SupportTypes.Notification>,
  users : List.List<AuthTypes.User>,
  lawyers : List.List<LawyerTypes.Lawyer>,
  cases : List.List<CaseTypes.Case>,
  sessions : Map.Map<Text, AuthTypes.Session>,
) {

  // Submit a complaint (user)
  public func submitComplaint(token : Text, req : SupportTypes.SubmitComplaintRequest) : async { #ok : SupportTypes.Complaint; #err : Text } {
    switch (AuthLib.getUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        let nextComplaintId = SupportLib.nextId(complaints, func(c) = c.id);
        let c = SupportLib.submitComplaint(complaints, nextComplaintId, caller.id, req);
        let nextNotifId = SupportLib.nextId(notifications, func(n) = n.id);
        ignore SupportLib.createNotification(notifications, nextNotifId, 1, "New complaint submitted: " # req.category);
        #ok c;
      };
    };
  };

  // Get all complaints (admin) or user's own complaints
  public query func getComplaints(token : Text, userId : ?Nat) : async { #ok : [SupportTypes.Complaint]; #err : Text } {
    switch (AuthLib.queryUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        switch (caller.role) {
          case (#Admin) {
            switch (userId) {
              case null { #ok(SupportLib.getAllComplaints(complaints)) };
              case (?uid) { #ok(SupportLib.getComplaintsByUser(complaints, uid)) };
            };
          };
          case (_) {
            #ok(SupportLib.getComplaintsByUser(complaints, caller.id));
          };
        };
      };
    };
  };

  // Update complaint status (admin only)
  public func updateComplaintStatus(token : Text, complaintId : Nat, status : SupportTypes.ComplaintStatus) : async { #ok : SupportTypes.Complaint; #err : Text } {
    switch (AuthLib.getUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        if (caller.role != #Admin) {
          return #err "Admin access required";
        };
        SupportLib.updateComplaintStatus(complaints, complaintId, status);
      };
    };
  };

  // Request a lawyer for offline help (user)
  public func createLawyerRequest(token : Text, req : SupportTypes.CreateLawyerRequestInput) : async { #ok : SupportTypes.LawyerRequest; #err : Text } {
    switch (AuthLib.getUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        let nextLawyerRequestId = SupportLib.nextId(lawyerRequests, func(lr) = lr.id);
        let lr = SupportLib.createLawyerRequest(lawyerRequests, nextLawyerRequestId, caller.id, req);
        let nextNotifId = SupportLib.nextId(notifications, func(n) = n.id);
        ignore SupportLib.createNotification(notifications, nextNotifId, 1, "New lawyer request from: " # req.username);
        #ok lr;
      };
    };
  };

  // Get all lawyer requests (admin) with optional status filter
  public query func getLawyerRequests(token : Text, statusFilter : ?Text) : async { #ok : [SupportTypes.LawyerRequest]; #err : Text } {
    switch (AuthLib.queryUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        if (caller.role != #Admin) {
          return #err "Admin access required";
        };
        let all = SupportLib.getAllLawyerRequests(lawyerRequests);
        let filtered = switch (statusFilter) {
          case null { all };
          case (?sf) {
            if (sf == "pending") {
              all.filter(func(lr : SupportTypes.LawyerRequest) : Bool { lr.status == #Pending });
            } else if (sf == "approved") {
              all.filter(func(lr : SupportTypes.LawyerRequest) : Bool { lr.status == #Approved });
            } else if (sf == "rejected") {
              all.filter(func(lr : SupportTypes.LawyerRequest) : Bool { lr.status == #Rejected });
            } else { all };
          };
        };
        #ok filtered;
      };
    };
  };

  // Update lawyer request status (admin)
  public func updateLawyerRequestStatus(token : Text, requestId : Nat, status : SupportTypes.LawyerRequestStatus) : async { #ok : SupportTypes.LawyerRequest; #err : Text } {
    switch (AuthLib.getUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        if (caller.role != #Admin) {
          return #err "Admin access required";
        };
        SupportLib.updateLawyerRequestStatus(lawyerRequests, requestId, status);
      };
    };
  };

  // Get notifications for current user
  public query func getNotifications(token : Text) : async { #ok : [SupportTypes.Notification]; #err : Text } {
    switch (AuthLib.queryUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        #ok(SupportLib.getNotificationsByUser(notifications, caller.id));
      };
    };
  };

  // Mark a notification as read
  public func markNotificationRead(token : Text, notificationId : Nat) : async { #ok; #err : Text } {
    switch (AuthLib.getUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        SupportLib.markNotificationRead(notifications, notificationId, caller.id);
      };
    };
  };

  // Get admin dashboard statistics (admin only)
  public query func getAdminStats(token : Text) : async { #ok : SupportTypes.AdminStats; #err : Text } {
    switch (AuthLib.queryUserByToken(users, sessions, token)) {
      case null { #err "Unauthorized" };
      case (?caller) {
        if (caller.role != #Admin) {
          return #err "Admin access required";
        };
        #ok(SupportLib.getAdminStats(users, lawyers, cases, complaints, lawyerRequests));
      };
    };
  };
};
