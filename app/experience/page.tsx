import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { EXPERIENCES, SKILL_GROUPS } from "@/lib/portfolio-data";

export const metadata: Metadata = {
  title: "Experience",
  description:
    "Work history and technical skills for Prem Veer Singh — Full-Stack Software Developer.",
};

export default function ExperiencePage() {
  return (
    <main>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Experience" }]} />

      <header className="mb-8">
        <h1 className="text-2xl font-medium tracking-tight text-foreground">
          Experience
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          3 years architecting full-stack web applications, REST APIs, and modern frontend systems.
        </p>
      </header>

      <div className="session">
        <section className="node" aria-label="Work experience">
          <h2 className="node-label mb-4">work history</h2>
          <div className="space-y-6">
            {EXPERIENCES.map((exp) => (
              <article
                key={exp.company}
                className="rounded-2xl border border-border bg-surface p-5 sm:p-6"
              >
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
                  <div>
                    <h3 className="text-lg font-medium tracking-tight text-foreground">
                      {exp.company}
                    </h3>
                    <p className="text-sm font-medium text-secondary">
                      {exp.role} · {exp.location}
                    </p>
                  </div>
                  <span className="font-mono text-xs tabular-nums text-muted-foreground">
                    {exp.period}
                  </span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {exp.summary}
                </p>

                <ul className="mt-5 space-y-3 border-t border-border/70 pt-4 text-sm text-secondary">
                  {exp.highlights.map((item) => (
                    <li key={item.label} className="flex gap-2.5 leading-relaxed">
                      <span className="mt-0.5 font-mono text-xs text-faint" aria-hidden="true">
                        ◇
                      </span>
                      <span>
                        <strong className="font-medium text-foreground">{item.label}:</strong>{" "}
                        {item.detail}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 flex flex-wrap gap-1.5 border-t border-border/70 pt-4">
                  {exp.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-border/80 bg-muted/50 px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="node" aria-label="Technical skills">
          <h2 className="node-label mb-4">technical skills</h2>
          <div className="space-y-3.5 rounded-2xl border border-border bg-surface p-5">
            {SKILL_GROUPS.map((group) => (
              <div
                key={group.label}
                className="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:gap-4"
              >
                <span className="w-40 shrink-0 font-mono text-xs text-muted-foreground">
                  {group.label}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {group.items.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md border border-border/80 bg-muted/40 px-2 py-0.5 font-mono text-[11px] text-secondary"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
      <p className="session-end mt-8 font-mono text-xs text-faint">exit 0</p>
    </main>
  );
}
