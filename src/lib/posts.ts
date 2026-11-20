// src/lib/posts.ts — single source of truth for published blog posts
export interface PostFrontmatter {
  title: string;
  description: string;
  pubDate: string;
  updatedDate?: string;
  tags?: string[];
  draft?: boolean;
}

export interface Post {
  slug: string;
  url: string;
  frontmatter: PostFrontmatter;
}

// Files starting with "_" (like _template.md) are never published, and neither are drafts.
const modules = import.meta.glob<{ frontmatter: PostFrontmatter }>('../pages/blog/*.md', { eager: true });

export const posts: Post[] = Object.entries(modules)
  .map(([file, mod]) => {
    const slug = file.split('/').pop()!.replace(/\.md$/, '');
    return { slug, url: `/blog/${slug}`, frontmatter: mod.frontmatter };
  })
  .filter((p) => !p.slug.startsWith('_') && !p.frontmatter.draft)
  .sort((a, b) => new Date(b.frontmatter.pubDate).getTime() - new Date(a.frontmatter.pubDate).getTime());

export const hasPosts = posts.length > 0;
