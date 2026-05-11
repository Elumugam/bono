import ChatbotTypes "../types/chatbot";
import CommonTypes "../types/common";
import CaseInfoTypes "../types/case-info";
import LawyerTypes "../types/lawyers";
import HelplineTypes "../types/helplines-and-case-links";
import List "mo:core/List";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Int "mo:core/Int";
import Text "mo:core/Text";

module {
  public type ChatbotMessage = ChatbotTypes.ChatbotMessage;
  public type ChatbotRequest = ChatbotTypes.ChatbotRequest;
  public type ChatbotResponse = ChatbotTypes.ChatbotResponse;
  public type MessageType = ChatbotTypes.MessageType;
  public type DetectedLanguage = ChatbotTypes.DetectedLanguage;
  public type CaseComment = ChatbotTypes.CaseComment;
  public type CaseCategory = CommonTypes.CaseCategory;
  public type EscalationRateEntry = ChatbotTypes.EscalationRateEntry;
  public type ChatRateEntry = ChatbotTypes.ChatRateEntry;
  public type CaseInfo = CaseInfoTypes.CaseInfo;
  public type LawyerPublic = LawyerTypes.LawyerPublic;
  public type Helpline = HelplineTypes.Helpline;
  public type ActionButton = ChatbotTypes.ActionButton;

  // ── Input sanitization ────────────────────────────────────────────

  // Strip common HTML tags and script injection patterns from user input
  public func sanitizeMessage(msg : Text) : Text {
    // Replace angle brackets to defuse HTML/script injection
    let step1 = msg.replace(#text "<", " ");
    let step2 = step1.replace(#text ">", " ");
    let step3 = step2.replace(#text "script", "");
    let step4 = step3.replace(#text "javascript:", "");
    step4;
  };

  // Valid wizard step values
  public func isValidWizardStep(step : Text) : Bool {
    step == "greeting" or step == "intent_detection" or
    step == "name" or step == "phone" or step == "email" or
    step == "address" or step == "case_title" or step == "description" or
    step == "case_type" or step == "mode" or step == "confirm" or
    step == "complete" or
    // legacy steps kept for compatibility
    step == "issue" or step == "location" or step == "caseType"
  };

  // ── Language detection ────────────────────────────────────────────

  // Detect language from message: Tamil Unicode range U+0B80–U+0BFF
  // Fallback: if >= 20% of chars are Tamil code points, treat as Tamil
  public func detectLanguage(msg : Text) : DetectedLanguage {
    var tamilCount = 0;
    var totalCount = 0;
    for (c in msg.toIter()) {
      let code = c.toNat32().toNat();
      totalCount += 1;
      if (code >= 0x0B80 and code <= 0x0BFF) { tamilCount += 1 };
    };
    if (tamilCount > 0 and totalCount > 0) {
      // If at least one Tamil char and >= 20% Tamil → Tamil
      if (tamilCount * 5 >= totalCount) { #Tamil } else { #English }
    } else { #English };
  };

  // Helper: is language Tamil?
  func isTamil(lang : DetectedLanguage) : Bool {
    switch (lang) { case (#Tamil) { true }; case (#English) { false } };
  };

  // ── Category detection ────────────────────────────────────────────

  func detectCategory(msg : Text) : ?CaseCategory {
    let lower = msg.toLower();
    // Property / Civil — check property before civil since it's more specific
    if (
      lower.contains(#text "property") or lower.contains(#text "land") or
      lower.contains(#text "land dispute") or lower.contains(#text "land grab") or
      lower.contains(#text "registration") or lower.contains(#text "deed") or
      lower.contains(#text "survey") or lower.contains(#text "encroachment") or
      lower.contains(#text "landlord") or lower.contains(#text "tenant") or
      lower.contains(#text "rent") or lower.contains(#text "eviction") or
      lower.contains(#text "title deed") or lower.contains(#text "sale deed") or
      lower.contains(#text "mutation") or lower.contains(#text "boundary") or
      lower.contains(#text "boundary issue") or lower.contains(#text "illegal possession") or
      lower.contains(#text "property theft") or lower.contains(#text "property fraud") or
      lower.contains(#text "patta") or lower.contains(#text "chitta") or
      lower.contains(#text "encumbrance") or lower.contains(#text "real estate") or
      lower.contains(#text "builder fraud") or lower.contains(#text "flat") or
      lower.contains(#text "apartment dispute") or lower.contains(#text "plot") or
      lower.contains(#text "சொத்து") or lower.contains(#text "நிலம்") or
      lower.contains(#text "வீடு") or lower.contains(#text "வாடகை") or
      lower.contains(#text "வாடகை தகராறு") or lower.contains(#text "நில தகராறு")
    ) { return ?#PropertyDispute };
    // Criminal — check before civil to catch stronger signals first
    if (
      lower.contains(#text "criminal") or lower.contains(#text "fir") or
      lower.contains(#text "first information report") or
      lower.contains(#text "arrest") or lower.contains(#text "police") or
      lower.contains(#text "bail") or lower.contains(#text "anticipatory bail") or
      lower.contains(#text "crime") or
      lower.contains(#text "murder") or lower.contains(#text "homicide") or
      lower.contains(#text "robbery") or lower.contains(#text "dacoity") or
      lower.contains(#text "assault") or lower.contains(#text "battery") or
      lower.contains(#text "drug") or lower.contains(#text "narcotics") or
      lower.contains(#text "theft") or lower.contains(#text "stolen") or
      lower.contains(#text "ipc") or lower.contains(#text "bns") or
      lower.contains(#text "imprisonment") or lower.contains(#text "offence") or
      lower.contains(#text "offense") or lower.contains(#text "rape") or
      lower.contains(#text "kidnap") or lower.contains(#text "extortion") or
      lower.contains(#text "blackmail") or lower.contains(#text "cheating") or
      lower.contains(#text "forgery") or lower.contains(#text "section 302") or
      lower.contains(#text "section 420") or lower.contains(#text "section 379") or
      lower.contains(#text "cognizable") or lower.contains(#text "non-cognizable") or
      lower.contains(#text "குற்றம்") or lower.contains(#text "போலீஸ்") or
      lower.contains(#text "கொலை") or lower.contains(#text "கொள்ளை") or
      lower.contains(#text "தாக்குதல்") or lower.contains(#text "போதை") or
      lower.contains(#text "கைது") or lower.contains(#text "ஜாமீன்") or
      lower.contains(#text "திருட்டு")
    ) { return ?#Criminal };
    // Family
    if (
      lower.contains(#text "divorce") or lower.contains(#text "custody") or
      lower.contains(#text "child custody") or lower.contains(#text "matrimony") or
      lower.contains(#text "marriage") or lower.contains(#text "marital dispute") or
      lower.contains(#text "alimony") or lower.contains(#text "separation") or
      lower.contains(#text "judicial separation") or
      lower.contains(#text "domestic violence") or lower.contains(#text "maintenance") or
      lower.contains(#text "adoption") or lower.contains(#text "guardianship") or
      lower.contains(#text "inheritance") or lower.contains(#text "succession") or
      lower.contains(#text "dowry") or lower.contains(#text "matrimonial") or
      lower.contains(#text "mutual consent") or lower.contains(#text "wife") or
      lower.contains(#text "husband abuse") or lower.contains(#text "domestic abuse") or
      lower.contains(#text "விவாகரத்து") or lower.contains(#text "குழந்தை பராமரிப்பு") or
      lower.contains(#text "குழந்தை காவல்") or lower.contains(#text "ஜீவனாம்சம்") or
      lower.contains(#text "குடும்ப வன்முறை") or lower.contains(#text "திருமணம்")
    ) { return ?#Family };
    // Cyber crime — check before generic consumer to catch online fraud here
    if (
      lower.contains(#text "cyber") or lower.contains(#text "cybercrime") or
      lower.contains(#text "cyber crime") or lower.contains(#text "online fraud") or
      lower.contains(#text "internet fraud") or lower.contains(#text "online scam") or
      lower.contains(#text "hack") or lower.contains(#text "hacker") or
      lower.contains(#text "hacking") or lower.contains(#text "scam") or
      lower.contains(#text "phishing") or lower.contains(#text "digital harassment") or
      lower.contains(#text "identity theft") or lower.contains(#text "cyberbullying") or
      lower.contains(#text "cyber bullying") or lower.contains(#text "bank fraud") or
      lower.contains(#text "upi fraud") or lower.contains(#text "otp fraud") or
      lower.contains(#text "email scam") or lower.contains(#text "social media fraud") or
      lower.contains(#text "romance scam") or lower.contains(#text "sextortion") or
      lower.contains(#text "cyberstalking") or lower.contains(#text "cyber stalking") or
      lower.contains(#text "data breach") or lower.contains(#text "account hacked") or
      lower.contains(#text "password stolen") or lower.contains(#text "internet crime") or
      lower.contains(#text "it act") or lower.contains(#text "section 66") or
      lower.contains(#text "இணைய மோசடி") or lower.contains(#text "ஆன்லைன் மோசடி") or
      lower.contains(#text "சைபர்") or lower.contains(#text "இணைய குற்றம்") or
      lower.contains(#text "ஹேக்கிங்") or lower.contains(#text "ஃபிஷிங்")
    ) { return ?#CyberCrime };
    // Consumer complaint
    if (
      lower.contains(#text "consumer") or lower.contains(#text "defective") or
      lower.contains(#text "defective product") or lower.contains(#text "refund") or
      lower.contains(#text "product complaint") or lower.contains(#text "fake product") or
      lower.contains(#text "counterfeit") or lower.contains(#text "warranty") or
      lower.contains(#text "guarantee") or lower.contains(#text "overcharging") or
      lower.contains(#text "overcharged") or lower.contains(#text "unfair trade") or
      lower.contains(#text "misleading advertisement") or lower.contains(#text "false advertisement") or
      lower.contains(#text "service deficiency") or lower.contains(#text "online shopping") or
      lower.contains(#text "ecommerce") or lower.contains(#text "e-commerce") or
      lower.contains(#text "amazon complaint") or lower.contains(#text "flipkart complaint") or
      lower.contains(#text "ncdrc") or lower.contains(#text "consumer court") or
      lower.contains(#text "consumer commission") or lower.contains(#text "consumer rights") or
      lower.contains(#text "edaakhil") or lower.contains(#text "product returned") or
      lower.contains(#text "insurance claim") or lower.contains(#text "hospital negligence") or
      lower.contains(#text "medical negligence") or lower.contains(#text "service complaint") or
      lower.contains(#text "நுகர்வோர்") or lower.contains(#text "போலி பொருள்") or
      lower.contains(#text "குறைபாடான பொருள்") or lower.contains(#text "பணம் திரும்ப")
    ) { return ?#ConsumerComplaint };
    // Employment
    if (
      lower.contains(#text "employment") or lower.contains(#text "labour") or
      lower.contains(#text "labor") or lower.contains(#text "salary") or
      lower.contains(#text "unpaid salary") or lower.contains(#text "unpaid wages") or
      lower.contains(#text "workplace") or lower.contains(#text "fired") or
      lower.contains(#text "wrongful termination") or lower.contains(#text "unlawful termination") or
      lower.contains(#text "dismissal") or lower.contains(#text "termination") or
      lower.contains(#text "retrenchment") or lower.contains(#text "layoff") or
      lower.contains(#text "posh") or lower.contains(#text "sexual harassment at work") or
      lower.contains(#text "workplace harassment") or lower.contains(#text "provident fund") or
      lower.contains(#text "pf dispute") or lower.contains(#text "gratuity") or
      lower.contains(#text "maternity leave") or lower.contains(#text "overtime pay") or
      lower.contains(#text "minimum wages") or lower.contains(#text "labour commissioner") or
      lower.contains(#text "industrial dispute") or lower.contains(#text "trade union") or
      lower.contains(#text "வேலை") or lower.contains(#text "சம்பளம்") or
      lower.contains(#text "பணிநீக்கம்") or lower.contains(#text "வேலை நீக்கம்") or
      lower.contains(#text "நிலுவை சம்பளம்")
    ) { return ?#EmploymentIssue };
    // Traffic
    if (
      lower.contains(#text "traffic") or lower.contains(#text "challan") or
      lower.contains(#text "e-challan") or lower.contains(#text "driving") or
      lower.contains(#text "driving licence") or lower.contains(#text "vehicle fine") or
      lower.contains(#text "motor vehicle") or lower.contains(#text "rto") or
      lower.contains(#text "licence suspended") or lower.contains(#text "licence revoked") or
      lower.contains(#text "road accident") or lower.contains(#text "accident claim") or
      lower.contains(#text "hit and run") or lower.contains(#text "drunk driving") or
      lower.contains(#text "போக்குவரத்து") or lower.contains(#text "சலான்") or
      lower.contains(#text "விபத்து") or lower.contains(#text "வாகன") or
      lower.contains(#text "உரிமம் இடைநிறுத்தம்") or lower.contains(#text "சாலை விபத்து")
    ) { return ?#TrafficViolation };
    // Civil
    if (
      lower.contains(#text "civil") or lower.contains(#text "contract") or
      lower.contains(#text "breach of contract") or lower.contains(#text "agreement") or
      lower.contains(#text "rights") or lower.contains(#text "injunction") or
      lower.contains(#text "civil suit") or lower.contains(#text "declaration") or
      lower.contains(#text "damages") or lower.contains(#text "compensation claim") or
      lower.contains(#text "ஒப்பந்தம்") or lower.contains(#text "சட்ட உதவி") or
      lower.contains(#text "சட்ட ஆலோசனை")
    ) { return ?#Civil };
    null;
  };

  // ── Wizard trigger detection ─────────────────────────────────────

  public func isWizardTrigger(msg : Text) : Bool {
    let lower = msg.toLower();
    lower.contains(#text "file a case") or lower.contains(#text "file case") or
    lower.contains(#text "submit case") or lower.contains(#text "வழக்கு தாக்கல்") or
    lower.contains(#text "வழக்கு பதிவு") or lower.contains(#text "help me file") or
    lower.contains(#text "i need to file") or lower.contains(#text "i want to file")
  };

  // ── Escalation trigger detection ────────────────────────────────

  public func isEscalationTrigger(msg : Text) : Bool {
    let lower = msg.toLower();
    lower.contains(#text "escalate") or lower.contains(#text "talk to admin") or
    lower.contains(#text "admin உதவி") or lower.contains(#text "நிர்வாகி") or
    lower.contains(#text "need help") or lower.contains(#text "urgent")
  };

  // ── Disclaimer constants ─────────────────────────────────────────

  let disclaimerEn = "This is general legal information, not professional legal advice. Consult a qualified lawyer for your specific case.";
  let disclaimerTa = "இது பொதுவான சட்ட தகவல் மட்டுமே, தொழில்முறை சட்ட ஆலோசனை அல்ல. உங்கள் குறிப்பிட்ட வழக்கிற்கு தகுதி வாய்ந்த வழக்கறிஞரை அணுகவும்.";

  // ── Follow-up question when query is vague ───────────────────────

  func vagueCategoryResponseEn() : ChatbotResponse {
    {
      message = "I understand you have a legal concern. Could you tell me more about your situation? For example, is this related to a:\n\n" #
        "1. **Criminal** matter (FIR, arrest, bail, theft, assault, murder)\n" #
        "2. **Family** dispute (divorce, custody, maintenance, domestic violence, alimony)\n" #
        "3. **Property** issue (land dispute, boundary, title deed, landlord/tenant, encroachment)\n" #
        "4. **Cybercrime** (online fraud, hacking, internet scam, identity theft, UPI fraud)\n" #
        "5. **Consumer** complaint (defective product, refund, unfair trade, overcharging)\n" #
        "6. **Civil** matter (contracts, rights, civil disputes, compensation)\n" #
        "7. **Employment** issue (wrongful termination, unpaid wages, workplace harassment)\n" #
        "8. **Traffic** violation (challan, accident, licence suspension)\n\n" #
        "Please describe your issue in more detail and I will provide specific guidance, applicable laws, and suggested next steps.";
      messageType = #followUp;
      disclaimer = ?disclaimerEn;
      followUpQuestions = [
        "Criminal case",
        "Family case",
        "Property dispute",
        "Cyber crime",
        "Consumer complaint",
        "Civil case",
        "Employment issue",
        "Traffic violation",
      ];
      wizardStep = null;
      detectedLanguage = #English;
      suggestedActions = [];
      detectedCategory = null;
    };
  };

  func vagueCategoryResponseTa() : ChatbotResponse {
    {
      message = "உங்களுக்கு ஒரு சட்ட கவலை இருப்பதாக புரிகிறது. இன்னும் விவரங்கள் தரமுடியுமா?\n\n" #
        "எடுத்துக்காட்டாக, இது தொடர்புடையதா:\n\n" #
        "1. **கிரிமினல்** விஷயம் (FIR, கைது, ஜாமீன், திருட்டு, தாக்குதல்)\n" #
        "2. **குடும்ப** தகராறு (விவாகரத்து, பராமரிப்பு, ஜீவனாம்சம்)\n" #
        "3. **சொத்து** சிக்கல் (நிலம், ஆக்கிரமிப்பு, பட்டயம்)\n" #
        "4. **இணைய குற்றம்** (ஆன்லைன் மோசடி, ஹேக்கிங்)\n" #
        "5. **நுகர்வோர்** புகார் (குறைபாடான பொருள், பணம் திருப்பிவிடல்)\n" #
        "6. **சிவில்** விஷயம் (ஒப்பந்தங்கள், உரிமைகள்)\n" #
        "7. **வேலை** சிக்கல் (பணிநீக்கம், நிலுவை சம்பளம்)\n" #
        "8. **போக்குவரத்து** மீறல் (சலான், விபத்து)\n\n" #
        "அப்போது சரியான தகவல் மற்றும் அடுத்த படிகளை வழிகாட்ட முடியும்.";
      messageType = #followUp;
      disclaimer = ?disclaimerTa;
      followUpQuestions = [
        "கிரிமினல் வழக்கு",
        "குடும்ப வழக்கு",
        "சொத்து தகராறு",
        "இணைய குற்றம்",
        "நுகர்வோர் புகார்",
        "சிவில் வழக்கு",
        "வேலை சிக்கல்",
        "போக்குவரத்து மீறல்",
      ];
      wizardStep = null;
      detectedLanguage = #Tamil;
      suggestedActions = [];
      detectedCategory = null;
    };
  };

  // ── Suggested action buttons per category ────────────────────────

  func suggestedActionsForCategory(cat : CaseCategory) : [ActionButton] {
    switch (cat) {
      case (#Criminal) {
        [
          { actionType = #fileCaseButton; buttonLabel = "File Criminal Case" },
          { actionType = #viewLawyersButton; buttonLabel = "Find Criminal Lawyer" },
          { actionType = #contactHelplineButton; buttonLabel = "Call Police: 100" },
        ];
      };
      case (#Family) {
        [
          { actionType = #fileCaseButton; buttonLabel = "File Family Case" },
          { actionType = #viewLawyersButton; buttonLabel = "Find Family Lawyer" },
          { actionType = #contactHelplineButton; buttonLabel = "Women Helpline: 181" },
        ];
      };
      case (#CyberCrime) {
        [
          { actionType = #fileCaseButton; buttonLabel = "File Cybercrime Case" },
          { actionType = #viewLawyersButton; buttonLabel = "Find Cyber Lawyer" },
          { actionType = #contactHelplineButton; buttonLabel = "Cyber Crime Helpline: 1930" },
        ];
      };
      case (#PropertyDispute) {
        [
          { actionType = #fileCaseButton; buttonLabel = "File Property Case" },
          { actionType = #viewLawyersButton; buttonLabel = "Find Property Lawyer" },
          { actionType = #contactHelplineButton; buttonLabel = "Legal Aid: 1516" },
        ];
      };
      case (#ConsumerComplaint) {
        [
          { actionType = #fileCaseButton; buttonLabel = "File Consumer Complaint" },
          { actionType = #viewLawyersButton; buttonLabel = "Find Consumer Lawyer" },
          { actionType = #contactHelplineButton; buttonLabel = "National Consumer Helpline: 1800-11-4000" },
        ];
      };
      case (#EmploymentIssue) {
        [
          { actionType = #fileCaseButton; buttonLabel = "File Employment Case" },
          { actionType = #viewLawyersButton; buttonLabel = "Find Employment Lawyer" },
          { actionType = #contactHelplineButton; buttonLabel = "Legal Aid: 1516" },
        ];
      };
      case (#TrafficViolation) {
        [
          { actionType = #fileCaseButton; buttonLabel = "File Traffic Case" },
          { actionType = #viewLawyersButton; buttonLabel = "Find Lawyer" },
          { actionType = #contactHelplineButton; buttonLabel = "Police: 100" },
        ];
      };
      case (#Civil) {
        [
          { actionType = #fileCaseButton; buttonLabel = "File Civil Case" },
          { actionType = #viewLawyersButton; buttonLabel = "Find Civil Lawyer" },
          { actionType = #contactHelplineButton; buttonLabel = "Legal Aid: 1516" },
        ];
      };
      case (#Other) {
        [
          { actionType = #fileCaseButton; buttonLabel = "File a Case" },
          { actionType = #viewLawyersButton; buttonLabel = "View Lawyers" },
          { actionType = #contactHelplineButton; buttonLabel = "Contact Helpline" },
        ];
      };
    };
  };

  // ── Guidance responses ───────────────────────────────────────────

  func guidanceEn(cat : CaseCategory) : (Text, [Text]) {
    switch (cat) {
      case (#Civil) {
        let msg = "**Civil Case Guidance**\n\n" #
          "Civil cases cover property rights, contracts, and civil disputes.\n\n" #
          "**Steps to follow:**\n" #
          "1. Gather all relevant documents (contracts, agreements, correspondence)\n" #
          "2. Attempt an out-of-court settlement with the opposing party\n" #
          "3. File a plaint in the appropriate Civil Court\n" #
          "4. Pay the court fee based on the value of the claim\n" #
          "5. Serve summons to the defendant through the court\n" #
          "6. Attend hearings and present evidence\n\n" #
          "**Your rights:**\n" #
          "• Right to legal representation\n" #
          "• Right to appeal to higher courts\n" #
          "• Right to claim damages and costs";
        (msg, [
          "What documents do I need for a civil case?",
          "How long does a civil case take in court?",
          "Can I settle a civil dispute out of court?",
        ]);
      };
      case (#Criminal) {
        let msg = "**Criminal Law Guidance**\n\n" #
          "Criminal law deals with offences against individuals or the state, prosecuted under the Indian Penal Code (IPC) / Bharatiya Nyaya Sanhita (BNS).\n\n" #
          "**Key IPC Sections:**\n" #
          "• Section 302 — Murder (punishment: death or life imprisonment)\n" #
          "• Section 304 — Culpable homicide not amounting to murder\n" #
          "• Section 307 — Attempt to murder\n" #
          "• Section 323 — Voluntarily causing hurt (assault)\n" #
          "• Section 379 — Theft (punishment: up to 3 years)\n" #
          "• Section 420 — Cheating and dishonestly inducing delivery of property\n\n" #
          "**Steps to file an FIR:**\n" #
          "1. Visit the nearest police station and report the offence\n" #
          "2. Request the FIR to be registered — this is mandatory for cognizable offences\n" #
          "3. If police refuse, file a complaint before the Judicial Magistrate (Sec 156(3) CrPC)\n" #
          "4. Obtain your FIR copy (you are legally entitled to one free copy)\n" #
          "5. Contact a criminal lawyer immediately after filing\n\n" #
          "**Bail procedure:**\n" #
          "• For bailable offences — apply for bail at the police station itself\n" #
          "• For non-bailable offences — apply in the Magistrate's Court or Sessions Court\n" #
          "• Anticipatory bail can be applied before arrest under Section 438 CrPC\n\n" #
          "**Your rights if arrested:**\n" #
          "• Right to know the grounds of arrest\n" #
          "• Right to legal counsel (Article 22, Constitution of India)\n" #
          "• Right to inform a family member\n" #
          "• Right to be produced before a magistrate within 24 hours";
        (msg, [
          "How do I file an FIR if police refuse to register?",
          "What are my rights if I am arrested?",
          "How do I apply for anticipatory bail?",
        ]);
      };
      case (#Family) {
        let msg = "**Family Law Guidance**\n\n" #
          "Family law governs personal relationships — marriage, divorce, custody, maintenance, domestic violence, and adoption.\n\n" #
          "**Applicable Laws:**\n" #
          "• Hindu Marriage Act, 1955 — divorce, maintenance, annulment for Hindus\n" #
          "• Special Marriage Act, 1954 — civil/inter-religion marriages\n" #
          "• Protection of Women from Domestic Violence Act (PWDVA), 2005\n" #
          "• Code of Criminal Procedure Section 125 — maintenance for wife, children, parents\n" #
          "• Guardian and Wards Act, 1890 — guardianship and custody\n\n" #
          "**Grounds for Divorce (Hindu Marriage Act):**\n" #
          "• Adultery, cruelty, desertion (2+ years), conversion to another religion\n" #
          "• Mental disorder, venereal disease, renunciation of world, presumption of death\n" #
          "• Mutual consent divorce (Section 13B) — fastest route, 6-month waiting period\n\n" #
          "**Maintenance rights:**\n" #
          "• Wife can claim interim maintenance during pending divorce proceedings\n" #
          "• Children are entitled to maintenance until they are financially independent\n" #
          "• Can be claimed under Section 125 CrPC in a Magistrate's Court\n\n" #
          "**Domestic Violence Protection:**\n" #
          "• File a Domestic Incident Report (DIR) with a Protection Officer\n" #
          "• Court can issue Protection Orders, Residence Orders, and Monetary Relief\n" #
          "• Helpline: Women Helpline 181, National Commission for Women 7827170170\n\n" #
          "**Custody process:**\n" #
          "• Courts prioritise the best interests of the child\n" #
          "• Both parents may be granted joint custody or visitation rights\n" #
          "• Child's wishes considered if child is above 9 years";
        (msg, [
          "What is the fastest way to get a divorce in India?",
          "How is child custody decided — what factors does the court consider?",
          "Can I get immediate protection if I am facing domestic violence?",
        ]);
      };
      case (#PropertyDispute) {
        let msg = "**Property Law Guidance**\n\n" #
          "Property law governs ownership, transfer, registration, and disputes related to land and buildings in India.\n\n" #
          "**Applicable Laws:**\n" #
          "• Transfer of Property Act, 1882 — sale, mortgage, lease, gift, exchange\n" #
          "• Registration Act, 1908 — mandatory registration for immovable property above ₹100\n" #
          "• Specific Relief Act, 1963 — suits for specific performance and possession\n" #
          "• IPC Sections 420, 467, 468 — fraud and forgery in property matters\n\n" #
          "**Registration requirements:**\n" #
          "• All property transactions above ₹100 must be registered at Sub-Registrar's office\n" #
          "• Stamp duty + registration fee must be paid at the time of registration\n" #
          "• Unregistered sale deeds are not admissible as evidence in court\n\n" #
          "**Steps to file a property dispute:**\n" #
          "1. Verify the title deed and Encumbrance Certificate (EC) at Sub-Registrar office\n" #
          "2. Get a licensed land surveyor to mark boundaries if boundary dispute exists\n" #
          "3. Send a legal notice to the opposing party through a lawyer\n" #
          "4. File a civil suit in the appropriate District Court\n" #
          "5. Apply for an interim injunction to prevent sale/disposal during the case\n\n" #
          "**Required documents:**\n" #
          "• Original Title Deed / Sale Deed\n" #
          "• Encumbrance Certificate (EC) — shows all registered transactions on the property\n" #
          "• Patta / Chitta / Adangal documents (for agricultural land in Tamil Nadu)\n" #
          "• Property tax receipts\n" #
          "• Survey sketch / FMB (Field Measurement Book)\n" #
          "• Loan / mortgage documents if applicable";
        (msg, [
          "How do I check if a property title is free from legal disputes?",
          "What is an Encumbrance Certificate and how do I obtain it?",
          "How do I stop someone from selling disputed property illegally?",
        ]);
      };
      case (#CyberCrime) {
        let msg = "**Cybercrime Law Guidance**\n\n" #
          "Cybercrime covers illegal activities conducted via computers, internet, or digital networks — including hacking, online fraud, phishing, identity theft, cyberbullying, and data theft.\n\n" #
          "**Applicable Laws — IT Act 2000 (as amended):**\n" #
          "• Section 43 — Damage to computer system (civil liability, compensation)\n" #
          "• Section 66 — Computer related offences (up to 3 years / ₹5 lakh fine)\n" #
          "• Section 66C — Identity theft — using password/digital signature without permission (up to 3 years)\n" #
          "• Section 66D — Cheating by personation using computer resource (up to 3 years)\n" #
          "• Section 67 — Publishing obscene material in electronic form\n" #
          "• Section 67A — Publishing sexually explicit material (up to 5 years)\n" #
          "• Section 67B — Child pornography (up to 7 years)\n" #
          "• IPC Sections 420 (cheating), 468 (forgery), 471 (using forged document)\n\n" #
          "**Immediate steps to take:**\n" #
          "1. Do NOT delete any messages, emails, screenshots, or transaction records\n" #
          "2. File complaint at: **cybercrime.gov.in** or call **1930** (National Cyber Crime Helpline)\n" #
          "3. Contact your bank IMMEDIATELY if financial fraud is involved — request transaction freeze\n" #
          "4. Alternatively, file at your nearest police station's cyber crime cell\n" #
          "5. Change all compromised passwords and enable two-factor authentication\n\n" #
          "**Evidence to preserve:**\n" #
          "• Screenshots of all communications, transactions, and fraudulent content\n" #
          "• Email headers (full raw email source with headers)\n" #
          "• Bank statements showing unauthorized transactions\n" #
          "• URLs, usernames, and profile links of the accused";
        (msg, [
          "How do I file a complaint on cybercrime.gov.in step by step?",
          "What evidence should I collect for a cyber crime complaint?",
          "Is it possible to recover money lost in an online banking fraud?",
        ]);
      };
      case (#ConsumerComplaint) {
        let msg = "**Consumer Law Guidance**\n\n" #
          "Consumer law protects buyers of goods and services against defects, deficiency, unfair trade practices, and misleading advertisements.\n\n" #
          "**Consumer Protection Act 2019 — Key Provisions:**\n" #
          "• Section 2(7) — Definition of 'Consumer' (includes online purchases)\n" #
          "• Section 2(11) — Deficiency in service defined\n" #
          "• Section 2(34) — Unfair trade practice defined\n" #
          "• Section 35 — Complaint to District Consumer Commission\n" #
          "• Section 47 — State Consumer Commission jurisdiction (₹1–10 crore)\n" #
          "• Section 58 — National Consumer Disputes Redressal Commission (above ₹10 crore)\n" #
          "• Section 69 — Limitation period: 2 years from cause of action\n\n" #
          "**Jurisdiction for filing:**\n" #
          "• Up to ₹50 lakhs → District Consumer Commission\n" #
          "• ₹50 lakhs to ₹2 crores → State Consumer Commission\n" #
          "• Above ₹2 crores → National Consumer Disputes Redressal Commission (NCDRC)\n\n" #
          "**Steps to file a consumer complaint:**\n" #
          "1. Send a written complaint/legal notice to the company's grievance officer\n" #
          "2. If unresolved within 30 days, file at: **edaakhil.nic.in** (free online portal)\n" #
          "3. Attach all supporting documents and pay the nominal fee\n" #
          "4. Track case status online; attend hearings as scheduled\n" #
          "5. Commission can award: refund, replacement, compensation, punitive damages\n\n" #
          "**Required documents:**\n" #
          "• Bill / invoice / purchase receipt\n" #
          "• Warranty card / service agreement\n" #
          "• Photographs of defective product\n" #
          "• All correspondence with the company\n" #
          "• Medical bills if physical harm occurred\n" #
          "• Identity proof (Aadhaar / PAN)";
        (msg, [
          "How do I file a consumer complaint online on edaakhil.nic.in?",
          "What compensation can I claim for a defective product purchased online?",
          "What is the time limit to file a consumer complaint in India?",
        ]);
      };
      case (#EmploymentIssue) {
        let msg = "**Employment Issue Guidance**\n\n" #
          "Employment issues include wrongful termination, unpaid wages, workplace harassment, and labor disputes.\n\n" #
          "**Steps to take:**\n" #
          "1. Document everything — emails, payslips, warnings, and conversations\n" #
          "2. Check your employment contract and company HR policy\n" #
          "3. File a complaint with the Labour Commissioner\n" #
          "4. For wrongful dismissal, approach the Industrial Tribunal\n" #
          "5. For unpaid wages, file under the Payment of Wages Act\n\n" #
          "**Key laws protecting you:**\n" #
          "• Industrial Disputes Act, 1947\n" #
          "• Payment of Wages Act, 1936\n" #
          "• Minimum Wages Act, 1948\n" #
          "• POSH Act (for workplace harassment)";
        (msg, [
          "Can my employer terminate me without notice?",
          "How do I claim unpaid salary from my employer?",
          "What is the process for workplace harassment complaints?",
        ]);
      };
      case (#TrafficViolation) {
        let msg = "**Traffic Violation Guidance**\n\n" #
          "Traffic violations include challan disputes, licence suspension, and accident liability.\n\n" #
          "**Challan dispute steps:**\n" #
          "1. Verify the challan details on the official traffic portal\n" #
          "2. If incorrect, file a dispute within 60 days at the RTO\n" #
          "3. Gather evidence: dashcam footage, witnesses, photos\n" #
          "4. Attend the hearing at the Traffic Magistrate's court\n" #
          "5. For DL suspension, apply for a hearing before the licensing authority\n\n" #
          "**For accident cases:**\n" #
          "• File an FIR with the police\n" #
          "• Notify your insurance company within 24 hours\n" #
          "• Get a Medico-Legal Certificate (MLC) if injured";
        (msg, [
          "How do I contest a wrong traffic challan?",
          "What should I do after a road accident?",
          "Can my driving licence be suspended without a hearing?",
        ]);
      };
      case (#Other) {
        let msg = "**General Legal Guidance**\n\n" #
          "Welcome to BONO Legal Assistant. I can help with:\n\n" #
          "• **Civil Cases** — contracts, rights, and civil disputes\n" #
          "• **Criminal Cases** — FIR, arrest rights, and bail\n" #
          "• **Family Cases** — divorce, custody, and maintenance\n" #
          "• **Property Disputes** — registration and land disputes\n" #
          "• **Cyber Crime** — online fraud and digital harassment\n" #
          "• **Consumer Complaints** — defective products and services\n" #
          "• **Employment Issues** — labor rights and wrongful termination\n" #
          "• **Traffic Violations** — challans and licence disputes\n\n" #
          "Please describe your legal issue and I will provide specific guidance.";
        (msg, [
          "How do I file a case online?",
          "What documents do I need to file a legal case?",
          "Can I get free legal help?",
        ]);
      };
    };
  };

  func guidanceTa(cat : CaseCategory) : (Text, [Text]) {
    switch (cat) {
      case (#Civil) {
        let msg = "**சிவில் வழக்கு வழிகாட்டுதல்**\n\n" #
          "சிவில் வழக்குகள் சொத்து உரிமைகள், ஒப்பந்தங்கள் மற்றும் சிவில் தகராறுகளை உள்ளடக்கியது.\n\n" #
          "**பின்பற்ற வேண்டிய படிகள்:**\n" #
          "1. அனைத்து தொடர்புடைய ஆவணங்களையும் சேகரிக்கவும் (ஒப்பந்தங்கள், கடிதங்கள்)\n" #
          "2. கோர்ட்டுக்கு வெளியே தீர்வு முயற்சிக்கவும்\n" #
          "3. உரிய சிவில் நீதிமன்றத்தில் வழக்கு தாக்கல் செய்யவும்\n" #
          "4. கோரிக்கை மதிப்பின் அடிப்படையில் கோர்ட் கட்டணம் செலுத்தவும்\n" #
          "5. நீதிமன்ற விசாரணைகளில் கலந்துகொண்டு ஆதாரங்களை சமர்ப்பிக்கவும்\n\n" #
          "**உங்கள் உரிமைகள்:**\n" #
          "• சட்ட பிரதிநிதித்துவம் பெறுவதற்கான உரிமை\n" #
          "• உயர் நீதிமன்றங்களில் மேல்முறையீடு செய்யும் உரிமை\n" #
          "• இழப்பீடு கோருவதற்கான உரிமை";
        (msg, [
          "சிவில் வழக்கிற்கு என்ன ஆவணங்கள் தேவை?",
          "சிவில் வழக்கு எவ்வளவு காலம் ஆகும்?",
          "கோர்ட்டுக்கு வெளியே சமரசம் செய்யலாமா?",
        ]);
      };
      case (#Criminal) {
        let msg = "**கிரிமினல் சட்ட வழிகாட்டுதல்**\n\n" #
          "கிரிமினல் சட்டம் தனிநபர்கள் அல்லது அரசுக்கு எதிரான குற்றங்களை உள்ளடக்கியது. இந்திய தண்டனை சட்டம் (IPC) / பாரதிய நியாய சம்ஹிதை (BNS) இதை நிர்வகிக்கிறது.\n\n" #
          "**முக்கிய IPC பிரிவுகள்:**\n" #
          "• பிரிவு 302 — கொலை (தண்டனை: மரணம் அல்லது ஆயுள் சிறை)\n" #
          "• பிரிவு 304 — கொலைக்கு சமகரமல்லாத குற்றமான மரணம்\n" #
          "• பிரிவு 307 — கொலை முயற்சி\n" #
          "• பிரிவு 323 — விருப்பத்துடன் காயம் செய்தல் (தாக்குதல்)\n" #
          "• பிரிவு 379 — திருட்டு (தண்டனை: 3 ஆண்டுகள் வரை)\n" #
          "• பிரிவு 420 — ஏமாற்றல் மற்றும் சொத்து கையகப்படுத்தல்\n\n" #
          "**FIR பதிவு செய்ய படிகள்:**\n" #
          "1. அருகிலுள்ள போலீஸ் நிலையத்தில் குற்றத்தை புகார் செய்யவும்\n" #
          "2. FIR பதிவு கட்டாயம் — நேர்க்குற்றங்களுக்கு (cognizable offences)\n" #
          "3. போலீஸ் மறுத்தால் — மாஜிஸ்திரேட் முன் புகார் (பிரிவு 156(3) CrPC)\n" #
          "4. FIR நகலை இலவசமாக பெறவும் (சட்டப்பூர்வ உரிமை)\n" #
          "5. வழக்கு தாக்கல் செய்த உடனே கிரிமினல் வழக்கறிஞரை தொடர்பு கொள்ளவும்\n\n" #
          "**ஜாமீன் நடைமுறை:**\n" #
          "• ஜாமீன் குற்றங்களுக்கு — போலீஸ் நிலையத்திலேயே ஜாமீன் கோரலாம்\n" #
          "• ஜாமீன் இல்லா குற்றங்களுக்கு — மாஜிஸ்திரேட் அல்லது Sessions நீதிமன்றம்\n" #
          "• கைதுக்கு முன் ஜாமீன் (Anticipatory bail) — பிரிவு 438 CrPC\n\n" #
          "**கைது செய்யப்பட்டால் உங்கள் உரிமைகள்:**\n" #
          "• கைது காரணத்தை அறியும் உரிமை\n" #
          "• சட்ட ஆலோசனை பெறுவதற்கான உரிமை (அரசியல் சட்டம் பிரிவு 22)\n" #
          "• குடும்பத்தினரிடம் தெரியப்படுத்தும் உரிமை\n" #
          "• 24 மணி நேரத்தில் மாஜிஸ்திரேட் முன் ஆஜர்படுத்தும் உரிமை";
        (msg, [
          "போலீஸ் FIR பதிவு மறுத்தால் என்ன செய்வது?",
          "கைது செய்யப்பட்டால் என் உரிமைகள் என்ன?",
          "கைதுக்கு முன் ஜாமீன் எவ்வாறு விண்ணப்பிப்பது?",
        ]);
      };
      case (#Family) {
        let msg = "**குடும்ப சட்ட வழிகாட்டுதல்**\n\n" #
          "குடும்ப சட்டம் திருமணம், விவாகரத்து, குழந்தை பராமரிப்பு, ஜீவனாம்சம், குடும்ப வன்முறை மற்றும் தத்தெடுப்பை நிர்வகிக்கிறது.\n\n" #
          "**பொருந்தும் சட்டங்கள்:**\n" #
          "• இந்து திருமண சட்டம், 1955 — இந்துக்களுக்கு விவாகரத்து, ஜீவனாம்சம்\n" #
          "• சிறப்பு திருமண சட்டம், 1954 — சிவில் / இடை-மத திருமணங்கள்\n" #
          "• குடும்ப வன்முறையிலிருந்து பெண்களை பாதுகாக்கும் சட்டம் (PWDVA), 2005\n" #
          "• CrPC பிரிவு 125 — மனைவி, குழந்தைகள், பெற்றோருக்கு ஜீவனாம்சம்\n\n" #
          "**விவாகரத்தின் காரணங்கள் (இந்து திருமண சட்டம்):**\n" #
          "• விபசாரம், கொடுமை, நிராகரிப்பு (2+ ஆண்டுகள்), மற்றொரு மதத்திற்கு மாற்றம்\n" #
          "• இரு தரப்பு சம்மத விவாகரத்து (பிரிவு 13B) — 6 மாத காத்திருப்பு காலம்\n\n" #
          "**ஜீவனாம்சம் உரிமைகள்:**\n" #
          "• விவாகரத்து நடவடிக்கைகளில் இடைக்கால ஜீவனாம்சம் கோரலாம்\n" #
          "• குழந்தைகள் நிதி சுதந்திரம் பெறும் வரை ஜீவனாம்சம் பெறுவதற்கு உரிமை உண்டு\n\n" #
          "**குடும்ப வன்முறை பாதுகாப்பு:**\n" #
          "• பாதுகாப்பு அதிகாரியிடம் DIR (Domestic Incident Report) தாக்கல் செய்யவும்\n" #
          "• நீதிமன்றம் பாதுகாப்பு உத்தரவு, வசிப்பிட உத்தரவு வழங்கலாம்\n" #
          "• உதவி எண்: பெண்கள் உதவி 181\n\n" #
          "**குழந்தை பராமரிப்பு:**\n" #
          "• குழந்தையின் நலனே நீதிமன்றத்தின் முன்னுரிமை\n" #
          "• 9 வயதுக்கு மேற்பட்ட குழந்தையின் விருப்பம் கருத்தில் கொள்ளப்படும்";
        (msg, [
          "இந்தியாவில் விவாகரத்து பெறுவதற்கான விரைவான வழி என்ன?",
          "குழந்தை பராமரிப்பை நீதிமன்றம் எவ்வாறு தீர்மானிக்கிறது?",
          "குடும்ப வன்முறை இருந்தால் உடனடி பாதுகாப்பு எவ்வாறு பெறுவது?",
        ]);
      };
      case (#PropertyDispute) {
        let msg = "**சொத்து சட்ட வழிகாட்டுதல்**\n\n" #
          "சொத்து சட்டம் நிலம் மற்றும் கட்டிடங்களின் உரிமை, பரிமாற்றம், பதிவு மற்றும் தகராறுகளை நிர்வகிக்கிறது.\n\n" #
          "**பொருந்தும் சட்டங்கள்:**\n" #
          "• சொத்து பரிமாற்ற சட்டம், 1882 — விற்பனை, அடமானம், குத்தகை\n" #
          "• பதிவுச் சட்டம், 1908 — அசையா சொத்து ₹100க்கு மேல் பதிவு கட்டாயம்\n" #
          "• குறிப்பிட்ட நிவாரண சட்டம், 1963 — வழக்குகள் குறிப்பிட்ட செயல்திறனுக்கு\n" #
          "• IPC பிரிவுகள் 420, 467, 468 — சொத்தில் மோசடி மற்றும் கள்ள ஆவணம்\n\n" #
          "**பதிவு தேவைகள்:**\n" #
          "• ₹100க்கு மேல் அனைத்து சொத்து பரிமாற்றங்களும் உப-பதிவாளர் அலுவலகத்தில் பதிவு செய்யப்பட வேண்டும்\n" #
          "• முத்திரை வரி + பதிவு கட்டணம் பதிவு நேரத்தில் செலுத்த வேண்டும்\n\n" #
          "**சொத்து தகராறை தாக்கல் செய்ய படிகள்:**\n" #
          "1. உப-பதிவாளர் அலுவலகத்தில் பட்டயம் மற்றும் சுமை சான்றிதழ் (EC) சரிபார்க்கவும்\n" #
          "2. எல்லை தகராறு இருந்தால் உரிமம் பெற்ற சர்வேயர் மூலம் அளவீடு செய்யவும்\n" #
          "3. எதிர் தரப்பினருக்கு சட்ட நோட்டீஸ் அனுப்பவும்\n" #
          "4. மாவட்ட நீதிமன்றத்தில் சிவில் வழக்கு தாக்கல் செய்யவும்\n" #
          "5. வழக்கு நடக்கும் போது சொத்து விற்காமல் தடுக்க தடை உத்தரவு கோரவும்\n\n" #
          "**தேவையான ஆவணங்கள்:**\n" #
          "• அசல் பட்டயம் / விற்பனை பத்திரம்\n" #
          "• சுமை சான்றிதழ் (EC) — சொத்தின் அனைத்து பதிவு பரிமாற்றங்களை காட்டும்\n" #
          "• பட்டா / சிட்டா / அடங்கல் ஆவணங்கள்\n" #
          "• சொத்து வரி ரசீதுகள்\n" #
          "• FMB (Field Measurement Book) / நில அளவீடு வரைபடம்";
        (msg, [
          "சொத்து பட்டயத்தில் சட்டப் பிரச்சினை இல்லை என்பதை எப்படி சரிபார்ப்பது?",
          "சுமை சான்றிதழ் என்றால் என்ன, அதை எவ்வாறு பெறுவது?",
          "தகராறான சொத்தை யாரோ சட்டவிரோதமாக விற்க முயற்சிக்கிறார்கள், எப்படி தடுப்பது?",
        ]);
      };
      case (#CyberCrime) {
        let msg = "**இணைய குற்ற சட்ட வழிகாட்டுதல்**\n\n" #
          "இணைய குற்றம் என்பது கணினிகள், இணையம் அல்லது டிஜிட்டல் நெட்வொர்க்குகள் மூலம் நடத்தப்படும் சட்டவிரோத நடவடிக்கைகள் — ஹேக்கிங், ஆன்லைன் மோசடி, ஃபிஷிங், அடையாள திருட்டு மற்றும் டேட்டா திருட்டு.\n\n" #
          "**IT சட்டம் 2000 — முக்கிய பிரிவுகள்:**\n" #
          "• பிரிவு 43 — கணினி அமைப்பை சேதப்படுத்துதல் (சிவில் பொறுப்பு, இழப்பீடு)\n" #
          "• பிரிவு 66 — கணினி தொடர்பான குற்றங்கள் (3 ஆண்டுகள் / ₹5 லட்சம் அபராதம்)\n" #
          "• பிரிவு 66C — அடையாள திருட்டு — அனுமதியில்லாமல் கடவுச்சொல் பயன்படுத்தல் (3 ஆண்டுகள்)\n" #
          "• பிரிவு 66D — கணினி வளம் மூலம் ஏமாற்றல் (3 ஆண்டுகள்)\n" #
          "• பிரிவு 67 — மின்னணு வடிவத்தில் ஆபாச பொருள் வெளியிடுதல்\n" #
          "• பிரிவு 67A — பாலியல் வெளிப்படையான பொருள் (5 ஆண்டுகள்)\n" #
          "• பிரிவு 67B — குழந்தை ஆபாசம் (7 ஆண்டுகள்)\n" #
          "• IPC பிரிவுகள் 420 (ஏமாற்றல்), 468 (கள்ள ஆவணம்)\n\n" #
          "**உடனடியாக எடுக்க வேண்டிய நடவடிக்கைகள்:**\n" #
          "1. எந்த செய்திகளையும், மின்னஞ்சல்களையும், ஸ்கிரீன்ஷாட்களையும் நீக்காதீர்கள்\n" #
          "2. **cybercrime.gov.in** இல் புகார் அளிக்கவும் அல்லது **1930** ஐ அழைக்கவும்\n" #
          "3. நிதி மோசடி இருந்தால் உடனடியாக வங்கியை தொடர்பு கொண்டு பரிவர்த்தனை நிறுத்தவும்\n" #
          "4. அனைத்து கடவுச்சொற்களையும் மாற்றி இரு-படி சரிபார்ப்பை இயக்கவும்\n\n" #
          "**பாதுகாக்க வேண்டிய ஆதாரங்கள்:**\n" #
          "• அனைத்து தகவல்தொடர்புகள், பரிவர்த்தனைகள், மோசடி உள்ளடக்கங்களின் ஸ்கிரீன்ஷாட்கள்\n" #
          "• மின்னஞ்சல் headers (முழு raw email source)\n" #
          "• அங்கீகாரமற்ற பரிவர்த்தனைகளை காட்டும் வங்கி அறிக்கைகள்";
        (msg, [
          "cybercrime.gov.in இல் புகார் தாக்கல் செய்வது எப்படி?",
          "இணைய குற்றத்திற்கு என்ன ஆதாரம் சேகரிக்க வேண்டும்?",
          "ஆன்லைன் வங்கி மோசடியில் இழந்த பணத்தை திரும்பப் பெற முடியுமா?",
        ]);
      };
      case (#ConsumerComplaint) {
        let msg = "**நுகர்வோர் சட்ட வழிகாட்டுதல்**\n\n" #
          "நுகர்வோர் சட்டம் குறைபாடான பொருட்கள், சேவை குறைபாடு, நேர்மையற்ற வணிக நடைமுறைகள் மற்றும் தவறான விளம்பரங்களிலிருந்து கொள்முதலாளர்களை பாதுகாக்கிறது.\n\n" #
          "**நுகர்வோர் பாதுகாப்பு சட்டம் 2019 — முக்கிய பிரிவுகள்:**\n" #
          "• பிரிவு 2(7) — 'நுகர்வோர்' வரையறை (ஆன்லைன் கொள்முதல் உட்பட)\n" #
          "• பிரிவு 2(11) — சேவை குறைபாடு வரையறை\n" #
          "• பிரிவு 35 — மாவட்ட நுகர்வோர் ஆணையத்தில் புகார்\n" #
          "• பிரிவு 47 — மாநில நுகர்வோர் ஆணையம் (₹1–10 கோடி)\n" #
          "• பிரிவு 58 — தேசிய NCDRC (₹10 கோடிக்கு மேல்)\n" #
          "• பிரிவு 69 — காலக்கெடு: குற்றம் நடந்த நாளிலிருந்து 2 ஆண்டுகள்\n\n" #
          "**புகார் தாக்கல் எங்கே:**\n" #
          "• ₹50 லட்சம் வரை → மாவட்ட நுகர்வோர் ஆணையம்\n" #
          "• ₹50 லட்சம் முதல் ₹2 கோடி → மாநில நுகர்வோர் ஆணையம்\n" #
          "• ₹2 கோடிக்கு மேல் → தேசிய NCDRC\n\n" #
          "**நுகர்வோர் புகார் தாக்கல் படிகள்:**\n" #
          "1. நிறுவனத்தின் புகார் அதிகாரிக்கு எழுத்தில் புகார் அனுப்பவும்\n" #
          "2. 30 நாட்களில் தீர்வு இல்லாவிட்டால் **edaakhil.nic.in** இல் புகார் தாக்கல் செய்யவும்\n" #
          "3. ஆதார ஆவணங்களை இணைத்து சிறிய கட்டணம் செலுத்தவும்\n" #
          "4. விசாரணைகளில் கலந்துகொண்டு ஆணையம் தீர்ப்பு வழங்கும் வரை காத்திருக்கவும்\n\n" #
          "**தேவையான ஆவணங்கள்:**\n" #
          "• கொள்முதல் ரசீது / invoice / bill\n" #
          "• உத்தரவாத அட்டை / சேவை ஒப்பந்தம்\n" #
          "• குறைபாடான பொருளின் புகைப்படங்கள்\n" #
          "• நிறுவனத்துடன் அனைத்து கடிதப்போக்குவரத்தும்\n" #
          "• அடையாள ஆதாரம் (ஆதார் / PAN)";
        (msg, [
          "edaakhil.nic.in இல் நுகர்வோர் புகார் தாக்கல் செய்வது எப்படி?",
          "ஆன்லைனில் வாங்கிய குறைபாடான பொருளுக்கு என்ன இழப்பீடு கோரலாம்?",
          "நுகர்வோர் புகார் தாக்கல் செய்ய காலக்கெடு என்ன?",
        ]);
      };
      case (#EmploymentIssue) {
        let msg = "**வேலை தொடர்பான சிக்கல் வழிகாட்டுதல்**\n\n" #
          "வேலை சிக்கல்களில் தவறான பணிநீக்கம், பொருட்கூலி நிலுவை, பணியிட துன்புறுத்தல் அடங்கும்.\n\n" #
          "**எடுக்க வேண்டிய நடவடிக்கைகள்:**\n" #
          "1. எல்லாவற்றையும் ஆவணப்படுத்துங்கள் — மின்னஞ்சல், சம்பள சீட்டு, எச்சரிக்கைகள்\n" #
          "2. உங்கள் வேலை ஒப்பந்தம் மற்றும் நிறுவன HR கொள்கையை சரிபார்க்கவும்\n" #
          "3. தொழிலாளர் ஆணையர் அலுவலகத்தில் புகார் தாக்கல் செய்யவும்\n" #
          "4. தவறான பணிநீக்கத்திற்கு தொழில்துறை நடுவர் மன்றத்தை அணுகவும்\n" #
          "5. நிலுவை சம்பளத்திற்கு ஊதிய சட்டத்தின் கீழ் புகார் தாக்கல் செய்யவும்\n\n" #
          "**உங்களை பாதுகாக்கும் முக்கிய சட்டங்கள்:**\n" #
          "• தொழில்துறை தகராறு சட்டம், 1947\n" #
          "• ஊதிய சட்டம், 1936\n" #
          "• குறைந்தபட்ச ஊதிய சட்டம், 1948";
        (msg, [
          "எச்சரிக்கை இல்லாமல் என்னை பணிநீக்கம் செய்யலாமா?",
          "நிலுவை சம்பளத்தை எவ்வாறு கோருவது?",
          "பணியிட துன்புறுத்தல் புகாரின் நடைமுறை என்ன?",
        ]);
      };
      case (#TrafficViolation) {
        let msg = "**போக்குவரத்து மீறல் வழிகாட்டுதல்**\n\n" #
          "போக்குவரத்து மீறல்கள் சலான் தகராறு, உரிமம் இடைநிறுத்தம் மற்றும் விபத்து பொறுப்பை உள்ளடக்கியது.\n\n" #
          "**சலான் தகராறு படிகள்:**\n" #
          "1. அதிகாரப்பூர்வ போக்குவரத்து போர்ட்டலில் சலான் விவரங்களை சரிபார்க்கவும்\n" #
          "2. தவறானது என்றால் 60 நாட்களுக்குள் RTO-வில் தகராறு தாக்கல் செய்யவும்\n" #
          "3. ஆதாரங்களை சேகரிக்கவும்: டாஷ்கேம் வீடியோ, சாட்சிகள், புகைப்படங்கள்\n" #
          "4. போக்குவரத்து மாஜிஸ்திரேட் நீதிமன்றத்தில் விசாரணைக்கு ஆஜராகவும்\n\n" #
          "**விபத்து வழக்குகளில்:**\n" #
          "• போலீஸில் FIR பதிவு செய்யவும்\n" #
          "• 24 மணி நேரத்தில் காப்பீட்டு நிறுவனத்திற்கு தெரியப்படுத்தவும்\n" #
          "• காயம் ஆனால் மருத்துவ-சட்ட சான்றிதழ் பெறவும்";
        (msg, [
          "தவறான போக்குவரத்து சலானை எப்படி மறுக்கலாம்?",
          "சாலை விபத்துக்கு பிறகு என்ன செய்ய வேண்டும்?",
          "விசாரணை இல்லாமல் வாகன உரிமம் இடைநிறுத்தப்படுமா?",
        ]);
      };
      case (#Other) {
        let msg = "**பொது சட்ட வழிகாட்டுதல்**\n\n" #
          "BONO சட்ட உதவியாளருக்கு வரவேற்கிறோம். நான் உதவக்கூடியவை:\n\n" #
          "• **சிவில் வழக்குகள்** — ஒப்பந்தங்கள், உரிமைகள் மற்றும் சிவில் தகராறுகள்\n" #
          "• **கிரிமினல் வழக்குகள்** — FIR, கைது உரிமைகள் மற்றும் ஜாமீன்\n" #
          "• **குடும்ப வழக்குகள்** — விவாகரத்து, பராமரிப்பு மற்றும் ஜீவனாம்சம்\n" #
          "• **சொத்து தகராறுகள்** — பதிவு மற்றும் நில தகராறுகள்\n" #
          "• **இணைய குற்றங்கள்** — ஆன்லைன் மோசடி மற்றும் டிஜிட்டல் துன்புறுத்தல்\n" #
          "• **நுகர்வோர் புகார்கள்** — குறைபாடான பொருட்கள் மற்றும் சேவைகள்\n" #
          "• **வேலை சிக்கல்கள்** — தொழிலாளர் உரிமைகள் மற்றும் பணிநீக்கம்\n" #
          "• **போக்குவரத்து மீறல்கள்** — சலான் மற்றும் உரிமம் தகராறுகள்\n\n" #
          "உங்கள் சட்ட பிரச்சினையை விவரிக்கவும், நான் குறிப்பிட்ட வழிகாட்டுதல் வழங்குவேன்.";
        (msg, [
          "ஆன்லைனில் வழக்கு எவ்வாறு தாக்கல் செய்வது?",
          "சட்ட வழக்கு தாக்கல் செய்ய என்ன ஆவணங்கள் தேவை?",
          "இலவச சட்ட உதவி எங்கு கிடைக்கும்?",
        ]);
      };
    };
  };

  // ── Wizard response helpers ──────────────────────────────────────

  func wizardStartEn() : ChatbotResponse {
    {
      message = "I'll help you file a case step by step. Let's get started!\n\n**Step 1: Your Full Name**\n\nPlease provide your full name as it should appear on the case filing.";
      messageType = #wizard;
      disclaimer = ?disclaimerEn;
      followUpQuestions = [];
      wizardStep = ?"name";
      detectedLanguage = #English;
      suggestedActions = [];
      detectedCategory = null;
    };
  };

  func wizardStartTa() : ChatbotResponse {
    {
      message = "வழக்கு தாக்கல் செய்ய நான் படிப்படியாக உங்களுக்கு உதவுவேன். தொடங்குவோம்!\n\n**படி 1: உங்கள் முழு பெயர்**\n\nவழக்கு பதிவில் இடம்பெற வேண்டிய உங்கள் முழு பெயரை தயவுசெய்து தரவும்.";
      messageType = #wizard;
      disclaimer = ?disclaimerTa;
      followUpQuestions = [];
      wizardStep = ?"name";
      detectedLanguage = #Tamil;
      suggestedActions = [];
      detectedCategory = null;
    };
  };

  func wizardStepResponseEn(currentStep : Text, lang : DetectedLanguage) : ChatbotResponse {
    switch (currentStep) {
      case ("name") {
        {
          message = "Thank you!\n\n**Step 2: Your Phone Number**\n\nPlease provide your contact phone number.";
          messageType = #wizard;
          disclaimer = null;
          followUpQuestions = [];
          wizardStep = ?"phone";
          detectedLanguage = lang;
          suggestedActions = [];
          detectedCategory = null;
        };
      };
      case ("phone") {
        {
          message = "Got it.\n\n**Step 3: Your Email Address**\n\nPlease provide your email address for follow-up communication.";
          messageType = #wizard;
          disclaimer = null;
          followUpQuestions = [];
          wizardStep = ?"email";
          detectedLanguage = lang;
          suggestedActions = [];
          detectedCategory = null;
        };
      };
      case ("email") {
        {
          message = "Thank you.\n\n**Step 4: Your Address / Location**\n\nPlease provide your city or district so we can identify the appropriate court or authority.";
          messageType = #wizard;
          disclaimer = null;
          followUpQuestions = [];
          wizardStep = ?"address";
          detectedLanguage = lang;
          suggestedActions = [];
          detectedCategory = null;
        };
      };
      case ("address") {
        {
          message = "**Step 5: Case Title**\n\nPlease provide a brief title for your case (e.g., 'Property encroachment dispute in Chennai').";
          messageType = #wizard;
          disclaimer = null;
          followUpQuestions = [];
          wizardStep = ?"case_title";
          detectedLanguage = lang;
          suggestedActions = [];
          detectedCategory = null;
        };
      };
      case ("case_title") {
        {
          message = "**Step 6: Describe Your Issue**\n\nPlease describe the legal issue or problem you are facing in detail — include dates, parties involved, and any actions already taken.";
          messageType = #wizard;
          disclaimer = null;
          followUpQuestions = [];
          wizardStep = ?"description";
          detectedLanguage = lang;
          suggestedActions = [];
          detectedCategory = null;
        };
      };
      case ("description") {
        {
          message = "**Step 7: Case Category**\n\nWhat type of legal issue is this? Please choose one:\n\n1. Civil\n2. Criminal\n3. Family\n4. Property Dispute\n5. Cyber Crime\n6. Consumer Complaint\n7. Employment Issue\n8. Traffic Violation\n9. Other";
          messageType = #wizard;
          disclaimer = null;
          followUpQuestions = [];
          wizardStep = ?"case_type";
          detectedLanguage = lang;
          suggestedActions = [];
          detectedCategory = null;
        };
      };
      case ("case_type") {
        {
          message = "**Step 8: Filing Mode**\n\nHow would you like to file your case?\n\n1. **Online** — Submit your case online and track progress from your dashboard\n2. **Offline** — An admin will assign you a lawyer for in-person assistance";
          messageType = #wizard;
          disclaimer = null;
          followUpQuestions = ["Online filing", "Offline filing"];
          wizardStep = ?"mode";
          detectedLanguage = lang;
          suggestedActions = [];
          detectedCategory = null;
        };
      };
      case ("caseType") {
        {
          message = "**Step 8: Filing Mode**\n\nHow would you like to file your case?\n\n1. **Online** — Submit your case online and track progress from your dashboard\n2. **Offline** — An admin will assign you a lawyer for in-person assistance";
          messageType = #wizard;
          disclaimer = null;
          followUpQuestions = ["Online filing", "Offline filing"];
          wizardStep = ?"mode";
          detectedLanguage = lang;
          suggestedActions = [];
          detectedCategory = null;
        };
      };
      case ("mode") {
        {
          message = "Almost done!\n\n**Step 9: Confirm & Submit**\n\nThank you for providing the information. Would you like to:\n\n1. **Submit this case** — it will be sent to the admin for review\n2. **Escalate to admin directly** — for urgent or complex matters\n3. **Start over** — go back and make changes\n\nPlease reply with your choice (1, 2, or 3).";
          messageType = #wizard;
          disclaimer = ?disclaimerEn;
          followUpQuestions = ["Submit the case", "Escalate to admin", "Start over"];
          wizardStep = ?"confirm";
          detectedLanguage = lang;
          suggestedActions = [];
          detectedCategory = null;
        };
      };
      case (_) {
        {
          message = "Your case information has been collected. Please use the **File Case** button to submit your case formally, or type 'escalate' to forward your details to an admin immediately.";
          messageType = #wizard;
          disclaimer = ?disclaimerEn;
          followUpQuestions = ["File a case", "Escalate to admin"];
          wizardStep = ?"complete";
          detectedLanguage = lang;
          suggestedActions = [
            { actionType = #fileCaseButton; buttonLabel = "File Case" },
            { actionType = #viewLawyersButton; buttonLabel = "View Lawyers" },
          ];
          detectedCategory = null;
        };
      };
    };
  };

  func wizardStepResponseTa(currentStep : Text, lang : DetectedLanguage) : ChatbotResponse {
    switch (currentStep) {
      case ("name") {
        {
          message = "நன்றி!\n\n**படி 2: உங்கள் தொலைபேசி எண்**\n\nஉங்கள் தொடர்பு தொலைபேசி எண்ணை தரவும்.";
          messageType = #wizard;
          disclaimer = null;
          followUpQuestions = [];
          wizardStep = ?"phone";
          detectedLanguage = lang;
          suggestedActions = [];
          detectedCategory = null;
        };
      };
      case ("phone") {
        {
          message = "புரிந்துகொண்டேன்.\n\n**படி 3: உங்கள் மின்னஞ்சல் முகவரி**\n\nதொடர் தொடர்புக்கு உங்கள் மின்னஞ்சல் முகவரியை தரவும்.";
          messageType = #wizard;
          disclaimer = null;
          followUpQuestions = [];
          wizardStep = ?"email";
          detectedLanguage = lang;
          suggestedActions = [];
          detectedCategory = null;
        };
      };
      case ("email") {
        {
          message = "நன்றி.\n\n**படி 4: உங்கள் முகவரி / இருப்பிடம்**\n\nஉரிய நீதிமன்றம் அல்லது அதிகாரிகளை அடையாளம் காண உங்கள் நகரம் அல்லது மாவட்டத்தை தரவும்.";
          messageType = #wizard;
          disclaimer = null;
          followUpQuestions = [];
          wizardStep = ?"address";
          detectedLanguage = lang;
          suggestedActions = [];
          detectedCategory = null;
        };
      };
      case ("address") {
        {
          message = "**படி 5: வழக்கின் தலைப்பு**\n\nவழக்கிற்கு சுருக்கமான தலைப்பு தரவும் (எ.கா. 'சென்னையில் சொத்து ஆக்கிரமிப்பு தகராறு').";
          messageType = #wizard;
          disclaimer = null;
          followUpQuestions = [];
          wizardStep = ?"case_title";
          detectedLanguage = lang;
          suggestedActions = [];
          detectedCategory = null;
        };
      };
      case ("case_title") {
        {
          message = "**படி 6: சிக்கலை விவரிக்கவும்**\n\nதேதிகள், சம்பந்தப்பட்டவர்கள் மற்றும் ஏற்கனவே எடுத்த நடவடிக்கைகள் உட்பட உங்கள் வழக்கின் விரிவான விளக்கம் தரவும்.";
          messageType = #wizard;
          disclaimer = null;
          followUpQuestions = [];
          wizardStep = ?"description";
          detectedLanguage = lang;
          suggestedActions = [];
          detectedCategory = null;
        };
      };
      case ("description") {
        {
          message = "**படி 7: வழக்கின் வகை**\n\nஇது எந்த வகையான சட்டப் பிரச்சினை? தயவுசெய்து ஒன்றை தேர்ந்தெடுக்கவும்:\n\n1. சிவில்\n2. கிரிமினல்\n3. குடும்பம்\n4. சொத்து தகராறு\n5. இணைய குற்றம்\n6. நுகர்வோர் புகார்\n7. வேலை சிக்கல்\n8. போக்குவரத்து மீறல்\n9. பிற";
          messageType = #wizard;
          disclaimer = null;
          followUpQuestions = [];
          wizardStep = ?"case_type";
          detectedLanguage = lang;
          suggestedActions = [];
          detectedCategory = null;
        };
      };
      case ("case_type") {
        {
          message = "**படி 8: தாக்கல் முறை**\n\nவழக்கை எவ்வாறு தாக்கல் செய்ய விரும்புகிறீர்கள்?\n\n1. **ஆன்லைன்** — ஆன்லைனில் சமர்ப்பித்து டாஷ்போர்டில் நிலை கண்காணிக்கலாம்\n2. **ஆஃப்லைன்** — நேரில் உதவிக்கு நிர்வாகி வழக்கறிஞர் நியமிப்பார்";
          messageType = #wizard;
          disclaimer = null;
          followUpQuestions = ["ஆன்லைன் தாக்கல்", "ஆஃப்லைன் தாக்கல்"];
          wizardStep = ?"mode";
          detectedLanguage = lang;
          suggestedActions = [];
          detectedCategory = null;
        };
      };
      case ("caseType") {
        {
          message = "**படி 8: தாக்கல் முறை**\n\nவழக்கை எவ்வாறு தாக்கல் செய்ய விரும்புகிறீர்கள்?\n\n1. **ஆன்லைன்** — ஆன்லைனில் சமர்ப்பித்து டாஷ்போர்டில் நிலை கண்காணிக்கலாம்\n2. **ஆஃப்லைன்** — நேரில் உதவிக்கு நிர்வாகி வழக்கறிஞர் நியமிப்பார்";
          messageType = #wizard;
          disclaimer = null;
          followUpQuestions = ["ஆன்லைன் தாக்கல்", "ஆஃப்லைன் தாக்கல்"];
          wizardStep = ?"mode";
          detectedLanguage = lang;
          suggestedActions = [];
          detectedCategory = null;
        };
      };
      case ("mode") {
        {
          message = "கிட்டத்தட்ட முடிந்தது!\n\n**படி 9: உறுதிப்படுத்தல் & சமர்ப்பிப்பு**\n\nதகவல் அளித்தமைக்கு நன்றி. நீங்கள் என்ன செய்ய விரும்புகிறீர்கள்?\n\n1. **இந்த வழக்கை சமர்ப்பிக்க** — நிர்வாகியின் ஆய்வுக்கு அனுப்பப்படும்\n2. **நேரடியாக நிர்வாகியிடம் அனுப்ப** — அவசர அல்லது சிக்கலான விஷயங்களுக்கு\n3. **மீண்டும் தொடங்க** — திரும்பி மாற்றங்கள் செய்ய\n\nதயவுசெய்து உங்கள் தேர்வை பதிலளிக்கவும் (1, 2, அல்லது 3).";
          messageType = #wizard;
          disclaimer = ?disclaimerTa;
          followUpQuestions = ["வழக்கை சமர்ப்பிக்க", "நிர்வாகியிடம் அனுப்ப", "மீண்டும் தொடங்க"];
          wizardStep = ?"confirm";
          detectedLanguage = lang;
          suggestedActions = [];
          detectedCategory = null;
        };
      };
      case (_) {
        {
          message = "உங்கள் வழக்கு தகவல்கள் சேகரிக்கப்பட்டன. வழக்கை சமர்ப்பிக்க **வழக்கு தாக்கல்** பொத்தானை பயன்படுத்தவும், அல்லது நிர்வாகியிடம் உடனடியாக அனுப்ப 'escalate' என்று தட்டச்சு செய்யவும்.";
          messageType = #wizard;
          disclaimer = ?disclaimerTa;
          followUpQuestions = ["வழக்கு தாக்கல்", "நிர்வாகியிடம் அனுப்ப"];
          wizardStep = ?"complete";
          detectedLanguage = lang;
          suggestedActions = [
            { actionType = #fileCaseButton; buttonLabel = "வழக்கு தாக்கல்" },
            { actionType = #viewLawyersButton; buttonLabel = "வழக்கறிஞர் பார்க்க" },
          ];
          detectedCategory = null;
        };
      };
    };
  };

  // ── Escalation offer response ────────────────────────────────────

  func escalationOfferEn() : ChatbotResponse {
    {
      message = "I'm here to help! Here are your options:\n\n" #
        "**Option 1 — File a Case via Wizard**\n" #
        "I'll guide you step by step to collect your details and file a formal case. Type *'file a case'* to begin.\n\n" #
        "**Option 2 — Escalate Directly to Admin**\n" #
        "If your issue is urgent or complex, I can forward all details to an admin who will review and assist you personally. Type *'escalate'* to proceed.\n\n" #
        "What would you prefer?";
      messageType = #escalation;
      disclaimer = ?disclaimerEn;
      followUpQuestions = ["File a case", "Escalate to admin", "Tell me more about my legal rights"];
      wizardStep = null;
      detectedLanguage = #English;
      suggestedActions = [
        { actionType = #fileCaseButton; buttonLabel = "File Case" },
        { actionType = #viewLawyersButton; buttonLabel = "View Lawyers" },
        { actionType = #contactHelplineButton; buttonLabel = "Contact Helpline" },
      ];
      detectedCategory = null;
    };
  };

  func escalationOfferTa() : ChatbotResponse {
    {
      message = "நான் உதவ இங்கே இருக்கிறேன்! உங்கள் விருப்பங்கள்:\n\n" #
        "**விருப்பம் 1 — வழிகாட்டி மூலம் வழக்கு தாக்கல்**\n" #
        "உங்கள் விவரங்களை சேகரிக்க மற்றும் முறையான வழக்கு தாக்கல் செய்ய படிப்படியாக வழிகாட்டுவேன். தொடங்க *'வழக்கு தாக்கல்'* என்று தட்டச்சு செய்யவும்.\n\n" #
        "**விருப்பம் 2 — நேரடியாக நிர்வாகியிடம் அனுப்புங்கள்**\n" #
        "உங்கள் பிரச்சினை அவசரமானது அல்லது சிக்கலானது என்றால், எல்லா விவரங்களையும் நிர்வாகியிடம் அனுப்பலாம். தொடர *'escalate'* என்று தட்டச்சு செய்யவும்.\n\n" #
        "நீங்கள் எதை விரும்புகிறீர்கள்?";
      messageType = #escalation;
      disclaimer = ?disclaimerTa;
      followUpQuestions = ["வழக்கு தாக்கல்", "நிர்வாகியிடம் அனுப்ப", "என் சட்ட உரிமைகளை பற்றி மேலும் சொல்லுங்கள்"];
      wizardStep = null;
      detectedLanguage = #Tamil;
      suggestedActions = [
        { actionType = #fileCaseButton; buttonLabel = "வழக்கு தாக்கல்" },
        { actionType = #viewLawyersButton; buttonLabel = "வழக்கறிஞர் பார்க்க" },
        { actionType = #contactHelplineButton; buttonLabel = "உதவி எண் தொடர்பு" },
      ];
      detectedCategory = null;
    };
  };

  // ── Greeting response ────────────────────────────────────────────

  func greetingEn() : ChatbotResponse {
    {
      message = "Hello! Welcome to **BONO Legal Assistant**. 👋\n\n" #
        "I'm here to help you with legal questions in Tamil or English.\n\n" #
        "You can:\n" #
        "• Ask any legal question\n" #
        "• Get step-by-step guidance for your legal issue\n" #
        "• File a case with my help\n" #
        "• Escalate your issue to an admin\n\n" #
        "How can I help you today?";
      messageType = #greeting;
      disclaimer = ?disclaimerEn;
      followUpQuestions = [
        "I have a legal question",
        "Help me file a case",
        "What legal services do you provide?",
      ];
      wizardStep = null;
      detectedLanguage = #English;
      suggestedActions = [
        { actionType = #fileCaseButton; buttonLabel = "File a Case" },
        { actionType = #viewLawyersButton; buttonLabel = "View Lawyers" },
        { actionType = #contactHelplineButton; buttonLabel = "Contact Helpline" },
      ];
      detectedCategory = null;
    };
  };

  func greetingTa() : ChatbotResponse {
    {
      message = "வணக்கம்! **BONO சட்ட உதவியாளருக்கு** வரவேற்கிறோம். 👋\n\n" #
        "தமிழ் அல்லது ஆங்கிலத்தில் சட்ட கேள்விகளுக்கு நான் உதவ இங்கே இருக்கிறேன்.\n\n" #
        "நீங்கள்:\n" #
        "• எந்த சட்ட கேள்வியும் கேட்கலாம்\n" #
        "• உங்கள் சட்டப் பிரச்சினைக்கு படிப்படியான வழிகாட்டுதல் பெறலாம்\n" #
        "• என் உதவியுடன் வழக்கு தாக்கல் செய்யலாம்\n" #
        "• நிர்வாகியிடம் உங்கள் பிரச்சினையை அனுப்பலாம்\n\n" #
        "இன்று நான் எப்படி உதவலாம்?";
      messageType = #greeting;
      disclaimer = ?disclaimerTa;
      followUpQuestions = [
        "என்னிடம் ஒரு சட்ட கேள்வி உள்ளது",
        "வழக்கு தாக்கல் செய்ய உதவுங்கள்",
        "நீங்கள் என்ன சட்ட சேவைகள் வழங்குகிறீர்கள்?",
      ];
      wizardStep = null;
      detectedLanguage = #Tamil;
      suggestedActions = [
        { actionType = #fileCaseButton; buttonLabel = "வழக்கு தாக்கல்" },
        { actionType = #viewLawyersButton; buttonLabel = "வழக்கறிஞர் பார்க்க" },
        { actionType = #contactHelplineButton; buttonLabel = "உதவி எண் தொடர்பு" },
      ];
      detectedCategory = null;
    };
  };

  // ── Check if message is a greeting ──────────────────────────────

  func isGreeting(msg : Text) : Bool {
    let lower = msg.toLower();
    lower == "hi" or lower == "hello" or lower == "hey" or
    lower == "vanakkam" or lower.contains(#text "வணக்கம்") or
    lower == "good morning" or lower == "good afternoon" or lower == "good evening" or
    lower.contains(#text "நலம்") or lower.contains(#text "ஹலோ")
  };

  // ── Conversational context: check session history for repeated questions ──

  // Return last N messages from the session (up to maxCount), sorted chronologically
  public func getLastNMessages(
    messages : List.List<ChatbotMessage>,
    sessionId : Text,
    maxCount : Nat,
  ) : [ChatbotMessage] {
    let sessionMsgs = messages.filter(func(m : ChatbotMessage) : Bool {
      m.sessionId == sessionId
    });
    let sorted = sessionMsgs.sort(func(a : ChatbotMessage, b : ChatbotMessage) : { #less; #equal; #greater } {
      Int.compare(a.timestamp, b.timestamp)
    });
    let count = sorted.size();
    if (count <= maxCount) {
      sorted.toArray();
    } else {
      let startIdx : Int = count.toInt() - maxCount.toInt();
      sorted.sliceToArray(startIdx, count.toInt());
    };
  };

  // Check if a category was already asked in this session to avoid repeating the follow-up question
  public func categoryAlreadyAskedInSession(
    messages : List.List<ChatbotMessage>,
    sessionId : Text,
  ) : Bool {
    let history = getLastNMessages(messages, sessionId, 5);
    let askedFollowUp = history.any(func(m : ChatbotMessage) : Bool {
      m.role == "assistant" and
      (m.content.contains(#text "Which type of legal issue") or
       m.content.contains(#text "எந்த வகையான சட்டப் பிரச்சினை") or
       m.content.contains(#text "Could you tell me more about your situation") or
       m.content.contains(#text "is this related to a") or
       m.content.contains(#text "provide more details about your legal issue"))
    });
    askedFollowUp;
  };

  // Extract the last detected category from session history (for multi-turn context)
  // Returns the category that was most recently discussed in the last 5 assistant messages
  public func getContextualCategory(
    messages : List.List<ChatbotMessage>,
    sessionId : Text,
  ) : ?CaseCategory {
    let history = getLastNMessages(messages, sessionId, 10);
    // Look at assistant messages in reverse (most recent first) to find context
    var found : ?CaseCategory = null;
    let reversed = history.reverse();
    for (m in reversed.values()) {
      if (m.role == "assistant" and found == null) {
        // Try to detect what category was previously discussed by scanning content
        let cat = detectCategory(m.content);
        switch (cat) {
          case (?c) { found := ?c };
          case null {};
        };
      };
    };
    found;
  };

  // Check if last 3 assistant responses had the same messageType to detect repetition
  public func isResponseRepeated(
    messages : List.List<ChatbotMessage>,
    sessionId : Text,
    category : ?CaseCategory,
  ) : Bool {
    let history = getLastNMessages(messages, sessionId, 8);
    // Count how many consecutive assistant messages discuss the same category
    var matchCount = 0;
    let reversed = history.reverse();
    for (m in reversed.values()) {
      if (m.role == "assistant") {
        switch (category) {
          case (?cat) {
            let msgCat = detectCategory(m.content);
            switch (msgCat) {
              case (?mc) {
                if (mc == cat) { matchCount += 1 };
              };
              case null {};
            };
          };
          case null {};
        };
      };
    };
    matchCount >= 2;
  };

  // Build a de-duplication prefix for when the same content is being repeated
  func dedupePrefix(tamil : Bool) : Text {
    if (tamil) {
      "முன்பு குறிப்பிட்டதை மேலும் விளக்குகிறேன்...\n\n"
    } else {
      "To add to what I mentioned earlier...\n\n"
    };
  };

  // ── Keyword-based primary response builder ────────────────────────

  public func buildKeywordResponse(
    req : ChatbotRequest,
    messages : List.List<ChatbotMessage>,
  ) : ChatbotResponse {
    let sanitized = sanitizeMessage(req.message);
    let detectedLang = detectLanguage(sanitized);
    let tamil = isTamil(detectedLang);

    // Wizard step handling — advance through wizard steps
    switch (req.wizardStep) {
      case (?step) {
        if (not isValidWizardStep(step)) {
          return {
            message = if (tamil) { "தவறான படி." } else { "Invalid wizard step." };
            messageType = #error;
            disclaimer = null;
            followUpQuestions = [];
            wizardStep = null;
            detectedLanguage = detectedLang;
            suggestedActions = [];
            detectedCategory = null;
          };
        };
        if (tamil) { wizardStepResponseTa(step, detectedLang) }
        else { wizardStepResponseEn(step, detectedLang) };
      };
      case null {
        // Greeting detection
        if (isGreeting(sanitized)) {
          if (tamil) { greetingTa() } else { greetingEn() };
        }
        // Wizard trigger
        else if (isWizardTrigger(sanitized)) {
          if (tamil) { wizardStartTa() } else { wizardStartEn() };
        }
        // Escalation / urgent help trigger
        else if (isEscalationTrigger(sanitized)) {
          if (tamil) { escalationOfferTa() } else { escalationOfferEn() };
        }
        else {
          // Category-based guidance with multi-turn context
          let directCat = detectCategory(sanitized);

          // If no direct match, check if the user's message is a follow-up
          // to a previously detected category (e.g., "what are the penalties?" after cybercrime)
          let catOpt : ?CaseCategory = switch (directCat) {
            case (?c) { ?c };
            case null {
              // Multi-turn context: check if message contains penalty/punishment/penalty/
              // procedure follow-up keywords and inherit category from context
              let lower = sanitized.toLower();
              let isFollowUp =
                lower.contains(#text "penalt") or lower.contains(#text "punishment") or
                lower.contains(#text "sentence") or lower.contains(#text "fine") or
                lower.contains(#text "how much") or lower.contains(#text "how long") or
                lower.contains(#text "what section") or lower.contains(#text "which section") or
                lower.contains(#text "what act") or lower.contains(#text "which law") or
                lower.contains(#text "what are my rights") or lower.contains(#text "next step") or
                lower.contains(#text "what to do") or lower.contains(#text "how to file") or
                lower.contains(#text "documents needed") or lower.contains(#text "documents required") or
                lower.contains(#text "what documents") or lower.contains(#text "required documents") or
                lower.contains(#text "evidence") or lower.contains(#text "proof") or
                lower.contains(#text "compensation") or lower.contains(#text "damages") or
                lower.contains(#text "தண்டனை") or lower.contains(#text "சட்டம்") or
                lower.contains(#text "அடுத்த படி") or lower.contains(#text "என்ன செய்வது") or
                lower.contains(#text "ஆவணங்கள்") or lower.contains(#text "ஆதாரம்");
              if (isFollowUp) {
                getContextualCategory(messages, req.sessionId)
              } else {
                null
              };
            };
          };

          switch (catOpt) {
            case (?cat) {
              let repeated = isResponseRepeated(messages, req.sessionId, ?cat);
              let (rawMsg, followUps) = if (tamil) { guidanceTa(cat) } else { guidanceEn(cat) };
              let msg = if (repeated) { dedupePrefix(tamil) # rawMsg } else { rawMsg };
              let disc = if (tamil) { ?disclaimerTa } else { ?disclaimerEn };
              let actions = suggestedActionsForCategory(cat);
              {
                message = msg;
                messageType = #guidance;
                disclaimer = disc;
                followUpQuestions = followUps;
                wizardStep = null;
                detectedLanguage = detectedLang;
                suggestedActions = actions;
                detectedCategory = ?cat;
              };
            };
            case null {
              // Vague query — ask for category unless already asked in this session
              let alreadyAsked = categoryAlreadyAskedInSession(messages, req.sessionId);
              if (alreadyAsked) {
                {
                  message = if (tamil) {
                    "உங்கள் கேள்விக்கு நான் சரியான வழிகாட்டுதல் வழங்க, வழக்கு வகையை குறிப்பிடவும் அல்லது வழக்கு தாக்கல் வழிகாட்டியை தொடங்கவும்."
                  } else {
                    "To provide accurate legal guidance, please specify the type of legal issue you're facing, or type 'file a case' to start the filing wizard."
                  };
                  messageType = #followUp;
                  disclaimer = if (tamil) { ?disclaimerTa } else { ?disclaimerEn };
                  followUpQuestions = if (tamil) {
                    ["வழக்கு தாக்கல்", "நிர்வாகியிடம் அனுப்ப", "சட்ட கேள்வி"]
                  } else {
                    ["File a case", "Escalate to admin", "Ask a legal question"]
                  };
                  wizardStep = null;
                  detectedLanguage = detectedLang;
                  suggestedActions = [
                    { actionType = #fileCaseButton; buttonLabel = if (tamil) { "வழக்கு தாக்கல்" } else { "File a Case" } },
                    { actionType = #viewLawyersButton; buttonLabel = if (tamil) { "வழக்கறிஞர் பார்க்க" } else { "View Lawyers" } },
                    { actionType = #contactHelplineButton; buttonLabel = if (tamil) { "உதவி எண்" } else { "Contact Helpline" } },
                  ];
                  detectedCategory = null;
                };
              } else {
                if (tamil) { vagueCategoryResponseTa() }
                else { vagueCategoryResponseEn() };
              };
            };
          };
        };
      };
    };
  };

  // Keep backward-compatible alias for existing callers
  public func buildResponse(
    req : ChatbotRequest,
    messages : List.List<ChatbotMessage>,
  ) : ChatbotResponse {
    buildKeywordResponse(req, messages);
  };

  // ── Message history ──────────────────────────────────────────────

  public func addUserMessage(
    messages : List.List<ChatbotMessage>,
    nextId : Nat,
    sessionId : Text,
    content : Text,
    language : Text,
  ) : ChatbotMessage {
    let msg : ChatbotMessage = {
      id = nextId;
      sessionId = sessionId;
      role = "user";
      content = content;
      language = language;
      timestamp = Time.now();
    };
    messages.add(msg);
    msg;
  };

  public func addAssistantMessage(
    messages : List.List<ChatbotMessage>,
    nextId : Nat,
    sessionId : Text,
    content : Text,
    language : Text,
  ) : ChatbotMessage {
    let msg : ChatbotMessage = {
      id = nextId;
      sessionId = sessionId;
      role = "assistant";
      content = content;
      language = language;
      timestamp = Time.now();
    };
    messages.add(msg);
    msg;
  };

  // Store escalation record as a special message role="escalation"
  public func addEscalationMessage(
    messages : List.List<ChatbotMessage>,
    nextId : Nat,
    sessionId : Text,
    summary : Text,
    language : Text,
  ) : ChatbotMessage {
    let msg : ChatbotMessage = {
      id = nextId;
      sessionId = sessionId;
      role = "escalation";
      content = summary;
      language = language;
      timestamp = Time.now();
    };
    messages.add(msg);
    msg;
  };

  public func getHistory(
    messages : List.List<ChatbotMessage>,
    sessionId : Text,
  ) : [ChatbotMessage] {
    let filtered = messages.filter(func(m : ChatbotMessage) : Bool {
      m.sessionId == sessionId
    });
    let sorted = filtered.sort(func(a : ChatbotMessage, b : ChatbotMessage) : { #less; #equal; #greater } {
      Int.compare(a.timestamp, b.timestamp)
    });
    sorted.toArray();
  };

  // ── Rate limiting (escalation) ────────────────────────────────────

  // 1 hour in nanoseconds
  let oneHourNs : Int = 3_600_000_000_000;
  let maxEscalationsPerHour : Nat = 5;

  // Check if user has exceeded rate limit; update count if allowed
  // Returns true if allowed, false if rate limited
  public func checkAndUpdateEscalationRate(
    rateLimits : Map.Map<Nat, EscalationRateEntry>,
    userId : Nat,
  ) : Bool {
    let now = Time.now();
    switch (rateLimits.get(userId)) {
      case null {
        // First escalation
        rateLimits.add(userId, { userId = userId; count = 1; windowStart = now });
        true;
      };
      case (?entry) {
        let elapsed = now - entry.windowStart;
        if (elapsed > oneHourNs) {
          // Window expired — reset
          rateLimits.add(userId, { userId = userId; count = 1; windowStart = now });
          true;
        } else if (entry.count < maxEscalationsPerHour) {
          // Within window and under limit
          rateLimits.add(userId, { entry with count = entry.count + 1 });
          true;
        } else {
          // Rate limited
          false;
        };
      };
    };
  };

  // ── Rate limiting (chat query) ────────────────────────────────────

  // 10 minutes in nanoseconds
  let tenMinutesNs : Int = 600_000_000_000;
  let maxQueriesPerWindow : Nat = 20;

  // Check if session has exceeded chat rate limit; update count if allowed
  // Returns true if allowed, false if rate limited
  public func checkAndUpdateChatRate(
    rateLimits : Map.Map<Text, ChatRateEntry>,
    sessionId : Text,
  ) : Bool {
    let now = Time.now();
    switch (rateLimits.get(sessionId)) {
      case null {
        rateLimits.add(sessionId, { sessionId = sessionId; count = 1; windowStart = now });
        true;
      };
      case (?entry) {
        let elapsed = now - entry.windowStart;
        if (elapsed > tenMinutesNs) {
          rateLimits.add(sessionId, { sessionId = sessionId; count = 1; windowStart = now });
          true;
        } else if (entry.count < maxQueriesPerWindow) {
          rateLimits.add(sessionId, { entry with count = entry.count + 1 });
          true;
        } else {
          false;
        };
      };
    };
  };

  // ── Case comments ────────────────────────────────────────────────

  public func addComment(
    comments : List.List<CaseComment>,
    nextId : Nat,
    caseId : Nat,
    authorId : Nat,
    authorRole : CommonTypes.Role,
    content : Text,
  ) : CaseComment {
    let comment : CaseComment = {
      id = nextId;
      caseId = caseId;
      authorId = authorId;
      authorRole = authorRole;
      content = content;
      createdAt = Time.now();
    };
    comments.add(comment);
    comment;
  };

  public func getCommentsByCaseId(
    comments : List.List<CaseComment>,
    caseId : Nat,
  ) : [CaseComment] {
    let filtered = comments.filter(func(c : CaseComment) : Bool { c.caseId == caseId });
    let sorted = filtered.sort(func(a : CaseComment, b : CaseComment) : { #less; #equal; #greater } {
      Int.compare(a.createdAt, b.createdAt)
    });
    sorted.toArray();
  };
};
