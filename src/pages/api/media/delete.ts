import type { APIRoute } from 'astro';
import { deleteMedia } from '../../../lib/content';
import { formValue, sameOrigin, seeOther, text } from '../../../lib/http';

export const POST: APIRoute = async ({ request, locals, url }) => {
  if (!locals.owner) return text('Unauthorized', 401);
  if (!sameOrigin(request, url)) return text('Invalid origin', 403);
  const form = await request.formData();
  const id = formValue(form, 'id');
  const redirect = formValue(form, 'redirect', '/admin/media');
  if (id) await deleteMedia(locals.env, id);
  return seeOther(redirect);
};
