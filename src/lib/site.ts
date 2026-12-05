import { getMedia, mediaUrl } from './content';
import type { Env, SettingsMap } from './types';

export interface SocialLink {
  key: string;
  label: string;
  url: string;
}

export function siteName(settings: SettingsMap): string {
  return settings['site.name'] || 'Your name';
}

export function socialLinks(settings: SettingsMap): SocialLink[] {
  return [
    { key: 'x', label: 'X', url: settings['social.x'] || '' },
    { key: 'linkedin', label: 'LinkedIn', url: settings['social.linkedin'] || '' },
    { key: 'github', label: 'GitHub', url: settings['social.github'] || '' },
    { key: 'instagram', label: 'Instagram', url: settings['social.instagram'] || '' }
  ].filter((link) => link.url);
}

export function sectionForPath(path: string): string {
  if (path.startsWith('/products')) return 'products';
  if (path.startsWith('/research') || path.startsWith('/writing')) return 'research';
  if (path.startsWith('/experience')) return 'experience';
  if (path.startsWith('/connect')) return 'connect';
  if (path.startsWith('/open-source')) return 'open-source';
  return 'home';
}

export function previewRequested(url: URL, owner: unknown): boolean {
  return url.searchParams.get('preview') === '1' && Boolean(owner);
}

export async function resolveMediaUrl(env: Env, id: unknown): Promise<string> {
  if (typeof id !== 'string' || !id) return '';
  const item = await getMedia(env, id);
  return mediaUrl(item);
}

export async function resolveMediaUrls(env: Env, ids: unknown): Promise<string[]> {
  if (!Array.isArray(ids)) return [];
  const items = await Promise.all(ids.filter((id): id is string => typeof id === 'string').map((id) => getMedia(env, id)));
  return items.filter(Boolean).map((item) => mediaUrl(item));
}

export function stringValue(data: Record<string, unknown>, key: string, fallback = ''): string {
  const value = data[key];
  return typeof value === 'string' ? value : fallback;
}

export function linesValue(data: Record<string, unknown>, key: string): string[] {
  const value = data[key];
  return Array.isArray(value) ? value.filter((line): line is string => typeof line === 'string') : [];
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}

export function initials(name: string): string {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || 'N';
}
