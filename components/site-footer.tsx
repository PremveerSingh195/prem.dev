import Link from "next/link";
import { ArrowUpRight, Calendar, Github, Linkedin, Mail, Twitter } from "lucide-react";
import { PERSONAL_INFO, SOCIAL_LINKS } from "@/lib/portfolio-data";

export function SiteFooter() {
  const renderIcon = (kind: (typeof SOCIAL_LINKS)[number]["kind"]) => {
    switch (kind) {
      case "cal":
        return <Calendar className="size-3.5" aria-hidden="true" />;
      case "email":
        return <Mail className="size-3.5" aria-hidden="true" />;
      case "github":
        return <Github className="size-3.5" aria-hidden="true" />;
      case "linkedin":
        return <Linkedin className="size-3.5" aria-hidden="true" />;
      case "x":
        return <Twitter className="size-3.5" aria-hidden="true" />;
    }
  };

  return (
    <footer className="mt-12 border-t border-border pt-6">
      <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-foreground">
            Have a project or engineering role in mind?
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Book a quick 15-minute intro call or send an email anytime.
          </p>
        </div>
        <a
          href={PERSONAL_INFO.calLink}
          target="_blank"
          rel="noopener noreferrer"
          className="tactile-btn inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-[10px] px-3.5 text-xs font-medium text-foreground"
        >
          <Calendar className="size-3.5" aria-hidden="true" />
          <span>Book 15-min call</span>
          <ArrowUpRight className="size-3.5 text-muted-foreground" aria-hidden="true" />
        </a>
      </div>

      <nav aria-label="Elsewhere" className="flex flex-wrap items-center gap-2">
        {SOCIAL_LINKS.map((link) => (
          <a
            key={link.label}
            href={link.href}
            target={link.kind === "email" ? undefined : "_blank"}
            rel={link.kind === "email" ? undefined : "noopener noreferrer"}
            className="tactile-btn inline-flex h-9 items-center gap-1.5 rounded-[10px] px-3 text-xs font-medium text-foreground"
          >
            {renderIcon(link.kind)}
            <span>{link.label}</span>
          </a>
        ))}
      </nav>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 font-mono text-xs text-faint">
        <span>
          &copy; {new Date().getFullYear()} {PERSONAL_INFO.name} · {PERSONAL_INFO.location}
        </span>
        <div className="flex items-center gap-3">
          <a href="/rss.xml" className="transition-colors hover:text-foreground">
            rss
          </a>
          <Link href="/admin" className="transition-colors hover:text-foreground">
            admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
