import type { APIRoute } from 'astro';
import { createSitemapIndex, requireSite } from '../lib/discovery';

export const GET = (({ site }) =>
  new Response(createSitemapIndex(requireSite(site)), {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  })) satisfies APIRoute;
