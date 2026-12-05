import type { ContentItem, ContentRow, Env, MediaItem, RevisionRow, SettingsMap, TiptapDoc } from './types';

const EMPTY_BODY: TiptapDoc = { type: 'doc', content: [] };

export const now = (): string => new Date().toISOString();

export function uid(): string {
  return crypto.randomUUID();
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'untitled';
}

export function parseJson<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function hydrate(row: ContentRow): ContentItem {
  return {
    ...row,
    data: parseJson<Record<string, unknown>>(row.data, {}),
    body: parseJson<TiptapDoc>(row.body, EMPTY_BODY)
  };
}

export async function getContentById(env: Env, id: string): Promise<ContentItem | null> {
  const row = await env.DB.prepare('SELECT * FROM content WHERE id = ?').bind(id).first<ContentRow>();
  return row ? hydrate(row) : null;
}

export async function getContentBySlug(env: Env, type: string, slug: string, includeDraft = false): Promise<ContentItem | null> {
  const sql = includeDraft
    ? 'SELECT * FROM content WHERE type = ? AND slug = ?'
    : "SELECT * FROM content WHERE type = ? AND slug = ? AND status = 'published'";
  const row = await env.DB.prepare(sql).bind(type, slug).first<ContentRow>();
  return row ? hydrate(row) : null;
}

export async function getPage(env: Env, slug: string, includeDraft = false): Promise<ContentItem | null> {
  return getContentBySlug(env, 'page', slug, includeDraft);
}

export async function listContent(
  env: Env,
  type: string,
  options: { status?: 'draft' | 'published' | 'archived'; includeArchived?: boolean; limit?: number } = {}
): Promise<ContentItem[]> {
  let sql = 'SELECT * FROM content WHERE type = ?';
  const bindings: unknown[] = [type];
  if (options.status) {
    sql += ' AND status = ?';
    bindings.push(options.status);
  } else if (!options.includeArchived) {
    sql += " AND status != 'archived'";
  }
  sql += ' ORDER BY sort_order ASC, COALESCE(published_at, created_at) DESC';
  if (options.limit) {
    sql += ' LIMIT ?';
    bindings.push(options.limit);
  }
  const result = await env.DB.prepare(sql).bind(...bindings).all<ContentRow>();
  return result.results.map(hydrate);
}

export async function listPublished(env: Env, type: string): Promise<ContentItem[]> {
  return listContent(env, type, { status: 'published' });
}

export async function countContent(env: Env, type: string): Promise<Record<string, number>> {
  const result = await env.DB.prepare('SELECT status, COUNT(*) AS total FROM content WHERE type = ? GROUP BY status')
    .bind(type)
    .all<{ status: string; total: number }>();
  return Object.fromEntries(result.results.map((row) => [row.status, row.total]));
}

export interface SaveContentInput {
  id?: string;
  type: string;
  slug: string;
  title: string;
  status: 'draft' | 'published' | 'archived';
  data: Record<string, unknown>;
  body: TiptapDoc;
  sortOrder?: number;
}

export async function saveContent(env: Env, input: SaveContentInput): Promise<string> {
  const timestamp = now();
  const data = JSON.stringify(input.data);
  const body = JSON.stringify(input.body);

  if (input.id) {
    const existing = await getContentById(env, input.id);
    if (!existing) throw new Error('Content not found');
    await env.DB.prepare(
      'INSERT INTO revisions (id, content_id, snapshot, created_at) VALUES (?, ?, ?, ?)'
    ).bind(uid(), existing.id, JSON.stringify(existing), timestamp).run();
    await env.DB.prepare(
      `UPDATE content SET type = ?, slug = ?, title = ?, status = ?, data = ?, body = ?, updated_at = ?,
       published_at = CASE WHEN ? = 'published' AND published_at IS NULL THEN ? ELSE published_at END
       WHERE id = ?`
    ).bind(input.type, input.slug, input.title, input.status, data, body, timestamp, input.status, timestamp, input.id).run();
    await env.DB.prepare(
      'DELETE FROM revisions WHERE content_id = ? AND id NOT IN (SELECT id FROM revisions WHERE content_id = ? ORDER BY created_at DESC LIMIT 20)'
    ).bind(input.id, input.id).run();
    return input.id;
  }

  const id = uid();
  await env.DB.prepare(
    `INSERT INTO content (id, type, slug, title, status, sort_order, data, body, created_at, updated_at, published_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(
    id,
    input.type,
    input.slug,
    input.title,
    input.status,
    input.sortOrder ?? Date.now(),
    data,
    body,
    timestamp,
    timestamp,
    input.status === 'published' ? timestamp : null
  ).run();
  return id;
}

export async function setContentStatus(env: Env, id: string, status: 'draft' | 'published' | 'archived'): Promise<void> {
  const timestamp = now();
  await env.DB.prepare(
    `UPDATE content SET status = ?, updated_at = ?,
     published_at = CASE WHEN ? = 'published' THEN COALESCE(published_at, ?) ELSE published_at END
     WHERE id = ?`
  ).bind(status, timestamp, status, timestamp, id).run();
}

export async function deleteContent(env: Env, id: string): Promise<void> {
  await env.DB.prepare('DELETE FROM content WHERE id = ?').bind(id).run();
}

export async function reorderContent(env: Env, type: string, id: string, direction: -1 | 1): Promise<void> {
  const current = await getContentById(env, id);
  if (!current) return;
  const op = direction < 0 ? '<' : '>';
  const order = direction < 0 ? 'DESC' : 'ASC';
  const neighbour = await env.DB.prepare(
    `SELECT * FROM content WHERE type = ? AND sort_order ${op} ? ORDER BY sort_order ${order} LIMIT 1`
  ).bind(type, current.sort_order).first<ContentRow>();
  if (!neighbour) return;
  await env.DB.batch([
    env.DB.prepare('UPDATE content SET sort_order = ? WHERE id = ?').bind(neighbour.sort_order, current.id),
    env.DB.prepare('UPDATE content SET sort_order = ? WHERE id = ?').bind(current.sort_order, neighbour.id)
  ]);
}

export async function getRevisions(env: Env, contentId: string): Promise<RevisionRow[]> {
  const result = await env.DB.prepare('SELECT * FROM revisions WHERE content_id = ? ORDER BY created_at DESC LIMIT 20')
    .bind(contentId)
    .all<RevisionRow>();
  return result.results;
}

export async function restoreRevision(env: Env, contentId: string, revisionId: string): Promise<void> {
  const revision = await env.DB.prepare('SELECT * FROM revisions WHERE id = ? AND content_id = ?')
    .bind(revisionId, contentId)
    .first<RevisionRow>();
  if (!revision) throw new Error('Revision not found');
  const current = await getContentById(env, contentId);
  if (!current) throw new Error('Content not found');
  const snapshot = JSON.parse(revision.snapshot) as ContentItem;
  const timestamp = now();
  await env.DB.batch([
    env.DB.prepare('INSERT INTO revisions (id, content_id, snapshot, created_at) VALUES (?, ?, ?, ?)')
      .bind(uid(), contentId, JSON.stringify(current), timestamp),
    env.DB.prepare('UPDATE content SET title = ?, data = ?, body = ?, updated_at = ? WHERE id = ?')
      .bind(snapshot.title, JSON.stringify(snapshot.data), JSON.stringify(snapshot.body), timestamp, contentId)
  ]);
}

export async function getSettings(env: Env): Promise<SettingsMap> {
  const result = await env.DB.prepare('SELECT key, value FROM settings').all<{ key: string; value: string }>();
  return Object.fromEntries(result.results.map((row) => [row.key, row.value]));
}

export async function getSetting(env: Env, key: string, fallback = ''): Promise<string> {
  const row = await env.DB.prepare('SELECT value FROM settings WHERE key = ?').bind(key).first<{ value: string }>();
  return row?.value ?? fallback;
}

export async function setSetting(env: Env, key: string, value: string): Promise<void> {
  await env.DB.prepare(
    'INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at'
  ).bind(key, value, now()).run();
}

export async function setSettings(env: Env, settings: Record<string, string>): Promise<void> {
  const timestamp = now();
  const statements = Object.entries(settings).map(([key, value]) =>
    env.DB.prepare(
      'INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at'
    ).bind(key, value, timestamp)
  );
  if (statements.length) await env.DB.batch(statements);
}

export async function listMedia(env: Env): Promise<MediaItem[]> {
  const result = await env.DB.prepare('SELECT * FROM media ORDER BY created_at DESC').all<MediaItem>();
  return result.results;
}

export async function getMedia(env: Env, id: string): Promise<MediaItem | null> {
  return env.DB.prepare('SELECT * FROM media WHERE id = ?').bind(id).first<MediaItem>();
}

export async function saveMedia(env: Env, item: Omit<MediaItem, 'created_at'>): Promise<void> {
  await env.DB.prepare(
    'INSERT INTO media (id, object_key, filename, content_type, size, alt, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).bind(item.id, item.object_key, item.filename, item.content_type, item.size, item.alt, now()).run();
}

export async function deleteMedia(env: Env, id: string): Promise<void> {
  const item = await getMedia(env, id);
  if (!item) return;
  await env.MEDIA.delete(item.object_key);
  await env.DB.prepare('DELETE FROM media WHERE id = ?').bind(id).run();
}

export function mediaUrl(item: Pick<MediaItem, 'object_key'> | null | undefined): string {
  return item ? `/media/${item.object_key.split('/').map(encodeURIComponent).join('/')}` : '';
}
