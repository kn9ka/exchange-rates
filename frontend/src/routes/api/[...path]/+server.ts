import { error } from '@sveltejs/kit';
import { env } from 'cloudflare:workers';
import type { RequestHandler } from './$types';

export const prerender = false;

export const GET: RequestHandler = async ({ url }) => {
  const upstream = new URL(url);
  upstream.pathname = upstream.pathname.slice('/api'.length) || '/';

  try {
    return await env.BACKEND.fetch(upstream, { redirect: 'manual' });
  } catch {
    error(502, 'Exchange API is unavailable');
  }
};
