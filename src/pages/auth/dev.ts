import type { APIRoute } from 'astro';
import { createSession, sessionCookie } from '../../lib/auth';

export const GET: APIRoute = async ({ locals, cookies, redirect }) => {
  const env = locals.env;
  if (env.ENVIRONMENT !== 'development' || env.DEV_LOGIN !== '1') {
    return new Response('Not found', { status: 404 });
  }
  const owner = { id: Number(env.OWNER_GITHUB_ID ?? 0), login: env.OWNER_GITHUB_LOGIN };
  cookies.set(sessionCookie.name, await createSession(owner, env.SESSION_SECRET), {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
    maxAge: sessionCookie.maxAge
  });
  return redirect('/admin');
};
