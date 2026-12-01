import type { APIRoute } from 'astro';
import { createSitemap, requireSite } from '../lib/discovery';

export const GET = (({ site }) =>
  new Response(createSitemap(requireSite(site)), {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  })) satisfies APIRoute;
