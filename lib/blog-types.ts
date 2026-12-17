export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content: string;
  tags: string[];
  published: boolean;
  readingTime: string;
  date: string;
  isoDate: string;
  updatedAt: string;
}

export interface BlogPostInput {
  title: string;
  slug?: string;
  summary?: string;
  content: string;
  tags?: string[];
  published?: boolean;
  publishedAt?: string;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function calculateReadingTime(markdown: string): string {
  const words = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/[#>*_\-\[\]()!]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 220));
  return `${minutes} min read`;
}

export function parseMarkdownWithFrontmatter(raw: string): {
  title?: string;
  slug?: string;
  summary?: string;
  tags?: string[];
  publishedAt?: string;
  content: string;
} {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    return { content: raw };
  }

  const frontmatter = match[1];
  const body = match[2].trimStart();
  const parsed: Record<string, string> = {};

  for (const line of frontmatter.split(/\r?\n/)) {
    const colon = line.indexOf(":");
    if (colon === -1) continue;
    const key = line.slice(0, colon).trim().toLowerCase();
    const val = line
      .slice(colon + 1)
      .trim()
      .replace(/^["']|["']$/g, "");
    if (key) parsed[key] = val;
  }

  let tags: string[] | undefined;
  if (parsed.tags) {
    tags = parsed.tags
      .replace(/^\[|\]$/g, "")
      .split(",")
      .map((t) => t.trim().replace(/^["']|["']$/g, ""))
      .filter(Boolean);
  }

  return {
    title: parsed.title,
    slug: parsed.slug,
    summary: parsed.summary || parsed.description,
    tags,
    publishedAt: parsed.date || parsed.publishedat,
    content: body,
  };
}
