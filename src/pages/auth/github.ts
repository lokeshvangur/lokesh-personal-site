import type { APIRoute } from 'astro';

export const GET: APIRoute = async ({ locals, url, cookies, redirect }) => {
  const env = locals.env;
  if (!env.GITHUB_CLIENT_ID) return redirect('/admin/login?error=oauth-not-configured');

  const state = crypto.randomUUID();
  cookies.set('ap_oauth_state', state, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: env.ENVIRONMENT !== 'development',
    maxAge: 600
  });

  const authorize = new URL('https://github.com/login/oauth/authorize');
  authorize.searchParams.set('client_id', env.GITHUB_CLIENT_ID);
  authorize.searchParams.set('redirect_uri', `${url.origin}/auth/callback`);
  authorize.searchParams.set('scope', 'read:user');
  authorize.searchParams.set('state', state);
  return redirect(authorize.toString());
};
