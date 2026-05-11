import LawyerCardTypes "../types/lawyer-card";
import List "mo:core/List";
import Time "mo:core/Time";

module {
  public type LawyerCard = LawyerCardTypes.LawyerCard;
  public type LawyerCardInput = LawyerCardTypes.LawyerCardInput;

  public func createOrUpdate(
    cards : List.List<LawyerCard>,
    nextId : Nat,
    lawyerId : Nat,
    input : LawyerCardInput,
  ) : { #ok : LawyerCard; #err : Text } {
    let now = Time.now();
    var found = false;
    var result : { #ok : LawyerCard; #err : Text } = #err "Unexpected";
    cards.mapInPlace(func(c : LawyerCard) : LawyerCard {
      if (c.lawyerId == lawyerId) {
        found := true;
        let updated : LawyerCard = { c with
          profileImageUrl = input.profileImageUrl;
          fullName = input.fullName;
          specialization = input.specialization;
          experience = input.experience;
          barCouncilId = input.barCouncilId;
          contactPhone = input.contactPhone;
          contactEmail = input.contactEmail;
          description = input.description;
          updatedAt = now;
        };
        result := #ok updated;
        updated;
      } else { c };
    });
    if (found) { return result };
    let newCard : LawyerCard = {
      id = nextId;
      lawyerId = lawyerId;
      profileImageUrl = input.profileImageUrl;
      fullName = input.fullName;
      specialization = input.specialization;
      experience = input.experience;
      barCouncilId = input.barCouncilId;
      contactPhone = input.contactPhone;
      contactEmail = input.contactEmail;
      description = input.description;
      createdAt = now;
      updatedAt = now;
    };
    cards.add(newCard);
    #ok newCard;
  };

  public func getByLawyerId(
    cards : List.List<LawyerCard>,
    lawyerId : Nat,
  ) : ?LawyerCard {
    cards.find(func(c : LawyerCard) : Bool { c.lawyerId == lawyerId });
  };

  public func getAll(
    cards : List.List<LawyerCard>,
  ) : [LawyerCard] {
    cards.toArray();
  };

  public func delete(
    cards : List.List<LawyerCard>,
    lawyerId : Nat,
  ) : { #ok : (); #err : Text } {
    let sizeBefore = cards.size();
    let kept = cards.filter(func(c : LawyerCard) : Bool { c.lawyerId != lawyerId });
    cards.clear();
    cards.append(kept);
    if (cards.size() < sizeBefore) { #ok () } else { #err "Lawyer card not found" };
  };
};
