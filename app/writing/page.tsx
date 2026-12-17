import type { Metadata } from "next";
import Link from "next/link";
import { PenLine, Rss } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { WritingList } from "@/components/writing-list";
import { getPublishedPosts } from "@/lib/blog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Writing",
  description:
    "Engineering notes and long-form Markdown posts by Prem Veer Singh.",
};

export default async function WritingPage() {
  const { posts } = await getPublishedPosts();

  return (
    <main>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Writing" }]} />

      <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium tracking-tight text-foreground">
            Writing
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Technical deep dives, systems notes, and engineering learnings.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="/rss.xml"
            className="inline-flex h-8 items-center gap-1.5 rounded-[10px] border border-border px-3 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            <Rss className="size-3.5" aria-hidden="true" />
            <span>rss</span>
          </a>
          <Link
            href="/admin"
            className="tactile-btn inline-flex h-8 items-center gap-1.5 rounded-[10px] px-3 text-xs font-medium text-foreground"
          >
            <PenLine className="size-3.5" aria-hidden="true" />
            <span>Publish</span>
          </Link>
        </div>
      </header>

      <WritingList posts={posts} />
    </main>
  );
}
