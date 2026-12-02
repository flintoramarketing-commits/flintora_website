import type { MouseEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ArrowLeft, Phone } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { CtaLink } from '@/components/common/CtaLink';
import { FloatingStones } from '@/components/common/FloatingStones';
import { articles, formatDate, getArticle } from '@/data/articles';
import { getService } from '@/data/services';
import { company, telHref } from '@/data/company';
import { articleSchema, faqSchema } from '@/utils/schema';
import NotFoundPage from '@/pages/not-found/NotFoundPage';

export default function ArticlePage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const a = getArticle(slug);
  if (!a) return <NotFoundPage />;

  const crumbs = [
    { name: 'Insights', path: '/insights' },
    { name: a.heading, path: `/insights/${a.slug}` },
  ];
  const service = a.service ? getService(a.service) : undefined;
  const more = articles.filter((x) => x.slug !== a.slug).slice(0, 2);

  // Internal links in the Markdown use client-side navigation instead of a full reload.
  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    const link = (e.target as HTMLElement).closest('a[data-internal]');
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#')) return;
    e.preventDefault();
    navigate(href);
  };

  return (
    <>
      <Seo
        path={`/insights/${a.slug}`}
        title={a.title.replace(/\s*\|\s*FLINTORA$/, '')}
        description={a.description}
        type="article"
        breadcrumbs={crumbs}
        schema={[articleSchema(a), ...(a.faqs.length ? [faqSchema(a.faqs)] : [])]}
      />
      <article className="relative overflow-hidden bg-void pb-[clamp(3.5rem,2rem+6vw,8rem)] pt-[calc(var(--header-h)+2.5rem)] md:pt-[calc(var(--header-h)+4.5rem)]">
        <FloatingStones preset="single" className="max-lg:hidden" />
        <div className="shell relative">
          <Breadcrumbs items={crumbs} />
          <header className="mt-8 max-w-4xl">
            <p className="eyebrow text-spark">{a.category}</p>
            <h1 className="hero-rise mt-5 text-[clamp(2rem,1.3rem+2.8vw,3.75rem)] font-semibold leading-[1.08] tracking-[-0.01em]">{a.heading}</h1>
            <p className="hero-fade t-lead mt-6 max-w-[56ch] text-soft" style={{ ['--d' as string]: '0.3s' }}>
              {a.excerpt}
            </p>
            <p className="mt-6 text-[0.85rem] text-muted">
              By {company.name} · <time dateTime={a.date}>{formatDate(a.date)}</time>
              {a.updated && <> · Updated <time dateTime={a.updated}>{formatDate(a.updated)}</time></>} · {a.minutes} min read
            </p>
          </header>

          <div className="mt-12 grid gap-12 border-t border-white/10 pt-12 lg:grid-cols-12">
            {a.toc.length > 2 && (
              <nav aria-label="On this page" className="lg:col-span-3 max-lg:hidden">
                <div className="sticky top-[calc(var(--header-h)+1.5rem)]">
                  <p className="eyebrow text-muted">On this page</p>
                  <ol className="mt-4 space-y-2.5 border-l border-white/10 text-[0.88rem]">
                    {a.toc.map((t) => (
                      <li key={t.id}>
                        <a href={`#${t.id}`} className="-ml-px block border-l border-transparent pl-4 text-soft hover:border-spark hover:text-white">
                          {t.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                </div>
              </nav>
            )}
            <div
              className="prose-flint article-body lg:col-span-8 lg:col-start-5"
              onClick={onClick}
              dangerouslySetInnerHTML={{ __html: a.html }}
            />
          </div>

          <aside className="mt-16 grid gap-8 rounded-[1.25rem] border border-spark/30 bg-spark/[0.07] p-7 md:grid-cols-[1fr_auto] md:items-center md:p-10">
            <div>
              <h2 className="text-[clamp(1.3rem,1rem+1vw,1.8rem)] font-semibold">Want us to do this for you?</h2>
              <p className="mt-2 max-w-[52ch] text-soft">
                {service ? <>Our <Link to={`/capabilities/${service.slug}`} className="link-line text-white">{service.name}</Link> team can take it off your plate. </> : null}
                Tell us about your business and we'll suggest the simplest next step.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <CtaLink to={`/contact${service ? `?service=${service.slug}` : ''}`}>Start a project</CtaLink>
              {company.contact.phone && (
                <a href={telHref(company.contact.phone)} className="inline-flex items-center gap-2 text-[0.95rem] font-semibold hover:text-spark">
                  <Phone aria-hidden className="size-4 text-spark" /> {company.contact.phone}
                </a>
              )}
            </div>
          </aside>

          <div className="mt-14 flex flex-wrap items-start justify-between gap-8">
            <Link to="/insights" className="inline-flex items-center gap-2 text-soft hover:text-white">
              <ArrowLeft aria-hidden className="size-4" /> All insights
            </Link>
            {more.length > 0 && (
              <ul className="grid gap-3 sm:grid-cols-2">
                {more.map((m) => (
                  <li key={m.slug}>
                    <Link to={`/insights/${m.slug}`} className="block max-w-xs text-soft hover:text-white">
                      <span className="eyebrow block text-muted">Read next</span>
                      <span className="mt-1 block font-semibold">{m.heading}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </article>
    </>
  );
}
