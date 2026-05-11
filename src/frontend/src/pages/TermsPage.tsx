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
    title: "1. Acceptance of Terms",
    content: `By accessing or using the BONO Legal Platform ("Service"), you agree to be bound by these Terms & Conditions ("Terms"). If you do not agree to these Terms, do not use the Service. These Terms apply to all users, including case filers (Users) and volunteer legal professionals (Lawyers).`,
  },
  {
    title: "2. Description of Service",
    content: `BONO is a digital platform that facilitates connections between individuals seeking free legal assistance and pro bono legal professionals. BONO does not provide legal advice directly; it is a technology platform that coordinates case intake, lawyer matching, communication, and status tracking.

BONO does not guarantee legal outcomes, specific lawyer assignments, or resolution timelines. The quality and nature of legal assistance is the responsibility of the assigned lawyer, who is a volunteer acting independently.`,
  },
  {
    title: "3. User Eligibility",
    content: `You must be at least 18 years of age to create an account. By registering, you represent that:

• All information you provide is accurate, current, and complete
• You are legally competent to enter into this agreement
• Your use of the platform will comply with all applicable laws
• You will not use the platform for fraudulent, abusive, or harmful purposes

BONO reserves the right to suspend or terminate accounts that violate these conditions.`,
  },
  {
    title: "4. User Responsibilities",
    content: `As a User (case filer), you agree to:

• Provide truthful, complete information in your case submissions
• Upload only documents you are authorized to share
• Communicate respectfully with assigned lawyers and admin staff
• Not impersonate any person or misrepresent your identity
• Not attempt to circumvent the platform to contact lawyers directly before assignment
• Not file frivolous, duplicate, or bad-faith cases
• Notify admin promptly if your case is resolved through external means`,
  },
  {
    title: "5. Lawyer Responsibilities",
    content: `Registered lawyers on BONO agree to:

• Provide accurate credentials, bar council registration, and practice certificates
• Accept case assignments in good faith and within their area of expertise
• Maintain professional conduct and confidentiality with all clients
• Update case status promptly within the BONO platform
• Comply with all applicable rules of professional conduct and bar association guidelines
• Not charge clients for services delivered through BONO
• Notify admin if a case conflict of interest arises

BONO reserves the right to remove lawyers from the platform for conduct violations.`,
  },
  {
    title: "6. No Attorney-Client Relationship",
    content:
      "Using BONO does not automatically create an attorney-client relationship. An attorney-client relationship is formed only upon explicit confirmation by the assigned lawyer. Communications made during the intake process (before lawyer assignment) do not constitute privileged legal advice.",
  },
  {
    title: "7. Case Filing and Admin Approval",
    content: `All case submissions are subject to admin review. BONO reserves the right to:

• Reject cases outside the scope of pro bono services offered
• Request additional documentation before approval
• Reassign cases based on lawyer availability or expertise
• Close cases that become inactive for 90+ days without user response

Admin decisions on case approval and lawyer assignment are final. Users may appeal decisions by contacting admin through the platform.`,
  },
  {
    title: "8. Intellectual Property",
    content: `All platform content, design, code, trademarks, and logos (including the BONO name and logo) are the exclusive property of BONO Legal Platform. You may not copy, reproduce, distribute, or create derivative works from platform content without express written permission.

Content submitted by users (case details, documents) remains the property of the submitting user. By submitting content, you grant BONO a limited license to use, store, and process it solely for the purpose of delivering the Service.`,
  },
  {
    title: "9. Disclaimers",
    content: `THE SERVICE IS PROVIDED "AS IS" WITHOUT WARRANTIES OF ANY KIND. BONO DOES NOT WARRANT THAT:

• The Service will be uninterrupted or error-free
• Legal outcomes will be favorable
• Specific lawyers will be available for assignment
• Response times will meet specific deadlines

BONO is not responsible for the quality, accuracy, or outcome of legal advice provided by volunteer lawyers. Lawyers on BONO act independently, and BONO bears no liability for their professional conduct or advice.`,
  },
  {
    title: "10. Limitation of Liability",
    content: `To the fullest extent permitted by law, BONO, its directors, officers, and staff shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of the platform, including loss of data, adverse legal outcomes, or delays in service delivery.

In no event shall BONO's total liability exceed the greater of ₹1,000 or the amount you paid to BONO in the twelve months preceding the claim (which, for a free service, is zero).`,
  },
  {
    title: "11. Termination",
    content: `Either party may terminate use of the Service at any time. Users may delete their accounts through account settings. BONO reserves the right to suspend or terminate accounts without notice for violations of these Terms, fraudulent activity, or conduct harmful to other users or the platform.

Upon termination, access to the platform is revoked. Case records will be retained per our data retention policy outlined in the Privacy Policy.`,
  },
  {
    title: "12. Governing Law and Disputes",
    content:
      "These Terms are governed by the laws of Tamil Nadu, India. Any disputes arising from your use of BONO shall first be attempted to be resolved through good-faith negotiation. If unresolved within 30 days, disputes shall be submitted to binding arbitration in Chennai, Tamil Nadu, under the Arbitration and Conciliation Act, 1996.",
  },
  {
    title: "13. Changes to Terms",
    content:
      "BONO may update these Terms at any time. Material changes will be communicated via email or prominent platform notice at least 15 days before taking effect. Continued use after the effective date constitutes acceptance. If you disagree with updated Terms, you must discontinue use and may request account deletion.",
  },
  {
    title: "14. Contact Information",
    content: `For questions, concerns, or legal notices regarding these Terms, contact:

**BONO Legal Platform**
Legal Department
Email: legal@bono.legal
Address: Legal Aid Center, Chennai, Tamil Nadu, India 600001
Phone: +91 44 0000 0000`,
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

export default function TermsPage() {
  return (
    <div className="flex flex-col" data-ocid="terms.page">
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
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-foreground mb-2">
                Terms & Conditions
              </h1>
              <p className="text-muted-foreground">
                Last updated: 15 April 2026 &nbsp;·&nbsp; Effective: 15 April
                2026
              </p>
              <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                Please read these Terms carefully before using the BONO
                platform. These terms constitute a binding legal agreement
                between you and BONO Legal Platform.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Table of contents */}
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
                transition={{ duration: 0.4, delay: i * 0.03 }}
                data-ocid={`terms.section.item.${i + 1}`}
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
              <Shield className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-display font-semibold text-foreground text-sm mb-1">
                  Related Documents
                </p>
                <p className="text-xs text-muted-foreground mb-3">
                  Review our Privacy Policy and FAQ for more information.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    asChild
                    size="sm"
                    variant="outline"
                    data-ocid="terms.privacy_link.button"
                  >
                    <Link to="/privacy">Privacy Policy</Link>
                  </Button>
                  <Button
                    asChild
                    size="sm"
                    variant="outline"
                    data-ocid="terms.faq_link.button"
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
