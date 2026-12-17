import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { deletePost, updatePost } from "@/lib/blog";
import { isMongoConfigured } from "@/lib/mongodb";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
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
    const { id } = await params;
    const body = (await req.json()) as {
      title?: string;
      slug?: string;
      summary?: string;
      content?: string;
      tags?: string[] | string;
      published?: boolean;
      publishedAt?: string;
    };

    const tags = Array.isArray(body.tags)
      ? body.tags
      : typeof body.tags === "string"
        ? body.tags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean)
        : undefined;

    const post = await updatePost(id, {
      title: body.title,
      slug: body.slug,
      summary: body.summary,
      content: body.content,
      tags,
      published: body.published,
      publishedAt: body.publishedAt,
    });

    if (!post) {
      return NextResponse.json({ error: "Post not found." }, { status: 404 });
    }

    revalidatePath("/");
    revalidatePath("/writing");
    revalidatePath(`/writing/${post.slug}`);
    revalidatePath("/rss.xml");

    return NextResponse.json({ post });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update post." },
      { status: 400 },
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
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
    const { id } = await params;
    const result = await deletePost(id);
    if (!result.deleted) {
      return NextResponse.json({ error: "Post not found." }, { status: 404 });
    }

    revalidatePath("/");
    revalidatePath("/writing");
    if (result.slug) revalidatePath(`/writing/${result.slug}`);
    revalidatePath("/rss.xml");

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete post." },
      { status: 400 },
    );
  }
}
