import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "@tanstack/react-router";
import { ChevronDown, HelpCircle, Search } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

interface FaqItem {
  category: string;
  q: string;
  a: string;
}

const faqs: FaqItem[] = [
  // General (5)
  {
    category: "General",
    q: "What is BONO and how does it work?",
    a: "BONO is a free digital platform that connects individuals who cannot afford legal representation with verified pro bono lawyers. You register, file your case online, and our admin team matches you with a qualified lawyer based on your case type. There is never any cost to users.",
  },
  {
    category: "General",
    q: "Is BONO completely free to use?",
    a: "Yes. BONO is a 100% pro bono platform. There are no registration fees, case filing fees, lawyer consultation fees, or any hidden charges. All legal services are donated by our lawyer volunteers.",
  },
  {
    category: "General",
    q: "What types of cases does BONO handle?",
    a: "BONO handles civil disputes, labour law matters, family law (divorce, custody, inheritance), criminal defense consultation, consumer rights, tenant/landlord disputes, property disputes, cyber crime, human rights issues, and government benefits appeals. We do not handle commercial litigation or corporate matters.",
  },
  {
    category: "General",
    q: "What happens after my case is resolved?",
    a: "You will receive a resolution notification and a summary of the outcome. Your case will be marked 'Resolved' on your dashboard. You can access your complete case history at any time for future reference.",
  },
  {
    category: "General",
    q: "How do I track my case status?",
    a: "Log in and go to your dashboard. All your cases are listed with real-time status indicators: Pending, Under Review, Assigned, In Progress, and Resolved. You also receive notifications for every status change.",
  },
  // Case Filing (5)
  {
    category: "Case Filing",
    q: "What is the difference between an Online Case and an Offline Case?",
    a: "An Online Case is handled entirely through the platform — you submit forms, communicate via chat, and track status digitally. An Offline Case is for complex or sensitive matters requiring in-person legal consultation. The admin assigns a lawyer who contacts you directly to meet in person.",
  },
  {
    category: "Case Filing",
    q: "What documents should I upload with my case?",
    a: "Upload any documents relevant to your case — court notices, contracts, police reports, government correspondence, identity documents, and photographs. Accepted formats: PDF, JPG, PNG, DOCX. Maximum file size is 10MB per document.",
  },
  {
    category: "Case Filing",
    q: "Can I file a case on behalf of someone else?",
    a: "Yes, with written authorization from the person you represent (e.g., a family member). Upload the authorization document along with your case. Note that the primary contact for the case must have a verified BONO account.",
  },
  {
    category: "Case Filing",
    q: "How long does admin review take after I file a case?",
    a: "Our admin team reviews new case submissions within 24–48 hours on business days. You will receive a notification once your case is approved or if additional information is requested.",
  },
  {
    category: "Case Filing",
    q: "Can I edit my case details after submission?",
    a: "You can add supplementary documents and comments at any time through your case detail page. Major edits to the case description must be requested through admin using the in-platform message system. Changes are reviewed before being applied.",
  },
  // Lawyers (3)
  {
    category: "Lawyers",
    q: "How are lawyers assigned to cases?",
    a: "Admin staff review each case and match it with a qualified lawyer based on the case category, lawyer expertise, current caseload, and geographic proximity (for offline cases). You receive a notification once a lawyer is assigned.",
  },
  {
    category: "Lawyers",
    q: "How long does it take to get a lawyer assigned?",
    a: "After admin approval of your case (24–48 hours), lawyer assignment typically happens within another 24–48 hours. In total, most cases have a lawyer within 3–5 business days of submission.",
  },
  {
    category: "Lawyers",
    q: "Can I request a specific lawyer?",
    a: "Currently, lawyer assignment is managed by our admin team to ensure fair distribution and best-match pairing. If you have a concern about your assigned lawyer, contact admin through the platform's messaging system.",
  },
  // Account (3)
  {
    category: "Account",
    q: "How do I register on BONO?",
    a: "Click 'Get Started' on the homepage, fill in your name, email, and password, then verify your email. Registration is completely free and takes under 2 minutes.",
  },
  {
    category: "Account",
    q: "Can lawyers register on BONO?",
    a: "Yes. Lawyers can register through the 'Register as Lawyer' option. All lawyer registrations go through an admin verification process to confirm bar council membership and active practice status. Approval typically takes 24–48 hours.",
  },
  {
    category: "Account",
    q: "How is my case information kept confidential?",
    a: "All case data is encrypted in transit and at rest. Case details are visible only to you, your assigned lawyer, and admin staff. BONO does not share your information with third parties. All users and lawyers sign confidentiality agreements as part of registration.",
  },
  // Additional
  {
    category: "General",
    q: "Does BONO support Tamil language?",
    a: "Yes. BONO fully supports both English and Tamil (தமிழ்). Use the language toggle (EN ⇄ TA) in the top navigation to instantly switch the entire platform including forms, notifications, and the AI legal chatbot to Tamil.",
  },
  {
    category: "Case Filing",
    q: "What is the AI Legal Assistant (Chatbot)?",
    a: "The BONO chatbot (⚖️ button, bottom-right) is an AI-powered legal assistant that provides legal guidance, guides you through online case filing, explains procedures, and answers common questions — in both English and Tamil. It does not provide legal advice; it helps you navigate the platform and understand your options.",
  },
];

const categories = ["All", ...Array.from(new Set(faqs.map((f) => f.category)))];

export default function FaqPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");

  const filtered = faqs.filter((f) => {
    const matchCat = activeCategory === "All" || f.category === activeCategory;
    const q = search.toLowerCase();
    const matchSearch =
      !q || f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  return (
    <div className="flex flex-col" data-ocid="faq.page">
      {/* Hero */}
      <section className="bg-background py-16 border-b border-border">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/10 border border-accent/30 text-accent text-sm font-medium mb-6">
              <HelpCircle className="w-4 h-4" />
              Common Questions
            </div>
            <h1 className="font-display font-extrabold text-4xl sm:text-5xl text-foreground mb-4">
              Frequently Asked <span className="text-accent">Questions</span>
            </h1>
            <p className="text-muted-foreground text-lg">
              Everything you need to know about BONO and our pro bono legal
              services.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Filters + Search */}
      <section className="bg-muted/30 py-6 border-b border-border sticky top-16 z-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              <Input
                className="pl-9 input-legal"
                placeholder="Search questions..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                data-ocid="faq.search_input"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat);
                    setOpenIndex(null);
                  }}
                  className={`text-xs px-3 py-1.5 rounded-full border font-medium transition-smooth ${
                    activeCategory === cat
                      ? "bg-accent text-accent-foreground border-accent"
                      : "bg-background text-muted-foreground border-border hover:border-accent/40 hover:text-foreground"
                  }`}
                  data-ocid={`faq.category.${cat.toLowerCase().replace(/\s+/g, "_")}.tab`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Accordion */}
      <section className="bg-background py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          {filtered.length === 0 ? (
            <div
              className="text-center py-16 text-muted-foreground"
              data-ocid="faq.empty_state"
            >
              <HelpCircle className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p className="text-lg font-medium">No questions found.</p>
              <p className="text-sm mt-1">
                Try a different search term or category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setActiveCategory("All");
                }}
                className="mt-4 text-sm text-accent hover:underline"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="space-y-3" data-ocid="faq.list">
              {filtered.map((faq, i) => {
                const isOpen = openIndex === i;
                return (
                  <motion.div
                    key={faq.q}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: i * 0.04 }}
                    className={`card-legal border overflow-hidden transition-smooth ${
                      isOpen ? "border-accent/40" : "hover:border-accent/20"
                    }`}
                    data-ocid={`faq.item.${i + 1}`}
                  >
                    <button
                      type="button"
                      className="w-full flex items-center justify-between gap-4 p-4 text-left"
                      onClick={() => setOpenIndex(isOpen ? null : i)}
                      aria-expanded={isOpen}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-accent/10 text-accent border border-accent/20 flex-shrink-0 mt-0.5 whitespace-nowrap">
                          {faq.category}
                        </span>
                        <span className="font-medium text-sm text-foreground leading-snug">
                          {faq.q}
                        </span>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-muted-foreground flex-shrink-0 transition-transform duration-300 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25 }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 pb-4 pt-0 border-t border-border/50">
                            <p className="text-sm text-muted-foreground leading-relaxed mt-3">
                              {faq.a}
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          )}

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mt-12 card-legal border-accent/20 bg-accent/5 text-center"
          >
            <HelpCircle className="w-8 h-8 text-accent mx-auto mb-3" />
            <p className="font-display font-semibold text-foreground mb-1">
              Still have questions?
            </p>
            <p className="text-sm text-muted-foreground mb-5">
              Our support team is ready to help you navigate the platform and
              your legal options.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                asChild
                className="btn-legal-primary"
                data-ocid="faq.cta.register.button"
              >
                <Link to="/register">Get Started Free</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                data-ocid="faq.cta.contact.button"
              >
                <Link to="/about">Contact Us</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
