import CommonTypes "common";

module {
  public type UserId = CommonTypes.UserId;
  public type Timestamp = CommonTypes.Timestamp;
  public type ComplaintStatus = CommonTypes.ComplaintStatus;
  public type LawyerRequestStatus = CommonTypes.LawyerRequestStatus;

  public type Complaint = {
    id : Nat;
    userId : UserId;
    text : Text;
    category : Text;
    status : ComplaintStatus;
    createdAt : Timestamp;
    resolvedAt : ?Timestamp;
  };

  public type SubmitComplaintRequest = {
    text : Text;
    category : Text;
  };

  public type LawyerRequest = {
    id : Nat;
    userId : UserId;
    username : Text;
    caseDetails : Text;
    status : LawyerRequestStatus;
    createdAt : Timestamp;
  };

  public type CreateLawyerRequestInput = {
    username : Text;
    caseDetails : Text;
  };

  public type Notification = {
    id : Nat;
    userId : UserId;
    message : Text;
    isRead : Bool;
    createdAt : Timestamp;
  };

  public type AdminStats = {
    totalUsers : Nat;
    totalLawyers : Nat;
    totalCases : Nat;
    totalComplaints : Nat;
    pendingCases : Nat;
    assignedCases : Nat;
    resolvedCases : Nat;
    pendingLawyers : Nat;
    pendingComplaints : Nat;
  };
};
