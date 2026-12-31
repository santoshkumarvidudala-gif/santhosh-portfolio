// src/pages/sitemap.xml.ts — builds /sitemap.xml at build time (no extra package needed)
import type { APIRoute } from 'astro';
import { posts, hasPosts } from '../lib/posts';

const SITE = 'https://santhosh-financial-dev.vercel.app';

export const GET: APIRoute = () => {
  const paths = [
    '/', '/about', '/dragon-king', '/contact', '/privacy-policy', '/terms', '/new-year-2027', '/sankranti-pongal-2027',
    ...(hasPosts ? ['/blog', ...posts.map((p) => p.url)] : []),
  ];

  const lastmod: Record<string, string> = { '/new-year-2027': '2026-12-31', '/sankranti-pongal-2027': '2026-12-31', '/': '2026-12-31', '/about': '2026-12-31' };
  const urls = paths
    .map((p) => `  <url><loc>${SITE}${p}</loc>${lastmod[p] ? `<lastmod>${lastmod[p]}</lastmod>` : ''}</url>`)
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;

  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
};
