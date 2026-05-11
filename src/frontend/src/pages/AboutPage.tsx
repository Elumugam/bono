import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import {
  BookOpen,
  Globe,
  Heart,
  Lock,
  Scale,
  Shield,
  Star,
  Users,
} from "lucide-react";
import { motion } from "motion/react";

const values = [
  {
    icon: Scale,
    title: "Access to Justice",
    description:
      "We believe every person deserves quality legal representation regardless of their financial situation. BONO exists to close that gap.",
  },
  {
    icon: Users,
    title: "Professional Lawyers",
    description:
      "Our network includes verified, experienced lawyers who volunteer their expertise across civil, criminal, family, and labour law.",
  },
  {
    icon: Heart,
    title: "Free Service",
    description:
      "BONO is completely free for users. No hidden charges, no subscription fees. Our lawyers donate their time to give back to the community.",
  },
  {
    icon: Lock,
    title: "Confidentiality",
    description:
      "All case details and communications are held in strict confidence. Your privacy is our highest priority from first contact to resolution.",
  },
  {
    icon: Globe,
    title: "Multilingual Support",
    description:
      "BONO serves users in both English and Tamil (தமிழ்), ensuring language is never a barrier to accessing legal help.",
  },
  {
    icon: Shield,
    title: "Integrity",
    description:
      "We maintain strict ethical standards across our platform — for admin staff, registered lawyers, and platform operations alike.",
  },
];

const team = [
  {
    name: "Arjun Ramesh",
    role: "Founder & Legal Director",
    area: "Constitutional Law",
  },
  { name: "Priya Nair", role: "Head of Operations", area: "Civil Rights" },
  { name: "Mohammed Farooq", role: "Lead Counsel", area: "Labour Law" },
  {
    name: "Kavitha Subramaniam",
    role: "Community Outreach",
    area: "Family Law",
  },
];

const impactStats = [
  { n: "2,400+", l: "Cases Filed" },
  { n: "180+", l: "Active Lawyers" },
  { n: "12", l: "Practice Areas" },
  { n: "98%", l: "Client Satisfaction" },
];

export default function AboutPage() {
  return (
    <div className="flex flex-col" data-ocid="about.page">
      {/* Hero */}
      <section className="bg-background py-20 border-b border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/10 border border-accent/30 text-accent text-sm font-medium mb-6">
              <Scale className="w-4 h-4" />
              Our Mission
            </div>
            <h1 className="font-display font-extrabold text-4xl sm:text-5xl text-foreground mb-6 leading-tight">
              Pro Bono Legal Services{" "}
              <span className="text-accent">For Everyone</span>
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              BONO was founded on the belief that access to legal counsel should
              not be determined by wealth. We are a non-profit digital platform
              that connects vulnerable individuals with qualified lawyers who
              give their time freely.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Story */}
      <section className="bg-muted/30 py-16 border-b border-border">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <div className="flex items-center gap-2 mb-4">
                <BookOpen className="w-5 h-5 text-accent" />
                <span className="text-sm font-semibold text-accent uppercase tracking-wider">
                  Our Story
                </span>
              </div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-foreground mb-4">
                Why BONO Exists
              </h2>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                In India and across the developing world, millions face legal
                challenges — eviction, family disputes, labour violations,
                criminal accusations — with no ability to hire a lawyer. The
                result is that justice remains inaccessible to those who need it
                most.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                BONO was created to change that. By digitizing the pro bono
                process, we reduce friction for both users seeking help and
                lawyers willing to volunteer. Our platform handles case intake,
                routing, communication, and tracking — so lawyers can focus on
                what they do best: fighting for their clients.
              </p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="grid grid-cols-2 gap-4"
            >
              {impactStats.map((s) => (
                <div
                  key={s.l}
                  className="card-legal text-center hover:border-accent/40"
                >
                  <div className="font-display font-extrabold text-3xl text-accent mb-1">
                    {s.n}
                  </div>
                  <div className="text-sm text-muted-foreground">{s.l}</div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section
        className="bg-background py-16 border-b border-border"
        data-ocid="about.values.section"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-display font-bold text-3xl text-foreground mb-3">
              Our Core Values
            </h2>
            <p className="text-muted-foreground text-lg">
              The principles that guide everything we do.
            </p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {values.map((v, i) => (
              <motion.div
                key={v.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                className="card-legal flex gap-4 hover:border-accent/40"
                data-ocid={`about.value.item.${i + 1}`}
              >
                <div className="p-2.5 rounded-lg bg-accent/10 text-accent h-fit flex-shrink-0">
                  <v.icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-foreground mb-1.5">
                    {v.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {v.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section
        className="bg-muted/30 py-16 border-b border-border"
        data-ocid="about.team.section"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-display font-bold text-3xl text-foreground mb-3">
              Meet the Team
            </h2>
            <p className="text-muted-foreground">
              The dedicated professionals driving access to justice across Tamil
              Nadu and beyond.
            </p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {team.map((member, i) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                className="card-legal text-center hover:border-accent/40"
                data-ocid={`about.team.item.${i + 1}`}
              >
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-accent/30 to-primary/30 flex items-center justify-center mx-auto mb-3">
                  <span className="font-display font-bold text-xl text-accent">
                    {member.name.charAt(0)}
                  </span>
                </div>
                <div className="font-display font-semibold text-foreground text-sm mb-0.5">
                  {member.name}
                </div>
                <div className="text-xs text-accent mb-1">{member.role}</div>
                <div className="text-xs text-muted-foreground inline-flex items-center gap-1">
                  <Star className="w-3 h-3" />
                  {member.area}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-background py-16">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <Scale className="w-10 h-10 text-accent mx-auto mb-4" />
            <h2 className="font-display font-bold text-2xl text-foreground mb-4">
              Ready to Get Started?
            </h2>
            <p className="text-muted-foreground mb-6">
              Register today and take the first step toward resolving your legal
              matter — completely free.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                asChild
                className="btn-legal-primary"
                data-ocid="about.cta.register.button"
              >
                <Link to="/register">Register Free</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                data-ocid="about.cta.faq.button"
              >
                <Link to="/faq">View FAQ</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
