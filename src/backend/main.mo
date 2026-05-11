import AuthTypes "types/auth";
import CaseTypes "types/cases";
import ChatbotTypes "types/chatbot";
import LawyerTypes "types/lawyers";
import SupportTypes "types/support";
import HelplineTypes "types/helplines-and-case-links";
import CaseInfoTypes "types/case-info";
import AuthMixin "mixins/auth-api";
import CasesMixin "mixins/cases-api";
import ChatbotMixin "mixins/chatbot-api";
import LawyersMixin "mixins/lawyers-api";
import SupportMixin "mixins/support-api";
import HelplinesMixin "mixins/helplines-and-case-links-api";
import CaseInfoMixin "mixins/case-info-api";
import AuthLib "lib/auth";
import CaseInfoLib "lib/case-info";


import List "mo:core/List";
import Map "mo:core/Map";
import Time "mo:core/Time";
import LawyerCardTypes "types/lawyer-card";
import LawyerCardMixin "mixins/lawyer-card-api";



actor {
  // --- Auth / User state ---
  let users = List.empty<AuthTypes.User>();
  let sessions = Map.empty<Text, AuthTypes.Session>();

  // --- Cases and chat state ---
  let cases = List.empty<CaseTypes.Case>();
  let messages = List.empty<CaseTypes.ChatMessage>();

  // --- Lawyer state ---
  let lawyers = List.empty<LawyerTypes.Lawyer>();

  // --- Lawyer Card state ---
  let lawyerCards = List.empty<LawyerCardTypes.LawyerCard>();

  // --- Support state ---
  let complaints = List.empty<SupportTypes.Complaint>();
  let lawyerRequests = List.empty<SupportTypes.LawyerRequest>();
  let notifications = List.empty<SupportTypes.Notification>();

  // --- Chatbot & case comments state ---
  let chatbotMessages = List.empty<ChatbotTypes.ChatbotMessage>();
  let caseComments = List.empty<ChatbotTypes.CaseComment>();
  let escalationRateLimits = Map.empty<Nat, ChatbotTypes.EscalationRateEntry>();
  let chatQueryRateLimits = Map.empty<Text, ChatbotTypes.ChatRateEntry>();

  // --- Helplines & case filing links state ---
  let helplines = List.empty<HelplineTypes.Helpline>();
  let caseFilingLinks = List.empty<HelplineTypes.CaseFilingLink>();

  // --- Case Info state ---
  let caseInfoStore = List.empty<CaseInfoTypes.CaseInfo>();

  // --- Seed default admin and lawyers on first start ---
  if (users.size() == 0) {
    let adminSalt = AuthLib.generateSalt(1);
    let adminUser : AuthTypes.User = {
      id = 1;
      email = "admin@gmail.com";
      passwordHash = AuthLib.hashPassword("admin@123", adminSalt);
      salt = adminSalt;
      role = #Admin;
      name = "Administrator";
      phone = null;
      createdAt = Time.now();
      isFirstLogin = false;
      lawyerStatus = null;
    };
    users.add(adminUser);

    // Seeded lawyer: Priya Sharma
    let priyaSalt = AuthLib.generateSalt(2);
    let priyaUser : AuthTypes.User = {
      id = 2;
      email = "priya@bono.law";
      passwordHash = AuthLib.hashPassword("lawyer123", priyaSalt);
      salt = priyaSalt;
      role = #Lawyer;
      name = "Priya Sharma";
      phone = ?"+91-9876543215";
      createdAt = Time.now();
      isFirstLogin = false;
      lawyerStatus = ?#Approved;
    };
    users.add(priyaUser);
    lawyers.add({
      id = 1;
      userId = 2;
      name = "Priya Sharma";
      email = "priya@bono.law";
      specialization = "General Practice";
      phone = "+91-9876543215";
      experience = "7 years";
      status = #Approved;
      createdAt = Time.now();
      approvedAt = ?Time.now();
    });

    // Arun Kumar — Criminal Law
    let arunSalt = AuthLib.generateSalt(3);
    users.add({
      id = 3;
      email = "arun.kumar@bono.law";
      passwordHash = AuthLib.hashPassword("lawyer123", arunSalt);
      salt = arunSalt;
      role = #Lawyer;
      name = "Arun Kumar";
      phone = ?"+91-9876543210";
      createdAt = Time.now();
      isFirstLogin = false;
      lawyerStatus = ?#Approved;
    });
    lawyers.add({
      id = 2;
      userId = 3;
      name = "Arun Kumar";
      email = "arun.kumar@bono.law";
      specialization = "Criminal Law";
      phone = "+91-9876543210";
      experience = "8 years";
      status = #Approved;
      createdAt = Time.now();
      approvedAt = ?Time.now();
    });

    // Meera Nair — Family Law
    let meeraSalt = AuthLib.generateSalt(4);
    users.add({
      id = 4;
      email = "meera.nair@bono.law";
      passwordHash = AuthLib.hashPassword("lawyer123", meeraSalt);
      salt = meeraSalt;
      role = #Lawyer;
      name = "Meera Nair";
      phone = ?"+91-9876543211";
      createdAt = Time.now();
      isFirstLogin = false;
      lawyerStatus = ?#Approved;
    });
    lawyers.add({
      id = 3;
      userId = 4;
      name = "Meera Nair";
      email = "meera.nair@bono.law";
      specialization = "Family Law";
      phone = "+91-9876543211";
      experience = "12 years";
      status = #Approved;
      createdAt = Time.now();
      approvedAt = ?Time.now();
    });

    // Vikram Singh — Property Law
    let vikramSalt = AuthLib.generateSalt(5);
    users.add({
      id = 5;
      email = "vikram.singh@bono.law";
      passwordHash = AuthLib.hashPassword("lawyer123", vikramSalt);
      salt = vikramSalt;
      role = #Lawyer;
      name = "Vikram Singh";
      phone = ?"+91-9876543212";
      createdAt = Time.now();
      isFirstLogin = false;
      lawyerStatus = ?#Approved;
    });
    lawyers.add({
      id = 4;
      userId = 5;
      name = "Vikram Singh";
      email = "vikram.singh@bono.law";
      specialization = "Property Law";
      phone = "+91-9876543212";
      experience = "15 years";
      status = #Approved;
      createdAt = Time.now();
      approvedAt = ?Time.now();
    });

    // Sunita Patel — Cyber Law
    let sunitaSalt = AuthLib.generateSalt(6);
    users.add({
      id = 6;
      email = "sunita.patel@bono.law";
      passwordHash = AuthLib.hashPassword("lawyer123", sunitaSalt);
      salt = sunitaSalt;
      role = #Lawyer;
      name = "Sunita Patel";
      phone = ?"+91-9876543213";
      createdAt = Time.now();
      isFirstLogin = false;
      lawyerStatus = ?#Approved;
    });
    lawyers.add({
      id = 5;
      userId = 6;
      name = "Sunita Patel";
      email = "sunita.patel@bono.law";
      specialization = "Cyber Law";
      phone = "+91-9876543213";
      experience = "6 years";
      status = #Approved;
      createdAt = Time.now();
      approvedAt = ?Time.now();
    });

    // Rajesh Iyer — Consumer Law
    let rajeshSalt = AuthLib.generateSalt(7);
    users.add({
      id = 7;
      email = "rajesh.iyer@bono.law";
      passwordHash = AuthLib.hashPassword("lawyer123", rajeshSalt);
      salt = rajeshSalt;
      role = #Lawyer;
      name = "Rajesh Iyer";
      phone = ?"+91-9876543214";
      createdAt = Time.now();
      isFirstLogin = false;
      lawyerStatus = ?#Approved;
    });
    lawyers.add({
      id = 6;
      userId = 7;
      name = "Rajesh Iyer";
      email = "rajesh.iyer@bono.law";
      specialization = "Consumer Law";
      phone = "+91-9876543214";
      experience = "10 years";
      status = #Approved;
      createdAt = Time.now();
      approvedAt = ?Time.now();
    });
  };

  // --- Seed CaseInfo entries on first start ---
  if (caseInfoStore.size() == 0) {
    var nextCaseInfoId : Nat = 1;

    // 1. Cybercrime
    ignore CaseInfoLib.add(caseInfoStore, nextCaseInfoId, {
      category = "Cybercrime";
      definition = "Cybercrime refers to criminal activities carried out using computers, networks, or the internet. This includes hacking, online fraud, identity theft, cyberstalking, data breaches, and the creation or distribution of malicious software.";
      legalSections = "Information Technology Act, 2000 (amended 2008): Section 43 (damage to computer), Section 66 (computer related offences), Section 66C (identity theft), Section 66D (cheating by personation using computer resource), Section 67 (obscene material), Section 72 (breach of confidentiality). IPC: Sections 420 (cheating), 468 (forgery for purpose of cheating), 471 (using forged document).";
      solutions = "1. Immediately report to cybercrime.gov.in or call 1930 (National Cyber Crime Helpline). 2. Contact your bank immediately if financial fraud is involved to freeze transactions. 3. Preserve all digital evidence (screenshots, emails, transaction records). 4. File a complaint with the local police cyber cell. 5. Consult a cyber law specialist for legal remedies including civil suits for damages.";
      steps = "Step 1: Visit cybercrime.gov.in and file an online complaint. Step 2: Note the complaint number for tracking. Step 3: Alternatively, visit your nearest police station and request the cyber cell. Step 4: Submit a written complaint with all evidence. Step 5: Obtain an FIR copy. Step 6: Follow up with the investigating officer regularly.";
      requiredDocs = "1. Screenshots of the crime (offensive content, fraudulent communications). 2. Device information (make, model, IMEI if mobile). 3. Bank statements and transaction records if financial fraud. 4. Email headers and chat logs. 5. Identity proof (Aadhaar/PAN). 6. Any correspondence with the accused.";
    });
    nextCaseInfoId += 1;

    // 2. Family Disputes
    ignore CaseInfoLib.add(caseInfoStore, nextCaseInfoId, {
      category = "Family Disputes";
      definition = "Family disputes cover a broad range of legal issues including divorce, judicial separation, child custody and guardianship, maintenance and alimony, adoption, domestic violence, matrimonial property disputes, and inheritance conflicts among family members.";
      legalSections = "Hindu Marriage Act, 1955 (for Hindus). Muslim Personal Law (Shariat) Application Act, 1937. Special Marriage Act, 1954 (for inter-religion/civil marriages). Protection of Women from Domestic Violence Act, 2005. Guardian and Wards Act, 1890. Hindu Minority and Guardianship Act, 1956. Code of Criminal Procedure Section 125 (maintenance). Hindu Succession Act, 1956.";
      solutions = "1. Attempt mediation and family counselling as the first step. 2. File for interim maintenance if financial support is needed urgently. 3. Seek a protection order under DV Act if safety is a concern. 4. Engage a family law specialist for divorce or custody proceedings. 5. Apply for legal aid if you cannot afford a lawyer (available at District Legal Services Authority).";
      steps = "Step 1: Consult a family law advocate to assess your case. Step 2: Attempt mediation through a registered family mediator or court-annexed mediation centre. Step 3: If mediation fails, file a petition in the Family Court of your jurisdiction. Step 4: Attend all court hearings and submit required documents. Step 5: Comply with interim orders (maintenance, custody visitation) while the case is pending.";
      requiredDocs = "1. Marriage certificate or proof of marriage. 2. Identity proofs of both parties (Aadhaar, PAN, Passport). 3. Address proof. 4. Birth certificates of children (if custody is involved). 5. Income proof (salary slips, IT returns) for maintenance claims. 6. Photographs from the marriage. 7. Any prenuptial agreement or written settlement. 8. Medical reports if domestic violence is alleged.";
    });
    nextCaseInfoId += 1;

    // 3. Property Issues
    ignore CaseInfoLib.add(caseInfoStore, nextCaseInfoId, {
      category = "Property Issues";
      definition = "Property issues encompass disputes related to ownership and title of land or buildings, illegal occupation or encroachment, landlord-tenant disputes, co-owner conflicts, fraudulent sale or mortgage of property, property inheritance disputes, and government acquisition of property.";
      legalSections = "Transfer of Property Act, 1882. Registration Act, 1908. Specific Relief Act, 1963. Code of Civil Procedure, 1908 (suits for possession, injunction). Indian Easements Act, 1882. Rent Control Acts (state-specific). Land Acquisition Act / Right to Fair Compensation and Transparency in Land Acquisition, Rehabilitation and Resettlement Act, 2013. IPC Sections 420, 467, 468 (fraud and forgery in property matters).";
      solutions = "1. Send a legal notice to the opposing party through a lawyer. 2. File a civil suit for declaration of title and injunction. 3. Approach the Revenue Court or Tehsildar for land record corrections. 4. File a complaint with the police if criminal fraud or illegal occupation is involved. 5. Approach the Real Estate Regulatory Authority (RERA) for disputes with builders/developers.";
      steps = "Step 1: Gather all original property documents and get certified copies of revenue records. Step 2: Consult a property lawyer to assess title and strength of your claim. Step 3: Send a legal notice demanding vacation or resolution within 30 days. Step 4: If unresolved, file a civil suit in the appropriate District Court. Step 5: Apply for an ad-interim injunction to prevent any further alienation of the property. Step 6: Attend all hearings and produce witnesses and documentary evidence.";
      requiredDocs = "1. Title deed / sale deed. 2. Sale agreement (if purchase is pending). 3. Property tax receipts. 4. Encumbrance certificate from Sub-Registrar Office. 5. Khata / mutation records from Revenue Department. 6. Survey/sketch of the property. 7. Loan/mortgage documents if applicable. 8. Identity and address proof. 9. Photographs of the property.";
    });
    nextCaseInfoId += 1;

    // 4. Criminal Cases
    ignore CaseInfoLib.add(caseInfoStore, nextCaseInfoId, {
      category = "Criminal Cases";
      definition = "Criminal cases involve offences defined under the Indian Penal Code (IPC) / Bharatiya Nyaya Sanhita (BNS) and other special laws, where the state prosecutes individuals for acts that are harmful to society. These include theft, assault, murder, rape, kidnapping, extortion, cheating, and other cognizable and non-cognizable offences.";
      legalSections = "Bharatiya Nyaya Sanhita, 2023 (replaced IPC 1860 from July 2024): key sections include theft (Section 303), robbery (Section 309), assault (Section 115), murder (Section 101), cheating (Section 316). Code of Criminal Procedure / Bharatiya Nagarik Suraksha Sanhita, 2023. Indian Evidence Act / Bharatiya Sakshya Adhiniyam, 2023. Special Acts: POCSO Act, SC/ST (Prevention of Atrocities) Act, NDPS Act, etc.";
      solutions = "1. File an FIR immediately at the nearest police station for cognizable offences. 2. For non-cognizable offences, file a complaint before the Magistrate. 3. Engage a criminal defence lawyer if you are the accused. 4. Apply for anticipatory bail or regular bail through the Sessions Court or High Court. 5. Victims can engage an advocate to assist the prosecution or file a private complaint.";
      steps = "Step 1: Approach the nearest police station and report the offence. Step 2: Request that an FIR be registered (mandatory for cognizable offences). Step 3: If police refuse, file a complaint before the Judicial Magistrate under Section 156(3) CrPC / BNSS. Step 4: Collect the FIR copy and case diary number. Step 5: Consult a criminal lawyer immediately. Step 6: Preserve and submit all evidence — physical, digital, and witness testimony. Step 7: Attend all court dates; comply with bail conditions if applicable.";
      requiredDocs = "1. FIR copy (if already registered). 2. Identity proof of complainant/victim. 3. Medical reports (in case of physical assault or injury). 4. Witness names and contact details. 5. CCTV footage or digital evidence. 6. Photographs of the scene or injuries. 7. Any documentary evidence related to the offence. 8. Previous complaints or correspondence with police.";
    });
    nextCaseInfoId += 1;

    // 5. Consumer Complaints
    ignore CaseInfoLib.add(caseInfoStore, nextCaseInfoId, {
      category = "Consumer Complaints";
      definition = "Consumer complaints cover disputes where a consumer has been subjected to unfair trade practices, deficiency in service, defective goods, overcharging, misleading advertisements, or denial of rights by sellers, service providers, e-commerce platforms, banks, insurance companies, hospitals, and other businesses.";
      legalSections = "Consumer Protection Act, 2019. Consumer Protection (E-Commerce) Rules, 2020. Consumer Protection (Mediation) Regulations, 2020. Insurance Regulatory and Development Authority (IRDA) Act, 1999 (for insurance disputes). Banking Ombudsman Scheme (for banking grievances). Real Estate (Regulation and Development) Act, 2016 — RERA (for builder disputes).";
      solutions = "1. First send a written complaint/legal notice to the company's grievance officer. 2. If unresolved within 30 days, file an online complaint at edaakhil.nic.in (National Consumer Dispute Redressal Portal). 3. For small claims up to ₹50 lakhs: District Consumer Commission. 4. For claims between ₹50 lakhs and ₹2 crores: State Consumer Commission. 5. For claims above ₹2 crores: National Consumer Disputes Redressal Commission (NCDRC). 6. Mediation is available at all stages.";
      steps = "Step 1: Send a written grievance to the company's customer care/grievance officer. Step 2: Preserve all receipts, bills, contracts, and correspondence. Step 3: If not resolved within 30 days, visit edaakhil.nic.in and register as a consumer. Step 4: File the complaint online, upload supporting documents and pay the nominal fee. Step 5: Track the case status online. Step 6: Attend hearings (online or in person) as scheduled by the Consumer Commission. Step 7: The Commission may award compensation, replacement, refund, or punitive damages.";
      requiredDocs = "1. Purchase receipt / invoice / bill. 2. Warranty card / service agreement. 3. Product packaging and defect photographs. 4. All written correspondence with the company. 5. Email/chat screenshots of complaints. 6. Medical bills if health/food related harm occurred. 7. Identity proof (Aadhaar/PAN). 8. Bank statement showing payment. 9. Any advertisement/offer that was misleading.";
    });
    nextCaseInfoId += 1;
  };

  // --- Mixin inclusions ---
  include AuthMixin(users, sessions, notifications);
  include CasesMixin(cases, messages, users, sessions, lawyers, notifications);
  include ChatbotMixin(chatbotMessages, caseComments, cases, users, sessions, notifications, escalationRateLimits, chatQueryRateLimits, caseInfoStore, lawyers, helplines);
  include LawyersMixin(lawyers, users, sessions, notifications, cases);
  include LawyerCardMixin(lawyerCards, lawyers, users, sessions);
  include SupportMixin(complaints, lawyerRequests, notifications, users, lawyers, cases, sessions);
  include HelplinesMixin(helplines, caseFilingLinks, users, sessions);
  include CaseInfoMixin(caseInfoStore, users, sessions);
};
