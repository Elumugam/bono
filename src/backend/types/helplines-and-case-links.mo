module {
  public type HelplineId = Nat;
  public type CaseFilingLinkId = Nat;

  public type Helpline = {
    id : HelplineId;
    name : Text;
    phoneNumber : Text;
    category : Text;
    status : Text; // "Active" | "Inactive"
  };

  public type CaseFilingLink = {
    id : CaseFilingLinkId;
    caseType : Text;
    title : Text;
    url : Text;
    description : Text;
  };

  public type AddHelplinePayload = {
    name : Text;
    phoneNumber : Text;
    category : Text;
    status : Text;
  };

  public type UpdateHelplinePayload = {
    id : HelplineId;
    name : Text;
    phoneNumber : Text;
    category : Text;
    status : Text;
  };

  public type AddCaseFilingLinkPayload = {
    caseType : Text;
    title : Text;
    url : Text;
    description : Text;
  };

  public type UpdateCaseFilingLinkPayload = {
    id : CaseFilingLinkId;
    caseType : Text;
    title : Text;
    url : Text;
    description : Text;
  };
};
