// sitemap.xml: every indexable page on this site plus each work's live demo (same host, under /<repo>/).
// Brave Search (whose index Claude's web search uses) found only the home page without it (2026-11-27).
// Pages with noindex stay out; scripts/check-site.mjs fails the build if this list and dist/ disagree.
import type { APIRoute } from 'astro';
import { works } from '../data/works';
import { getEssays, getIntro, essayHref } from '../data/writing';

export const GET: APIRoute = async ({ site }) => {
  const essays = await getEssays();
  const intro = await getIntro();
  // Same rule as writing/index.astro: an empty or draft Writing section is noindex.
  const writingDraft = essays.length === 0 || essays.some((e) => e.data.draft) || intro?.data.draft === true;
  const paths = ['/', '/work', '/about', '/now'];
  if (!writingDraft) paths.push('/writing');
  for (const e of essays) if (!e.data.draft) paths.push(essayHref(e));
  const urls = [...paths.map((p) => new URL(p, site).href), ...works.flatMap((w) => (w.demo ? [w.demo] : []))];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
