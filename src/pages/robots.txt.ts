import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ url }) => {
  const body = `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api\nDisallow: /auth\n\nSitemap: ${url.origin}/sitemap.xml\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
