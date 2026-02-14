import Nat "mo:core/Nat";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";



actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  type CardId = Nat;
  type CardPhoto = Storage.ExternalBlob;
  type Tag = Text;

  public type Card = {
    playerName : Text;
    year : Nat;
    set : Text;
    team : Text;
    cardNumber : ?Text;
    condition : ?Text;
    purchasePrice : Float;
    dateAcquired : ?Text;
    soldPrice : ?Float;
    notes : ?Text;
    photo : ?CardPhoto;
    sport : Text;
    tags : [Tag];
    dateSold : ?Text;
  };

  module Card {
    public func compareByYear(card1 : Card, card2 : Card) : Order.Order {
      Text.compare(card1.playerName, card2.playerName);
    };
  };

  public type UserCards = {
    cards : Map.Map<CardId, Card>;
    nextCardId : CardId;
  };

  let userCards = Map.empty<Principal, UserCards>();

  public shared ({ caller }) func addCard(
    playerName : Text,
    year : Nat,
    set : Text,
    team : Text,
    cardNumber : ?Text,
    condition : ?Text,
    purchasePrice : Float,
    dateAcquired : ?Text,
    soldPrice : ?Float,
    notes : ?Text,
    sport : Text,
    tags : [Tag],
    dateSold : ?Text,
  ) : async CardId {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can add cards");
    };

    let card : Card = {
      playerName;
      year;
      set;
      team;
      cardNumber;
      condition;
      purchasePrice;
      dateAcquired;
      soldPrice;
      notes;
      photo = null;
      sport;
      tags;
      dateSold;
    };

    let userCardsPersistent = switch (userCards.get(caller)) {
      case (null) {
        let newUserCards = {
          cards = Map.empty<CardId, Card>();
          nextCardId = 1;
        };
        userCards.add(caller, newUserCards);
        newUserCards;
      };
      case (?userCardsPersistent) { userCardsPersistent };
    };

    let cardId = userCardsPersistent.nextCardId;
    let newCards = userCardsPersistent.cards.clone();
    newCards.add(cardId, card);

    let updatedUserCards = {
      cards = newCards;
      nextCardId = userCardsPersistent.nextCardId + 1;
    };
    userCards.add(caller, updatedUserCards);

    cardId;
  };

  public shared ({ caller }) func updateCard(cardId : CardId, updatedCard : Card) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can update cards");
    };

    switch (userCards.get(caller)) {
      case (null) { Runtime.trap("User has no cards") };
      case (?userCardsPersistent) {
        if (not userCardsPersistent.cards.containsKey(cardId)) {
          Runtime.trap("Card not found");
        };

        let updatedCards = userCardsPersistent.cards.clone();
        updatedCards.add(cardId, updatedCard);

        let updatedUserCards = {
          cards = updatedCards;
          nextCardId = userCardsPersistent.nextCardId;
        };
        userCards.add(caller, updatedUserCards);
      };
    };
  };

  public shared ({ caller }) func deleteCard(cardId : CardId) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can delete cards");
    };

    switch (userCards.get(caller)) {
      case (null) { Runtime.trap("User has no cards") };
      case (?userCardsPersistent) {
        if (not userCardsPersistent.cards.containsKey(cardId)) {
          Runtime.trap("Card not found");
        };

        let updatedCards = userCardsPersistent.cards.clone();
        updatedCards.remove(cardId);

        let updatedUserCards = {
          cards = updatedCards;
          nextCardId = userCardsPersistent.nextCardId;
        };
        userCards.add(caller, updatedUserCards);
      };
    };
  };

  public query ({ caller }) func getCard(cardId : CardId) : async Card {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view cards");
    };

    let callerCardsPersistent = switch (userCards.get(caller)) {
      case (null) { Runtime.trap("User has no cards") };
      case (?userCardsPersistent) { userCardsPersistent };
    };
    switch (callerCardsPersistent.cards.get(cardId)) {
      case (null) { Runtime.trap("Card not found") };
      case (?card) { card };
    };
  };

  public query ({ caller }) func getAllCards() : async [(CardId, Card)] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view cards");
    };

    switch (userCards.get(caller)) {
      case (null) { return [] };
      case (?userCardsPersistent) {
        return userCardsPersistent.cards.toArray().sort(
          func((id1, _), (id2, _)) { Nat.compare(id1, id2) }
        );
      };
    };
  };

  public shared ({ caller }) func addCardPhoto(cardId : CardId, photo : CardPhoto) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can add card photos");
    };

    switch (userCards.get(caller)) {
      case (null) { Runtime.trap("User has no cards") };
      case (?userCardsPersistent) {
        switch (userCardsPersistent.cards.get(cardId)) {
          case (null) { Runtime.trap("Card not found") };
          case (?card) {
            let updatedCard = { card with photo = ?photo };
            let updatedCards = userCardsPersistent.cards.clone();
            updatedCards.add(cardId, updatedCard);

            let updatedUserCards = {
              cards = updatedCards;
              nextCardId = userCardsPersistent.nextCardId;
            };
            userCards.add(caller, updatedUserCards);
          };
        };
      };
    };
  };

  public shared ({ caller }) func removeCardPhoto(cardId : CardId) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can remove card photos");
    };

    switch (userCards.get(caller)) {
      case (null) { Runtime.trap("User has no cards") };
      case (?userCardsPersistent) {
        switch (userCardsPersistent.cards.get(cardId)) {
          case (null) { Runtime.trap("Card not found") };
          case (?card) {
            let updatedCard = { card with photo = null };
            let updatedCards = userCardsPersistent.cards.clone();
            updatedCards.add(cardId, updatedCard);

            let updatedUserCards = {
              cards = updatedCards;
              nextCardId = userCardsPersistent.nextCardId;
            };
            userCards.add(caller, updatedUserCards);
          };
        };
      };
    };
  };

  public shared ({ caller }) func updateCardTags(cardId : CardId, newTags : [Tag]) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can update card tags");
    };

    switch (userCards.get(caller)) {
      case (null) { Runtime.trap("User has no cards") };
      case (?userCardsPersistent) {
        switch (userCardsPersistent.cards.get(cardId)) {
          case (null) { Runtime.trap("Card not found") };
          case (?card) {
            let updatedCard = { card with tags = newTags };
            let updatedCards = userCardsPersistent.cards.clone();
            updatedCards.add(cardId, updatedCard);

            let updatedUserCards = {
              cards = updatedCards;
              nextCardId = userCardsPersistent.nextCardId;
            };
            userCards.add(caller, updatedUserCards);
          };
        };
      };
    };
  };

  public query ({ caller }) func getCardTags(cardId : CardId) : async ?[Tag] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view card tags");
    };

    switch (userCards.get(caller)) {
      case (null) { null };
      case (?userCardsPersistent) {
        switch (userCardsPersistent.cards.get(cardId)) {
          case (null) { null };
          case (?card) { ?card.tags };
        };
      };
    };
  };
};
