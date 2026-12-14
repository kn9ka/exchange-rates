import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const prerender = false;

export const GET: RequestHandler = async ({ url }) => {
  const upstream = new URL(
    url.pathname + url.search,
    'https://exchange-rates.knyaka.dev',
  );

  try {
    // Native Workers fetch bypasses this Worker's Route and reaches the DNS origin.
    // SvelteKit's event.fetch would dispatch the same-origin request back to this route.
    return await globalThis.fetch(upstream, { redirect: 'manual' });
  } catch {
    error(502, 'Exchange API is unavailable');
  }
};
