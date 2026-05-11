import Types "../types/helplines-and-case-links";
import List "mo:core/List";

module {

  // Safe ID generator: max existing ID + 1
  func nextId<T>(list : List.List<T>, getId : T -> Nat) : Nat {
    var maxId : Nat = 0;
    list.forEach(func(item : T) {
      let id = getId(item);
      if (id > maxId) { maxId := id };
    });
    maxId + 1;
  };

  // --- Helpline operations ---

  public func addHelpline(
    helplines : List.List<Types.Helpline>,
    payload : Types.AddHelplinePayload
  ) : Types.Helpline {
    let helpline : Types.Helpline = {
      id = nextId<Types.Helpline>(helplines, func(h) = h.id);
      name = payload.name;
      phoneNumber = payload.phoneNumber;
      category = payload.category;
      status = payload.status;
    };
    helplines.add(helpline);
    helpline;
  };

  public func updateHelpline(
    helplines : List.List<Types.Helpline>,
    payload : Types.UpdateHelplinePayload
  ) : Bool {
    var found = false;
    helplines.mapInPlace(func(h : Types.Helpline) : Types.Helpline {
      if (h.id == payload.id) {
        found := true;
        { h with
          name = payload.name;
          phoneNumber = payload.phoneNumber;
          category = payload.category;
          status = payload.status;
        };
      } else { h };
    });
    found;
  };

  public func deleteHelpline(
    helplines : List.List<Types.Helpline>,
    id : Types.HelplineId
  ) : Bool {
    let sizeBefore = helplines.size();
    let kept = helplines.filter(func(h : Types.Helpline) : Bool { h.id != id });
    helplines.clear();
    helplines.append(kept);
    helplines.size() < sizeBefore;
  };

  public func getAllHelplines(
    helplines : List.List<Types.Helpline>
  ) : [Types.Helpline] {
    helplines.toArray();
  };

  public func getActiveHelplines(
    helplines : List.List<Types.Helpline>
  ) : [Types.Helpline] {
    helplines.filter(func(h : Types.Helpline) : Bool { h.status == "Active" }).toArray();
  };

  // --- CaseFilingLink operations ---

  public func addCaseFilingLink(
    links : List.List<Types.CaseFilingLink>,
    payload : Types.AddCaseFilingLinkPayload
  ) : Types.CaseFilingLink {
    let link : Types.CaseFilingLink = {
      id = nextId<Types.CaseFilingLink>(links, func(l) = l.id);
      caseType = payload.caseType;
      title = payload.title;
      url = payload.url;
      description = payload.description;
    };
    links.add(link);
    link;
  };

  public func updateCaseFilingLink(
    links : List.List<Types.CaseFilingLink>,
    payload : Types.UpdateCaseFilingLinkPayload
  ) : Bool {
    var found = false;
    links.mapInPlace(func(l : Types.CaseFilingLink) : Types.CaseFilingLink {
      if (l.id == payload.id) {
        found := true;
        { l with
          caseType = payload.caseType;
          title = payload.title;
          url = payload.url;
          description = payload.description;
        };
      } else { l };
    });
    found;
  };

  public func deleteCaseFilingLink(
    links : List.List<Types.CaseFilingLink>,
    id : Types.CaseFilingLinkId
  ) : Bool {
    let sizeBefore = links.size();
    let kept = links.filter(func(l : Types.CaseFilingLink) : Bool { l.id != id });
    links.clear();
    links.append(kept);
    links.size() < sizeBefore;
  };

  public func getAllCaseFilingLinks(
    links : List.List<Types.CaseFilingLink>
  ) : [Types.CaseFilingLink] {
    links.toArray();
  };
};
