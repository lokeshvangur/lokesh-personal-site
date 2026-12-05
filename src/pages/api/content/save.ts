import type { APIRoute } from 'astro';
import { getContentById, getContentBySlug, saveContent, slugify } from '../../../lib/content';
import { booleanValue, formLines, formValue, sameOrigin, seeOther, text } from '../../../lib/http';
import { entryTypes } from '../../../lib/schemas';
import type { TiptapDoc } from '../../../lib/types';

const EMPTY_BODY: TiptapDoc = { type: 'doc', content: [] };

export const POST: APIRoute = async ({ request, locals, url }) => {
  if (!locals.owner) return text('Unauthorized', 401);
  if (!sameOrigin(request, url)) return text('Invalid origin', 403);

  const form = await request.formData();
  const id = formValue(form, 'id');
  const type = formValue(form, 'type');
  const definition = entryTypes[type];
  if (!definition) return text('Unknown content type', 400);

  const existing = id ? await getContentById(locals.env, id) : null;
  if (id && (!existing || existing.type !== type)) return text('Content not found', 404);

  const title = formValue(form, 'title').trim();
  if (!title) return text('A title is required', 400);

  const slug = definition.key === 'page'
    ? existing?.slug ?? slugify(title)
    : slugify(formValue(form, 'slug') || title);

  const conflict = await getContentBySlug(locals.env, type, slug, true);
  if (conflict && conflict.id !== id) {
    return seeOther(id ? `/admin/${type}/${id}?saved=slug-taken` : `/admin/${type}/new?error=slug-taken`);
  }

  const data: Record<string, unknown> = { ...(existing?.data ?? {}) };
  for (const field of definition.fields) {
    const name = `field_${field.name}`;
    if (field.type === 'checkbox') {
      data[field.name] = booleanValue(form, name);
    } else if (field.type === 'media-many') {
      data[field.name] = form.getAll(name).filter((item): item is string => typeof item === 'string' && item.length > 0);
    } else if (field.type === 'lines') {
      data[field.name] = formLines(form, name);
    } else if (field.type === 'media') {
      const media = formValue(form, name);
      if (media) data[field.name] = media;
      else delete data[field.name];
    } else {
      data[field.name] = formValue(form, name).trim();
    }
  }

  let body = EMPTY_BODY;
  const rawBody = formValue(form, 'body');
  if (rawBody) {
    try {
      const parsed = JSON.parse(rawBody) as TiptapDoc;
      if (parsed?.type === 'doc') body = parsed;
    } catch {
      return text('The rich text body is not valid JSON', 400);
    }
  }

  const action = formValue(form, 'action', 'save');
  const status = action === 'publish' ? 'published' : action === 'unpublish' ? 'draft' : existing?.status ?? 'draft';

  const savedId = await saveContent(locals.env, {
    id: id || undefined,
    type,
    slug,
    title,
    status,
    data,
    body
  });

  const saved = action === 'publish' ? 'published' : action === 'unpublish' ? 'unpublished' : status === 'published' ? 'published' : 'draft';
  return seeOther(`/admin/${type}/${savedId}?saved=${saved}`);
};
