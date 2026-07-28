import { error, type Load } from '@sveltejs/kit';
import { PUBLIC_API_URL } from '$env/static/public';
import type { ExchangesResponse } from './types';

export const prerender = true;

export const load: Load = async ({
  fetch,
}): Promise<{
  services: ExchangesResponse;
}> => {
  const res = await fetch(`${PUBLIC_API_URL}/exchanges`);

  if (!res.ok) {
    throw error(502, 'Failed to load exchanges');
  }

  return { services: await res.json() };
};
