"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Database,
  Eye,
  FileUp,
  Lock,
  LogOut,
  PenLine,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import {
  type BlogPost,
  calculateReadingTime,
  parseMarkdownWithFrontmatter,
  slugify,
} from "@/lib/blog-types";
import { MarkdownRenderer } from "./markdown-renderer";

interface AdminStudioProps {
  initialAuthenticated: boolean;
  authConfigured: boolean;
  dbConfigured: boolean;
  dbError?: string;
  initialPosts: BlogPost[];
}

interface EditorState {
  id: string | null;
  title: string;
  slug: string;
  summary: string;
  tags: string;
  published: boolean;
  publishedAt: string;
  content: string;
}

function emptyEditor(): EditorState {
  return {
    id: null,
    title: "",
    slug: "",
    summary: "",
    tags: "",
    published: true,
    publishedAt: new Date().toISOString().slice(0, 10),
    content: "",
  };
}

function postToEditor(post: BlogPost): EditorState {
  return {
    id: post.id,
    title: post.title,
    slug: post.slug,
    summary: post.summary,
    tags: post.tags.join(", "),
    published: post.published,
    publishedAt: post.isoDate.slice(0, 10),
    content: post.content,
  };
}

export function AdminStudio({
  initialAuthenticated,
  authConfigured,
  dbConfigured,
  dbError,
  initialPosts,
}: AdminStudioProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authPending, setAuthPending] = useState(false);

  const [posts, setPosts] = useState<BlogPost[]>(initialPosts);
  const [mongoReady, setMongoReady] = useState(dbConfigured);
  const [mongoErr, setMongoErr] = useState<string | undefined>(dbError);

  const [editor, setEditor] = useState<EditorState>(() => emptyEditor());
  const [slugTouched, setSlugTouched] = useState(false);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null,
  );

  const refreshPosts = async () => {
    const res = await fetch("/api/posts?scope=admin", { cache: "no-store" });
    if (!res.ok) return;
    const data = (await res.json()) as {
      posts: BlogPost[];
      dbConfigured: boolean;
      dbError?: string;
    };
    setPosts(data.posts || []);
    setMongoReady(data.dbConfigured);
    setMongoErr(data.dbError);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthPending(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setAuthError(data.error || "Sign in failed.");
        return;
      }
      setAuthenticated(true);
      setPassword("");
      await refreshPosts();
      router.refresh();
    } catch {
      setAuthError("Network error while signing in.");
    } finally {
      setAuthPending(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuthenticated(false);
    setPosts([]);
    router.refresh();
  };

  const startNewPost = () => {
    setEditor(emptyEditor());
    setSlugTouched(false);
    setTab("write");
    setStatusMsg(null);
  };

  const selectPost = (post: BlogPost) => {
    setEditor(postToEditor(post));
    setSlugTouched(true);
    setStatusMsg(null);
  };

  const handleImportMarkdown = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const raw = await file.text();
    const parsed = parseMarkdownWithFrontmatter(raw);
    const titleFromFile = file.name.replace(/\.(md|markdown|txt)$/i, "");
    const nextTitle = parsed.title || editor.title || titleFromFile;
    const nextSlug = parsed.slug || slugify(nextTitle);

    setEditor((prev) => ({
      ...prev,
      title: nextTitle,
      slug: nextSlug,
      summary: parsed.summary || prev.summary,
      tags: parsed.tags ? parsed.tags.join(", ") : prev.tags,
      publishedAt: parsed.publishedAt
        ? new Date(parsed.publishedAt).toISOString().slice(0, 10)
        : prev.publishedAt,
      content: parsed.content,
    }));
    setSlugTouched(Boolean(parsed.slug));
    setStatusMsg({ type: "ok", text: `Imported "${file.name}" into editor.` });
    e.target.value = "";
  };

  const handleSave = async (publishState?: boolean) => {
    setStatusMsg(null);
    if (!editor.title.trim()) {
      setStatusMsg({ type: "err", text: "Please add a post title." });
      return;
    }
    if (!editor.content.trim()) {
      setStatusMsg({ type: "err", text: "Please write some Markdown content." });
      return;
    }

    const nextPublished = publishState ?? editor.published;
    setSaving(true);
    try {
      const payload = {
        title: editor.title,
        slug: editor.slug || slugify(editor.title),
        summary: editor.summary,
        tags: editor.tags,
        published: nextPublished,
        publishedAt: editor.publishedAt,
        content: editor.content,
      };

      const res = await fetch(
        editor.id ? `/api/posts/${editor.id}` : "/api/posts",
        {
          method: editor.id ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );

      const data = (await res.json()) as { post?: BlogPost; error?: string };
      if (!res.ok || !data.post) {
        setStatusMsg({ type: "err", text: data.error || "Failed to save post." });
        return;
      }

      setEditor(postToEditor(data.post));
      setSlugTouched(true);
      await refreshPosts();
      router.refresh();
      setStatusMsg({
        type: "ok",
        text: data.post.published
          ? `Published "${data.post.title}" to MongoDB.`
          : `Saved draft "${data.post.title}".`,
      });
    } catch {
      setStatusMsg({ type: "err", text: "Network error while saving." });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (post: BlogPost) => {
    if (!window.confirm(`Delete "${post.title}" permanently?`)) return;
    const res = await fetch(`/api/posts/${post.id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = (await res.json()) as { error?: string };
      setStatusMsg({ type: "err", text: data.error || "Failed to delete post." });
      return;
    }
    if (editor.id === post.id) {
      startNewPost();
    }
    await refreshPosts();
    router.refresh();
    setStatusMsg({ type: "ok", text: `Deleted "${post.title}".` });
  };

  if (!authenticated) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-border bg-surface p-6">
        <div className="mb-4 flex items-center gap-2 font-mono text-xs text-muted-foreground">
          <Lock className="size-3.5" aria-hidden="true" />
          <span>~/prem/admin</span>
        </div>

        <h1 className="text-xl font-medium tracking-tight text-foreground">
          Sign in to publish
        </h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Authenticate with your admin credentials to write, preview, and publish Markdown posts to MongoDB.
        </p>

        {!authConfigured ? (
          <div className="mt-4 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-600 dark:text-amber-300">
            Admin environment variables (<code>ADMIN_USERNAME</code>,{" "}
            <code>ADMIN_PASSWORD</code>, <code>AUTH_SECRET</code>) are not configured yet.
          </div>
        ) : null}

        <form onSubmit={handleLogin} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="admin-username"
              className="mb-1.5 block font-mono text-xs text-muted-foreground"
            >
              Username
            </label>
            <input
              id="admin-username"
              type="text"
              autoComplete="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-foreground/40 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block font-mono text-xs text-muted-foreground"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-foreground/40 focus:outline-none"
            />
          </div>

          {authError ? (
            <p className="text-xs text-red-500" role="alert">
              {authError}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={authPending || !authConfigured}
            className="tactile-btn inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-xl text-sm font-medium text-foreground disabled:cursor-not-allowed disabled:opacity-50"
          >
            {authPending ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Studio Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/50 px-2.5 py-1 font-mono text-xs">
            <Database
              className={`size-3.5 ${
                mongoReady && !mongoErr ? "text-emerald-500" : "text-amber-500"
              }`}
              aria-hidden="true"
            />
            <span>
              {!mongoReady
                ? "MongoDB URI missing"
                : mongoErr
                  ? "MongoDB error"
                  : "MongoDB Atlas connected"}
            </span>
          </span>
          <span className="font-mono text-xs text-muted-foreground">
            {posts.length} {posts.length === 1 ? "post" : "posts"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={startNewPost}
            className="tactile-btn inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[10px] px-3 text-xs font-medium text-foreground"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            <span>New post</span>
          </button>

          <Link
            href="/writing"
            className="inline-flex h-8 items-center gap-1 rounded-[10px] border border-border px-3 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            <span>view writing</span>
            <ArrowUpRight className="size-3" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[10px] border border-border px-3 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            <LogOut className="size-3.5" aria-hidden="true" />
            <span>sign out</span>
          </button>
        </div>
      </div>

      {!mongoReady || mongoErr ? (
        <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-700 dark:text-amber-300">
          <p className="font-medium">
            {!mongoReady
              ? "Connect your MongoDB Free Tier (M0) cluster to store & publish posts:"
              : `MongoDB connection error: ${mongoErr}`}
          </p>
          <p className="mt-1 opacity-90">
            Add your Atlas connection string as <code>MONGODB_URI</code> inside{" "}
            <code>.env.local</code> (and in Vercel Project Environment Variables when deploying), then restart the dev server.
          </p>
        </div>
      ) : null}

      {/* Posts List */}
      {posts.length > 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-3">
          <div className="mb-2 px-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            Saved in MongoDB
          </div>
          <div className="divide-y divide-border/70">
            {posts.map((post) => {
              const selected = editor.id === post.id;
              return (
                <div
                  key={post.id}
                  className={`flex flex-wrap items-center justify-between gap-2 rounded-xl px-2.5 py-2 transition-colors ${
                    selected ? "bg-muted/70" : "hover:bg-muted/40"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => selectPost(post)}
                    className="min-w-0 flex-1 cursor-pointer text-left"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-sm font-medium text-foreground">
                        {post.title}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                          post.published
                            ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {post.published ? "published" : "draft"}
                      </span>
                    </div>
                    <div className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                      /writing/{post.slug} · {post.date}
                    </div>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <Link
                      href={`/writing/${post.slug}`}
                      aria-label={`Open ${post.title}`}
                      className="inline-flex size-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:text-foreground"
                    >
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(post)}
                      aria-label={`Delete ${post.title}`}
                      className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-border text-muted-foreground hover:border-red-500/40 hover:text-red-500"
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Markdown Editor */}
      <div className="rounded-2xl border border-border bg-surface p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setTab("write")}
              className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3 font-mono text-xs ${
                tab === "write"
                  ? "bg-muted font-medium text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <PenLine className="size-3.5" aria-hidden="true" />
              <span>Write</span>
            </button>
            <button
              type="button"
              onClick={() => setTab("preview")}
              className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3 font-mono text-xs ${
                tab === "preview"
                  ? "bg-muted font-medium text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Eye className="size-3.5" aria-hidden="true" />
              <span>Preview</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".md,.markdown,.txt"
              onChange={handleImportMarkdown}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border px-2.5 font-mono text-xs text-muted-foreground hover:text-foreground"
            >
              <FileUp className="size-3.5" aria-hidden="true" />
              <span>Import .md</span>
            </button>

            <span className="font-mono text-xs text-muted-foreground">
              {calculateReadingTime(editor.content)}
            </span>
          </div>
        </div>

        {tab === "write" ? (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="post-title"
                  className="mb-1 block font-mono text-xs text-muted-foreground"
                >
                  Title
                </label>
                <input
                  id="post-title"
                  type="text"
                  placeholder="How I Built ..."
                  value={editor.title}
                  onChange={(e) => {
                    const nextTitle = e.target.value;
                    setEditor((prev) => ({
                      ...prev,
                      title: nextTitle,
                      slug: slugTouched ? prev.slug : slugify(nextTitle),
                    }));
                  }}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-foreground/40 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="post-slug"
                  className="mb-1 block font-mono text-xs text-muted-foreground"
                >
                  Slug
                </label>
                <input
                  id="post-slug"
                  type="text"
                  placeholder="how-i-built-..."
                  value={editor.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setEditor((prev) => ({ ...prev, slug: e.target.value }));
                  }}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 font-mono text-xs text-foreground focus:border-foreground/40 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label
                  htmlFor="post-tags"
                  className="mb-1 block font-mono text-xs text-muted-foreground"
                >
                  Tags (comma-separated)
                </label>
                <input
                  id="post-tags"
                  type="text"
                  placeholder="Systems, TypeScript, MongoDB"
                  value={editor.tags}
                  onChange={(e) =>
                    setEditor((prev) => ({ ...prev, tags: e.target.value }))
                  }
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-foreground/40 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="post-date"
                  className="mb-1 block font-mono text-xs text-muted-foreground"
                >
                  Publish Date
                </label>
                <input
                  id="post-date"
                  type="date"
                  value={editor.publishedAt}
                  onChange={(e) =>
                    setEditor((prev) => ({ ...prev, publishedAt: e.target.value }))
                  }
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 font-mono text-xs text-foreground focus:border-foreground/40 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="post-summary"
                className="mb-1 block font-mono text-xs text-muted-foreground"
              >
                Summary (optional — auto-extracted from Markdown if empty)
              </label>
              <input
                id="post-summary"
                type="text"
                placeholder="One-line overview shown in lists and RSS..."
                value={editor.summary}
                onChange={(e) =>
                  setEditor((prev) => ({ ...prev, summary: e.target.value }))
                }
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-foreground/40 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="post-markdown"
                className="mb-1 block font-mono text-xs text-muted-foreground"
              >
                Markdown Content
              </label>
              <textarea
                id="post-markdown"
                rows={16}
                placeholder={`Write in Markdown...\n\n## Section heading\n\nCode blocks, tables, blockquotes, and links all work out of the box.`}
                value={editor.content}
                onChange={(e) =>
                  setEditor((prev) => ({ ...prev, content: e.target.value }))
                }
                className="w-full rounded-xl border border-border bg-background p-3.5 font-mono text-xs leading-relaxed text-foreground focus:border-foreground/40 focus:outline-none"
              />
            </div>
          </div>
        ) : (
          <div className="min-h-[24rem] rounded-xl border border-border/80 bg-background p-5 sm:p-6">
            <header className="mb-8 border-b border-border pb-5">
              <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                {editor.title || "Untitled Post"}
              </h2>
              <div className="mt-2 font-mono text-xs text-muted-foreground">
                <span>{editor.publishedAt}</span>
                <span className="mx-1.5">&middot;</span>
                <span>{calculateReadingTime(editor.content)}</span>
                <span className="mx-1.5">&middot;</span>
                <span>Prem Veer Singh</span>
              </div>
            </header>
            <MarkdownRenderer
              content={editor.content || "*Start writing Markdown to preview...*"}
            />
          </div>
        )}

        {statusMsg ? (
          <p
            role="status"
            className={`mt-4 font-mono text-xs ${
              statusMsg.type === "ok" ? "text-emerald-500" : "text-red-500"
            }`}
          >
            {statusMsg.text}
          </p>
        ) : null}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-xs text-secondary">
            <input
              type="checkbox"
              checked={editor.published}
              onChange={(e) =>
                setEditor((prev) => ({ ...prev, published: e.target.checked }))
              }
              className="size-4 rounded border-border accent-foreground"
            />
            <span>Visible publicly when saved</span>
          </label>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={saving || !mongoReady}
              onClick={() => handleSave(false)}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[10px] border border-border px-3 font-mono text-xs text-muted-foreground hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>Save draft</span>
            </button>

            <button
              type="button"
              disabled={saving || !mongoReady}
              onClick={() => handleSave(true)}
              className="tactile-btn inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[10px] px-4 text-xs font-medium text-foreground disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save className="size-3.5" aria-hidden="true" />
              <span>{saving ? "Saving..." : editor.id ? "Update & Publish" : "Publish post"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
