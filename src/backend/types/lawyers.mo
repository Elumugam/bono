import CommonTypes "common";
import LawyerCardTypes "lawyer-card";

module {
  public type UserId = CommonTypes.UserId;
  public type Timestamp = CommonTypes.Timestamp;
  public type LawyerStatus = CommonTypes.LawyerStatus;

  public type Lawyer = {
    id : Nat;
    userId : UserId;
    name : Text;
    email : Text;
    specialization : Text;
    phone : Text;
    experience : Text;
    status : LawyerStatus;
    createdAt : Timestamp;
    approvedAt : ?Timestamp;
  };

  public type RegisterLawyerRequest = {
    name : Text;
    email : Text;
    specialization : Text;
    phone : Text;
    experience : Text;
    password : Text;
  };

  public type LawyerPublic = {
    id : Nat;
    name : Text;
    email : Text;
    specialization : Text;
    experience : Text;
    phone : Text;
    status : LawyerStatus;
  };
  // Re-export BONO Lawyer Card types
  public type LawyerCard = LawyerCardTypes.LawyerCard;
  public type LawyerCardPublic = LawyerCardTypes.LawyerCardPublic;
  public type LawyerCardInput = LawyerCardTypes.LawyerCardInput;
};
