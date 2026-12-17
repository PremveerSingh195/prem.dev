"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Command } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";

const NAV_ITEMS = [
  { href: "/", label: "home" },
  { href: "/experience", label: "experience" },
  { href: "/projects", label: "projects" },
  { href: "/writing", label: "writing" },
];

export function SiteHeader() {
  const pathname = usePathname();

  const openCommandMenu = () => {
    window.dispatchEvent(new CustomEvent("open-command-menu"));
  };

  return (
    <header className="flex items-center justify-between gap-4 py-6 sm:py-8">
      <Link
        href="/"
        className="group font-mono text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <span>~/prem </span>
        <span className="text-foreground transition-transform duration-150 group-hover:translate-x-0.5 inline-block">
          ❯
        </span>
      </Link>

      <div className="flex items-center gap-3 sm:gap-4">
        <nav aria-label="Primary" className="hidden items-center gap-4 font-mono text-xs sm:flex">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`transition-colors ${
                  isActive
                    ? "text-foreground underline decoration-border underline-offset-4"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={openCommandMenu}
          aria-label="Open command menu (Cmd+K)"
          className="tactile-btn hidden h-9 cursor-pointer items-center gap-1.5 rounded-[10px] px-2.5 font-mono text-xs text-muted-foreground hover:text-foreground sm:inline-flex"
        >
          <Command className="size-3.5" aria-hidden="true" />
          <span>K</span>
        </button>

        <ThemeToggle />
      </div>
    </header>
  );
}
