module {
  public type CaseInfoId = Nat;

  public type CaseInfo = {
    id : CaseInfoId;
    category : Text;
    definition : Text;
    legalSections : Text;
    solutions : Text;
    steps : Text;
    requiredDocs : Text;
    createdAt : Int;
    updatedAt : Int;
  };

  public type AddCaseInfoRequest = {
    category : Text;
    definition : Text;
    legalSections : Text;
    solutions : Text;
    steps : Text;
    requiredDocs : Text;
  };

  public type UpdateCaseInfoRequest = {
    category : ?Text;
    definition : ?Text;
    legalSections : ?Text;
    solutions : ?Text;
    steps : ?Text;
    requiredDocs : ?Text;
  };
};
