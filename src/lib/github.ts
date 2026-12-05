import { getSetting, setSettings } from './content';
import type { Env } from './types';

export interface GithubProfile {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
  bio: string | null;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
}

export interface GithubRepo {
  id: number;
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  fork: boolean;
  archived: boolean;
  pushed_at: string;
}

export interface ContributionDay {
  date: string;
  count: number;
}

export interface GithubData {
  profile: GithubProfile | null;
  repos: GithubRepo[];
  contributions: ContributionDay[] | null;
  totalContributions: number | null;
  fetchedAt: string | null;
  error: string | null;
}

const CACHE_MINUTES = 30;

async function request(url: string, token?: string): Promise<Response> {
  return fetch(url, {
    headers: {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'lokesh-personal-site',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    }
  });
}

export async function getGithubData(env: Env, force = false): Promise<GithubData> {
  const username = await getSetting(env, 'github.username', 'lokeshvangur');
  const fetchedAt = await getSetting(env, 'github.fetched_at', '');
  const cached: GithubData = {
    profile: parse(await getSetting(env, 'github.cache.profile', '')),
    repos: parse(await getSetting(env, 'github.cache.repos', '')) ?? [],
    contributions: parse(await getSetting(env, 'github.cache.contributions', '')),
    totalContributions: parse(await getSetting(env, 'github.cache.total', '')),
    fetchedAt: fetchedAt || null,
    error: null
  };

  const fresh = fetchedAt && Date.now() - Date.parse(fetchedAt) < CACHE_MINUTES * 60 * 1000;
  if (!force && fresh) return cached;

  try {
    const [profileResponse, reposResponse] = await Promise.all([
      request(`https://api.github.com/users/${encodeURIComponent(username)}`, env.GITHUB_TOKEN),
      request(`https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`, env.GITHUB_TOKEN)
    ]);

    if (!profileResponse.ok || !reposResponse.ok) {
      throw new Error(`GitHub returned ${profileResponse.status} / ${reposResponse.status}`);
    }

    const profile = (await profileResponse.json()) as GithubProfile;
    const repos = (await reposResponse.json()) as GithubRepo[];
    let contributions = cached.contributions;
    let total = cached.totalContributions;

    if (env.GITHUB_TOKEN) {
      const response = await fetch('https://api.github.com/graphql', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.GITHUB_TOKEN}`,
          'Content-Type': 'application/json',
          'User-Agent': 'lokesh-personal-site'
        },
        body: JSON.stringify({
          query: `query($login: String!) { user(login: $login) { contributionsCollection { contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } } } } }`,
          variables: { login: username }
        })
      });
      if (response.ok) {
        const payload = (await response.json()) as {
          data?: { user?: { contributionsCollection?: { contributionCalendar?: { totalContributions: number; weeks: Array<{ contributionDays: Array<{ date: string; contributionCount: number }> }> } } } };
        };
        const calendar = payload.data?.user?.contributionsCollection?.contributionCalendar;
        if (calendar) {
          contributions = calendar.weeks.flatMap((week) => week.contributionDays.map((day) => ({ date: day.date, count: day.contributionCount })));
          total = calendar.totalContributions;
        }
      }
    }

    const timestamp = new Date().toISOString();
    await setSettings(env, {
      'github.cache.profile': JSON.stringify(profile),
      'github.cache.repos': JSON.stringify(repos.filter((repo) => !repo.fork)),
      'github.cache.contributions': JSON.stringify(contributions ?? null),
      'github.cache.total': JSON.stringify(total),
      'github.fetched_at': timestamp
    });

    return { profile, repos: repos.filter((repo) => !repo.fork), contributions, totalContributions: total, fetchedAt: timestamp, error: null };
  } catch (error) {
    return { ...cached, error: error instanceof Error ? error.message : 'GitHub data could not be loaded.' };
  }
}

function parse<T>(value: string): T | null {
  if (!value) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}
