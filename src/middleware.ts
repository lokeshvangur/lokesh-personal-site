import { defineMiddleware } from 'astro:middleware';
import { env as cloudflareEnv } from 'cloudflare:workers';
import { isOwner, readSession, sessionCookie } from './lib/auth';
import type { Env } from './lib/types';

export const onRequest = defineMiddleware(async (context, next) => {
  const env = cloudflareEnv as unknown as Env;
  context.locals.env = env;
  const session = await readSession(context.cookies.get(sessionCookie.name)?.value, env.SESSION_SECRET);
  context.locals.owner = isOwner(session, env.OWNER_GITHUB_LOGIN, env.OWNER_GITHUB_ID) ? session : null;

  const path = context.url.pathname;
  if (path.startsWith('/admin') && path !== '/admin/login' && !context.locals.owner) {
    return context.redirect('/admin/login');
  }
  if (path.startsWith('/api') && !context.locals.owner) {
    return new Response('Unauthorized', { status: 401 });
  }
  return next();
});
