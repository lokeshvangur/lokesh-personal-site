import type { APIRoute } from 'astro';
import { sessionCookie } from '../../lib/auth';

export const POST: APIRoute = async ({ cookies, redirect }) => {
  cookies.delete(sessionCookie.name, { path: '/' });
  return redirect('/');
};

export const GET: APIRoute = async ({ cookies, redirect }) => {
  cookies.delete(sessionCookie.name, { path: '/' });
  return redirect('/');
};
