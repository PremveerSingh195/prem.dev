import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  createPost,
  getAllPostsForAdmin,
  getPublishedPosts,
  parseMarkdownWithFrontmatter,
} from "@/lib/blog";
import { isMongoConfigured } from "@/lib/mongodb";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const scope = url.searchParams.get("scope");

  if (scope === "admin") {
    const authed = await isAdminAuthenticated(req);
    if (!authed) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const result = await getAllPostsForAdmin();
    return NextResponse.json(result);
  }

  const result = await getPublishedPosts();
  return NextResponse.json(result);
}

export async function POST(req: Request) {
  const authed = await isAdminAuthenticated(req);
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: "MONGODB_URI is not configured in environment variables." },
      { status: 503 },
    );
  }

  try {
    const contentType = req.headers.get("content-type") || "";
    let payload: {
      title?: string;
      slug?: string;
      summary?: string;
      content?: string;
      markdown?: string;
      tags?: string[] | string;
      published?: boolean;
      publishedAt?: string;
    } = {};

    if (contentType.includes("text/markdown") || contentType.includes("text/plain")) {
      payload = { markdown: await req.text(), published: true };
    } else {
      payload = await req.json();
    }

    let title = payload.title?.trim() || "";
    let slug = payload.slug?.trim();
    let summary = payload.summary?.trim();
    let content = payload.content ?? "";
    let publishedAt = payload.publishedAt;
    let tags = Array.isArray(payload.tags)
      ? payload.tags
      : typeof payload.tags === "string"
        ? payload.tags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean)
        : [];

    if (payload.markdown) {
      const parsed = parseMarkdownWithFrontmatter(payload.markdown);
      title = title || parsed.title || "";
      slug = slug || parsed.slug;
      summary = summary || parsed.summary;
      content = parsed.content;
      publishedAt = publishedAt || parsed.publishedAt;
      if (tags.length === 0 && parsed.tags) tags = parsed.tags;
    }

    if (!title) {
      return NextResponse.json({ error: "Post title is required." }, { status: 400 });
    }
    if (!content.trim()) {
      return NextResponse.json({ error: "Markdown content is required." }, { status: 400 });
    }

    const post = await createPost({
      title,
      slug,
      summary,
      content,
      tags,
      published: payload.published ?? true,
      publishedAt,
    });

    revalidatePath("/");
    revalidatePath("/writing");
    revalidatePath(`/writing/${post.slug}`);
    revalidatePath("/rss.xml");

    return NextResponse.json({ post }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create post." },
      { status: 400 },
    );
  }
}
