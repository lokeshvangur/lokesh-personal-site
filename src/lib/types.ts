export interface Env {
  DB: D1Database;
  MEDIA: R2Bucket;
  SESSION_SECRET: string;
  OWNER_GITHUB_LOGIN: string;
  OWNER_GITHUB_ID?: string;
  GITHUB_CLIENT_ID?: string;
  GITHUB_CLIENT_SECRET?: string;
  GITHUB_TOKEN?: string;
  ENVIRONMENT?: string;
  PUBLIC_SITE_URL?: string;
  DEV_LOGIN?: string;
}

export interface Owner {
  login: string;
  id: number;
}

export interface ContentRow {
  id: string;
  type: string;
  slug: string;
  title: string;
  status: 'draft' | 'published' | 'archived';
  sort_order: number;
  data: string;
  body: string;
  created_at: string;
  updated_at: string;
  published_at: string | null;
}

export interface TiptapMark {
  type: string;
  attrs?: Record<string, unknown>;
}

export interface TiptapNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: TiptapNode[];
  marks?: TiptapMark[];
  text?: string;
}

export interface TiptapDoc extends TiptapNode {
  type: 'doc';
}

export interface ContentItem extends Omit<ContentRow, 'data' | 'body'> {
  data: Record<string, unknown>;
  body: TiptapDoc;
}

export interface MediaItem {
  id: string;
  object_key: string;
  filename: string;
  content_type: string;
  size: number;
  alt: string;
  created_at: string;
}

export interface RevisionRow {
  id: string;
  content_id: string;
  snapshot: string;
  created_at: string;
}

export type SettingsMap = Record<string, string>;
