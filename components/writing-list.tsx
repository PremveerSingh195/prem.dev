"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { BlogPost } from "@/lib/blog-types";

export function WritingList({ posts }: { posts: BlogPost[] }) {
  const [selectedTag, setSelectedTag] = useState<string>("All");

  const allTags = useMemo(() => {
    const set = new Set<string>();
    for (const post of posts) {
      for (const tag of post.tags) {
        set.add(tag);
      }
    }
    return set.size > 0 ? ["All", ...Array.from(set)] : [];
  }, [posts]);

  const filteredPosts = useMemo(
    () =>
      selectedTag === "All"
        ? posts
        : posts.filter((post) => post.tags.includes(selectedTag)),
    [posts, selectedTag],
  );

  if (posts.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-6 text-sm text-muted-foreground">
        <p>No articles published yet.</p>
        <p className="mt-1.5 text-xs">
          New engineering notes published via{" "}
          <Link
            href="/admin"
            className="text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
          >
            /admin
          </Link>{" "}
          will appear here automatically.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {allTags.length > 0 ? (
        <div className="flex flex-wrap gap-2" aria-label="Filter articles by tag">
          {allTags.map((tag) => {
            const active = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className={`cursor-pointer rounded-[10px] px-2.5 py-1 font-mono text-xs transition-colors ${
                  active
                    ? "tactile-btn font-medium text-foreground"
                    : "border border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="divide-y divide-border/70 border-y border-border/70">
        {filteredPosts.map((post) => (
          <Link
            key={post.slug}
            href={`/writing/${post.slug}`}
            className="group block py-5 transition-colors"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-base font-medium tracking-tight text-foreground underline decoration-transparent underline-offset-4 transition-all group-hover:decoration-foreground/40">
                {post.title}
              </h2>
              <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
                <time dateTime={post.isoDate}>{post.date}</time>
                <span aria-hidden="true">·</span>
                <span>{post.readingTime}</span>
                <ArrowUpRight
                  className="size-3.5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                  aria-hidden="true"
                />
              </div>
            </div>
            {post.summary ? (
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {post.summary}
              </p>
            ) : null}
            {post.tags.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-border/80 bg-muted/40 px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}
          </Link>
        ))}
      </div>
    </div>
  );
}
