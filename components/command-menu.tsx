"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Briefcase,
  Calendar,
  Check,
  Copy,
  FileText,
  FolderGit2,
  Home,
  Lock,
  Moon,
  Rss,
  Search,
  Sun,
} from "lucide-react";
import type { BlogPost } from "@/lib/blog-types";
import { PERSONAL_INFO, PROJECTS, SOCIAL_LINKS } from "@/lib/portfolio-data";
import { useTheme } from "./theme-provider";

interface PaletteItem {
  id: string;
  group: "Pages" | "Projects" | "Writing" | "Actions";
  label: string;
  subtitle?: string;
  keywords: string;
  external?: boolean;
  href?: string;
  action?: () => void;
  icon:
    | "home"
    | "work"
    | "project"
    | "writing"
    | "cal"
    | "copy"
    | "theme"
    | "admin"
    | "rss"
    | "link";
}

export function CommandMenu() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();

  const closeMenu = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
  }, []);

  const copyEmail = useCallback(() => {
    navigator.clipboard?.writeText(PERSONAL_INFO.email).catch(() => {});
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 1800);
  }, []);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    fetch("/api/posts")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { posts?: BlogPost[] } | null) => {
        if (!cancelled && data?.posts) {
          setPosts(data.posts);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [open]);

  const allItems = useMemo<PaletteItem[]>(() => {
    const pages: PaletteItem[] = [
      {
        id: "page-home",
        group: "Pages",
        label: "Home",
        subtitle: "Overview & highlights",
        keywords: "home index about bio",
        href: "/",
        icon: "home",
      },
      {
        id: "page-exp",
        group: "Pages",
        label: "Experience",
        subtitle: "Callsmaster Service LLP & stack",
        keywords: "experience work resume skills",
        href: "/experience",
        icon: "work",
      },
      {
        id: "page-proj",
        group: "Pages",
        label: "Projects",
        subtitle: "Extensions & full-stack apps",
        keywords: "projects auzaar recordkar rishteyncr thaitourism",
        href: "/projects",
        icon: "project",
      },
      {
        id: "page-write",
        group: "Pages",
        label: "Writing",
        subtitle: "Long-form Markdown posts",
        keywords: "writing blog notes articles",
        href: "/writing",
        icon: "writing",
      },
      {
        id: "page-admin",
        group: "Pages",
        label: "Publish / Admin",
        subtitle: "Write & publish posts to MongoDB",
        keywords: "admin publish blog markdown cms",
        href: "/admin",
        icon: "admin",
      },
    ];

    const projects: PaletteItem[] = PROJECTS.map((p) => ({
      id: `proj-${p.slug}`,
      group: "Projects",
      label: p.title,
      subtitle: p.tagline,
      keywords: `${p.title} ${p.badge} ${p.techStack.join(" ")}`,
      href: p.liveUrl,
      external: true,
      icon: "project",
    }));

    const writing: PaletteItem[] = posts.map((post) => ({
      id: `post-${post.slug}`,
      group: "Writing",
      label: post.title,
      subtitle: `${post.date} · ${post.readingTime}`,
      keywords: `${post.title} ${post.tags.join(" ")} ${post.summary}`,
      href: `/writing/${post.slug}`,
      icon: "writing",
    }));

    const actions: PaletteItem[] = [
      {
        id: "action-cal",
        group: "Actions",
        label: "Book a 15-min call",
        subtitle: "cal.com/premveer-singh-fbm9we/15min",
        keywords: "meeting schedule call cal book interview",
        href: PERSONAL_INFO.calLink,
        external: true,
        icon: "cal",
      },
      {
        id: "action-copy-email",
        group: "Actions",
        label: copiedEmail ? "Copied email!" : `Copy ${PERSONAL_INFO.email}`,
        subtitle: "Copy work email to clipboard",
        keywords: "email copy contact mail",
        action: copyEmail,
        icon: "copy",
      },
      {
        id: "action-rss",
        group: "Actions",
        label: "RSS Feed",
        subtitle: "/rss.xml",
        keywords: "rss xml feed subscribe",
        href: "/rss.xml",
        external: true,
        icon: "rss",
      },
      {
        id: "action-theme",
        group: "Actions",
        label: theme === "dark" ? "Switch to light theme" : "Switch to dark theme",
        subtitle: "Toggle appearance",
        keywords: "theme dark light mode appearance",
        action: () => {
          toggleTheme();
          closeMenu();
        },
        icon: "theme",
      },
      ...SOCIAL_LINKS.filter(
        (s) => s.kind === "github" || s.kind === "linkedin" || s.kind === "x",
      ).map((social) => ({
        id: `social-${social.kind}`,
        group: "Actions" as const,
        label: social.label,
        subtitle: social.handle,
        keywords: `${social.label} ${social.handle} social`,
        href: social.href,
        external: true,
        icon: "link" as const,
      })),
    ];

    return [...pages, ...projects, ...writing, ...actions];
  }, [closeMenu, copiedEmail, copyEmail, posts, theme, toggleTheme]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems;
    return allItems.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.subtitle?.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q),
    );
  }, [allItems, query]);

  const executeItem = useCallback(
    (item: PaletteItem) => {
      if (item.action) {
        item.action();
        return;
      }
      if (item.href) {
        if (item.external) {
          window.open(item.href, "_blank", "noopener,noreferrer");
        } else {
          router.push(item.href);
        }
        closeMenu();
      }
    },
    [closeMenu, router],
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape" && open) {
        closeMenu();
      }
    };

    const handleCustomOpen = () => setOpen(true);

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("open-command-menu", handleCustomOpen);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("open-command-menu", handleCustomOpen);
    };
  }, [closeMenu, open]);

  useEffect(() => {
    if (open) {
      const id = requestAnimationFrame(() => inputRef.current?.focus());
      return () => cancelAnimationFrame(id);
    }
  }, [open]);

  if (!open) return null;

  const groupedOrder: PaletteItem["group"][] = ["Pages", "Projects", "Writing", "Actions"];

  const renderIcon = (icon: PaletteItem["icon"]) => {
    switch (icon) {
      case "home":
        return <Home className="size-4 text-muted-foreground" aria-hidden="true" />;
      case "work":
        return <Briefcase className="size-4 text-muted-foreground" aria-hidden="true" />;
      case "project":
        return <FolderGit2 className="size-4 text-muted-foreground" aria-hidden="true" />;
      case "writing":
        return <FileText className="size-4 text-muted-foreground" aria-hidden="true" />;
      case "admin":
        return <Lock className="size-4 text-muted-foreground" aria-hidden="true" />;
      case "rss":
        return <Rss className="size-4 text-muted-foreground" aria-hidden="true" />;
      case "cal":
        return <Calendar className="size-4 text-muted-foreground" aria-hidden="true" />;
      case "copy":
        return copiedEmail ? (
          <Check className="size-4 text-emerald-500" aria-hidden="true" />
        ) : (
          <Copy className="size-4 text-muted-foreground" aria-hidden="true" />
        );
      case "theme":
        return theme === "dark" ? (
          <Sun className="size-4 text-muted-foreground" aria-hidden="true" />
        ) : (
          <Moon className="size-4 text-muted-foreground" aria-hidden="true" />
        );
      default:
        return <ArrowUpRight className="size-4 text-muted-foreground" aria-hidden="true" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-[14vh] backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Command menu"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeMenu();
      }}
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl">
        <div className="flex items-center gap-2.5 border-b border-border px-4 py-3">
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActiveIndex((prev) =>
                  filteredItems.length ? (prev + 1) % filteredItems.length : 0,
                );
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActiveIndex((prev) =>
                  filteredItems.length
                    ? (prev - 1 + filteredItems.length) % filteredItems.length
                    : 0,
                );
              } else if (e.key === "Enter" && filteredItems[activeIndex]) {
                e.preventDefault();
                executeItem(filteredItems[activeIndex]);
              }
            }}
            placeholder="Jump to page, project, article, or action..."
            className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <button
            type="button"
            onClick={closeMenu}
            className="rounded-md border border-border px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground hover:text-foreground"
          >
            esc
          </button>
        </div>

        <div className="max-h-[56vh] overflow-y-auto p-2">
          {filteredItems.length === 0 ? (
            <p className="px-3 py-8 text-center font-mono text-xs text-muted-foreground">
              No matches for &ldquo;{query}&rdquo;
            </p>
          ) : (
            groupedOrder.map((group) => {
              const itemsInGroup = filteredItems.filter((i) => i.group === group);
              if (itemsInGroup.length === 0) return null;
              return (
                <div key={group} className="mb-2 last:mb-0">
                  <div className="px-3 py-1.5 font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
                    {group}
                  </div>
                  {itemsInGroup.map((item) => {
                    const flatIndex = filteredItems.findIndex((f) => f.id === item.id);
                    const isSelected = flatIndex === activeIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => setActiveIndex(flatIndex)}
                        onClick={() => executeItem(item)}
                        className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-left transition-colors ${
                          isSelected ? "bg-muted text-foreground" : "text-secondary hover:bg-muted/60"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {renderIcon(item.icon)}
                          <div className="min-w-0">
                            <div className="truncate text-sm font-medium text-foreground">
                              {item.label}
                            </div>
                            {item.subtitle ? (
                              <div className="truncate text-xs text-muted-foreground">
                                {item.subtitle}
                              </div>
                            ) : null}
                          </div>
                        </div>
                        {item.external ? (
                          <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
