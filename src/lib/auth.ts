import type { Owner } from './types';

const COOKIE = 'ap_session';
const MAX_AGE_SECONDS = 60 * 60 * 24 * 30;
const encoder = new TextEncoder();

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(value: string): Uint8Array {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(padded + '='.repeat((4 - (padded.length % 4)) % 4));
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function key(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
}

async function signature(secret: string, payload: string): Promise<string> {
  const signed = await crypto.subtle.sign('HMAC', await key(secret), encoder.encode(payload));
  return toBase64Url(new Uint8Array(signed));
}

function equal(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let difference = 0;
  for (let index = 0; index < a.length; index += 1) difference |= a.charCodeAt(index) ^ b.charCodeAt(index);
  return difference === 0;
}

export async function createSession(owner: Owner, secret: string): Promise<string> {
  const payload = toBase64Url(encoder.encode(JSON.stringify({
    sub: owner.id,
    login: owner.login,
    exp: Date.now() + MAX_AGE_SECONDS * 1000
  })));
  return `${payload}.${await signature(secret, payload)}`;
}

export async function readSession(token: string | undefined, secret: string): Promise<Owner | null> {
  if (!token || !token.includes('.')) return null;
  const [payload, provided] = token.split('.');
  if (!payload || !provided) return null;
  if (!equal(provided, await signature(secret, payload))) return null;
  try {
    const parsed = JSON.parse(new TextDecoder().decode(fromBase64Url(payload))) as { sub?: number; login?: string; exp?: number };
    if (!parsed.exp || parsed.exp < Date.now() || !parsed.login || typeof parsed.sub !== 'number') return null;
    return { id: parsed.sub, login: parsed.login };
  } catch {
    return null;
  }
}

export function isOwner(owner: Owner | null, login: string, id?: string): boolean {
  if (!owner) return false;
  if (owner.login.toLowerCase() !== login.toLowerCase()) return false;
  if (id && String(owner.id) !== String(id)) return false;
  return true;
}

export const sessionCookie = {
  name: COOKIE,
  maxAge: MAX_AGE_SECONDS
};
