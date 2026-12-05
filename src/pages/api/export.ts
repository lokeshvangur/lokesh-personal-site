import type { APIRoute } from 'astro';

export const GET: APIRoute = async ({ locals }) => {
  if (!locals.owner) return new Response('Unauthorized', { status: 401 });
  const env = locals.env;
  const [content, settings, media] = await Promise.all([
    env.DB.prepare('SELECT * FROM content ORDER BY type, sort_order').all(),
    env.DB.prepare('SELECT key, value FROM settings ORDER BY key').all(),
    env.DB.prepare('SELECT * FROM media ORDER BY created_at').all()
  ]);
  const payload = {
    exportedAt: new Date().toISOString(),
    site: 'Aperture',
    settings: settings.results,
    content: content.results,
    media: media.results
  };
  const filename = `aperture-export-${new Date().toISOString().slice(0, 10)}.json`;
  return new Response(JSON.stringify(payload, null, 2), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`
    }
  });
};
