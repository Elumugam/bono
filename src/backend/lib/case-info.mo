import List "mo:core/List";
import Time "mo:core/Time";
import Types "../types/case-info";

module {
  public type CaseInfo = Types.CaseInfo;
  public type CaseInfoId = Types.CaseInfoId;
  public type AddCaseInfoRequest = Types.AddCaseInfoRequest;
  public type UpdateCaseInfoRequest = Types.UpdateCaseInfoRequest;

  public func listAll(store : List.List<CaseInfo>) : [CaseInfo] {
    store.toArray();
  };

  public func getById(store : List.List<CaseInfo>, id : CaseInfoId) : ?CaseInfo {
    store.find(func(c : CaseInfo) : Bool { c.id == id });
  };

  public func getByCategory(store : List.List<CaseInfo>, category : Text) : ?CaseInfo {
    store.find(func(c : CaseInfo) : Bool { c.category == category });
  };

  public func add(store : List.List<CaseInfo>, nextId : Nat, req : AddCaseInfoRequest) : CaseInfo {
    let now = Time.now();
    let newEntry : CaseInfo = {
      id = nextId;
      category = req.category;
      definition = req.definition;
      legalSections = req.legalSections;
      solutions = req.solutions;
      steps = req.steps;
      requiredDocs = req.requiredDocs;
      createdAt = now;
      updatedAt = now;
    };
    store.add(newEntry);
    newEntry;
  };

  public func update(store : List.List<CaseInfo>, id : CaseInfoId, req : UpdateCaseInfoRequest) : ?CaseInfo {
    var result : ?CaseInfo = null;
    let now = Time.now();
    store.mapInPlace(func(c : CaseInfo) : CaseInfo {
      if (c.id == id) {
        let updated : CaseInfo = {
          c with
          category = switch (req.category) { case (?v) v; case null c.category };
          definition = switch (req.definition) { case (?v) v; case null c.definition };
          legalSections = switch (req.legalSections) { case (?v) v; case null c.legalSections };
          solutions = switch (req.solutions) { case (?v) v; case null c.solutions };
          steps = switch (req.steps) { case (?v) v; case null c.steps };
          requiredDocs = switch (req.requiredDocs) { case (?v) v; case null c.requiredDocs };
          updatedAt = now;
        };
        result := ?updated;
        updated;
      } else { c };
    });
    result;
  };

  public func remove(store : List.List<CaseInfo>, id : CaseInfoId) : Bool {
    let sizeBefore = store.size();
    let filtered = store.filter(func(c : CaseInfo) : Bool { c.id != id });
    store.clear();
    store.append(filtered);
    store.size() < sizeBefore;
  };
};
