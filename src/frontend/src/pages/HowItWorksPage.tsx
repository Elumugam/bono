import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import {
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Globe,
  HelpCircle,
  MapPin,
  MessageSquare,
  UserCheck,
  UserPlus,
} from "lucide-react";
import { motion } from "motion/react";

function ActivityIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label="Activity"
    >
      <title>Activity</title>
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  );
}

interface StepItem {
  icon: React.ElementType;
  step: string;
  title: string;
  description: string;
}

const onlineSteps: StepItem[] = [
  {
    icon: UserPlus,
    step: "01",
    title: "Register",
    description:
      "Create your free BONO account with your name, email, and contact details. No charges, no credit card required.",
  },
  {
    icon: FileText,
    step: "02",
    title: "File Your Case",
    description:
      "Complete our structured case form — describe your legal issue, upload supporting documents, and choose your case category.",
  },
  {
    icon: ClipboardCheck,
    step: "03",
    title: "Admin Review",
    description:
      "Our admin team verifies your submission within 24–48 hours, ensures completeness, and approves it for lawyer assignment.",
  },
  {
    icon: UserCheck,
    step: "04",
    title: "Lawyer Assigned",
    description:
      "A qualified pro bono lawyer matching your case type is assigned. You receive an instant notification with their details.",
  },
  {
    icon: MessageSquare,
    step: "05",
    title: "Track & Communicate",
    description:
      "Chat securely with your lawyer in-platform. Track every status update in real-time from your dashboard.",
  },
  {
    icon: CheckCircle2,
    step: "06",
    title: "Case Resolved",
    description:
      "Your lawyer works toward resolution. Once complete, your case is marked resolved and a summary is provided.",
  },
];

const offlineSteps: StepItem[] = [
  {
    icon: UserPlus,
    step: "01",
    title: "Register",
    description: "Create your BONO account to access all platform features.",
  },
  {
    icon: MapPin,
    step: "02",
    title: "Request Offline Help",
    description:
      "Submit an offline assistance request describing your situation and preferred location for meeting.",
  },
  {
    icon: ClipboardCheck,
    step: "03",
    title: "Admin Approval",
    description:
      "Admin reviews and approves your request, then selects an appropriate lawyer from the local network.",
  },
  {
    icon: UserCheck,
    step: "04",
    title: "Lawyer Contacts You",
    description:
      "The assigned lawyer reaches out directly via phone or email to schedule your consultation.",
  },
  {
    icon: ActivityIcon,
    step: "05",
    title: "Status Updates",
    description:
      "Even for offline cases, progress updates are reflected in your BONO dashboard in real-time.",
  },
  {
    icon: CheckCircle2,
    step: "06",
    title: "Resolution",
    description:
      "Your case progresses to resolution, with all milestones tracked and documented in the platform.",
  },
];

interface StepCardProps {
  icon: React.ElementType;
  step: string;
  title: string;
  description: string;
  index: number;
  isLast: boolean;
  ocidPrefix: string;
}

function StepCard({
  icon: Icon,
  step,
  title,
  description,
  index,
  isLast,
  ocidPrefix,
}: StepCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="flex gap-4"
      data-ocid={`${ocidPrefix}.step.item.${index + 1}`}
    >
      <div className="flex flex-col items-center">
        <div className="w-10 h-10 rounded-full bg-accent/10 border border-accent/30 flex items-center justify-center flex-shrink-0">
          <Icon className="w-4 h-4 text-accent" />
        </div>
        {!isLast && <div className="w-px flex-1 bg-border mt-2 min-h-[2rem]" />}
      </div>
      <div className="pb-8">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-mono text-accent font-semibold">
            {step}
          </span>
          <h3 className="font-display font-semibold text-foreground">
            {title}
          </h3>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {description}
        </p>
      </div>
    </motion.div>
  );
}

const timeline = [
  {
    label: "Register",
    time: "Day 1",
    color: "bg-accent/20 text-accent border-accent/30",
  },
  {
    label: "File Case",
    time: "Day 1",
    color: "bg-accent/20 text-accent border-accent/30",
  },
  {
    label: "Admin Review",
    time: "1–2 Days",
    color: "bg-primary/20 text-primary border-primary/30",
  },
  {
    label: "Lawyer Assigned",
    time: "2–3 Days",
    color: "bg-primary/20 text-primary border-primary/30",
  },
  {
    label: "In Progress",
    time: "Varies",
    color: "bg-muted text-muted-foreground border-border",
  },
  {
    label: "Resolved",
    time: "Weeks+",
    color: "bg-accent/10 text-accent border-accent/20",
  },
];

const faqTeaser = [
  {
    q: "Is BONO really free?",
    a: "Yes — 100% free for all users, forever.",
  },
  {
    q: "How quickly will I get a lawyer?",
    a: "Most cases receive a lawyer within 3–5 business days.",
  },
  {
    q: "What case types do you handle?",
    a: "Civil, criminal, family, labour, property, consumer, and more.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="flex flex-col" data-ocid="how_it_works.page">
      {/* Hero */}
      <section className="bg-background py-16 border-b border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="font-display font-extrabold text-4xl sm:text-5xl text-foreground mb-4">
              How <span className="text-accent">BONO</span> Works
            </h1>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">
              A transparent, step-by-step process designed to make legal help as
              simple as possible — for everyone.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Pathways */}
      <section className="bg-muted/30 py-4 border-b border-border">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row gap-3 justify-center py-4">
            <Badge
              variant="outline"
              className="px-5 py-2 text-sm gap-2 border-accent/40 text-accent bg-accent/10"
            >
              <Globe className="w-4 h-4" />
              Online Case Path — Digital Submission
            </Badge>
            <Badge
              variant="outline"
              className="px-5 py-2 text-sm gap-2 border-primary/40 text-primary bg-primary/10"
            >
              <MapPin className="w-4 h-4" />
              Offline Case Path — In-Person Assistance
            </Badge>
          </div>
        </div>
      </section>

      {/* Two paths */}
      <section className="bg-background py-16 border-b border-border">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Online */}
            <div>
              <motion.div
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="flex items-center gap-3 mb-8"
              >
                <div className="p-2 rounded-lg bg-accent/10 text-accent">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display font-bold text-xl text-foreground">
                    Online Case Path
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Fully digital — file and track from anywhere
                  </p>
                </div>
              </motion.div>
              {onlineSteps.map((step, i) => (
                <StepCard
                  key={step.step}
                  {...step}
                  index={i}
                  isLast={i === onlineSteps.length - 1}
                  ocidPrefix="how_it_works.online"
                />
              ))}
            </div>

            {/* Offline */}
            <div>
              <motion.div
                initial={{ opacity: 0, x: 16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="flex items-center gap-3 mb-8"
              >
                <div className="p-2 rounded-lg bg-primary/10 text-primary">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display font-bold text-xl text-foreground">
                    Offline Assistance Path
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    In-person consultation with assigned lawyer
                  </p>
                </div>
              </motion.div>
              {offlineSteps.map((step, i) => (
                <StepCard
                  key={`${step.step}off`}
                  {...step}
                  index={i}
                  isLast={i === offlineSteps.length - 1}
                  ocidPrefix="how_it_works.offline"
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="bg-muted/30 py-16 border-b border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <h2 className="font-display font-bold text-2xl text-foreground mb-2">
              Case Timeline Overview
            </h2>
            <p className="text-muted-foreground text-sm">
              Typical timeframe from registration to resolution
            </p>
          </motion.div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {timeline.map((t, i) => (
              <motion.div
                key={t.label}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className={`flex flex-col items-center gap-1 px-4 py-2.5 rounded-lg border text-center ${t.color}`}
                data-ocid={`how_it_works.timeline.item.${i + 1}`}
              >
                <span className="font-display font-semibold text-sm">
                  {t.label}
                </span>
                <span className="text-xs opacity-70">{t.time}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Teaser */}
      <section className="bg-background py-16 border-b border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <HelpCircle className="w-8 h-8 text-accent mx-auto mb-3" />
            <h2 className="font-display font-bold text-2xl text-foreground mb-2">
              Quick Answers
            </h2>
            <p className="text-muted-foreground text-sm">
              Common questions about the process
            </p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {faqTeaser.map((item, i) => (
              <motion.div
                key={item.q}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="card-legal hover:border-accent/40"
                data-ocid={`how_it_works.faq_teaser.item.${i + 1}`}
              >
                <p className="font-display font-semibold text-sm text-foreground mb-2">
                  {item.q}
                </p>
                <p className="text-xs text-muted-foreground">{item.a}</p>
              </motion.div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Button
              asChild
              variant="outline"
              className="border-accent/40 text-accent hover:bg-accent/10"
              data-ocid="how_it_works.view_faq.button"
            >
              <Link to="/faq">View All FAQs</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-muted/30 py-14">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <h2 className="font-display font-bold text-2xl text-foreground mb-3">
              Ready to File Your Case?
            </h2>
            <p className="text-muted-foreground mb-6">
              The process is simple, free, and completely confidential.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                asChild
                className="btn-legal-primary"
                data-ocid="how_it_works.cta.register.button"
              >
                <Link to="/register">Get Started Free</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                data-ocid="how_it_works.cta.faq.button"
              >
                <Link to="/faq">Read FAQ</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
