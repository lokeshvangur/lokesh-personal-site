import type { APIRoute } from 'astro';
import { listContent } from '../lib/content';

function escapeXml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

export const GET: APIRoute = async ({ locals, url }) => {
  const env = locals.env;
  const pages = await listContent(env, 'page', { status: 'published' });
  const products = await listContent(env, 'product', { status: 'published' });
  const writing = await listContent(env, 'writing', { status: 'published' });

  const urls: Array<{ loc: string; lastmod?: string }> = [
    ...pages.map((page) => ({ loc: page.slug === 'home' ? `${url.origin}/` : `${url.origin}/${page.slug}`, lastmod: page.updated_at })),
    ...products.map((product) => ({ loc: `${url.origin}/products/${product.slug}`, lastmod: product.updated_at })),
    ...writing.map((entry) => ({ loc: `${url.origin}/writing/${entry.slug}`, lastmod: entry.updated_at }))
  ];

  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((entry) => `  <url><loc>${escapeXml(entry.loc)}</loc>${entry.lastmod ? `<lastmod>${escapeXml(entry.lastmod)}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
