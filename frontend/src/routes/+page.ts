import { error, type Load } from '@sveltejs/kit';
import { building } from '$app/env';
import { PUBLIC_API_URL } from '$app/env/public';
import type { ExchangesResponse } from './types';

export const prerender = true;

export const load: Load = async ({
  fetch,
}): Promise<{
  services: ExchangesResponse;
}> => {
  // Prerender has no Worker bindings and must not depend on the previous origin.
  const api = building
    ? 'https://exchange-rates-backend.kn9kaa.workers.dev'
    : PUBLIC_API_URL;
  const res = await fetch(`${api}/exchanges`);

  if (!res.ok) {
    error(502, 'Failed to load exchanges');
  }

  return { services: await res.json() };
};
