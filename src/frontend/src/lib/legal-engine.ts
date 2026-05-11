/**
 * legal-engine.ts — In-system Indian Legal Knowledge Base.
 * No external API dependency. Rule-based + structured responses.
 */

export interface LegalResponse {
  category: string;
  /** Alias for category — kept for chatbot component compatibility */
  categoryOfOffence?: string;
  explanation: string;
  keyPoints: string[];
  relevantLaws: string[];
  example?: string;
  /** Alias for example[] — kept for chatbot component compatibility */
  examples?: string[];
  suggestedActions?: string[];
  /** Confidence level (0-1) — always 1 for KB responses */
  confidence?: number;
  /** Optional disclaimer text */
  disclaimer?: string;
}

interface LegalEntry {
  keywords: string[];
  category: string;
  response: LegalResponse;
}

const LEGAL_KB: LegalEntry[] = [
  {
    keywords: [
      "cybercrime",
      "cyber crime",
      "online fraud",
      "hacking",
      "phishing",
      "cyber",
      "internet fraud",
      "online scam",
      "upi fraud",
      "otp",
      "bank fraud",
      "digital arrest",
      "account hacked",
      "social media",
      "whatsapp",
    ],
    category: "Cyber Crimes",
    response: {
      category: "Cyber Crimes",
      explanation:
        "Cybercrime refers to criminal activities using computers, networks, or the internet. Governed primarily by the IT Act 2000.",
      keyPoints: [
        "Hacking is a punishable offence under Section 66 IT Act",
        "Online fraud and phishing attract criminal liability",
        "Data theft and cyberstalking are cognizable offences",
        "Penalties range from 3 years to life imprisonment",
      ],
      relevantLaws: [
        "Information Technology Act, 2000 — Sections 43, 66, 66B–66F, 67",
        "IPC 1860 — Sections 420 (cheating), 465 (forgery)",
      ],
      example:
        "Unauthorised bank account access online is punishable under Section 66 IT Act and Section 420 IPC.",
      suggestedActions: [
        "File complaint at cybercrime.gov.in",
        "Contact local cyber cell",
        "Preserve all evidence",
      ],
    },
  },
  {
    keywords: ["murder", "homicide", "culpable homicide", "kill"],
    category: "Offences Against Person",
    response: {
      category: "Offences Against Person — Murder",
      explanation:
        "Murder is the intentional killing of a person. Culpable homicide amounting to murder is the most serious IPC offence.",
      keyPoints: [
        "Requires intention or knowledge that the act will cause death",
        "Punishable by death or life imprisonment",
        "Culpable homicide not amounting to murder carries lesser punishment",
      ],
      relevantLaws: [
        "IPC Section 300 (Murder)",
        "IPC Section 302 (Punishment for murder)",
        "IPC Section 304 (Culpable Homicide)",
      ],
      example:
        "If A intentionally shoots B causing death, A is guilty under Section 302 IPC.",
    },
  },
  {
    keywords: [
      "theft",
      "robbery",
      "dacoity",
      "burglary",
      "stolen",
      "snatched",
      "missing property",
    ],
    category: "Offences Against Property",
    response: {
      category: "Offences Against Property — Theft",
      explanation:
        "Theft involves dishonest taking of movable property without consent. Robbery and dacoity are aggravated forms.",
      keyPoints: [
        "Theft: dishonest intention + taking without consent",
        "Robbery involves force or threat",
        "Dacoity requires 5+ persons",
        "Punishment: 3 years (theft) to 10 years (dacoity)",
      ],
      relevantLaws: [
        "IPC Section 378–379 (Theft)",
        "IPC Section 390 (Robbery)",
        "IPC Section 395 (Dacoity)",
      ],
      suggestedActions: [
        "File FIR at nearest police station",
        "Provide description of stolen items",
      ],
    },
  },
  {
    keywords: [
      "fraud",
      "cheating",
      "forgery",
      "embezzlement",
      "bribery",
      "corruption",
      "money",
      "investment scam",
      "loan app",
      "false document",
    ],
    category: "Economic Offences",
    response: {
      category: "Economic Offences — Fraud",
      explanation:
        "Economic offences involve deception for financial gain. Cheating, forgery, corruption, and money laundering are key categories.",
      keyPoints: [
        "Cheating: dishonest inducement to deliver property",
        "Forgery: making false documents",
        "Corruption: abuse of public office",
      ],
      relevantLaws: [
        "IPC Section 415–420 (Cheating)",
        "IPC Section 463–468 (Forgery)",
        "Prevention of Corruption Act, 1988",
        "PMLA, 2002",
      ],
      example:
        "Bank employee falsifying loan documents is cheating (S.420) and forgery (S.468) IPC.",
    },
  },
  {
    keywords: [
      "rape",
      "sexual assault",
      "molestation",
      "sexual harassment",
      "pocso",
    ],
    category: "Sexual Offences",
    response: {
      category: "Sexual Offences",
      explanation:
        "Sexual offences include rape, sexual assault, harassment, and offences against children under POCSO Act.",
      keyPoints: [
        "Rape: minimum 7 years to life imprisonment",
        "POCSO Act provides strict punishment for offences against minors",
        "Victim identity is protected; trial is in-camera",
      ],
      relevantLaws: [
        "IPC Section 375–376 (Rape)",
        "IPC Section 354 (Outraging modesty)",
        "POCSO Act, 2012",
        "POSH Act, 2013",
      ],
      suggestedActions: [
        "File FIR immediately",
        "Seek medical examination",
        "CHILDLINE 1098 for minors",
      ],
    },
  },
  {
    keywords: [
      "divorce",
      "marriage",
      "matrimonial",
      "family dispute",
      "alimony",
      "maintenance",
      "custody",
      "domestic violence",
      "dowry",
      "cruelty",
      "wife",
      "husband",
      "child support",
    ],
    category: "Family Law",
    response: {
      category: "Family Law — Matrimonial Disputes",
      explanation:
        "Family law governs marriage, divorce, maintenance, and custody. India has personal laws by religion plus secular options.",
      keyPoints: [
        "Hindu marriages: Hindu Marriage Act 1955",
        "Divorce grounds: cruelty, desertion, adultery",
        "Courts award maintenance/alimony and custody based on best interest",
      ],
      relevantLaws: [
        "Hindu Marriage Act, 1955 — Section 13 (divorce grounds)",
        "Special Marriage Act, 1954",
        "Hindu Adoption and Maintenance Act, 1956",
      ],
      suggestedActions: [
        "Consult family law lawyer",
        "Attempt mediation",
        "File petition in Family Court",
      ],
    },
  },
  {
    keywords: [
      "property dispute",
      "land",
      "encroachment",
      "possession",
      "title deed",
      "real estate",
      "tenant",
      "landlord",
      "rent",
      "lease",
      "sale deed",
      "rera",
      "builder",
      "flat",
    ],
    category: "Property Disputes",
    response: {
      category: "Property Disputes",
      explanation:
        "Property disputes involve ownership, possession, encroachment, and title. Both civil and criminal remedies exist.",
      keyPoints: [
        "Title disputes resolved through civil declaratory suits",
        "Forcible possession without title is criminal trespass",
        "Property registration protects ownership rights",
      ],
      relevantLaws: [
        "Transfer of Property Act, 1882",
        "Registration Act, 1908",
        "IPC Section 441–442 (Criminal Trespass)",
        "Specific Relief Act, 1963",
      ],
      suggestedActions: [
        "Gather title documents and survey records",
        "File complaint with revenue officer",
        "Consult civil lawyer",
      ],
    },
  },
  {
    keywords: [
      "consumer",
      "consumer complaint",
      "defective product",
      "deficient service",
      "refund",
      "warranty",
      "seller",
      "ecommerce",
      "e-commerce",
      "delivery",
      "service center",
      "faulty",
    ],
    category: "Consumer Law",
    response: {
      category: "Consumer Law",
      explanation:
        "Consumer law protects buyers from unfair practices, defective products, and deficient services under the Consumer Protection Act 2019.",
      keyPoints: [
        "File before District/State/National Consumer Commission based on value",
        "Relief: replacement, refund, compensation",
        "E-commerce platforms are directly liable",
      ],
      relevantLaws: [
        "Consumer Protection Act, 2019",
        "Consumer Protection (E-Commerce) Rules, 2020",
      ],
      example:
        "Defective mobile phone with refused refund — file before District Consumer Commission.",
      suggestedActions: [
        "File at edaakhil.nic.in",
        "Preserve purchase receipts",
        "Send legal notice to seller",
      ],
    },
  },
  {
    keywords: [
      "fundamental rights",
      "constitution",
      "article 21",
      "right to life",
      "right to equality",
      "writ petition",
      "police inaction",
      "fundamental right",
      "illegal detention",
    ],
    category: "Constitutional Law",
    response: {
      category: "Constitutional Law — Fundamental Rights",
      explanation:
        "The Constitution guarantees fundamental rights to all citizens, enforceable by Supreme Court and High Courts through writ jurisdiction.",
      keyPoints: [
        "Article 14: Right to Equality",
        "Article 21: Right to Life and dignity",
        "Articles 19–22: Freedoms of speech, movement, liberty",
      ],
      relevantLaws: [
        "Constitution of India, 1950 — Articles 12–35",
        "Article 32 (SC writ jurisdiction)",
        "Article 226 (HC writ jurisdiction)",
      ],
    },
  },
  {
    keywords: [
      "employment",
      "labour",
      "wrongful termination",
      "wages",
      "provident fund",
      "pf",
      "salary",
      "fired",
      "termination",
      "workplace harassment",
      "gratuity",
      "notice period",
    ],
    category: "Employment / Labour Law",
    response: {
      category: "Employment / Labour Law",
      explanation:
        "Labour law governs wages, termination, workplace safety, and social security benefits.",
      keyPoints: [
        "Industrial Disputes Act governs wrongful termination",
        "Minimum Wages Act ensures prescribed minimum wage",
        "EPF Act mandates provident fund contributions",
      ],
      relevantLaws: [
        "Industrial Disputes Act, 1947",
        "Minimum Wages Act, 1948",
        "EPF and Miscellaneous Provisions Act, 1952",
      ],
      suggestedActions: [
        "File complaint with Labour Commissioner",
        "Approach Labour Court or Industrial Tribunal",
      ],
    },
  },
  {
    keywords: [
      "fir",
      "police complaint",
      "police",
      "arrest",
      "bail",
      "anticipatory bail",
      "charged",
      "charge sheet",
      "summons",
      "notice from police",
      "criminal case",
      "threat",
      "assault",
      "harassment",
    ],
    category: "Criminal Law / Police Procedure",
    response: {
      category: "Criminal Law / Police Procedure",
      explanation:
        "For police or criminal-law issues in India, focus first on safety, written records, and the correct procedural step: complaint/FIR, bail protection, or response to summons/notice.",
      keyPoints: [
        "For cognizable offences, police can register an FIR and investigate",
        "If police refuse an FIR, you can approach senior police officers or the Magistrate",
        "For arrest risk, urgent bail or anticipatory bail advice from a criminal lawyer is important",
        "Keep copies of complaints, notices, medical records, screenshots, and witness details",
      ],
      relevantLaws: [
        "Code of Criminal Procedure, 1973 / Bharatiya Nagarik Suraksha Sanhita, 2023",
        "Indian Penal Code, 1860 / Bharatiya Nyaya Sanhita, 2023",
        "Constitution of India — Articles 21 and 22",
      ],
      suggestedActions: [
        "Write a clear timeline of events",
        "Preserve all evidence",
        "Consult a criminal lawyer for bail/FIR strategy",
      ],
    },
  },
];

const FALLBACK =
  "I do not have sufficient legal certainty to answer this. Please consult a qualified Indian lawyer.";

const LEGAL_INTENT_TERMS = [
  "law",
  "legal",
  "rights",
  "case",
  "court",
  "lawyer",
  "advocate",
  "notice",
  "complaint",
  "fir",
  "police",
  "arrest",
  "bail",
  "divorce",
  "custody",
  "property",
  "tenant",
  "landlord",
  "refund",
  "consumer",
  "salary",
  "termination",
  "fraud",
  "harassment",
  "violence",
  "threat",
  "cyber",
  "rights",
  "section",
  "ipc",
  "bns",
  "crpc",
  "bnss",
];

const PROCEDURE_TERMS = [
  "what should i do",
  "what to do",
  "how to",
  "can i",
  "should i",
  "where to",
  "file",
  "register",
  "appeal",
  "notice",
  "documents",
  "evidence",
  "next step",
];

function normalize(text: string): string {
  return text.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, " ");
}

function tokenize(text: string): string[] {
  return normalize(text)
    .split(/\s+/)
    .map((word) => word.trim())
    .filter((word) => word.length > 2);
}

function keywordMatches(
  lower: string,
  words: string[],
  keyword: string,
): boolean {
  const kw = normalize(keyword).trim();
  if (!kw) return false;
  if (lower.includes(kw)) return true;

  const keywordWords = kw.split(/\s+/).filter((word) => word.length > 2);
  if (keywordWords.length > 1) {
    return keywordWords.every((kwWord) =>
      words.some((word) => word === kwWord || word.startsWith(kwWord)),
    );
  }

  if (kw.length <= 3) return words.includes(kw);
  const stem = kw.length > 5 ? kw.slice(0, -1) : kw;
  return words.some(
    (word) =>
      word === kw ||
      word.startsWith(stem) ||
      kw.startsWith(word.length > 4 ? word.slice(0, -1) : word),
  );
}

function looksLikeLegalQuestion(message: string): boolean {
  const lower = normalize(message);
  if (lower.trim().length < 4) return false;
  return (
    LEGAL_INTENT_TERMS.some((term) => lower.includes(term)) ||
    PROCEDURE_TERMS.some((term) => lower.includes(term))
  );
}

function buildGeneralLegalResponse(message: string): LegalResponse {
  const lower = normalize(message);
  const isProcedure = PROCEDURE_TERMS.some((term) => lower.includes(term));
  const isUrgent =
    lower.includes("arrest") ||
    lower.includes("threat") ||
    lower.includes("violence") ||
    lower.includes("emergency") ||
    lower.includes("suicide") ||
    lower.includes("detained");

  return {
    category: isUrgent
      ? "Urgent Legal Guidance"
      : "General Indian Legal Guidance",
    categoryOfOffence: isUrgent
      ? "Urgent Legal Guidance"
      : "General Indian Legal Guidance",
    explanation: isUrgent
      ? "This sounds potentially urgent. Prioritise immediate safety, contact local emergency/police help where needed, and speak with a qualified lawyer quickly. I can still help you organise the legal next steps in a general way."
      : isProcedure
        ? "For this legal issue, start by identifying the forum, limitation period, evidence, and the remedy you want. A clear written timeline and supporting documents usually decide the next legal step."
        : "I can give general Indian legal information on this. The exact answer depends on facts such as location, dates, documents, parties involved, and whether any notice, FIR, or court case already exists.",
    keyPoints: [
      "Write a short chronology: what happened, dates, people involved, and current status",
      "Preserve documents, receipts, notices, screenshots, call records, photos, and witness details",
      "Identify the likely forum: police/cyber cell, consumer commission, labour authority, family court, civil court, or High Court",
      "Avoid signing admissions, settlements, or statements you do not understand",
    ],
    relevantLaws: [
      "Constitution of India — access to remedies and due process",
      "Relevant central/state law depends on the issue category and facts",
      "Limitation Act, 1963 may affect deadlines for civil remedies",
    ],
    suggestedActions: [
      "Share the issue type and city/state",
      "Mention whether any notice/FIR/case is already pending",
      "Consult a qualified Indian lawyer for case-specific advice",
    ],
    confidence: 0.65,
    disclaimer:
      "This is general legal information, not professional legal advice.",
  };
}

export function queryLegalEngine(message: string): LegalResponse | null {
  const lower = normalize(message);
  const words = tokenize(message);
  let bestEntry: LegalEntry | null = null;
  let bestScore = 0;
  for (const entry of LEGAL_KB) {
    let score = 0;
    for (const kw of entry.keywords) {
      if (keywordMatches(lower, words, kw)) {
        score++;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }
  if (!bestEntry || bestScore < 1) {
    return looksLikeLegalQuestion(message)
      ? buildGeneralLegalResponse(message)
      : null;
  }
  const resp = bestEntry.response;
  return {
    ...resp,
    categoryOfOffence: resp.category,
    confidence: 1,
    examples: resp.example ? [resp.example] : [],
    disclaimer:
      "This is general legal information, not professional legal advice.",
  };
}

/** @alias getFallbackMessage — kept for import compatibility */
export function getFallbackResponse(..._args: unknown[]): LegalResponse {
  return {
    category: "General",
    categoryOfOffence: "General",
    explanation: FALLBACK,
    keyPoints: [],
    relevantLaws: [],
    confidence: 0,
    disclaimer:
      "This is general legal information. Consult a qualified lawyer.",
  };
}

/** @alias queryLegalEngine — kept for import compatibility */
export function getLegalResponse(
  message: string,
  ..._rest: unknown[]
): LegalResponse {
  const response = queryLegalEngine(message);
  if (response) return response;

  return message.trim()
    ? buildGeneralLegalResponse(message)
    : getFallbackResponse();
}

/** Detect language for chatbot ('ta' or 'en') */
export function detectQueryLanguage(text: string): "ta" | "en" {
  if (!text) return "en";
  const tamilChars = (text.match(/[\u0B80-\u0BFF]/g) ?? []).length;
  return tamilChars / text.length >= 0.1 ? "ta" : "en";
}

export function getFallbackMessage(): string {
  return FALLBACK;
}

export function formatLegalResponse(resp: LegalResponse): string {
  const lines: string[] = [`**${resp.category}**\n`, `${resp.explanation}\n`];
  if (resp.keyPoints.length > 0) {
    lines.push("**Key Points:**");
    for (const kp of resp.keyPoints) lines.push(`\u2022 ${kp}`);
    lines.push("");
  }
  if (resp.relevantLaws.length > 0) {
    lines.push("**Relevant Laws / Acts:**");
    for (const rl of resp.relevantLaws) lines.push(`\u2022 ${rl}`);
    lines.push("");
  }
  if (resp.example) lines.push(`**Example:** ${resp.example}`);
  return lines.join("\n");
}
