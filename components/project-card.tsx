import { ArrowUpRight, Chrome, Github } from "lucide-react";
import type { ProjectItem } from "@/lib/portfolio-data";

interface ProjectCardProps {
  project: ProjectItem;
  showHighlights?: boolean;
}

export function ProjectCard({ project, showHighlights = false }: ProjectCardProps) {
  return (
    <article className="rounded-3xl bg-muted/70 p-1.5 transition-colors duration-200 hover:bg-muted">
      <div className="rounded-[20px] border border-border/80 bg-surface p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-medium tracking-tight text-foreground">
                {project.title}
              </h3>
              <span className="rounded-full border border-border bg-muted/60 px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                {project.badge}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">{project.tagline}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            {project.sourceUrl ? (
              <a
                href={project.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} source code on GitHub`}
                className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
              >
                <Github className="size-3.5" aria-hidden="true" />
                <span>code</span>
              </a>
            ) : null}

            {project.storeUrl ? (
              <a
                href={project.storeUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} on Chrome Web Store`}
                className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
              >
                <Chrome className="size-3.5" aria-hidden="true" />
                <span>store</span>
              </a>
            ) : null}

            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Visit ${project.title} live`}
              className="group/link inline-flex items-center gap-1 rounded-lg border border-border bg-muted/50 px-2.5 py-1 text-foreground transition-colors hover:bg-muted"
            >
              <span>live</span>
              <ArrowUpRight
                className="size-3.5 transition-transform duration-150 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          </div>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-secondary">
          {project.description}
        </p>

        {showHighlights ? (
          <ul className="mt-4 space-y-1.5 border-t border-border/70 pt-3.5 text-xs leading-relaxed text-muted-foreground">
            {project.highlights.map((bullet, idx) => (
              <li key={idx} className="flex gap-2">
                <span className="font-mono text-faint" aria-hidden="true">
                  –
                </span>
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.techStack.map((tech) => (
            <span
              key={tech}
              className="rounded-md border border-border/80 bg-muted/50 px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}
