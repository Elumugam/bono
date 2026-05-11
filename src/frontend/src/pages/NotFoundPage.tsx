import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, FileQuestion, Home, Scale } from "lucide-react";
import { motion } from "motion/react";
import { useEffect } from "react";
import { BonoBrandLogo } from "../components/BonoBrandLogo";

const suggestions = [
  { label: "Home", to: "/", icon: Home },
  { label: "FAQ", to: "/faq", icon: FileQuestion },
  { label: "How It Works", to: "/how-it-works", icon: Scale },
];

export default function NotFoundPage() {
  useEffect(() => {
    document.title = "BONO - Page Not Found";
  }, []);

  return (
    <div
      className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center px-4 py-16 text-center bg-background"
      data-ocid="not_found.page"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col items-center"
      >
        <div className="mb-8">
          <BonoBrandLogo size="lg" />
        </div>

        <div className="relative mb-6">
          <span className="text-9xl font-display font-black text-foreground/8 select-none">
            404
          </span>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-20 h-20 rounded-full bg-accent/10 border border-accent/30 flex items-center justify-center">
              <Scale className="w-8 h-8 text-accent" />
            </div>
          </div>
        </div>

        <h1 className="text-3xl font-bold text-foreground mb-3 font-display">
          Page Not Found
        </h1>
        <p className="text-muted-foreground max-w-md mb-8 leading-relaxed">
          The page you are looking for does not exist or may have been moved.
          Let us help you find your way back to justice.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 mb-10">
          <Button
            asChild
            className="btn-legal-primary"
            data-ocid="not_found.home.button"
          >
            <Link to="/">
              <ArrowLeft className="mr-2 w-4 h-4" />
              Return Home
            </Link>
          </Button>
          <Button asChild variant="outline" data-ocid="not_found.login.button">
            <Link to="/login">Sign In</Link>
          </Button>
        </div>

        <div className="text-sm text-muted-foreground mb-4">
          Or explore these pages:
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          {suggestions.map((s) => (
            <Button
              key={s.to}
              asChild
              variant="ghost"
              size="sm"
              className="text-accent hover:text-accent hover:bg-accent/10"
              data-ocid={`not_found.${s.label.toLowerCase().replace(/\s+/g, "_")}.link`}
            >
              <Link to={s.to}>
                <s.icon className="w-3.5 h-3.5 mr-1.5" />
                {s.label}
              </Link>
            </Button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
