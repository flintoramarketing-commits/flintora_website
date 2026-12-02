import { clients } from '@/data/clients';
import { prerenderToNodeStream } from 'react-dom/static';
import { StaticRouter } from 'react-router';
import App from './App';
import { HeadContext, type HeadData } from './components/common/Seo';
import { staticPaths } from './routes/routes';
import { services } from './data/services';
import { projects } from './data/projects';
import { articles } from './data/articles';
import { company, absoluteUrl, industries, addressLines } from './data/company';

export { staticPaths };

/** Last-modified dates for the sitemap (articles use their own dates). */
export const lastmod: Record<string, string> = Object.fromEntries(articles.map((a) => [`/insights/${a.slug}`, a.updated ?? a.date]));

export async function render(url: string): Promise<{ html: string; head?: HeadData }> {
  const collector: { head?: HeadData } = {};
  const { prelude } = await prerenderToNodeStream(
    <HeadContext.Provider value={collector}>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </HeadContext.Provider>,
  );
  const chunks: Buffer[] = [];
  for await (const c of prelude) chunks.push(Buffer.from(c));
  return { html: Buffer.concat(chunks).toString('utf8'), head: collector.head };
}

/** Plain-text summary for AI assistants and answer engines (llms.txt). Facts only. */
export function llmsTxt() {
  return [
    `# ${company.name}`,
    '',
    `> ${company.description}`,
    '',
    `Tagline: ${company.tagline}`,
    '',
    '## Capabilities',
    ...services.map((s) => `- [${s.name}](${absoluteUrl(`/capabilities/${s.slug}`)}): ${s.short}`),
    '',
    '## Work',
    ...projects.map(
      (p) =>
        `- [${p.title}](${absoluteUrl(`/work/${p.slug}`)}): ${p.summary}${p.kind === 'concept' ? ' (Concept study for a fictional brand, not client work.)' : ''}`,
    ),
    '',
    ...(clients.some((c) => c.work.length > 0) ? ['## Clients'] : []),
    ...clients.filter((c) => c.work.length > 0).map((c) => `- ${c.name}${c.location ? ` (${c.location})` : ''}: ${c.about} We built: ${c.work.join('; ')}.${c.url ? ` ${c.url}` : ''}`),
    '',
    '## Insights (guides)',
    ...articles.map((a) => `- [${a.heading}](${absoluteUrl(`/insights/${a.slug}`)}): ${a.excerpt}`),
    '',
    '## Industries served',
    ...industries.map((i) => `- ${i}`),
    '',
    '## How we work',
    '- Discovery, research, strategy, creative direction, design, development, refinement and delivery.',
    '',
    '## Contact',
    `- Contact form: ${absoluteUrl('/contact')}`,
    ...(company.contact.email ? [`- Email: ${company.contact.email}`] : []),
    ...(company.contact.phones.length ? [`- Phone: ${company.contact.phones.join(', ')}`] : []),
    ...(addressLines.length ? [`- Address: ${addressLines.join(', ')}`] : []),
    ...(company.local.serviceArea.length ? [`- Service area: ${company.local.serviceArea.join(', ')}`] : []),
    '',
    '## Key pages',
    `- [About](${absoluteUrl('/about')})`,
    `- [Process](${absoluteUrl('/process')})`,
    `- [Insights](${absoluteUrl('/insights')})`,
    `- [Contact](${absoluteUrl('/contact')})`,
    '',
  ].join('\n');
}

export const siteUrl = company.siteUrl;
