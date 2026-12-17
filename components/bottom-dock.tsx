"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Briefcase, Command, FolderGit2, Home, PenLine } from "lucide-react";

const DOCK_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/experience", label: "Experience", icon: Briefcase },
  { href: "/projects", label: "Projects", icon: FolderGit2 },
  { href: "/writing", label: "Writing", icon: PenLine },
];

export function BottomDock() {
  const pathname = usePathname();

  const openCommandMenu = () => {
    window.dispatchEvent(new CustomEvent("open-command-menu"));
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4">
      <nav
        aria-label="Floating dock"
        className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-border bg-surface/90 p-1.5 shadow-[0_8px_30px_rgb(0_0_0/0.12)] backdrop-blur-md dark:bg-[#1b1b1e]/90 dark:shadow-[0_12px_36px_rgb(0_0_0/0.55)]"
      >
        {DOCK_ITEMS.map((item) => {
          const isActive =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              aria-label={item.label}
              className={`group relative flex size-10 items-center justify-center rounded-full transition-all duration-200 ${
                isActive
                  ? "bg-muted text-foreground shadow-xs"
                  : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
              }`}
            >
              <Icon className="size-4" aria-hidden="true" />
              <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-border bg-surface px-2 py-1 font-mono text-[11px] text-foreground opacity-0 shadow-sm transition-all duration-150 group-hover:-top-10 group-hover:opacity-100">
                {item.label}
              </span>
            </Link>
          );
        })}

        <span className="mx-0.5 h-5 w-px bg-border" aria-hidden="true" />

        <button
          type="button"
          onClick={openCommandMenu}
          aria-label="Command menu"
          className="group relative flex size-10 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-all duration-200 hover:bg-muted/70 hover:text-foreground"
        >
          <Command className="size-4" aria-hidden="true" />
          <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-border bg-surface px-2 py-1 font-mono text-[11px] text-foreground opacity-0 shadow-sm transition-all duration-150 group-hover:-top-10 group-hover:opacity-100">
            Menu (⌘K)
          </span>
        </button>
      </nav>
    </div>
  );
}
