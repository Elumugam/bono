import CommonTypes "common";

module {
  public type UserId = CommonTypes.UserId;
  public type Timestamp = CommonTypes.Timestamp;
  public type Role = CommonTypes.Role;

  public type LawyerStatus = CommonTypes.LawyerStatus;

  public type User = {
    id : UserId;
    email : Text;
    passwordHash : Text;
    salt : Text;
    role : Role;
    name : Text;
    phone : ?Text;
    createdAt : Timestamp;
    isFirstLogin : Bool;
    lawyerStatus : ?LawyerStatus;
  };

  public type Session = {
    token : Text;
    userId : UserId;
    expiresAt : Timestamp;
  };

  public type RegisterRequest = {
    email : Text;
    password : Text;
    name : Text;
    phone : ?Text;
    role : Role;
  };

  public type LoginRequest = {
    email : Text;
    password : Text;
  };

  public type LoginResult = {
    #ok : { token : Text; user : UserPublic };
    #err : Text;
  };

  public type ChangePasswordRequest = {
    oldPassword : Text;
    newPassword : Text;
  };

  public type UserPublic = {
    id : UserId;
    email : Text;
    role : Role;
    name : Text;
    phone : ?Text;
    createdAt : Timestamp;
    isFirstLogin : Bool;
    lawyerStatus : ?LawyerStatus;
  };
};
