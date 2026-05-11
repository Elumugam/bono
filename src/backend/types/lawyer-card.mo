module {
  public type LawyerCard = {
    id : Nat;
    lawyerId : Nat;
    profileImageUrl : Text;
    fullName : Text;
    specialization : Text;
    experience : Text;
    barCouncilId : Text;
    contactPhone : Text;
    contactEmail : Text;
    description : Text;
    createdAt : Int;
    updatedAt : Int;
  };

  public type LawyerCardPublic = {
    id : Nat;
    lawyerId : Nat;
    profileImageUrl : Text;
    fullName : Text;
    specialization : Text;
    experience : Text;
    barCouncilId : Text;
    contactPhone : Text;
    contactEmail : Text;
    description : Text;
    createdAt : Int;
    updatedAt : Int;
  };

  public type LawyerCardInput = {
    profileImageUrl : Text;
    fullName : Text;
    specialization : Text;
    experience : Text;
    barCouncilId : Text;
    contactPhone : Text;
    contactEmail : Text;
    description : Text;
  };
};
