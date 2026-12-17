import Link from "next/link";
import { ArrowUpRight, Calendar, MapPin, Rss } from "lucide-react";
import { CopyEmailButton } from "@/components/copy-email-button";
import { ProjectCard } from "@/components/project-card";
import { getPublishedPosts } from "@/lib/blog";
import {
  EXPERIENCES,
  PERSONAL_INFO,
  PROJECTS,
  SKILL_GROUPS,
} from "@/lib/portfolio-data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const currentRole = EXPERIENCES[0];
  const { posts } = await getPublishedPosts(5);

  return (
    <>
      <main className="session">
        {/* HERO / INTRO NODE */}
        <section className="node">
          <div className="mb-4 flex flex-wrap items-center gap-2.5 font-mono text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1 text-foreground">
              <span className="relative flex size-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
              </span>
              <span>{PERSONAL_INFO.experienceYears}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-3.5" aria-hidden="true" />
              <span>{PERSONAL_INFO.location}</span>
            </span>
          </div>

          <h1 className="text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
            {PERSONAL_INFO.name}
          </h1>
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            {PERSONAL_INFO.role}
          </p>

          <p className="mt-4 text-sm leading-relaxed text-secondary sm:text-[15px]">
            {PERSONAL_INFO.bio}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <a
              href={PERSONAL_INFO.calLink}
              target="_blank"
              rel="noopener noreferrer"
              className="tactile-btn inline-flex h-9 items-center gap-1.5 rounded-[10px] px-3.5 text-xs font-medium text-foreground"
            >
              <Calendar className="size-3.5" aria-hidden="true" />
              <span>Book a 15-min call</span>
              <ArrowUpRight className="size-3.5 text-muted-foreground" aria-hidden="true" />
            </a>

            <CopyEmailButton email={PERSONAL_INFO.email} />

            <a
              href="https://github.com/PremveerSingh195"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1 rounded-[10px] border border-border px-3 font-mono text-xs text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
            >
              <span>github</span>
              <ArrowUpRight className="size-3" aria-hidden="true" />
            </a>

            <a
              href="https://www.linkedin.com/in/premveer-singh-b6766017a/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1 rounded-[10px] border border-border px-3 font-mono text-xs text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
            >
              <span>linkedin</span>
              <ArrowUpRight className="size-3" aria-hidden="true" />
            </a>

            <a
              href="https://x.com/Premveer007"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1 rounded-[10px] border border-border px-3 font-mono text-xs text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
            >
              <span>x</span>
              <ArrowUpRight className="size-3" aria-hidden="true" />
            </a>
          </div>
        </section>

        {/* WORK EXPERIENCE NODE */}
        <section className="node" aria-labelledby="work-heading">
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <h2 id="work-heading" className="node-label">
              work
            </h2>
            <Link
              href="/experience"
              className="font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              full experience →
            </Link>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5">
            <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
              <div>
                <h3 className="text-base font-medium tracking-tight text-foreground">
                  {currentRole.company}
                </h3>
                <p className="text-sm text-secondary">{currentRole.role}</p>
              </div>
              <span className="font-mono text-xs tabular-nums text-muted-foreground">
                {currentRole.period}
              </span>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {currentRole.summary}
            </p>

            <ul className="mt-4 space-y-2 text-sm text-secondary">
              {currentRole.highlights.slice(0, 3).map((item) => (
                <li key={item.label} className="flex gap-2.5 leading-relaxed">
                  <span className="mt-0.5 font-mono text-xs text-faint" aria-hidden="true">
                    ›
                  </span>
                  <span>
                    <strong className="font-medium text-foreground">{item.label}:</strong>{" "}
                    {item.detail}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {currentRole.techStack.slice(0, 7).map((tech) => (
                <span
                  key={tech}
                  className="rounded-md border border-border/80 bg-muted/50 px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* PROJECTS NODE */}
        <section className="node" aria-labelledby="projects-heading">
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <h2 id="projects-heading" className="node-label">
              projects
            </h2>
            <Link
              href="/projects"
              className="font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              all projects →
            </Link>
          </div>

          <div className="grid gap-4">
            {PROJECTS.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>
        </section>

        {/* WRITING NODE (MongoDB-backed, Manthan Gupta inspired) */}
        <section className="node" aria-labelledby="writing-heading">
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <h2 id="writing-heading" className="node-label">
                writing
              </h2>
              <a
                href="/rss.xml"
                aria-label="RSS Feed"
                title="RSS Feed"
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                <Rss className="size-3.5" aria-hidden="true" />
              </a>
            </div>
            <Link
              href="/writing"
              className="tactile-btn inline-flex h-8 items-center rounded-[10px] px-3 text-xs font-medium text-foreground"
            >
              All writing
            </Link>
          </div>

          {posts.length === 0 ? (
            <div className="rounded-2xl border border-border bg-surface px-4 py-4 text-xs text-muted-foreground">
              No posts published yet. Publish your first Markdown article from{" "}
              <Link
                href="/admin"
                className="text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
              >
                /admin
              </Link>
              .
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {posts.map((post) => (
                <Link
                  key={post.slug}
                  href={`/writing/${post.slug}`}
                  className="group -mx-2 flex flex-col gap-1 rounded-xl border border-transparent px-2 py-2 transition-colors hover:border-border/80 hover:bg-surface"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h3 className="text-sm font-medium leading-6 text-foreground underline decoration-transparent underline-offset-4 transition-[text-decoration-color] group-hover:decoration-foreground/40">
                      {post.title}
                    </h3>
                    <time
                      dateTime={post.isoDate}
                      className="shrink-0 font-mono text-xs text-muted-foreground"
                    >
                      {post.date}
                    </time>
                  </div>
                  {post.summary ? (
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {post.summary}
                    </p>
                  ) : null}
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* TECHNICAL SKILLS NODE */}
        <section className="node" aria-labelledby="skills-heading">
          <h2 id="skills-heading" className="node-label mb-4">
            skills
          </h2>

          <div className="space-y-3 rounded-2xl border border-border bg-surface p-5">
            {SKILL_GROUPS.map((group) => (
              <div
                key={group.label}
                className="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:gap-4"
              >
                <span className="w-36 shrink-0 font-mono text-xs text-muted-foreground">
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
      </main>
      <p className="session-end mt-8 font-mono text-xs text-faint">exit 0</p>
    </>
  );
}
