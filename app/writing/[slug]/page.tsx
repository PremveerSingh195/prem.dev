import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Calendar } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { MarkdownRenderer } from "@/components/markdown-renderer";
import { isAdminAuthenticated } from "@/lib/auth";
import { getAdjacentPosts, getPostBySlug } from "@/lib/blog";
import { PERSONAL_INFO } from "@/lib/portfolio-data";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug, await isAdminAuthenticated());
  if (!post) return { title: "Article Not Found" };

  return {
    title: post.title,
    description: post.summary,
  };
}

export default async function WritingArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const isAdmin = await isAdminAuthenticated();
  const post = await getPostBySlug(slug, isAdmin);
  if (!post) notFound();

  const { prev: prevPost, next: nextPost } = await getAdjacentPosts(post.slug);

  return (
    <main>
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Writing", href: "/writing" },
          { label: post.title },
        ]}
      />

      <article>
        <header className="mb-10 border-b border-border pb-6">
          {!post.published ? (
            <div className="mb-3 inline-flex rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-0.5 font-mono text-[11px] text-amber-600 dark:text-amber-300">
              Draft Preview (only visible to signed-in admin)
            </div>
          ) : null}

          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {post.title}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
            <time dateTime={post.isoDate}>{post.date}</time>
            <span aria-hidden="true">&middot;</span>
            <span>{post.readingTime}</span>
            <span aria-hidden="true">&middot;</span>
            <Link
              href="/"
              className="transition-colors hover:text-foreground"
              rel="author"
            >
              {PERSONAL_INFO.name}
            </Link>
          </div>

          {post.tags.length > 0 ? (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-border/80 bg-muted/50 px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>
          ) : null}
        </header>

        <MarkdownRenderer content={post.content} />

        <div className="mt-12 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-4">
          <div className="text-xs text-muted-foreground">
            Want to discuss this post or collaborate on an engineering project?
          </div>
          <a
            href={PERSONAL_INFO.calLink}
            target="_blank"
            rel="noopener noreferrer"
            className="tactile-btn inline-flex h-8 items-center gap-1.5 rounded-[10px] px-3 text-xs font-medium text-foreground"
          >
            <Calendar className="size-3.5" aria-hidden="true" />
            <span>Book a 15-min call</span>
          </a>
        </div>

        {prevPost || nextPost ? (
          <nav
            aria-label="Article navigation"
            className="mt-8 grid gap-3 border-t border-border pt-6 sm:grid-cols-2"
          >
            {prevPost ? (
              <Link
                href={`/writing/${prevPost.slug}`}
                className="group rounded-xl border border-border/80 bg-surface p-3.5 transition-colors hover:border-foreground/30"
              >
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
                  <ArrowLeft className="size-3" aria-hidden="true" />
                  <span>Newer</span>
                </span>
                <p className="mt-1 line-clamp-2 text-sm font-medium text-foreground group-hover:underline">
                  {prevPost.title}
                </p>
              </Link>
            ) : (
              <div />
            )}

            {nextPost ? (
              <Link
                href={`/writing/${nextPost.slug}`}
                className="group rounded-xl border border-border/80 bg-surface p-3.5 text-right transition-colors hover:border-foreground/30"
              >
                <span className="inline-flex items-center justify-end gap-1 font-mono text-[11px] text-muted-foreground">
                  <span>Older</span>
                  <ArrowRight className="size-3" aria-hidden="true" />
                </span>
                <p className="mt-1 line-clamp-2 text-sm font-medium text-foreground group-hover:underline">
                  {nextPost.title}
                </p>
              </Link>
            ) : null}
          </nav>
        ) : null}
      </article>
    </main>
  );
}
