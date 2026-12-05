import type { APIRoute } from 'astro';
import { getContentById, restoreRevision } from '../../../lib/content';
import { formValue, sameOrigin, seeOther, text } from '../../../lib/http';

export const POST: APIRoute = async ({ request, locals, url }) => {
  if (!locals.owner) return text('Unauthorized', 401);
  if (!sameOrigin(request, url)) return text('Invalid origin', 403);
  const form = await request.formData();
  const id = formValue(form, 'id');
  const revision = formValue(form, 'revision');
  const redirect = formValue(form, 'redirect', `/admin`);
  const entry = await getContentById(locals.env, id);
  if (!entry || !revision) return text('Not found', 404);
  await restoreRevision(locals.env, id, revision);
  return seeOther(`${redirect}?saved=draft`);
};
