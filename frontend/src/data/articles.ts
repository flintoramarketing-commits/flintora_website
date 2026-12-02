import { Marked } from 'marked';

/*
 * INSIGHTS (articles)
 * Each article is a Markdown file in /content/articles with a small frontmatter block:
 *
 *   ---
 *   title: "SEO title (50-60 characters)"
 *   heading: "The headline shown on the page"
 *   description: "Meta description (150-160 characters)"
 *   excerpt: "One or two sentences for the article list"
 *   slug: "url-slug"
 *   category: "Local SEO"
 *   date: "2026-12-02"            (publish date, YYYY-MM-DD)
 *   updated: "2027-01-10"         (optional)
 *   keywords: ["a", "b"]
 *   service: "search-engine-optimization"   (optional: related capability slug)
 *   ---
 *
 * A "## FAQ" section with "### Question?" headings becomes FAQ structured data automatically.
 * Drop a new .md file in the folder and rebuild: it gets a page, a sitemap entry and schema.
 */

export interface Article {
  slug: string;
  title: string;
  heading: string;
  description: string;
  excerpt: string;
  category: string;
  date: string;
  updated?: string;
  keywords: string[];
  service?: string;
  html: string;
  toc: { id: string; text: string }[];
  faqs: { q: string; a: string }[];
  minutes: number;
}

const files = import.meta.glob('/content/articles/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

function frontmatter(raw: string) {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?/);
  const data: Record<string, unknown> = {};
  if (!m) return { data, body: raw };
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i < 1) continue;
    const key = line.slice(0, i).trim();
    const v = line.slice(i + 1).trim();
    try {
      data[key] = v.startsWith('[') || v.startsWith('"') ? JSON.parse(v) : v;
    } catch {
      data[key] = v.replace(/^"|"$/g, '');
    }
  }
  return { data, body: raw.slice(m[0].length) };
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/&[a-z]+;/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const plain = (md: string) =>
  md
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_`>#]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

function parse(raw: string): Article {
  const { data, body } = frontmatter(raw);
  const toc: Article['toc'] = [];
  const md = new Marked({ gfm: true });
  md.use({
    renderer: {
      heading({ tokens, depth }) {
        const text = this.parser.parseInline(tokens);
        const id = slugify(text);
        if (depth === 2) toc.push({ id, text: text.replace(/<[^>]+>/g, '') });
        return `<h${depth} id="${id}">${text}</h${depth}>\n`;
      },
      link({ href, title, tokens }) {
        const text = this.parser.parseInline(tokens);
        const external = /^https?:\/\//.test(href);
        const t = title ? ` title="${title}"` : '';
        return external
          ? `<a href="${href}"${t} target="_blank" rel="noopener noreferrer">${text}</a>`
          : `<a href="${href}"${t} data-internal>${text}</a>`;
      },
      table(token) {
        // Wrap tables so they scroll sideways on phones instead of widening the page.
        const head = token.header.map((c) => `<th>${this.parser.parseInline(c.tokens)}</th>`).join('');
        const rows = token.rows
          .map((r) => `<tr>${r.map((c) => `<td>${this.parser.parseInline(c.tokens)}</td>`).join('')}</tr>`)
          .join('');
        return `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>\n`;
      },
    },
  });
  const html = md.parse(body, { async: false }) as string;

  // FAQ: "### Question" blocks under "## FAQ"
  const faqs: Article['faqs'] = [];
  const faqBlock = body.split(/^## FAQ\s*$/m)[1]?.split(/^## /m)[0];
  if (faqBlock) {
    for (const part of faqBlock.split(/^### /m).slice(1)) {
      const [q, ...rest] = part.split('\n');
      const a = plain(rest.join(' '));
      if (q.trim() && a) faqs.push({ q: q.trim(), a });
    }
  }

  const words = plain(body).split(' ').length;
  return {
    slug: String(data.slug),
    title: String(data.title),
    heading: String(data.heading ?? data.title),
    description: String(data.description ?? ''),
    excerpt: String(data.excerpt ?? data.description ?? ''),
    category: String(data.category ?? 'Insights'),
    date: String(data.date),
    updated: data.updated ? String(data.updated) : undefined,
    keywords: Array.isArray(data.keywords) ? (data.keywords as string[]) : [],
    service: data.service ? String(data.service) : undefined,
    html,
    toc: toc.filter((t) => t.text !== 'FAQ'),
    faqs,
    minutes: Math.max(1, Math.round(words / 200)),
  };
}

export const articles: Article[] = Object.values(files)
  .map(parse)
  .sort((a, b) => b.date.localeCompare(a.date));

export const getArticle = (slug?: string) => articles.find((a) => a.slug === slug);

export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
