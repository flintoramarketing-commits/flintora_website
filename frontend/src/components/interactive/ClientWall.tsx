import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, MapPin, X } from 'lucide-react';
import { clients, type Client, type LogoSpec } from '@/data/clients';
import { useLenis } from '@/components/layout/SmoothScroll';
import { cn } from '@/utils/cn';

/*
 * THE CLIENT WALL
 * Logo tiles in the style of a printed wall of business cards. Each tile opens a native <dialog>
 * with who the client is and what we built for them. Esc, the close button or a click on the
 * backdrop closes it; arrow keys move between clients.
 */

const CREAM = '#f3eee6';

const initials = (word: string) =>
  word
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

function LogoArt({ logo, size = 'tile' }: { logo: LogoSpec; size?: 'tile' | 'big' }) {
  const big = size === 'big';
  if (logo.kind === 'image') {
    return (
      <img
        src={logo.src}
        alt=""
        loading="lazy"
        decoding="async"
        className="h-full w-full object-contain"
        style={{ padding: logo.pad ?? '12%' }}
      />
    );
  }
  if (logo.kind === 'text') {
    return (
      <span className="flex flex-col items-center px-4 text-center" style={{ color: logo.color }}>
        <span className={cn('font-serif font-semibold tracking-[0.12em]', big ? 'text-3xl' : 'text-[clamp(1rem,0.8rem+0.8vw,1.35rem)]')}>{logo.word}</span>
        {logo.sub && <span className="mt-1 text-[0.62rem] tracking-[0.4em] uppercase opacity-80">{logo.sub}</span>}
      </span>
    );
  }
  const color = logo.color ?? '#1a1a1a';
  const font =
    logo.font === 'serif' ? 'font-serif font-semibold' : logo.font === 'wide' ? 'font-semibold tracking-[0.22em]' : 'font-bold tracking-[0.02em]';
  return (
    <span className="flex flex-col items-center gap-2 px-4 text-center" style={{ color }}>
      {logo.src ? (
        <img
          src={logo.src}
          alt=""
          loading="lazy"
          decoding="async"
          className={cn('object-contain', logo.round && 'rounded-full', big ? 'h-28 w-28' : 'h-[clamp(2.6rem,1.8rem+2vw,3.6rem)] w-auto max-w-[70%]')}
        />
      ) : (
        <span
          aria-hidden
          className={cn('grid place-items-center rounded-full font-bold text-white', big ? 'size-20 text-2xl' : 'size-[clamp(2.4rem,1.8rem+1.6vw,3.2rem)] text-[0.95rem]')}
          style={{ background: `linear-gradient(140deg, ${color}, #ff800d)` }}
        >
          {initials(logo.word)}
        </span>
      )}
      <span className={cn('leading-none', font, big ? 'text-2xl' : 'text-[clamp(0.9rem,0.75rem+0.5vw,1.1rem)]')}>{logo.word}</span>
      {logo.sub && <span className="text-[0.6rem] tracking-[0.28em] uppercase opacity-70">{logo.sub}</span>}
    </span>
  );
}

const tileBg = (c: Client) => (c.logo.kind === 'image' && c.logo.bg) || CREAM;

export function ClientWall({ className, limit }: { className?: string; limit?: number }) {
  const list = limit ? clients.slice(0, limit) : clients;
  const [active, setActive] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const lenis = useLenis();

  const open = (i: number, el: HTMLElement) => {
    opener.current = el;
    setActive(i);
  };
  const close = useCallback(() => dialog.current?.close(), []);
  const step = useCallback((d: number) => setActive((i) => (i === null ? i : (i + d + list.length) % list.length)), [list.length]);

  useEffect(() => {
    const dlg = dialog.current;
    if (!dlg || active === null) return;
    if (!dlg.open) {
      dlg.showModal();
      lenis.current?.stop();
      document.documentElement.style.overflow = 'hidden';
    }
  }, [active, lenis]);

  useEffect(() => {
    const dlg = dialog.current;
    if (!dlg) return;
    const onClose = () => {
      setActive(null);
      lenis.current?.start();
      document.documentElement.style.overflow = '';
      opener.current?.focus({ preventScroll: true });
    };
    dlg.addEventListener('close', onClose);
    return () => dlg.removeEventListener('close', onClose);
  }, [lenis]);

  const c = active === null ? null : list[active];

  return (
    <div className={className}>
      <ul className={cn('grid grid-cols-2 gap-3 sm:grid-cols-3 lg:gap-4', list.length > 3 && 'lg:grid-cols-4')}>
        {list.map((cl, i) => (
          <li key={cl.slug}>
            <button
              type="button"
              onClick={(e) => open(i, e.currentTarget)}
              aria-haspopup="dialog"
              className="group block w-full text-left"
            >
              <span
                className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl shadow-[0_18px_40px_-24px_rgba(0,0,0,0.9)] ring-1 ring-black/5 transition-[transform,box-shadow] duration-500 ease-[var(--ease-silk)] group-hover:-translate-y-1 group-hover:shadow-[0_24px_50px_-20px_rgba(255,128,13,0.45)] group-focus-visible:ring-2 group-focus-visible:ring-spark"
                style={{ background: tileBg(cl) }}
              >
                <LogoArt logo={cl.logo} />
                <span aria-hidden className="absolute right-2.5 top-2.5 grid size-7 place-items-center rounded-full bg-void/85 text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <ArrowUpRight className="size-3.5" />
                </span>
              </span>
              <span className="mt-3 block text-[0.9rem] font-semibold leading-snug transition-colors group-hover:text-spark">{cl.name}</span>
              <span className="block text-[0.78rem] text-muted">{cl.industry}</span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        aria-labelledby="client-name"
        onClick={(e) => e.target === e.currentTarget && close()}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') step(1);
          if (e.key === 'ArrowLeft') step(-1);
        }}
        className="client-dialog m-auto w-[min(56rem,calc(100vw-2rem))] max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-[1.25rem] border border-white/10 bg-charcoal p-0 text-white backdrop:bg-void/80 backdrop:backdrop-blur-sm"
      >
        {c && (
          <div className="grid md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <div className="relative flex min-h-52 items-center justify-center md:min-h-full" style={{ background: tileBg(c) }}>
              <div className="flex h-full max-h-80 w-full items-center justify-center">
                <LogoArt logo={c.logo} size="big" />
              </div>
            </div>
            <div className="relative p-6 md:p-9">
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="absolute right-4 top-4 grid size-10 place-items-center rounded-full border border-white/15 text-soft transition-colors hover:border-spark hover:text-white"
              >
                <X className="size-4" />
              </button>
              <p className="eyebrow flex flex-wrap items-center gap-x-3 gap-y-1 pr-12 text-spark">
                <span>{c.industry}</span>
                {c.location && (
                  <span className="flex items-center gap-1 text-muted">
                    <MapPin aria-hidden className="size-3.5" /> {c.location}
                  </span>
                )}
              </p>
              <h3 id="client-name" className="mt-4 pr-10 text-[clamp(1.6rem,1.2rem+1.4vw,2.3rem)] font-semibold leading-tight">
                {c.name}
              </h3>

              {c.work.length > 0 ? (
                <>
                  {c.about && <p className="mt-4 text-soft">{c.about}</p>}
                  <h4 className="eyebrow mt-8 text-muted">What we did</h4>
                  <ul className="mt-3 space-y-2.5">
                    {c.work.map((w) => (
                      <li key={w} className="flex gap-3">
                        <Check aria-hidden className="mt-1 size-4 shrink-0 text-spark" />
                        <span>{w}</span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="mt-4 text-soft">We're putting the story of this project together. Check back soon, or ask us about it directly.</p>
              )}

              <div className="mt-9 flex flex-wrap items-center gap-3">
                {c.url && (
                  <a
                    href={c.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-spark px-5 py-2.5 text-[0.9rem] font-semibold text-void transition-colors hover:bg-flare"
                  >
                    See it live <ArrowUpRight aria-hidden className="size-4" />
                  </a>
                )}
                <Link
                  to="/contact"
                  onClick={close}
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-[0.9rem] font-semibold transition-colors hover:border-spark"
                >
                  Want something like this?
                </Link>
              </div>

              <div className="mt-10 flex items-center justify-between border-t border-white/10 pt-5 text-[0.85rem] text-muted">
                <button type="button" onClick={() => step(-1)} className="inline-flex items-center gap-2 hover:text-white">
                  <ArrowLeft aria-hidden className="size-4" /> Previous
                </button>
                <span aria-live="polite">
                  {(active ?? 0) + 1} / {list.length}
                </span>
                <button type="button" onClick={() => step(1)} className="inline-flex items-center gap-2 hover:text-white">
                  Next <ArrowRight aria-hidden className="size-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
