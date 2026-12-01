import type { APIRoute } from 'astro';
import { createSitemapPages, requireSite } from '../lib/discovery';

export const GET = (({ site }) =>
  new Response(createSitemapPages(requireSite(site)), {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  })) satisfies APIRoute;
