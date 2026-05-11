module {
  public type UserId = Nat;
  public type Timestamp = Int;

  public type Role = {
    #Admin;
    #User;
    #Lawyer;
  };

  public type UserStatus = {
    #Active;
    #Inactive;
  };

  public type LawyerStatus = {
    #Pending;
    #Approved;
    #Rejected;
  };

  public type CaseType = {
    #Online;
    #Offline;
  };

  // Expanded: kept Pending, InProgress, Resolved; added InReview, Approved, Rejected
  public type CaseStatus = {
    #Pending;
    #InProgress;
    #Resolved;
    #InReview;
    #Approved;
    #Rejected;
  };

  // 9 legal case categories
  public type CaseCategory = {
    #Civil;
    #Criminal;
    #Family;
    #PropertyDispute;
    #CyberCrime;
    #ConsumerComplaint;
    #EmploymentIssue;
    #TrafficViolation;
    #Other;
  };

  public type ComplaintStatus = {
    #Pending;
    #Resolved;
  };

  public type LawyerRequestStatus = LawyerStatus;
};
