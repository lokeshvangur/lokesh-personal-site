import type { APIRoute } from 'astro';
import { getGithubData } from '../../../lib/github';
import { formValue, sameOrigin, seeOther, text } from '../../../lib/http';

export const POST: APIRoute = async ({ request, locals, url }) => {
  if (!locals.owner) return text('Unauthorized', 401);
  if (!sameOrigin(request, url)) return text('Invalid origin', 403);
  const form = await request.formData();
  const redirect = formValue(form, 'redirect', '/admin/settings');
  await getGithubData(locals.env, true);
  return seeOther(`${redirect}?saved=1`);
};
