import type { APIRoute } from 'astro';
import { saveMedia, uid } from '../../../lib/content';
import { json, sameOrigin, seeOther, text } from '../../../lib/http';

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED = /^(image\/|application\/pdf$|text\/plain$|text\/markdown$)/i;

export const POST: APIRoute = async ({ request, locals, url }) => {
  if (!locals.owner) return text('Unauthorized', 401);
  if (!sameOrigin(request, url)) return text('Invalid origin', 403);

  const form = await request.formData();
  const file = form.get('file');
  if (!(file instanceof File)) return text('Choose a file', 400);
  if (file.size > MAX_BYTES) return text('Files must be 10 MB or smaller on the free tier', 413);
  if (!ALLOWED.test(file.type)) return text('Only images, PDF and plain text are allowed', 415);

  const id = uid();
  const safeName = (file.name.split(/[\\/]/).pop() || 'file').replace(/[^a-zA-Z0-9._-]/g, '-').slice(-110);
  const objectKey = `uploads/${new Date().getUTCFullYear()}/${id}-${safeName}`;
  await locals.env.MEDIA.put(objectKey, await file.arrayBuffer(), {
    httpMetadata: { contentType: file.type || 'application/octet-stream' }
  });

  await saveMedia(locals.env, {
    id,
    object_key: objectKey,
    filename: safeName,
    content_type: file.type || 'application/octet-stream',
    size: file.size,
    alt: String(form.get('alt') ?? '').trim()
  });

  const mediaUrl = `/media/${objectKey.split('/').map(encodeURIComponent).join('/')}`;
  if (url.searchParams.get('return') === 'url' || request.headers.get('accept')?.includes('application/json')) {
    return json({ id, url: mediaUrl, key: objectKey });
  }
  return seeOther('/admin/media?saved=1');
};
