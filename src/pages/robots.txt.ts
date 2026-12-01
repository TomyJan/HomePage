import type { APIRoute } from 'astro';
import { createRobotsTxt, requireSite } from '../lib/discovery';

export const GET = (({ site }) =>
  new Response(createRobotsTxt(requireSite(site)), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })) satisfies APIRoute;
