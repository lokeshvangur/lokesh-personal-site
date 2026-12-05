import type { APIRoute } from 'astro';
import { setSettings } from '../../lib/content';
import { booleanValue, formValue, sameOrigin, seeOther, text } from '../../lib/http';

const ALLOWED = [
  'site.name',
  'site.tagline',
  'site.description',
  'site.email',
  'social.x',
  'social.linkedin',
  'social.github',
  'social.instagram',
  'github.username',
  'resume.url'
];

export const POST: APIRoute = async ({ request, locals, url }) => {
  if (!locals.owner) return text('Unauthorized', 401);
  if (!sameOrigin(request, url)) return text('Invalid origin', 403);
  const form = await request.formData();
  const values: Record<string, string> = {};

  for (const key of ALLOWED) values[key] = formValue(form, key).trim();
  values['site.email_public'] = booleanValue(form, 'site.email_public') ? 'true' : 'false';

  const rawLabels = formValue(form, 'ui.labels', '{}').trim() || '{}';
  try {
    const parsed = JSON.parse(rawLabels) as unknown;
    if (!parsed || Array.isArray(parsed) || typeof parsed !== 'object') throw new Error('not an object');
    const labels = Object.fromEntries(Object.entries(parsed as Record<string, unknown>)
      .filter(([, value]) => typeof value === 'string' && value.length > 0)
      .map(([key, value]) => [key, String(value)]));
    values['ui.labels'] = JSON.stringify(labels);
  } catch {
    return seeOther('/admin/settings?error=labels');
  }

  await setSettings(locals.env, values);
  return seeOther('/admin/settings?saved=1');
};
