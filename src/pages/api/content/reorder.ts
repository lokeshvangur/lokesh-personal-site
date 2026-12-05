import type { APIRoute } from 'astro';
import { reorderContent } from '../../../lib/content';
import { formValue, sameOrigin, seeOther, text } from '../../../lib/http';

export const POST: APIRoute = async ({ request, locals, url }) => {
  if (!locals.owner) return text('Unauthorized', 401);
  if (!sameOrigin(request, url)) return text('Invalid origin', 403);
  const form = await request.formData();
  const id = formValue(form, 'id');
  const type = formValue(form, 'type');
  const direction = Number(formValue(form, 'direction', '1')) < 0 ? -1 : 1;
  const redirect = formValue(form, 'redirect', `/admin/${type}`);
  if (id && type) await reorderContent(locals.env, type, id, direction);
  return seeOther(redirect);
};
