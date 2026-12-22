import Link from 'next/link';
import { AdaptiveImage } from '@/components/common/AdaptiveImage';
import { EditorialLinkButton } from '@/components/common/EditorialLinkButton';
import { ArrowRight } from '@/components/icons';
import { JOURNAL_ARTICLES } from '../config/home-data';

/**
 * Home Section 8: Editorial Sri Lanka Travel Journal / Blog (Server Component).
 * Pure magazine-style article layout without cards: one prominent lead story on the left
 * paired with three compact editorial articles separated by crisp hairline rules on the right.
 */
export function TravelJournalSection() {
  const [leadArticle, ...secondaryArticles] = JOURNAL_ARTICLES;
  if (!leadArticle) return null;

  return (
    <section
      aria-labelledby="travel-journal-heading"
      className="border-t border-border bg-background py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-12 flex flex-col items-center justify-between gap-4 border-b border-border pb-6 text-center sm:flex-row sm:items-end sm:text-left">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand dark:text-[#f29ea7]">
              Sri Lanka Travel Journal
            </p>
            <h2
              id="travel-journal-heading"
              className="mt-2 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
            >
              Stories, Routes &amp; Insider Guides
            </h2>
          </div>
          <EditorialLinkButton href="/blog" className="sm:text-xs lg:text-sm">
            View all articles
          </EditorialLinkButton>
        </div>

        {/* Magazine Spread: Prominent Lead Article (Left 7 Cols) + 3 Compact Articles (Right 5 Cols) */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-10">
          {/* Left 7 Cols: Prominent Featured Story (No Card Box) */}
          <article className="group flex flex-col lg:col-span-7">
            <Link
              href="/blog"
              className="relative block aspect-[16/10] w-full overflow-hidden bg-muted"
            >
              <AdaptiveImage
                image={leadArticle.image}
                sizes="(max-width: 1024px) 100vw, 58vw"
                fallbackClassName={leadArticle.fallbackGradient}
                className="transition-transform duration-700 ease-out group-hover:scale-105"
              />
              {/* Subtle Maroon-Gold Bottom Hairline Reveal on Hover */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-brand via-[#f5c542] to-brand opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              />
            </Link>

            <div className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              <span className="font-semibold text-brand dark:text-[#f29ea7]">
                {leadArticle.category}
              </span>
              <span aria-hidden="true" className="text-muted-foreground/45">
                /
              </span>
              <span>{leadArticle.publishedAt}</span>
            </div>

            <h3 className="mt-3 font-serif text-2xl font-bold leading-snug tracking-tight text-foreground transition-colors group-hover:text-brand dark:group-hover:text-[#f29ea7] sm:text-3xl">
              <Link href="/blog">{leadArticle.title}</Link>
            </h3>

            <p className="mt-3 text-xs leading-relaxed text-muted-foreground sm:text-sm lg:text-[15px]">
              {leadArticle.excerpt}
            </p>

            <div className="mt-6 flex justify-center sm:justify-start">
              <EditorialLinkButton href="/blog">Read article</EditorialLinkButton>
            </div>
          </article>

          {/* Right 5 Cols: Smaller Stacked Editorial Articles Separated by Crisp Hairlines */}
          <div className="flex flex-col divide-y divide-border border-t border-border pt-8 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
            {secondaryArticles.map((article) => (
              <article
                key={article.id}
                className="group grid grid-cols-12 items-start gap-4 py-6 first:pt-0 last:pb-0"
              >
                {/* Compact Sharp Thumbnail */}
                <Link
                  href="/blog"
                  className="relative col-span-4 aspect-[4/3] w-full overflow-hidden bg-muted"
                >
                  <AdaptiveImage
                    image={article.image}
                    sizes="(max-width: 1024px) 32vw, 180px"
                    fallbackClassName={article.fallbackGradient}
                    className="transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-brand via-[#f5c542] to-brand opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  />
                </Link>

                {/* Editorial Copy */}
                <div className="col-span-8 flex flex-col">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                    <span className="font-semibold text-brand dark:text-[#f29ea7]">
                      {article.category}
                    </span>
                    <span aria-hidden="true" className="text-muted-foreground/45">
                      /
                    </span>
                    <span>{article.publishedAt}</span>
                  </div>

                  <h3 className="mt-1.5 font-serif text-base font-bold leading-snug tracking-tight text-foreground transition-colors group-hover:text-brand dark:group-hover:text-[#f29ea7] sm:text-lg">
                    <Link href="/blog">{article.title}</Link>
                  </h3>

                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {article.excerpt}
                  </p>

                  <Link
                    href="/blog"
                    className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-foreground transition-colors group-hover:text-brand dark:group-hover:text-[#f29ea7]"
                  >
                    <span className="border-b border-brand/70 pb-0.5 dark:border-[#f29ea7]/70">
                      Read more
                    </span>
                    <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
