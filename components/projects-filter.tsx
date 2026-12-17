"use client";

import { useState } from "react";
import type { ProjectItem } from "@/lib/portfolio-data";
import { ProjectCard } from "./project-card";

type FilterKind = "all" | "extension" | "fullstack";

const FILTERS: { id: FilterKind; label: string }[] = [
  { id: "all", label: "All" },
  { id: "extension", label: "Chrome Extensions" },
  { id: "fullstack", label: "Full-Stack Web Apps" },
];

export function ProjectsFilter({ projects }: { projects: ProjectItem[] }) {
  const [filter, setFilter] = useState<FilterKind>("all");

  const visibleProjects =
    filter === "all" ? projects : projects.filter((p) => p.category === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter projects">
        {FILTERS.map((item) => {
          const active = filter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(item.id)}
              className={`cursor-pointer rounded-[10px] px-3 py-1.5 font-mono text-xs transition-colors ${
                active
                  ? "tactile-btn font-medium text-foreground"
                  : "border border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="grid gap-5">
        {visibleProjects.map((project) => (
          <ProjectCard key={project.slug} project={project} showHighlights />
        ))}
      </div>
    </div>
  );
}
