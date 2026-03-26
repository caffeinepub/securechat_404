import Text "mo:core/Text";
import Order "mo:core/Order";
import Nat "mo:core/Nat";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  module ConversationId {
    public func compare(convo1 : ConversationId, convo2 : ConversationId) : Order.Order {
      let res = Principal.compare(convo1.user1, convo2.user1);
      if (res != #equal) { return res };
      Principal.compare(convo1.user2, convo2.user2);
    };

    public func fromPrincipals(principal1 : Principal, principal2 : Principal) : ConversationId {
      if (Principal.compare(principal1, principal2) == #greater) {
        {
          user1 = principal2;
          user2 = principal1;
        };
      } else {
        {
          user1 = principal1;
          user2 = principal2;
        };
      };
    };

    public func fromText(user1 : Text, user2 : Text) : ConversationId {
      let principal1 = Principal.fromText(user1);
      let principal2 = Principal.fromText(user2);
      fromPrincipals(principal1, principal2);
    };

    public func isParticipant(convo : ConversationId, user : Principal) : Bool {
      Principal.equal(convo.user1, user) or Principal.equal(convo.user2, user);
    };
  };

  module Message {
    public func compare(msg1 : Message, msg2 : Message) : Order.Order {
      Nat.compare(msg1.id, msg2.id);
    };
  };

  type Profile = {
    displayName : Text;
  };

  type ConversationId = {
    user1 : Principal;
    user2 : Principal;
  };

  type Message = {
    id : Nat;
    sender : Principal;
    timestamp : Time.Time;
    content : ?Text;
    media : ?Storage.ExternalBlob;
    isMediaLocked : Bool;
    mediaPinHash : ?Text;
  };

  type MessageInput = {
    recipient : Principal;
    content : ?Text;
    media : ?Storage.ExternalBlob;
    isMediaLocked : Bool;
    mediaPinHash : ?Text;
  };

  module MessageInput {
    public func isValidMediaLocked(message : ?MessageInput) : Bool {
      switch (message) {
        case (null) { true };
        case (?input) {
          let isLocked = input.isMediaLocked;
          let hasPinHash = input.mediaPinHash != null;
          let hasMedia = input.media != null;

          if (isLocked or hasPinHash) {
            hasMedia;
          } else {
            input.content != null;
          };
        };
      };
    };
  };
  // State
  let profiles = Map.empty<Principal, Profile>();
  let conversations = Map.empty<ConversationId, Map.Map<Nat, Message>>();

  let mediaPinHashes = Map.empty<Text, Text>();
  let messageToConversation = Map.empty<Nat, ConversationId>();

  var messageCounter = 0;

  // Authentication system with role-based access control
  let accessControlState = AccessControl.initState();

  include MixinAuthorization(accessControlState);
  include MixinStorage();

  // Helper function to check if user is registered
  func isRegistered(user : Principal) : Bool {
    profiles.get(user) != null;
  };

  // Public queries and shared functions
  public query ({ caller }) func getAllUsers() : async [Profile] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view the user directory");
    };
    profiles.entries().filter(func((principal, _)) { not Principal.equal(principal, caller) }).map(func((_, profile)) { profile }).toArray();
  };

  public query ({ caller }) func getDisplayName(user : Principal) : async ?Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view display names");
    };
    switch (profiles.get(user)) {
      case (?profile) { ?profile.displayName };
      case (null) { null };
    };
  };

  public query ({ caller }) func getMembers() : async [Principal] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view members");
    };
    profiles.keys().toArray();
  };

  public query ({ caller }) func getMediaPinhash(messageId : Nat) : async ?Text {
    // Verify caller is a participant in the conversation containing this message
    switch (messageToConversation.get(messageId)) {
      case (null) { Runtime.trap("Message does not exist") };
      case (?convoId) {
        if (not ConversationId.isParticipant(convoId, caller)) {
          Runtime.trap("Unauthorized: You are not a participant in this conversation");
        };
        mediaPinHashes.get(messageId.toText());
      };
    };
  };

  public query ({ caller }) func getConversationId(user1 : Text, user2 : Text) : async ConversationId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get conversation IDs");
    };
    ConversationId.fromText(user1, user2);
  };

  public query ({ caller }) func getMessages(other : Principal) : async [Message] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view messages");
    };
    let conversationId = ConversationId.fromPrincipals(caller, other);
    switch (conversations.get(conversationId)) {
      case (null) { [] };
      case (?messages) { messages.values().toArray().sort() };
    };
  };

  public query ({ caller }) func getMessage(convoId : ConversationId, messageId : Nat) : async Message {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view messages");
    };
    // Verify caller is a participant in this conversation
    if (not ConversationId.isParticipant(convoId, caller)) {
      Runtime.trap("Unauthorized: You are not a participant in this conversation");
    };
    switch (conversations.get(convoId)) {
      case (null) { Runtime.trap("Conversation does not exist.") };
      case (?conversation) {
        switch (conversation.get(messageId)) {
          case (null) { Runtime.trap("Message does not exist.") };
          case (?message) { message };
        };
      };
    };
  };

  public query ({ caller }) func verifyMediaPin(messageId : Nat, pin : Text) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can verify media PINs");
    };
    // Verify caller is a participant in the conversation containing this message
    switch (messageToConversation.get(messageId)) {
      case (null) { Runtime.trap("Message does not exist") };
      case (?convoId) {
        if (not ConversationId.isParticipant(convoId, caller)) {
          Runtime.trap("Unauthorized: You are not a participant in this conversation");
        };
        switch (mediaPinHashes.get(messageId.toText())) {
          case (null) { Runtime.trap("This message has no media lock.") };
          case (?hash) { hash == pin };
        };
      };
    };
  };

  public query ({ caller }) func isDisplayNameTaken(displayName : Text) : async Bool {
    profiles.values().any(func(profile) { displayName == profile.displayName });
  };

  public shared ({ caller }) func register(displayName : Text) : async () {
    if (displayName == "") { Runtime.trap("Display name cannot be empty") };
    if (not Text.equal(displayName, "admin") and Text.equal(displayName, "default")) {
      Runtime.trap("Display name cannot be 'admin' or 'default'");
    };

    if (await isDisplayNameTaken(displayName)) {
      Runtime.trap("Display name is already taken");
    };

    let profile : Profile = { displayName };
    profiles.add(caller, profile);
  };

  public shared ({ caller }) func sendMessage(input : MessageInput) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can send messages");
    };

    let id = messageCounter;
    messageCounter += 1;

    if (input.media == null and input.content == null) {
      Runtime.trap("Message must have either media or content");
    };

    if (input.media != null and input.content != null) {
      Runtime.trap("Message cannot have both media and content");
    };

    let newMessage : Message = {
      id;
      sender = caller;
      timestamp = Time.now();
      content = input.content;
      media = input.media;
      isMediaLocked = input.isMediaLocked;
      mediaPinHash = input.mediaPinHash;
    };

    // create conversation id
    let conversationId = ConversationId.fromPrincipals(caller, input.recipient);

    // update conversation map
    let conversation = switch (conversations.get(conversationId)) {
      case (?existing) { existing };
      case (null) { Map.empty<Nat, Message>() };
    };
    conversation.add(id, newMessage);

    // update conversations
    conversations.add(conversationId, conversation);

    // track message to conversation mapping
    messageToConversation.add(id, conversationId);

    // track media pin if present
    switch (input.mediaPinHash) {
      case (?pinHash) {
        mediaPinHashes.add(id.toText(), pinHash);
      };
      case (null) { () };
    };
  };

  // Required profile management functions for frontend
  public query ({ caller }) func getCallerUserProfile() : async ?Profile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    profiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?Profile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    if (not Principal.equal(caller, user) and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile unless you are an admin");
    };
    profiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : Profile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    profiles.add(caller, profile);
  };
};
