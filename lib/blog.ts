import { ObjectId } from "mongodb";
import {
  type BlogPost,
  type BlogPostInput,
  calculateReadingTime,
  parseMarkdownWithFrontmatter,
  slugify,
} from "./blog-types";
import { getMongoDb, isMongoConfigured } from "./mongodb";

export type { BlogPost, BlogPostInput };
export { calculateReadingTime, parseMarkdownWithFrontmatter, slugify };

export interface BlogPostDoc {
  _id?: ObjectId;
  slug: string;
  title: string;
  summary: string;
  content: string;
  tags: string[];
  published: boolean;
  readingTime: string;
  publishedAt: Date;
  updatedAt: Date;
  createdAt: Date;
}

export function extractSummaryFromMarkdown(markdown: string): string {
  const lines = markdown
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(
      (line) =>
        line.length > 0 &&
        !line.startsWith("#") &&
        !line.startsWith("```") &&
        !line.startsWith("---") &&
        !line.startsWith("!["),
    );
  const first = (lines[0] ?? "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_`~>]/g, "")
    .trim();
  if (first.length <= 180) return first;
  return `${first.slice(0, 177).trimEnd()}...`;
}

export function formatPostDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function serializePost(doc: BlogPostDoc): BlogPost {
  const pubDate = doc.publishedAt instanceof Date ? doc.publishedAt : new Date(doc.publishedAt);
  const updDate = doc.updatedAt instanceof Date ? doc.updatedAt : new Date(doc.updatedAt);

  return {
    id: doc._id ? doc._id.toString() : doc.slug,
    slug: doc.slug,
    title: doc.title,
    summary: doc.summary,
    content: doc.content,
    tags: Array.isArray(doc.tags) ? doc.tags : [],
    published: Boolean(doc.published),
    readingTime: doc.readingTime || calculateReadingTime(doc.content),
    date: formatPostDate(pubDate),
    isoDate: pubDate.toISOString(),
    updatedAt: updDate.toISOString(),
  };
}

export async function getPublishedPosts(limit?: number): Promise<{
  posts: BlogPost[];
  dbConfigured: boolean;
  dbError?: string;
}> {
  if (!isMongoConfigured()) {
    return { posts: [], dbConfigured: false };
  }

  try {
    const db = await getMongoDb();
    const cursor = db
      .collection<BlogPostDoc>("posts")
      .find({ published: true })
      .sort({ publishedAt: -1, createdAt: -1 });
    if (limit && limit > 0) {
      cursor.limit(limit);
    }
    const docs = await cursor.toArray();
    return { posts: docs.map(serializePost), dbConfigured: true };
  } catch (err) {
    return {
      posts: [],
      dbConfigured: true,
      dbError: err instanceof Error ? err.message : "Failed to connect to MongoDB.",
    };
  }
}

export async function getAllPostsForAdmin(): Promise<{
  posts: BlogPost[];
  dbConfigured: boolean;
  dbError?: string;
}> {
  if (!isMongoConfigured()) {
    return { posts: [], dbConfigured: false };
  }

  try {
    const db = await getMongoDb();
    const docs = await db
      .collection<BlogPostDoc>("posts")
      .find({})
      .sort({ publishedAt: -1, createdAt: -1 })
      .toArray();
    return { posts: docs.map(serializePost), dbConfigured: true };
  } catch (err) {
    return {
      posts: [],
      dbConfigured: true,
      dbError: err instanceof Error ? err.message : "Failed to connect to MongoDB.",
    };
  }
}

export async function getPostBySlug(
  slug: string,
  includeDraft = false,
): Promise<BlogPost | null> {
  if (!isMongoConfigured()) return null;

  try {
    const db = await getMongoDb();
    const filter = includeDraft ? { slug } : { slug, published: true };
    const doc = await db.collection<BlogPostDoc>("posts").findOne(filter);
    return doc ? serializePost(doc) : null;
  } catch {
    return null;
  }
}

export async function getAdjacentPosts(
  slug: string,
): Promise<{ prev: BlogPost | null; next: BlogPost | null }> {
  const { posts } = await getPublishedPosts();
  const idx = posts.findIndex((p) => p.slug === slug);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? posts[idx - 1] : null,
    next: idx < posts.length - 1 ? posts[idx + 1] : null,
  };
}

export async function createPost(input: BlogPostInput): Promise<BlogPost> {
  const db = await getMongoDb();
  const collection = db.collection<BlogPostDoc>("posts");

  const title = input.title.trim();
  if (!title) {
    throw new Error("Title is required.");
  }

  const baseSlug = slugify(input.slug?.trim() || title);
  if (!baseSlug) {
    throw new Error("A valid slug or title is required.");
  }

  let slug = baseSlug;
  let suffix = 2;
  while (await collection.findOne({ slug }, { projection: { _id: 1 } })) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  const content = input.content ?? "";
  const summary =
    input.summary?.trim() || extractSummaryFromMarkdown(content) || title;
  const now = new Date();
  const publishedAt = input.publishedAt ? new Date(input.publishedAt) : now;
  const validPubDate = Number.isNaN(publishedAt.getTime()) ? now : publishedAt;

  const doc: BlogPostDoc = {
    slug,
    title,
    summary,
    content,
    tags: (input.tags ?? []).map((t) => t.trim()).filter(Boolean),
    published: input.published ?? true,
    readingTime: calculateReadingTime(content),
    publishedAt: validPubDate,
    updatedAt: now,
    createdAt: now,
  };

  const result = await collection.insertOne(doc);
  return serializePost({ ...doc, _id: result.insertedId });
}

export async function updatePost(
  id: string,
  input: Partial<BlogPostInput>,
): Promise<BlogPost | null> {
  if (!ObjectId.isValid(id)) {
    throw new Error("Invalid post id.");
  }

  const db = await getMongoDb();
  const collection = db.collection<BlogPostDoc>("posts");
  const existing = await collection.findOne({ _id: new ObjectId(id) });
  if (!existing) return null;

  const nextTitle = input.title !== undefined ? input.title.trim() : existing.title;
  if (!nextTitle) {
    throw new Error("Title cannot be empty.");
  }

  let nextSlug = existing.slug;
  if (input.slug !== undefined && input.slug.trim()) {
    const candidate = slugify(input.slug.trim());
    if (!candidate) throw new Error("Invalid slug.");
    if (candidate !== existing.slug) {
      const clash = await collection.findOne({
        slug: candidate,
        _id: { $ne: existing._id },
      });
      if (clash) throw new Error(`Slug "${candidate}" is already in use.`);
      nextSlug = candidate;
    }
  }

  const nextContent = input.content !== undefined ? input.content : existing.content;
  const nextSummary =
    input.summary !== undefined
      ? input.summary.trim() || extractSummaryFromMarkdown(nextContent) || nextTitle
      : existing.summary;
  const nextTags =
    input.tags !== undefined
      ? input.tags.map((t) => t.trim()).filter(Boolean)
      : existing.tags;
  const nextPublished =
    input.published !== undefined ? input.published : existing.published;
  const nextPublishedAt =
    input.publishedAt !== undefined && !Number.isNaN(new Date(input.publishedAt).getTime())
      ? new Date(input.publishedAt)
      : existing.publishedAt;

  const updateFields = {
    title: nextTitle,
    slug: nextSlug,
    summary: nextSummary,
    content: nextContent,
    tags: nextTags,
    published: nextPublished,
    publishedAt: nextPublishedAt,
    readingTime: calculateReadingTime(nextContent),
    updatedAt: new Date(),
  };

  await collection.updateOne({ _id: existing._id }, { $set: updateFields });
  return serializePost({ ...existing, ...updateFields });
}

export async function deletePost(id: string): Promise<{ deleted: boolean; slug?: string }> {
  if (!ObjectId.isValid(id)) {
    throw new Error("Invalid post id.");
  }

  const db = await getMongoDb();
  const collection = db.collection<BlogPostDoc>("posts");
  const existing = await collection.findOne({ _id: new ObjectId(id) });
  if (!existing) return { deleted: false };

  const result = await collection.deleteOne({ _id: new ObjectId(id) });
  return { deleted: result.deletedCount === 1, slug: existing.slug };
}
