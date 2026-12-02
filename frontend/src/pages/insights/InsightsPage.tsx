import { Link } from 'react-router';
import { ArrowUpRight } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { Lines } from '@/components/common/Display';
import { CtaLink } from '@/components/common/CtaLink';
import { FloatingStones } from '@/components/common/FloatingStones';
import { articles, formatDate } from '@/data/articles';
import { absoluteUrl } from '@/data/company';

export default function InsightsPage() {
  const crumbs = [{ name: 'Insights', path: '/insights' }];
  return (
    <>
      <Seo
        path="/insights"
        title="Insights: Websites, Local SEO & Marketing Tips"
        pageType="CollectionPage"
        description="Practical guides from FLINTORA on websites, Google Business Profile, local SEO, branding and digital marketing for small businesses in Tamil Nadu."
        breadcrumbs={crumbs}
        schema={[
          {
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: 'FLINTORA insights',
            itemListElement: articles.map((a, i) => ({ '@type': 'ListItem', position: i + 1, url: absoluteUrl(`/insights/${a.slug}`), name: a.heading })),
          },
        ]}
      />
      <section className="relative overflow-hidden bg-void pb-[clamp(3.5rem,2rem+6vw,8rem)] pt-[calc(var(--header-h)+2.5rem)] md:pt-[calc(var(--header-h)+5rem)]">
        <FloatingStones preset="single" />
        <div className="shell relative">
          <Breadcrumbs items={crumbs} />
          <div className="mt-8 grid items-end gap-8 lg:grid-cols-12">
            <h1 className="display hero-rise t-xl lg:col-span-7">
              <Lines lines={['Ideas worth', 'sharing.']} accent={[1]} />
            </h1>
            <p className="hero-fade text-soft lg:col-span-5" style={{ ['--d' as string]: '0.4s' }}>
              Straight-talking guides on websites, Google, branding and marketing for local businesses. No jargon, just what works.
            </p>
          </div>

          <ul className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((a) => (
              <li key={a.slug}>
                <Link
                  to={`/insights/${a.slug}`}
                  className="group flex h-full flex-col rounded-[1.25rem] border border-white/10 bg-surface/50 p-6 transition-[transform,border-color,background-color] duration-500 ease-[var(--ease-silk)] hover:-translate-y-1 hover:border-spark/50 hover:bg-surface md:p-8"
                >
                  <span className="eyebrow text-spark">{a.category}</span>
                  <h2 className="mt-4 text-[clamp(1.25rem,1rem+0.8vw,1.6rem)] font-semibold leading-snug transition-colors group-hover:text-spark">{a.heading}</h2>
                  <p className="mt-3 text-[0.95rem] text-soft">{a.excerpt}</p>
                  <span className="mt-auto flex items-center justify-between pt-8 text-[0.8rem] text-muted">
                    <span>
                      <time dateTime={a.date}>{formatDate(a.date)}</time> · {a.minutes} min read
                    </span>
                    <ArrowUpRight aria-hidden className="size-4 text-white transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-16 flex flex-wrap items-center justify-between gap-6 border-t border-white/10 pt-10">
            <p className="max-w-[48ch] text-soft">Got a question you'd like us to answer here? Ask us, and we might write about it next.</p>
            <CtaLink to="/contact">Ask a question</CtaLink>
          </div>
        </div>
      </section>
    </>
  );
}
