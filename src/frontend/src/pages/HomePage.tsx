import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import {
  Activity,
  ArrowRight,
  Briefcase,
  FileText,
  Globe,
  MessageSquare,
  Quote,
  Scale,
  Shield,
  ShieldCheck,
  Star,
  UserCheck,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { BonoLogo } from "../components/ui/BonoLogo";

const features = [
  {
    icon: FileText,
    title: "Online Case Filing",
    description:
      "Submit your legal case digitally through our guided form. Our system routes it directly to qualified pro bono lawyers.",
    badge: "Digital",
  },
  {
    icon: Users,
    title: "Offline Assistance",
    description:
      "Request in-person legal help. Admin assigns a lawyer who contacts you directly for complex or sensitive matters.",
    badge: "In-Person",
  },
  {
    icon: UserCheck,
    title: "Lawyer Assignment",
    description:
      "Experienced verified lawyers are matched to your case based on expertise, availability, and location.",
    badge: "Verified",
  },
  {
    icon: Activity,
    title: "Real-time Tracking",
    description:
      "Monitor every stage of your case — from submission to resolution — with live status updates and notifications.",
    badge: "Live",
  },
  {
    icon: MessageSquare,
    title: "Secure Chat",
    description:
      "Communicate directly with your assigned lawyer through our encrypted in-platform messaging system.",
    badge: "Encrypted",
  },
  {
    icon: ShieldCheck,
    title: "Full Confidentiality",
    description:
      "Your case details and personal information are protected with strict confidentiality protocols.",
    badge: "Protected",
  },
];

const stats = [
  { value: "2,400+", label: "Cases Resolved" },
  { value: "180+", label: "Pro Bono Lawyers" },
  { value: "12", label: "Practice Areas" },
  { value: "98%", label: "Satisfaction Rate" },
];

const steps = [
  {
    step: "01",
    title: "Register & File",
    desc: "Create a free account and submit your case details through our secure online form.",
  },
  {
    step: "02",
    title: "Get Matched",
    desc: "Our admin team reviews your case and assigns a qualified pro bono lawyer within 48 hours.",
  },
  {
    step: "03",
    title: "Track & Resolve",
    desc: "Follow your case status in real-time, communicate with your lawyer, and reach resolution.",
  },
];

const testimonials = [
  {
    quote:
      "BONO helped me navigate a complex tenant eviction dispute. Within three days I had a lawyer assigned who guided me through every step. I could not have afforded this help anywhere else.",
    name: "Meera Sundaram",
    role: "Tenant Rights Case",
    rating: 5,
  },
  {
    quote:
      "My labour rights case seemed hopeless until I found BONO. The platform is easy to use, my lawyer was professional and responsive, and my unpaid wages were recovered in full.",
    name: "Rajan Krishnamurthy",
    role: "Labour Law Case",
    rating: 5,
  },
];

const roles = [
  {
    role: "User",
    icon: Users,
    title: "People Seeking Justice",
    description:
      "Register for free, file your case online, track status in real-time, and communicate directly with your assigned lawyer.",
    cta: "Register as User",
    link: "/register",
  },
  {
    role: "Lawyer",
    icon: Briefcase,
    title: "Pro Bono Lawyers",
    description:
      "Join our verified network. Accept assigned cases, manage your workload, communicate with clients, and make a real difference.",
    cta: "Register as Lawyer",
    link: "/register/lawyer",
  },
  {
    role: "Admin",
    icon: Shield,
    title: "Platform Administrators",
    description:
      "Verify lawyers, assign cases to advocates, manage helplines, monitor analytics, and ensure the integrity of every case.",
    cta: "Admin Login",
    link: "/login",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative min-h-[92vh] flex items-center justify-center bg-background overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-accent/5 blur-3xl" />
          <div className="absolute bottom-[-5%] left-[-5%] w-[400px] h-[400px] rounded-full bg-primary/10 blur-3xl" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex justify-center mb-8"
          >
            <BonoLogo size="lg" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <Badge
              variant="outline"
              className="mb-6 px-4 py-1.5 text-xs font-medium border-accent/40 text-accent bg-accent/10"
            >
              <Scale className="w-3 h-3 mr-1.5 inline" />
              Free Pro Bono Legal Services — No Cost, Ever
            </Badge>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl xl:text-7xl text-foreground leading-tight mb-6"
          >
            Justice Should Be <span className="text-accent">Accessible</span> to
            Everyone
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            BONO connects individuals who cannot afford legal representation
            with experienced pro bono lawyers — at absolutely no cost. File your
            case online or request in-person assistance today.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Button
              asChild
              size="lg"
              className="btn-legal-primary text-base px-8 py-6 shadow-lg"
              data-ocid="home.file_case.primary_button"
            >
              <Link to="/register">
                Get Started Free
                <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="text-base px-8 py-6 border-border hover:bg-muted/50"
              data-ocid="home.learn_more.secondary_button"
            >
              <Link to="/how-it-works">How It Works</Link>
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-2xl mx-auto"
          >
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <div className="font-display font-bold text-2xl sm:text-3xl text-accent">
                  {s.value}
                </div>
                <div className="text-xs sm:text-sm text-muted-foreground mt-1">
                  {s.label}
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section
        className="bg-muted/30 py-20 border-t border-border"
        data-ocid="home.features.section"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-14"
          >
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-foreground mb-4">
              Everything You Need
            </h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">
              A complete legal platform built to make pro bono services simple,
              transparent, and accessible.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="card-legal group hover:border-accent/40 hover:shadow-md"
                data-ocid={`home.feature.item.${i + 1}`}
              >
                <div className="flex items-start gap-4">
                  <div className="p-2.5 rounded-lg bg-accent/10 text-accent flex-shrink-0 group-hover:bg-accent/20 transition-smooth">
                    <f.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <h3 className="font-display font-semibold text-foreground text-sm">
                        {f.title}
                      </h3>
                      <Badge
                        variant="outline"
                        className="text-[10px] px-1.5 py-0 border-accent/30 text-accent"
                      >
                        {f.badge}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {f.description}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Roles Section */}
      <section
        className="bg-background py-20 border-t border-border"
        data-ocid="home.roles.section"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-foreground mb-3">
              Built for Three Roles
            </h2>
            <p className="text-muted-foreground text-lg">
              A complete ecosystem connecting those who need help with those who
              can provide it.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {roles.map((r, i) => (
              <motion.div
                key={r.role}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                className="card-legal flex flex-col gap-4 hover:shadow-elevated transition-smooth"
                data-ocid={`home.role.item.${i + 1}`}
              >
                <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-accent/10">
                  <r.icon className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <span className="text-xs font-semibold uppercase tracking-widest text-accent">
                    {r.role}
                  </span>
                  <h3 className="font-display font-semibold text-foreground text-lg mt-0.5">
                    {r.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                    {r.description}
                  </p>
                </div>
                <div className="mt-auto">
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="min-h-[40px] gap-1.5 border-accent/30 text-accent hover:bg-accent/10"
                    data-ocid={`home.role.cta.${i + 1}`}
                  >
                    <Link to={r.link as "/register"}>
                      {r.cta} <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works mini */}
      <section
        className="bg-background py-20 border-t border-border"
        data-ocid="home.how_it_works.section"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-foreground mb-3">
              Simple. Fast. Free.
            </h2>
            <p className="text-muted-foreground text-lg">
              From registration to resolution in just a few steps.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {steps.map((item, i) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.12 }}
                className="text-center"
                data-ocid={`home.step.item.${i + 1}`}
              >
                <div className="w-14 h-14 rounded-full bg-accent/10 border border-accent/30 flex items-center justify-center mx-auto mb-4">
                  <span className="font-display font-bold text-accent text-lg">
                    {item.step}
                  </span>
                </div>
                <h3 className="font-display font-semibold text-foreground text-lg mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="text-center mt-10"
          >
            <Button
              asChild
              variant="outline"
              className="border-accent/40 text-accent hover:bg-accent/10"
              data-ocid="home.view_full_guide.button"
            >
              <Link to="/how-it-works">
                View Full Guide <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Testimonials */}
      <section
        className="bg-muted/30 py-20 border-t border-border"
        data-ocid="home.testimonials.section"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-foreground mb-3">
              Real People. Real Justice.
            </h2>
            <p className="text-muted-foreground text-lg">
              Stories from individuals BONO has helped access legal protection.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.15 }}
                className="card-legal hover:border-accent/40 hover:shadow-md relative"
                data-ocid={`home.testimonial.item.${i + 1}`}
              >
                <Quote className="w-8 h-8 text-accent/30 absolute top-4 right-4" />
                <div className="flex gap-1 mb-4">
                  {[1, 2, 3, 4, 5].slice(0, t.rating).map((n) => (
                    <Star key={n} className="w-4 h-4 text-accent fill-accent" />
                  ))}
                </div>
                <p className="text-sm text-foreground leading-relaxed mb-6 italic">
                  "{t.quote}"
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent/30 to-primary/30 flex items-center justify-center flex-shrink-0">
                    <span className="font-display font-bold text-accent text-sm">
                      {t.name.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <div className="font-display font-semibold text-foreground text-sm">
                      {t.name}
                    </div>
                    <div className="text-xs text-accent">{t.role}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section
        className="bg-primary py-16 border-t border-border"
        data-ocid="home.cta_banner.section"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <Globe className="w-10 h-10 text-accent mx-auto mb-4" />
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-primary-foreground mb-4">
              Legal Help Is a Right, Not a Privilege
            </h2>
            <p className="text-primary-foreground/70 text-lg mb-8 max-w-xl mx-auto">
              Join thousands who have found justice through BONO. Our lawyers
              volunteer their time so that cost is never a barrier to your
              rights.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                asChild
                size="lg"
                className="bg-accent text-accent-foreground hover:bg-accent/90 px-8"
                data-ocid="home.cta.file_case.button"
              >
                <Link to="/register">Get Free Legal Help</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 px-8"
                data-ocid="home.cta.learn_more.button"
              >
                <Link to="/about">Learn About BONO</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
