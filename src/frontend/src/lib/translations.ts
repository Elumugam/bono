export type TranslationKey =
  // Navigation
  | "nav.home"
  | "nav.about"
  | "nav.howItWorks"
  | "nav.faq"
  | "nav.dashboard"
  | "nav.cases"
  | "nav.fileCase"
  | "nav.chat"
  | "nav.complaints"
  | "nav.lawyerRequest"
  | "nav.chatbot"
  | "nav.voiceChat"
  | "nav.users"
  | "nav.lawyers"
  | "nav.admin"
  | "nav.signIn"
  | "nav.getStarted"
  | "nav.logout"

  // Auth
  | "auth.login"
  | "auth.register"
  | "auth.logout"
  | "auth.email"
  | "auth.password"
  | "auth.name"
  | "auth.phone"
  | "auth.confirmPassword"
  | "auth.forgotPassword"
  | "auth.noAccount"
  | "auth.hasAccount"
  | "auth.loginTitle"
  | "auth.registerTitle"
  | "auth.loginSubtitle"
  | "auth.registerSubtitle"
  | "auth.loginBtn"
  | "auth.registerBtn"
  | "auth.lawyerRegisterTitle"
  | "auth.lawyerRegisterSubtitle"
  | "auth.specialization"
  | "auth.barNumber"
  | "auth.experience"
  | "auth.bio"
  | "auth.changePassword"
  | "auth.newPassword"
  | "auth.confirmNewPassword"
  | "auth.updatePasswordBtn"
  | "auth.googleSignIn"
  | "auth.orContinueWith"
  | "auth.role.user"
  | "auth.role.admin"
  | "auth.role.lawyer"

  // Case Filing
  | "case.fileTitle"
  | "case.fileSubtitle"
  | "case.fullName"
  | "case.phoneNumber"
  | "case.emailAddress"
  | "case.address"
  | "case.caseTitle"
  | "case.caseDescription"
  | "case.caseType"
  | "case.caseMode"
  | "case.onlineCase"
  | "case.offlineCase"
  | "case.uploadDocuments"
  | "case.submitCase"
  | "case.caseTypeSelect"
  | "case.category"
  | "case.personalInformation"
  | "case.caseDetails"
  | "case.reasonForOfflineAssistance"
  | "case.submitOnlineCase"
  | "case.requestOfflineHelp"

  // Case Categories
  | "case.cat.civil"
  | "case.cat.criminal"
  | "case.cat.family"
  | "case.cat.property"
  | "case.cat.cyber"
  | "case.cat.consumer"
  | "case.cat.employment"
  | "case.cat.traffic"
  | "case.cat.other"

  // Case Status
  | "status.pending"
  | "status.assigned"
  | "status.inProgress"
  | "status.resolved"
  | "status.closed"
  | "status.inReview"
  | "status.approved"
  | "status.rejected"
  | "status.open"

  // Dashboard
  | "dashboard.welcome"
  | "dashboard.myCases"
  | "dashboard.activeCases"
  | "dashboard.resolvedCases"
  | "dashboard.pendingCases"
  | "dashboard.totalCases"
  | "dashboard.totalUsers"
  | "dashboard.totalLawyers"
  | "dashboard.openCases"
  | "dashboard.pendingLawyers"
  | "dashboard.totalComplaints"
  | "dashboard.recentActivity"
  | "dashboard.assignedCases"
  | "dashboard.caseUpdates"
  | "dashboard.notifications"

  // Case Actions
  | "action.view"
  | "action.edit"
  | "action.delete"
  | "action.assign"
  | "action.accept"
  | "action.reject"
  | "action.approve"
  | "action.update"
  | "action.submit"
  | "action.cancel"
  | "action.save"
  | "action.close"
  | "action.send"
  | "action.upload"
  | "action.download"
  | "action.search"
  | "action.filter"
  | "action.addNote"
  | "action.addComment"

  // Chatbot (core)
  | "chatbot.title"
  | "chatbot.subtitle"
  | "chatbot.placeholder"
  | "chatbot.send"
  | "chatbot.disclaimer"
  | "chatbot.greeting"
  | "chatbot.textMode"
  | "chatbot.voiceMode"
  | "chatbot.legalGuidelines"
  | "chatbot.fileCase"
  | "chatbot.requestHelp"
  | "chatbot.thinking"
  | "chatbot.voiceResponse"
  | "chatbot.accessButton"
  | "chatbot.voiceChatButton"
  | "chatbot.escalatedCount"

  // Chatbot — Escalation (extended)
  | "chatbot.escalation.confirmed"
  | "chatbot.escalation.offer"

  // Chatbot — States
  | "chatbot.states.listening"
  | "chatbot.states.processing"
  | "chatbot.states.speaking"
  | "chatbot.states.ready"
  | "chatbot.states.thinking"

  // Chatbot — Errors
  | "chatbot.errors.networkError"
  | "chatbot.errors.permissionDenied"
  | "chatbot.errors.noSpeechDetected"
  | "chatbot.errors.processingError"
  | "chatbot.errors.uploadFailed"
  | "chatbot.errors.duplicateSubmission"
  | "chatbot.errors.rateLimitExceeded"
  | "chatbot.errors.validationError"

  // Chatbot — Quick prompts
  | "chatbot.quickPrompts.divorce"
  | "chatbot.quickPrompts.fileComplaint"
  | "chatbot.quickPrompts.propertyDispute"
  | "chatbot.quickPrompts.cyberCrime"
  | "chatbot.quickPrompts.employmentRights"
  | "chatbot.quickPrompts.speakToAdmin"

  // Chatbot — Follow-up
  | "chatbot.followUp.categoryQuestion"
  | "chatbot.followUp.clarifyIssue"
  | "chatbot.followUp.moreDetails"
  | "chatbot.followUp.whichLanguage"

  // Chatbot — Category guidance
  | "chatbot.category.civil"
  | "chatbot.category.criminal"
  | "chatbot.category.family"
  | "chatbot.category.property"
  | "chatbot.category.cyber"
  | "chatbot.category.consumer"
  | "chatbot.category.employment"
  | "chatbot.category.traffic"
  | "chatbot.category.other"

  // Chatbot Wizard (extended)
  | "chatbot.wizard.greeting"
  | "chatbot.wizard.name"
  | "chatbot.wizard.phone"
  | "chatbot.wizard.email"
  | "chatbot.wizard.address"
  | "chatbot.wizard.caseTitle"
  | "chatbot.wizard.description"
  | "chatbot.wizard.caseType"
  | "chatbot.wizard.mode"
  | "chatbot.wizard.documents"
  | "chatbot.wizard.confirm"
  | "chatbot.wizard.complete"
  | "chatbot.wizard.back"
  | "chatbot.wizard.summary"
  // Chatbot Wizard (legacy)
  | "chatbot.wizard.enterName"
  | "chatbot.wizard.describeIssue"
  | "chatbot.wizard.enterLocation"
  | "chatbot.wizard.selectCaseType"
  | "chatbot.wizard.describeInDetail"
  | "chatbot.wizard.reviewCase"
  | "chatbot.wizard.submit"
  | "chatbot.wizard.cancel"
  | "chatbot.wizard.next"
  | "chatbot.wizard.caseFiledSuccess"
  | "chatbot.wizard.viewMyCases"
  | "chatbot.wizard.reviewTitle"
  | "chatbot.wizard.nameLabel"
  | "chatbot.wizard.issueLabel"
  | "chatbot.wizard.locationLabel"
  | "chatbot.wizard.caseTypeLabel"
  | "chatbot.wizard.descriptionLabel"
  | "chatbot.wizard.step"
  | "chatbot.wizard.of"

  // Chatbot Escalation
  | "chatbot.escalate.title"
  | "chatbot.escalate.fileCase"
  | "chatbot.escalate.escalateAdmin"
  | "chatbot.escalate.fullName"
  | "chatbot.escalate.email"
  | "chatbot.escalate.phone"
  | "chatbot.escalate.submit"
  | "chatbot.escalate.cancel"
  | "chatbot.escalate.successMsg"
  | "chatbot.escalate.errorMsg"
  | "chatbot.escalate.sending"

  // Voice Chat
  | "voice.title"
  | "voice.subtitle"
  | "voice.startListening"
  | "voice.stopListening"
  | "voice.listening"
  | "voice.processing"
  | "voice.speaking"
  | "voice.tapToSpeak"
  | "voice.speakNow"
  | "voice.noSpeech"
  | "voice.micRequired"
  | "voice.networkError"
  | "voice.unsupportedLang"
  | "voice.langToggle"
  | "voice.speakerOn"
  | "voice.speakerOff"
  | "voice.voiceModeOn"
  | "voice.voiceModeOff"

  // Error Messages
  | "error.generic"
  | "error.notFound"
  | "error.unauthorized"
  | "error.invalidCredentials"
  | "error.emailTaken"
  | "error.networkError"
  | "error.requiredField"
  | "error.invalidEmail"
  | "error.passwordMismatch"
  | "error.passwordTooShort"
  | "error.uploadFailed"
  | "error.fileTooLarge"

  // Success Messages
  | "success.login"
  | "success.logout"
  | "success.register"
  | "success.caseSubmitted"
  | "success.caseUpdated"
  | "success.messageSent"
  | "success.passwordChanged"
  | "success.complaintSubmitted"
  | "success.lawyerAssigned"
  | "success.noteAdded"

  // Notifications
  | "notif.lawyerAssigned"
  | "notif.caseUpdate"
  | "notif.newMessage"
  | "notif.system"
  | "notif.markAllRead"
  | "notif.noNotifications"
  | "notif.viewAll"

  // General UI
  | "ui.loading"
  | "ui.noData"
  | "ui.search"
  | "ui.filter"
  | "ui.all"
  | "ui.none"
  | "ui.yes"
  | "ui.no"
  | "ui.confirm"
  | "ui.goBack"
  | "ui.readMore"
  | "ui.viewDetails"
  | "ui.language"
  | "ui.darkMode"
  | "ui.lightMode"
  | "ui.of"
  | "ui.page"
  | "ui.items"
  | "ui.emptyState"
  | "ui.emptyStateCases"
  | "ui.emptyStateMessages"
  | "ui.createdAt"
  | "ui.updatedAt"
  | "ui.status"
  | "ui.type"
  | "ui.category"
  | "ui.description"
  | "ui.name"
  | "ui.email"
  | "ui.phone"
  | "ui.role"
  | "ui.actions";

type Translations = Record<TranslationKey, string>;
type TranslationMap = { en: Translations; ta: Translations };

export const translations: TranslationMap = {
  en: {
    // Navigation
    "nav.home": "Home",
    "nav.about": "About",
    "nav.howItWorks": "How It Works",
    "nav.faq": "FAQ",
    "nav.dashboard": "Dashboard",
    "nav.cases": "My Cases",
    "nav.fileCase": "File a Case",
    "nav.chat": "Chat",
    "nav.complaints": "Complaints",
    "nav.lawyerRequest": "Request a Lawyer",
    "nav.chatbot": "AI Legal Assistant",
    "nav.voiceChat": "Voice Chat",
    "nav.users": "Users",
    "nav.lawyers": "Lawyers",
    "nav.admin": "Admin",
    "nav.signIn": "Sign In",
    "nav.getStarted": "Get Started",
    "nav.logout": "Logout",

    // Auth
    "auth.login": "Login",
    "auth.register": "Register",
    "auth.logout": "Logout",
    "auth.email": "Email Address",
    "auth.password": "Password",
    "auth.name": "Full Name",
    "auth.phone": "Phone Number",
    "auth.confirmPassword": "Confirm Password",
    "auth.forgotPassword": "Forgot password?",
    "auth.noAccount": "Don't have an account?",
    "auth.hasAccount": "Already have an account?",
    "auth.loginTitle": "Welcome Back",
    "auth.registerTitle": "Create Account",
    "auth.loginSubtitle": "Sign in to access your BONO account",
    "auth.registerSubtitle": "Join BONO for free legal assistance",
    "auth.loginBtn": "Sign In",
    "auth.registerBtn": "Create Account",
    "auth.lawyerRegisterTitle": "Register as a Lawyer",
    "auth.lawyerRegisterSubtitle": "Apply to join the BONO legal network",
    "auth.specialization": "Specialization",
    "auth.barNumber": "Bar Number",
    "auth.experience": "Years of Experience",
    "auth.bio": "Professional Bio",
    "auth.changePassword": "Change Password",
    "auth.newPassword": "New Password",
    "auth.confirmNewPassword": "Confirm New Password",
    "auth.updatePasswordBtn": "Update Password",
    "auth.googleSignIn": "Sign in with Google",
    "auth.orContinueWith": "or continue with",
    "auth.role.user": "User",
    "auth.role.admin": "Admin",
    "auth.role.lawyer": "Lawyer",

    // Case Filing
    "case.fileTitle": "File a Case",
    "case.fileSubtitle":
      "Provide details about your legal matter and we will connect you with the right help.",
    "case.fullName": "Full Name",
    "case.phoneNumber": "Phone Number",
    "case.emailAddress": "Email Address",
    "case.address": "Address",
    "case.caseTitle": "Case Title",
    "case.caseDescription": "Case Description",
    "case.caseType": "Case Type",
    "case.caseMode": "Case Mode",
    "case.onlineCase": "Online Case",
    "case.offlineCase": "Offline Case",
    "case.uploadDocuments": "Upload Documents",
    "case.submitCase": "Submit Case",
    "case.caseTypeSelect": "Select case type",
    "case.category": "Category",
    "case.personalInformation": "Personal Information",
    "case.caseDetails": "Case Details",
    "case.reasonForOfflineAssistance": "Reason for Offline Assistance",
    "case.submitOnlineCase": "Submit Online Case",
    "case.requestOfflineHelp": "Request Offline Help",

    // Case Categories
    "case.cat.civil": "Civil Case",
    "case.cat.criminal": "Criminal Case",
    "case.cat.family": "Family Case",
    "case.cat.property": "Property Dispute",
    "case.cat.cyber": "Cyber Crime",
    "case.cat.consumer": "Consumer Complaint",
    "case.cat.employment": "Employment Issue",
    "case.cat.traffic": "Traffic Violation",
    "case.cat.other": "Other",

    // Case Status
    "status.pending": "Pending",
    "status.assigned": "Assigned",
    "status.inProgress": "In Progress",
    "status.resolved": "Resolved",
    "status.closed": "Closed",
    "status.inReview": "In Review",
    "status.approved": "Approved",
    "status.rejected": "Rejected",
    "status.open": "Open",

    // Dashboard
    "dashboard.welcome": "Welcome",
    "dashboard.myCases": "My Cases",
    "dashboard.activeCases": "Active Cases",
    "dashboard.resolvedCases": "Resolved Cases",
    "dashboard.pendingCases": "Pending Cases",
    "dashboard.totalCases": "Total Cases",
    "dashboard.totalUsers": "Total Users",
    "dashboard.totalLawyers": "Total Lawyers",
    "dashboard.openCases": "Open Cases",
    "dashboard.pendingLawyers": "Pending Lawyers",
    "dashboard.totalComplaints": "Total Complaints",
    "dashboard.recentActivity": "Recent Activity",
    "dashboard.assignedCases": "Assigned Cases",
    "dashboard.caseUpdates": "Case Updates",
    "dashboard.notifications": "Notifications",

    // Case Actions
    "action.view": "View",
    "action.edit": "Edit",
    "action.delete": "Delete",
    "action.assign": "Assign",
    "action.accept": "Accept",
    "action.reject": "Reject",
    "action.approve": "Approve",
    "action.update": "Update",
    "action.submit": "Submit",
    "action.cancel": "Cancel",
    "action.save": "Save",
    "action.close": "Close",
    "action.send": "Send",
    "action.upload": "Upload",
    "action.download": "Download",
    "action.search": "Search",
    "action.filter": "Filter",
    "action.addNote": "Add Note",
    "action.addComment": "Add Comment",

    // Chatbot
    "chatbot.title": "AI Legal Assistant",
    "chatbot.subtitle": "Get instant answers to your legal questions",
    "chatbot.placeholder": "Ask a legal question...",
    "chatbot.send": "Send",
    "chatbot.disclaimer":
      "This is general legal information, not professional legal advice. Consult a qualified lawyer for your specific case.",
    "chatbot.greeting":
      "Hello! I am your BONO AI Legal Assistant. I can help answer legal questions, guide you through case filing, and provide general legal information. How can I help you today?",
    "chatbot.textMode": "Text Mode",
    "chatbot.voiceMode": "Voice Mode",
    "chatbot.legalGuidelines": "Legal Guidelines",
    "chatbot.fileCase": "File a Case",
    "chatbot.requestHelp": "Request Help",
    "chatbot.thinking": "Thinking...",
    "chatbot.voiceResponse": "Voice Response",
    "chatbot.accessButton": "Chat with Legal Assistant",
    "chatbot.voiceChatButton": "Voice Chat",
    "chatbot.escalatedCount": "Chatbot Escalations",

    // Chatbot — Escalation (extended)
    "chatbot.escalation.confirmed":
      "Your case has been forwarded to an admin for further assistance. You will receive an update shortly.",
    "chatbot.escalation.offer":
      "Would you like to speak with an admin for more help?",

    // Chatbot — States
    "chatbot.states.listening": "Listening...",
    "chatbot.states.processing": "Processing...",
    "chatbot.states.speaking": "Speaking...",
    "chatbot.states.ready": "Ready",
    "chatbot.states.thinking": "Thinking...",

    // Chatbot — Errors
    "chatbot.errors.networkError":
      "Network error — please check your connection and try again.",
    "chatbot.errors.permissionDenied":
      "Microphone permission denied. Please allow access in your browser settings.",
    "chatbot.errors.noSpeechDetected":
      "No speech detected. Please speak clearly or try typing your question.",
    "chatbot.errors.processingError":
      "There was an error processing your request. Please try again.",
    "chatbot.errors.uploadFailed":
      "Document upload failed. Please check the file and try again.",
    "chatbot.errors.duplicateSubmission":
      "This case appears to have already been submitted. Please check your cases.",
    "chatbot.errors.rateLimitExceeded":
      "Too many requests. Please wait a moment before trying again.",
    "chatbot.errors.validationError":
      "Please fill in all required fields before continuing.",

    // Chatbot — Quick prompts
    "chatbot.quickPrompts.divorce": "What are my rights in a divorce?",
    "chatbot.quickPrompts.fileComplaint": "How do I file a complaint?",
    "chatbot.quickPrompts.propertyDispute":
      "I have a property dispute — what should I do?",
    "chatbot.quickPrompts.cyberCrime": "I am a victim of cyber crime",
    "chatbot.quickPrompts.employmentRights": "What are my employment rights?",
    "chatbot.quickPrompts.speakToAdmin": "I want to speak with an admin",

    // Chatbot — Follow-up
    "chatbot.followUp.categoryQuestion":
      "Which category best describes your legal issue?",
    "chatbot.followUp.clarifyIssue":
      "Could you give me a bit more detail about your situation?",
    "chatbot.followUp.moreDetails":
      "Please describe what happened, when it occurred, and who is involved.",
    "chatbot.followUp.whichLanguage":
      "Which language would you prefer? English or Tamil?",

    // Chatbot — Category guidance
    "chatbot.category.civil":
      "Civil cases involve disputes between individuals or organisations. Gather all contracts, correspondence, and evidence. Consider mediation before litigation.",
    "chatbot.category.criminal":
      "Criminal matters require immediate legal representation. Stay calm, do not make statements without a lawyer, and document everything.",
    "chatbot.category.family":
      "Family law covers marriage, divorce, custody, and maintenance. A family court mediator can often resolve disputes faster than litigation.",
    "chatbot.category.property":
      "Property disputes involve ownership, boundaries, or tenancy. Collect title deeds, rental agreements, and any written communications.",
    "chatbot.category.cyber":
      "Cyber crime includes online fraud, harassment, and data theft. Report to cybercrime.gov.in immediately and preserve all digital evidence.",
    "chatbot.category.consumer":
      "Consumer complaints against products or services can be filed with the Consumer Forum. Keep receipts, invoices, and all correspondence.",
    "chatbot.category.employment":
      "Employment issues include wrongful termination, wage disputes, and harassment. Your employer must follow the Industrial Disputes Act.",
    "chatbot.category.traffic":
      "Traffic violation appeals can be filed with the Motor Accidents Claims Tribunal. Gather the FIR, challan, and witness statements.",
    "chatbot.category.other":
      "If your issue does not fit a standard category, describe it in detail and an admin will help classify and route your case.",

    // Chatbot Wizard (extended)
    "chatbot.wizard.greeting":
      "I will guide you step by step through filing your case. Let us start with your name.",
    "chatbot.wizard.name":
      "Please enter your full name as it appears on official documents.",
    "chatbot.wizard.phone":
      "Please provide your phone number so we can contact you.",
    "chatbot.wizard.email": "Please enter your email address for case updates.",
    "chatbot.wizard.address":
      "Please enter your current address (city and district).",
    "chatbot.wizard.caseTitle": "Give your case a brief, descriptive title.",
    "chatbot.wizard.description":
      "Describe your case in detail — what happened, when, and who is involved.",
    "chatbot.wizard.caseType":
      "Select the category that best fits your case: Civil, Criminal, Family, Property Dispute, Cyber Crime, Consumer Complaint, Employment Issue, Traffic Violation, or Other.",
    "chatbot.wizard.mode":
      "Would you like to handle this case online (reviewed remotely) or offline (in-person with a lawyer)?",
    "chatbot.wizard.documents":
      "Do you have any supporting documents (photos, contracts, receipts)? You can upload them now or later.",
    "chatbot.wizard.confirm":
      "Please review the case details below. Type 'confirm' to submit or 'edit' to make changes.",
    "chatbot.wizard.complete":
      "Your case has been filed successfully! You can track its progress in your dashboard.",
    "chatbot.wizard.back": "Back",
    "chatbot.wizard.summary": "Case Summary",

    // Chatbot Wizard (legacy)
    "chatbot.wizard.enterName": "Enter your full name",
    "chatbot.wizard.describeIssue": "Briefly describe your issue",
    "chatbot.wizard.enterLocation": "Your location (city / district)",
    "chatbot.wizard.selectCaseType": "Select case type",
    "chatbot.wizard.describeInDetail": "Describe your case in detail",
    "chatbot.wizard.reviewCase": "Review your case before submitting",
    "chatbot.wizard.submit": "Submit Case",
    "chatbot.wizard.cancel": "Cancel",
    "chatbot.wizard.next": "Next",
    "chatbot.wizard.caseFiledSuccess":
      "Your case has been filed successfully! You can track it in your dashboard.",
    "chatbot.wizard.viewMyCases": "View My Cases",
    "chatbot.wizard.reviewTitle": "Case Summary",
    "chatbot.wizard.nameLabel": "Full Name",
    "chatbot.wizard.issueLabel": "Issue",
    "chatbot.wizard.locationLabel": "Location",
    "chatbot.wizard.caseTypeLabel": "Case Type",
    "chatbot.wizard.descriptionLabel": "Description",
    "chatbot.wizard.step": "Step",
    "chatbot.wizard.of": "of",

    // Chatbot Escalation
    "chatbot.escalate.title": "Escalate to Admin",
    "chatbot.escalate.fileCase": "File a Case (Guided)",
    "chatbot.escalate.escalateAdmin": "Escalate to Admin",
    "chatbot.escalate.fullName": "Full Name",
    "chatbot.escalate.email": "Email Address",
    "chatbot.escalate.phone": "Phone Number",
    "chatbot.escalate.submit": "Send to Admin",
    "chatbot.escalate.cancel": "Cancel",
    "chatbot.escalate.successMsg":
      "Your case has been forwarded to an admin for further assistance. An admin will review your case and contact you soon.",
    "chatbot.escalate.errorMsg":
      "Failed to escalate. Please try again or file a case directly.",
    "chatbot.escalate.sending": "Sending...",

    // Voice Chat
    "voice.title": "Voice Chat",
    "voice.subtitle": "Speak naturally in English or Tamil",
    "voice.startListening": "Start Listening",
    "voice.stopListening": "Stop",
    "voice.listening": "Listening...",
    "voice.processing": "Processing...",
    "voice.speaking": "Speaking...",
    "voice.tapToSpeak": "Tap to Speak",
    "voice.speakNow": "Speak now — I am listening",
    "voice.noSpeech": "No voice detected, please try again",
    "voice.micRequired": "Microphone access required",
    "voice.networkError": "Network error — please check your connection",
    "voice.unsupportedLang": "Language not supported by your browser",
    "voice.langToggle": "Switch Language",
    "voice.speakerOn": "Speaker On",
    "voice.speakerOff": "Speaker Off",
    "voice.voiceModeOn": "Voice Mode On",
    "voice.voiceModeOff": "Voice Mode Off",

    // Error Messages
    "error.generic": "Something went wrong. Please try again.",
    "error.notFound": "Page not found",
    "error.unauthorized": "You are not authorized to view this page",
    "error.invalidCredentials": "Invalid email or password",
    "error.emailTaken": "Email is already registered",
    "error.networkError": "Network error. Please try again.",
    "error.requiredField": "This field is required",
    "error.invalidEmail": "Please enter a valid email address",
    "error.passwordMismatch": "Passwords do not match",
    "error.passwordTooShort": "Password must be at least 6 characters",
    "error.uploadFailed": "File upload failed",
    "error.fileTooLarge": "File is too large (max 10MB)",

    // Success Messages
    "success.login": "Welcome back!",
    "success.logout": "Logged out successfully",
    "success.register": "Account created successfully",
    "success.caseSubmitted": "Case submitted successfully",
    "success.caseUpdated": "Case updated successfully",
    "success.messageSent": "Message sent",
    "success.passwordChanged": "Password changed successfully",
    "success.complaintSubmitted": "Complaint submitted successfully",
    "success.lawyerAssigned": "Lawyer assigned successfully",
    "success.noteAdded": "Note added successfully",

    // Notifications
    "notif.lawyerAssigned": "Lawyer Assigned",
    "notif.caseUpdate": "Case Updated",
    "notif.newMessage": "New Message",
    "notif.system": "System",
    "notif.markAllRead": "Mark all as read",
    "notif.noNotifications": "No notifications",
    "notif.viewAll": "View all",

    // General UI
    "ui.loading": "Loading...",
    "ui.noData": "No data available",
    "ui.search": "Search",
    "ui.filter": "Filter",
    "ui.all": "All",
    "ui.none": "None",
    "ui.yes": "Yes",
    "ui.no": "No",
    "ui.confirm": "Confirm",
    "ui.goBack": "Go Back",
    "ui.readMore": "Read More",
    "ui.viewDetails": "View Details",
    "ui.language": "Language",
    "ui.darkMode": "Dark Mode",
    "ui.lightMode": "Light Mode",
    "ui.of": "of",
    "ui.page": "Page",
    "ui.items": "items",
    "ui.emptyState": "Nothing here yet",
    "ui.emptyStateCases":
      "No cases found. File your first case to get started.",
    "ui.emptyStateMessages": "No messages yet. Start the conversation.",
    "ui.createdAt": "Created",
    "ui.updatedAt": "Last Updated",
    "ui.status": "Status",
    "ui.type": "Type",
    "ui.category": "Category",
    "ui.description": "Description",
    "ui.name": "Name",
    "ui.email": "Email",
    "ui.phone": "Phone",
    "ui.role": "Role",
    "ui.actions": "Actions",
  },

  ta: {
    // Navigation
    "nav.home": "வீடு",
    "nav.about": "எங்களை பற்றி",
    "nav.howItWorks": "எவ்வாறு செயல்படுகிறது",
    "nav.faq": "அடிக்கடி கேட்கப்படும் கேள்விகள்",
    "nav.dashboard": "டாஷ்போர்டு",
    "nav.cases": "என் வழக்குகள்",
    "nav.fileCase": "வழக்கு தாக்கல்",
    "nav.chat": "அரட்டை",
    "nav.complaints": "புகார்கள்",
    "nav.lawyerRequest": "வழக்கறிஞர் கோரிக்கை",
    "nav.chatbot": "AI சட்ட உதவியாளர்",
    "nav.voiceChat": "குரல் அரட்டை",
    "nav.users": "பயனர்கள்",
    "nav.lawyers": "வழக்கறிஞர்கள்",
    "nav.admin": "நிர்வாகி",
    "nav.signIn": "உள்நுழைவு",
    "nav.getStarted": "தொடங்குங்கள்",
    "nav.logout": "வெளியேறு",

    // Auth
    "auth.login": "உள்நுழைவு",
    "auth.register": "பதிவு செய்க",
    "auth.logout": "வெளியேறு",
    "auth.email": "மின்னஞ்சல் முகவரி",
    "auth.password": "கடவுச்சொல்",
    "auth.name": "முழு பெயர்",
    "auth.phone": "தொலைபேசி எண்",
    "auth.confirmPassword": "கடவுச்சொல் உறுதிப்படுத்தவும்",
    "auth.forgotPassword": "கடவுச்சொல் மறந்துவிட்டதா?",
    "auth.noAccount": "கணக்கு இல்லையா?",
    "auth.hasAccount": "ஏற்கனவே கணக்கு உள்ளதா?",
    "auth.loginTitle": "மீண்டும் வரவேற்கிறோம்",
    "auth.registerTitle": "கணக்கு உருவாக்கு",
    "auth.loginSubtitle": "உங்கள் BONO கணக்கில் உள்நுழையவும்",
    "auth.registerSubtitle": "இலவச சட்ட உதவிக்கு BONO இல் சேரவும்",
    "auth.loginBtn": "உள்நுழைவு",
    "auth.registerBtn": "கணக்கு உருவாக்கு",
    "auth.lawyerRegisterTitle": "வழக்கறிஞராக பதிவு செய்க",
    "auth.lawyerRegisterSubtitle": "BONO சட்ட நெட்வொர்க்கில் சேர விண்ணப்பிக்கவும்",
    "auth.specialization": "நிபுணத்துவம்",
    "auth.barNumber": "பார் எண்",
    "auth.experience": "அனுபவ ஆண்டுகள்",
    "auth.bio": "தொழில்முறை வாழ்க்கை விவரம்",
    "auth.changePassword": "கடவுச்சொல் மாற்றவும்",
    "auth.newPassword": "புதிய கடவுச்சொல்",
    "auth.confirmNewPassword": "புதிய கடவுச்சொல் உறுதிப்படுத்தவும்",
    "auth.updatePasswordBtn": "கடவுச்சொல் புதுப்பிக்கவும்",
    "auth.googleSignIn": "Google மூலம் உள்நுழைக",
    "auth.orContinueWith": "அல்லது தொடரவும்",
    "auth.role.user": "பயனர்",
    "auth.role.admin": "நிர்வாகி",
    "auth.role.lawyer": "வழக்கறிஞர்",

    // Case Filing
    "case.fileTitle": "வழக்கு தாக்கல் செய்க",
    "case.fileSubtitle":
      "உங்கள் சட்ட விஷயம் குறித்த விவரங்களை வழங்குங்கள், நாங்கள் சரியான உதவியை இணைப்போம்.",
    "case.fullName": "முழு பெயர்",
    "case.phoneNumber": "தொலைபேசி எண்",
    "case.emailAddress": "மின்னஞ்சல் முகவரி",
    "case.address": "முகவரி",
    "case.caseTitle": "வழக்கு தலைப்பு",
    "case.caseDescription": "வழக்கு விவரம்",
    "case.caseType": "வழக்கு வகை",
    "case.caseMode": "வழக்கு முறை",
    "case.onlineCase": "ஆன்லைன் வழக்கு",
    "case.offlineCase": "நேரில் வழக்கு",
    "case.uploadDocuments": "ஆவணங்கள் பதிவேற்றம்",
    "case.submitCase": "வழக்கு சமர்ப்பிக்கவும்",
    "case.caseTypeSelect": "வழக்கு வகை தேர்வு செய்க",
    "case.category": "வகை",
    "case.personalInformation": "தனிப்பட்ட தகவல்",
    "case.caseDetails": "வழக்கு விவரங்கள்",
    "case.reasonForOfflineAssistance": "ஆஃப்லைன் உதவிக்கான காரணம்",
    "case.submitOnlineCase": "ஆன்லைன் வழக்கு சமர்ப்பிக்கவும்",
    "case.requestOfflineHelp": "ஆஃப்லைன் உதவி கோருங்கள்",

    // Case Categories
    "case.cat.civil": "சிவில் வழக்கு",
    "case.cat.criminal": "குற்றவியல் வழக்கு",
    "case.cat.family": "குடும்ப வழக்கு",
    "case.cat.property": "சொத்து தகராறு",
    "case.cat.cyber": "சைபர் குற்றம்",
    "case.cat.consumer": "நுகர்வோர் புகார்",
    "case.cat.employment": "வேலை சிக்கல்",
    "case.cat.traffic": "போக்குவரத்து மீறல்",
    "case.cat.other": "மற்றவை",

    // Case Status
    "status.pending": "நிலுவையில்",
    "status.assigned": "ஒதுக்கப்பட்டது",
    "status.inProgress": "செயல்பாட்டில்",
    "status.resolved": "தீர்க்கப்பட்டது",
    "status.closed": "மூடப்பட்டது",
    "status.inReview": "மதிப்பாய்வில்",
    "status.approved": "அங்கீகரிக்கப்பட்டது",
    "status.rejected": "நிராகரிக்கப்பட்டது",
    "status.open": "திறந்திருக்கிறது",

    // Dashboard
    "dashboard.welcome": "வரவேற்கிறோம்",
    "dashboard.myCases": "என் வழக்குகள்",
    "dashboard.activeCases": "செயலில் உள்ள வழக்குகள்",
    "dashboard.resolvedCases": "தீர்க்கப்பட்ட வழக்குகள்",
    "dashboard.pendingCases": "நிலுவையிலான வழக்குகள்",
    "dashboard.totalCases": "மொத்த வழக்குகள்",
    "dashboard.totalUsers": "மொத்த பயனர்கள்",
    "dashboard.totalLawyers": "மொத்த வழக்கறிஞர்கள்",
    "dashboard.openCases": "திறந்த வழக்குகள்",
    "dashboard.pendingLawyers": "நிலுவையிலான வழக்கறிஞர்கள்",
    "dashboard.totalComplaints": "மொத்த புகார்கள்",
    "dashboard.recentActivity": "சமீபத்திய செயல்பாடு",
    "dashboard.assignedCases": "ஒதுக்கப்பட்ட வழக்குகள்",
    "dashboard.caseUpdates": "வழக்கு புதுப்பிப்புகள்",
    "dashboard.notifications": "அறிவிப்புகள்",

    // Case Actions
    "action.view": "பார்க்க",
    "action.edit": "திருத்து",
    "action.delete": "நீக்கு",
    "action.assign": "ஒதுக்கு",
    "action.accept": "ஏற்றுக்கொள்",
    "action.reject": "நிராகரி",
    "action.approve": "அங்கீகரி",
    "action.update": "புதுப்பி",
    "action.submit": "சமர்ப்பி",
    "action.cancel": "ரத்துசெய்",
    "action.save": "சேமி",
    "action.close": "மூடு",
    "action.send": "அனுப்பு",
    "action.upload": "பதிவேற்றம்",
    "action.download": "பதிவிறக்கம்",
    "action.search": "தேடு",
    "action.filter": "வடிகட்டு",
    "action.addNote": "குறிப்பு சேர்",
    "action.addComment": "கருத்து சேர்",

    // Chatbot
    "chatbot.title": "AI சட்ட உதவியாளர்",
    "chatbot.subtitle": "உங்கள் சட்ட கேள்விகளுக்கு உடனடி பதில் பெறுங்கள்",
    "chatbot.placeholder": "சட்ட கேள்வி கேளுங்கள்...",
    "chatbot.send": "அனுப்பு",
    "chatbot.disclaimer":
      "இது பொதுவான சட்ட தகவல் மட்டுமே, தொழில்முறை சட்ட ஆலோசனை அல்ல. உங்கள் குறிப்பிட்ட வழக்கிற்கு தகுதிவாய்ந்த வழக்கறிஞரை அணுகவும்.",
    "chatbot.greeting":
      "வணக்கம்! நான் உங்கள் BONO AI சட்ட உதவியாளர். சட்ட கேள்விகளுக்கு பதிலளிக்கவும், வழக்கு தாக்கல் வழிகாட்டவும் உதவுவேன். இன்று எப்படி உதவலாம்?",
    "chatbot.textMode": "உரை முறை",
    "chatbot.voiceMode": "குரல் முறை",
    "chatbot.legalGuidelines": "சட்ட வழிகாட்டுதல்கள்",
    "chatbot.fileCase": "வழக்கு தாக்கல்",
    "chatbot.requestHelp": "உதவி கோர",
    "chatbot.thinking": "யோசிக்கிறேன்...",
    "chatbot.voiceResponse": "குரல் பதில்",
    "chatbot.accessButton": "சட்ட உதவியாளருடன் பேசுங்கள்",
    "chatbot.voiceChatButton": "குரல் அரட்டை",
    "chatbot.escalatedCount": "சாட்பாட் முன்னேற்றங்கள்",

    // Chatbot — Escalation (extended)
    "chatbot.escalation.confirmed":
      "உங்கள் வழக்கு மேலும் உதவிக்காக நிர்வாகிக்கு அனுப்பப்பட்டது. விரைவில் புதுப்பிப்பு பெறுவீர்கள்.",
    "chatbot.escalation.offer": "மேலும் உதவிக்கு நிர்வாகியிடம் பேச விரும்புகிறீர்களா?",

    // Chatbot — States
    "chatbot.states.listening": "கேட்கிறேன்...",
    "chatbot.states.processing": "செயலாக்குகிறேன்...",
    "chatbot.states.speaking": "பேசுகிறேன்...",
    "chatbot.states.ready": "தயார்",
    "chatbot.states.thinking": "யோசிக்கிறேன்...",

    // Chatbot — Errors
    "chatbot.errors.networkError":
      "நெட்வொர்க் பிழை — இணைப்பை சரிபார்த்து மீண்டும் முயற்சிக்கவும்.",
    "chatbot.errors.permissionDenied":
      "மைக்ரோஃபோன் அனுமதி மறுக்கப்பட்டது. உலாவி அமைப்புகளில் அனுமதி வழங்கவும்.",
    "chatbot.errors.noSpeechDetected":
      "குரல் கண்டறியப்படவில்லை. தெளிவாக பேசுங்கள் அல்லது கேள்வியை தட்டச்சு செய்யுங்கள்.",
    "chatbot.errors.processingError":
      "உங்கள் கோரிக்கையை செயலாக்குவதில் பிழை. மீண்டும் முயற்சிக்கவும்.",
    "chatbot.errors.uploadFailed":
      "ஆவண பதிவேற்றம் தோல்வியடைந்தது. கோப்பை சரிபார்த்து மீண்டும் முயற்சிக்கவும்.",
    "chatbot.errors.duplicateSubmission":
      "இந்த வழக்கு ஏற்கனவே சமர்ப்பிக்கப்பட்டதாக தெரிகிறது. உங்கள் வழக்குகளை சரிபார்க்கவும்.",
    "chatbot.errors.rateLimitExceeded":
      "அதிக கோரிக்கைகள். சிறிது நேரம் காத்திருந்து மீண்டும் முயற்சிக்கவும்.",
    "chatbot.errors.validationError":
      "தொடர்வதற்கு முன் அனைத்து தேவையான புலங்களையும் நிரப்பவும்.",

    // Chatbot — Quick prompts
    "chatbot.quickPrompts.divorce": "விவாகரத்தில் என் உரிமைகள் என்ன?",
    "chatbot.quickPrompts.fileComplaint": "புகார் எவ்வாறு தாக்கல் செய்வது?",
    "chatbot.quickPrompts.propertyDispute":
      "எனக்கு சொத்து தகராறு உள்ளது — என்ன செய்வது?",
    "chatbot.quickPrompts.cyberCrime": "நான் சைபர் குற்றத்திற்கு பலியாகியுள்ளேன்",
    "chatbot.quickPrompts.employmentRights": "என் வேலை உரிமைகள் என்ன?",
    "chatbot.quickPrompts.speakToAdmin": "நிர்வாகியிடம் பேச விரும்புகிறேன்",

    // Chatbot — Follow-up
    "chatbot.followUp.categoryQuestion":
      "உங்கள் சட்ட சிக்கலை எந்த வகை சிறப்பாக விவரிக்கிறது?",
    "chatbot.followUp.clarifyIssue":
      "உங்கள் நிலைமையைப் பற்றி கொஞ்சம் அதிகமாக சொல்ல முடியுமா?",
    "chatbot.followUp.moreDetails":
      "என்ன நடந்தது, எப்போது நடந்தது, யார் சம்பந்தப்பட்டவர்கள் என்று விவரிக்கவும்.",
    "chatbot.followUp.whichLanguage":
      "எந்த மொழியை விரும்புகிறீர்கள்? ஆங்கிலம் அல்லது தமிழா?",

    // Chatbot — Category guidance
    "chatbot.category.civil":
      "சிவில் வழக்குகள் தனிநபர்கள் அல்லது நிறுவனங்களுக்கிடையேயான தகராறுகளை உள்ளடக்கியது. ஒப்பந்தங்கள், கடிதங்கள், சான்றுகள் சேகரிக்கவும். வழக்காடுவதற்கு முன் சமரசம் பார்க்கவும்.",
    "chatbot.category.criminal":
      "குற்றவியல் விவகாரங்களுக்கு உடனடி சட்ட பிரதிநிதித்துவம் தேவை. அமைதியாக இருங்கள், வழக்கறிஞர் இல்லாமல் வாக்குமூலம் கொடுக்காதீர்கள், எல்லாவற்றையும் ஆவணப்படுத்துங்கள்.",
    "chatbot.category.family":
      "குடும்ப சட்டம் திருமணம், விவாகரத்து, காவல் மற்றும் பராமரிப்பை உள்ளடக்கியது. குடும்ப நீதிமன்ற மத்தியஸ்தர் பெரும்பாலும் வழக்காட்டுதலை விட வேகமாக தீர்க்க முடியும்.",
    "chatbot.category.property":
      "சொத்து தகராறுகள் உரிமை, எல்லைகள் அல்லது குத்தகையை உள்ளடக்கியது. தலைப்பு பத்திரங்கள், வாடகை ஒப்பந்தங்கள், எழுத்துத் தொடர்புகளை சேகரிக்கவும்.",
    "chatbot.category.cyber":
      "சைபர் குற்றத்தில் ஆன்லைன் மோசடி, தொந்தரவு, தரவு திருட்டு அடங்கும். cybercrime.gov.in இல் உடனடியாக புகார் செய்து அனைத்து டிஜிட்டல் சான்றுகளையும் பாதுகாக்கவும்.",
    "chatbot.category.consumer":
      "நுகர்வோர் புகார்களை நுகர்வோர் நீதிமன்றத்தில் தாக்கல் செய்யலாம். ரசீதுகள், விலைப்பட்டியல்கள், கடிதங்கள் வைத்திருங்கள்.",
    "chatbot.category.employment":
      "வேலை சிக்கல்களில் தவறான பணிநீக்கம், ஊதியத் தகராறு, தொந்தரவு அடங்கும். தொழில்துறை தகராறுகள் சட்டம் உங்கள் முதலாளி பின்பற்ற வேண்டும்.",
    "chatbot.category.traffic":
      "போக்குவரத்து மீறல் மேல்முறையீடுகளை மோட்டார் விபத்துக் கோரிக்கை நீதிமன்றத்தில் தாக்கல் செய்யலாம். FIR, சல்லான், சாட்சி வாக்குமூலங்கள் சேகரிக்கவும்.",
    "chatbot.category.other":
      "உங்கள் சிக்கல் நிலையான வகையில் பொருந்தவில்லை என்றால், விரிவாக விவரிக்கவும், ஒரு நிர்வாகி உங்கள் வழக்கை வகைப்படுத்த உதவுவார்.",

    // Chatbot Wizard (extended)
    "chatbot.wizard.greeting":
      "உங்கள் வழக்கை தாக்கல் செய்ய படிப்படியாக வழிகாட்டுவேன். முதலில் உங்கள் பெயரிலிருந்து தொடங்குவோம்.",
    "chatbot.wizard.name":
      "அதிகாரப்பூர்வ ஆவணங்களில் உள்ளவாறு உங்கள் முழு பெயரை உள்ளிடுங்கள்.",
    "chatbot.wizard.phone": "தொடர்பு கொள்ள உங்கள் தொலைபேசி எண்ணை வழங்கவும்.",
    "chatbot.wizard.email":
      "வழக்கு புதுப்பிப்புகளுக்கு உங்கள் மின்னஞ்சல் முகவரி உள்ளிடுங்கள்.",
    "chatbot.wizard.address":
      "உங்கள் தற்போதைய முகவரி (நகர் மற்றும் மாவட்டம்) உள்ளிடுங்கள்.",
    "chatbot.wizard.caseTitle":
      "உங்கள் வழக்கிற்கு சுருக்கமான, விவரிக்கக்கூடிய தலைப்பு கொடுங்கள்.",
    "chatbot.wizard.description":
      "உங்கள் வழக்கை விரிவாக விவரிக்கவும் — என்ன நடந்தது, எப்போது, யார் சம்பந்தப்பட்டவர்கள்.",
    "chatbot.wizard.caseType":
      "உங்கள் வழக்கிற்கு பொருத்தமான வகையை தேர்ந்தெடுக்கவும்: சிவில், குற்றவியல், குடும்பம், சொத்து தகராறு, சைபர் குற்றம், நுகர்வோர் புகார், வேலை சிக்கல், போக்குவரத்து மீறல், அல்லது மற்றவை.",
    "chatbot.wizard.mode":
      "இந்த வழக்கை ஆன்லைனில் (தொலைதூரத்தில் மதிப்பாய்வு) அல்லது நேரில் (வழக்கறிஞருடன்) கையாள விரும்புகிறீர்களா?",
    "chatbot.wizard.documents":
      "ஆதரவு ஆவணங்கள் (புகைப்படங்கள், ஒப்பந்தங்கள், ரசீதுகள்) உள்ளதா? இப்போது அல்லது பின்னர் பதிவேற்றலாம்.",
    "chatbot.wizard.confirm":
      "கீழே உள்ள வழக்கு விவரங்களை மதிப்பாய்வு செய்யுங்கள். சமர்ப்பிக்க 'உறுதிப்படுத்து' என்று தட்டச்சு செய்யுங்கள் அல்லது மாற்றங்களுக்கு 'திருத்து' என்று தட்டச்சு செய்யுங்கள்.",
    "chatbot.wizard.complete":
      "உங்கள் வழக்கு வெற்றிகரமாக பதிவு செய்யப்பட்டது! டாஷ்போர்டில் முன்னேற்றத்தை கண்காணிக்கலாம்.",
    "chatbot.wizard.back": "பின்",
    "chatbot.wizard.summary": "வழக்கு சுருக்கம்",

    // Chatbot Wizard (legacy)
    "chatbot.wizard.enterName": "உங்கள் முழு பெயரை உள்ளிடுங்கள்",
    "chatbot.wizard.describeIssue": "உங்கள் சிக்கலை சுருக்கமாக விவரிக்கவும்",
    "chatbot.wizard.enterLocation": "உங்கள் இருப்பிடம் (நகர் / மாவட்டம்)",
    "chatbot.wizard.selectCaseType": "வழக்கு வகை தேர்ந்தெடுக்கவும்",
    "chatbot.wizard.describeInDetail": "உங்கள் வழக்கை விரிவாக விவரிக்கவும்",
    "chatbot.wizard.reviewCase": "சமர்ப்பிக்கும் முன் உங்கள் வழக்கை மதிப்பாய்வு செய்யுங்கள்",
    "chatbot.wizard.submit": "வழக்கு சமர்ப்பி",
    "chatbot.wizard.cancel": "ரத்துசெய்",
    "chatbot.wizard.next": "அடுத்து",
    "chatbot.wizard.caseFiledSuccess":
      "உங்கள் வழக்கு வெற்றிகரமாக பதிவு செய்யப்பட்டது! உங்கள் டாஷ்போர்டில் கண்காணிக்கலாம்.",
    "chatbot.wizard.viewMyCases": "என் வழக்குகளை பார்",
    "chatbot.wizard.reviewTitle": "வழக்கு சுருக்கம்",
    "chatbot.wizard.nameLabel": "முழு பெயர்",
    "chatbot.wizard.issueLabel": "சிக்கல்",
    "chatbot.wizard.locationLabel": "இருப்பிடம்",
    "chatbot.wizard.caseTypeLabel": "வழக்கு வகை",
    "chatbot.wizard.descriptionLabel": "விவரம்",
    "chatbot.wizard.step": "படி",
    "chatbot.wizard.of": "இல்",

    // Chatbot Escalation
    "chatbot.escalate.title": "நிர்வாகிக்கு அனுப்பவும்",
    "chatbot.escalate.fileCase": "வழக்கு தாக்கல் (வழிகாட்டப்பட்டது)",
    "chatbot.escalate.escalateAdmin": "நிர்வாகிக்கு அனுப்பவும்",
    "chatbot.escalate.fullName": "முழு பெயர்",
    "chatbot.escalate.email": "மின்னஞ்சல் முகவரி",
    "chatbot.escalate.phone": "தொலைபேசி எண்",
    "chatbot.escalate.submit": "நிர்வாகிக்கு அனுப்பு",
    "chatbot.escalate.cancel": "ரத்துசெய்",
    "chatbot.escalate.successMsg":
      "உங்கள் வழக்கு மேல் உதவிக்காக நிர்வாகிக்கு அனுப்பப்பட்டது. ஒரு நிர்வாகி உங்கள் வழக்கை மதிப்பாய்வு செய்து விரைவில் தொடர்பு கொள்வார்.",
    "chatbot.escalate.errorMsg": "அனுப்புவதில் தோல்வி. மீண்டும் முயற்சிக்கவும்.",
    "chatbot.escalate.sending": "அனுப்புகிறேன்...",

    // Voice Chat
    "voice.title": "குரல் அரட்டை",
    "voice.subtitle": "ஆங்கிலம் அல்லது தமிழில் இயல்பாக பேசுங்கள்",
    "voice.startListening": "கேட்கத் தொடங்கு",
    "voice.stopListening": "நிறுத்து",
    "voice.listening": "கேட்கிறேன்...",
    "voice.processing": "செயலாக்குகிறேன்...",
    "voice.speaking": "பேசுகிறேன்...",
    "voice.tapToSpeak": "பேச தட்டவும்",
    "voice.speakNow": "இப்போது பேசுங்கள் — நான் கேட்கிறேன்",
    "voice.noSpeech": "குரல் கண்டறியப்படவில்லை, மீண்டும் முயற்சிக்கவும்",
    "voice.micRequired": "மைக்ரோஃபோன் அணுகல் தேவை",
    "voice.networkError": "நெட்வொர்க் பிழை — இணைப்பை சரிபார்க்கவும்",
    "voice.unsupportedLang": "உங்கள் உலாவியில் மொழி ஆதரிக்கப்படவில்லை",
    "voice.langToggle": "மொழி மாற்று",
    "voice.speakerOn": "ஸ்பீக்கர் இயக்கம்",
    "voice.speakerOff": "ஸ்பீக்கர் அணைப்பு",
    "voice.voiceModeOn": "குரல் முறை இயக்கம்",
    "voice.voiceModeOff": "குரல் முறை அணைப்பு",

    // Error Messages
    "error.generic": "ஏதோ தவறு நடந்தது. மீண்டும் முயற்சிக்கவும்.",
    "error.notFound": "பக்கம் கண்டுபிடிக்கவில்லை",
    "error.unauthorized": "இந்த பக்கத்தை பார்க்க உங்களுக்கு அனுமதி இல்லை",
    "error.invalidCredentials": "தவறான மின்னஞ்சல் அல்லது கடவுச்சொல்",
    "error.emailTaken": "மின்னஞ்சல் ஏற்கனவே பதிவு செய்யப்பட்டுள்ளது",
    "error.networkError": "நெட்வொர்க் பிழை. மீண்டும் முயற்சிக்கவும்.",
    "error.requiredField": "இந்த புலம் தேவை",
    "error.invalidEmail": "சரியான மின்னஞ்சல் முகவரி உள்ளிடவும்",
    "error.passwordMismatch": "கடவுச்சொற்கள் பொருந்தவில்லை",
    "error.passwordTooShort": "கடவுச்சொல் குறைந்தது 6 எழுத்துகள் இருக்க வேண்டும்",
    "error.uploadFailed": "கோப்பு பதிவேற்றம் தோல்வியடைந்தது",
    "error.fileTooLarge": "கோப்பு மிகவும் பெரியது (அதிகபட்சம் 10MB)",

    // Success Messages
    "success.login": "மீண்டும் வரவேற்கிறோம்!",
    "success.logout": "வெற்றிகரமாக வெளியேறினீர்கள்",
    "success.register": "கணக்கு வெற்றிகரமாக உருவாக்கப்பட்டது",
    "success.caseSubmitted": "வழக்கு வெற்றிகரமாக சமர்ப்பிக்கப்பட்டது",
    "success.caseUpdated": "வழக்கு வெற்றிகரமாக புதுப்பிக்கப்பட்டது",
    "success.messageSent": "செய்தி அனுப்பப்பட்டது",
    "success.passwordChanged": "கடவுச்சொல் வெற்றிகரமாக மாற்றப்பட்டது",
    "success.complaintSubmitted": "புகார் வெற்றிகரமாக சமர்ப்பிக்கப்பட்டது",
    "success.lawyerAssigned": "வழக்கறிஞர் வெற்றிகரமாக ஒதுக்கப்பட்டார்",
    "success.noteAdded": "குறிப்பு வெற்றிகரமாக சேர்க்கப்பட்டது",

    // Notifications
    "notif.lawyerAssigned": "வழக்கறிஞர் ஒதுக்கப்பட்டார்",
    "notif.caseUpdate": "வழக்கு புதுப்பிக்கப்பட்டது",
    "notif.newMessage": "புதிய செய்தி",
    "notif.system": "கணினி",
    "notif.markAllRead": "அனைத்தையும் படித்ததாக குறி",
    "notif.noNotifications": "அறிவிப்புகள் இல்லை",
    "notif.viewAll": "அனைத்தையும் பார்",

    // General UI
    "ui.loading": "ஏற்றுகிறது...",
    "ui.noData": "தரவு இல்லை",
    "ui.search": "தேடு",
    "ui.filter": "வடிகட்டு",
    "ui.all": "அனைத்தும்",
    "ui.none": "எதுவும் இல்லை",
    "ui.yes": "ஆம்",
    "ui.no": "இல்லை",
    "ui.confirm": "உறுதிப்படுத்து",
    "ui.goBack": "திரும்பு",
    "ui.readMore": "மேலும் படிக்க",
    "ui.viewDetails": "விவரங்கள் பார்",
    "ui.language": "மொழி",
    "ui.darkMode": "இருண்ட முறை",
    "ui.lightMode": "ஒளி முறை",
    "ui.of": "இல்",
    "ui.page": "பக்கம்",
    "ui.items": "உருப்படிகள்",
    "ui.emptyState": "இன்னும் எதுவும் இல்லை",
    "ui.emptyStateCases": "வழக்குகள் இல்லை. தொடங்க உங்கள் முதல் வழக்கை தாக்கல் செய்யுங்கள்.",
    "ui.emptyStateMessages": "இன்னும் செய்திகள் இல்லை. உரையாடலை தொடங்குங்கள்.",
    "ui.createdAt": "உருவாக்கப்பட்டது",
    "ui.updatedAt": "கடைசியாக புதுப்பிக்கப்பட்டது",
    "ui.status": "நிலை",
    "ui.type": "வகை",
    "ui.category": "பிரிவு",
    "ui.description": "விவரம்",
    "ui.name": "பெயர்",
    "ui.email": "மின்னஞ்சல்",
    "ui.phone": "தொலைபேசி",
    "ui.role": "பங்கு",
    "ui.actions": "செயல்கள்",
  },
};
