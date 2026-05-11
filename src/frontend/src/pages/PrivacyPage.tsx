import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { FileText, Shield } from "lucide-react";
import { motion } from "motion/react";

interface Section {
  title: string;
  content: string;
}

const sections: Section[] = [
  {
    title: "1. Introduction",
    content: `BONO Legal Platform ("BONO", "we", "our", or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our platform (the "Service"). By using BONO, you agree to the collection and use of information in accordance with this policy.`,
  },
  {
    title: "2. Information We Collect",
    content: `We collect the following categories of personal information:

**Account Information:** Name, email address, phone number, and password (hashed) when you register.

**Case Information:** Details you provide in case submissions, including legal issue descriptions, supporting documents, case categories, and preferred contact methods.

**Communication Data:** Messages exchanged between users and lawyers through the in-platform chat system.

**Technical Data:** IP address, browser type, device identifiers, operating system, and usage analytics to improve platform performance.

**Verification Data:** For lawyers, we collect bar council registration numbers, practice certificates, and identification documents for verification purposes.`,
  },
  {
    title: "3. How We Use Your Information",
    content: `We use collected information for the following purposes:

• To create and manage your BONO account
• To match your case with an appropriate pro bono lawyer
• To facilitate communication between users and lawyers
• To send status updates, notifications, and platform communications
• To verify lawyer credentials and maintain platform integrity
• To improve our services, identify technical issues, and analyze usage patterns
• To comply with legal obligations and enforce our Terms & Conditions
• To prevent fraud, abuse, and unauthorized access to the platform`,
  },
  {
    title: "4. Data Sharing and Disclosure",
    content: `We do not sell your personal information to third parties. We may share your information in the following limited circumstances:

**With Assigned Lawyers:** Your case details and contact information are shared with the lawyer assigned to your case to enable legal assistance.

**With Admin Staff:** BONO administrators access case data for oversight, quality assurance, and dispute resolution.

**Legal Requirements:** We may disclose information if required by law, court order, or government authority — provided such request is lawful and proportionate.

**Service Providers:** We use trusted third-party providers (e.g., cloud hosting, email delivery) bound by confidentiality agreements.

We will never share your information with advertisers, data brokers, or unrelated third parties.`,
  },
  {
    title: "5. Data Retention",
    content:
      "We retain your personal data for as long as your account is active or as needed to provide services. Case records are retained for a minimum of 7 years after resolution for legal compliance. You may request deletion of your account and associated non-case data at any time. Case records tied to completed legal proceedings may be retained longer as required by applicable law.",
  },
  {
    title: "6. Data Security",
    content: `We implement industry-standard security measures to protect your information:

• All data is encrypted in transit using TLS 1.3
• Data at rest is encrypted using AES-256
• Access to sensitive data is role-restricted and logged
• Regular security audits and vulnerability assessments are conducted
• Staff handling user data undergo privacy training

While we take extensive precautions, no method of transmission over the Internet is 100% secure. We encourage you to use strong, unique passwords and enable two-factor authentication when available.`,
  },
  {
    title: "7. Your Rights",
    content: `Depending on your jurisdiction, you may have the following rights regarding your personal data:

• **Access:** Request a copy of the personal data we hold about you
• **Correction:** Request correction of inaccurate or incomplete data
• **Deletion:** Request deletion of your account and personal data (subject to legal retention requirements)
• **Portability:** Receive your data in a structured, machine-readable format
• **Objection:** Object to certain processing activities
• **Withdrawal:** Withdraw consent where processing is based on consent

To exercise any of these rights, contact us at privacy@bono.legal. We will respond within 30 days.`,
  },
  {
    title: "8. Cookies and Tracking",
    content:
      "BONO uses essential cookies to maintain your session and authentication state. We do not use advertising or tracking cookies. Analytics are collected in aggregated, anonymized form to understand platform usage patterns. You can configure your browser to refuse cookies, but this may affect platform functionality.",
  },
  {
    title: "9. Children's Privacy",
    content:
      "BONO is not intended for use by individuals under 18 years of age. We do not knowingly collect personal information from minors. If you believe a minor has provided us with personal information, please contact us immediately and we will take steps to delete such information.",
  },
  {
    title: "10. Changes to This Policy",
    content: `We may update this Privacy Policy from time to time. We will notify you of significant changes via email or prominent notice on the platform. The "Last Updated" date at the bottom of this page indicates when the policy was last revised. Continued use of BONO after changes constitutes acceptance of the updated policy.`,
  },
  {
    title: "11. Contact Us",
    content: `If you have questions, concerns, or requests regarding this Privacy Policy or our data practices, contact us at:

**BONO Legal Platform**
Privacy Officer
Email: privacy@bono.legal
Address: Legal Aid Center, Chennai, Tamil Nadu, India 600001
Phone: +91 44 0000 0000

For data protection matters, you may also contact the relevant data protection authority in your jurisdiction.`,
  },
];

function renderContent(content: string) {
  return content.split("\n\n").map((para) => (
    <p key={para.slice(0, 30)} className="mb-3 leading-7">
      {para.split(/(\*\*[^*]+\*\*)/).map((part) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong key={part} className="font-semibold text-foreground">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <span key={part}>{part}</span>;
      })}
    </p>
  ));
}

export default function PrivacyPage() {
  return (
    <div className="flex flex-col" data-ocid="privacy.page">
      {/* Header */}
      <section className="bg-background py-14 border-b border-border">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-start gap-4"
          >
            <div className="p-3 rounded-xl bg-accent/10 text-accent flex-shrink-0 mt-1">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-foreground mb-2">
                Privacy Policy
              </h1>
              <p className="text-muted-foreground">
                Last updated: 15 April 2026 &nbsp;·&nbsp; Effective: 15 April
                2026
              </p>
              <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                This policy describes how BONO Legal Platform collects, uses,
                and protects your personal information. Please read it
                carefully.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Table of Contents */}
      <section className="bg-muted/30 py-6 border-b border-border">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Contents
          </p>
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            {sections.map((s) => (
              <span
                key={s.title}
                className="text-xs text-accent hover:underline cursor-pointer"
              >
                {s.title.split(". ")[1]}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="bg-background py-10">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-10">
            {sections.map((sec, i) => (
              <motion.div
                key={sec.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.04 }}
                data-ocid={`privacy.section.item.${i + 1}`}
              >
                <h2 className="font-display font-bold text-lg text-foreground mb-3 pb-2 border-b border-border">
                  {sec.title}
                </h2>
                <div className="text-sm text-muted-foreground">
                  {renderContent(sec.content)}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Related links */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-12 card-legal border-accent/20 bg-accent/5"
          >
            <div className="flex items-start gap-3">
              <FileText className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-display font-semibold text-foreground text-sm mb-1">
                  Related Documents
                </p>
                <p className="text-xs text-muted-foreground mb-3">
                  Review our Terms & Conditions and FAQ for more information
                  about how BONO operates.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    asChild
                    size="sm"
                    variant="outline"
                    data-ocid="privacy.terms_link.button"
                  >
                    <Link to="/terms">Terms & Conditions</Link>
                  </Button>
                  <Button
                    asChild
                    size="sm"
                    variant="outline"
                    data-ocid="privacy.faq_link.button"
                  >
                    <Link to="/faq">FAQ</Link>
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>

          <div className="mt-12 pt-8 border-t border-border text-xs text-muted-foreground text-center">
            © {new Date().getFullYear()} BONO Legal Platform. All rights
            reserved.
          </div>
        </div>
      </section>
    </div>
  );
}
