import type { APIRoute } from 'astro';
import { createSession, isOwner, sessionCookie } from '../../lib/auth';
import type { Owner } from '../../lib/types';

export const GET: APIRoute = async ({ locals, url, cookies, redirect }) => {
  const env = locals.env;
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const expectedState = cookies.get('ap_oauth_state')?.value;
  cookies.delete('ap_oauth_state', { path: '/' });

  if (!code || !state || !expectedState || state !== expectedState) {
    return redirect('/admin/login?error=invalid-state');
  }
  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) {
    return redirect('/admin/login?error=oauth-not-configured');
  }

  const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: `${url.origin}/auth/callback`
    })
  });

  if (!tokenResponse.ok) return redirect('/admin/login?error=token-exchange');
  const tokenPayload = (await tokenResponse.json()) as { access_token?: string };
  if (!tokenPayload.access_token) return redirect('/admin/login?error=token-missing');

  const userResponse = await fetch('https://api.github.com/user', {
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${tokenPayload.access_token}`,
      'User-Agent': 'lokesh-personal-site'
    }
  });
  if (!userResponse.ok) return redirect('/admin/login?error=github-user');
  const user = (await userResponse.json()) as { id: number; login: string };
  const owner: Owner = { id: user.id, login: user.login };

  if (!isOwner(owner, env.OWNER_GITHUB_LOGIN, env.OWNER_GITHUB_ID)) {
    return redirect('/admin/login?error=not-owner');
  }

  cookies.set(sessionCookie.name, await createSession(owner, env.SESSION_SECRET), {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: env.ENVIRONMENT !== 'development',
    maxAge: sessionCookie.maxAge
  });
  return redirect('/admin');
};
