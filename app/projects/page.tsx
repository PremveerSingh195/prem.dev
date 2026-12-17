import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ProjectsFilter } from "@/components/projects-filter";
import { PROJECTS } from "@/lib/portfolio-data";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Chrome extensions and full-stack web applications built by Prem Veer Singh, including Auzaar Pro, RecordKar, The Thai Tourism, and RishteyNCR.",
};

export default function ProjectsPage() {
  return (
    <main>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Projects" }]} />

      <header className="mb-8">
        <h1 className="text-2xl font-medium tracking-tight text-foreground">
          Projects
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Chrome extensions, developer utilities, and production full-stack applications I&apos;ve built and shipped.
        </p>
      </header>

      <ProjectsFilter projects={PROJECTS} />
    </main>
  );
}
