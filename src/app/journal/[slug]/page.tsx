import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import Container from "@/components/Container";
import Breadcrumb, { type Crumb } from "@/components/Breadcrumb";
import ProductCard from "@/components/ProductCard";
import ShareButton from "@/components/product/ShareButton";
import ArticleBody from "@/components/journal/ArticleBody";
import AuthorCard from "@/components/journal/AuthorCard";
import JournalCard, { formatJournalDate } from "@/components/journal/JournalCard";
import TableOfContents from "@/components/journal/TableOfContents";
import { getJournalFeed, getJournalPost } from "@/lib/data/journal";
import { toProductCardItem } from "@/services/productService";
import { siteConfig } from "@/config/siteConfig";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import type { JournalPost } from "@/types/journal";

/** Sentinel used only when the backend is unreachable at build time. */
const PLACEHOLDER = "__placeholder__";

// Prerender every live post; new ones render on first visit.
export async function generateStaticParams() {
  const feed = await getJournalFeed();
  return (feed.length ? feed.map((p) => p.slug) : [PLACEHOLDER]).map((slug) => ({ slug }));
}

async function load(slug: string) {
  return slug === PLACEHOLDER ? null : getJournalPost(slug);
}

const isRedirect = (p: unknown): p is { redirectTo: string } => !!p && typeof (p as { redirectTo?: unknown }).redirectTo === "string";

export async function generateMetadata({ params }: PageProps<"/journal/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await load(slug);
  if (!post) return { title: "Not Found" };
  if (isRedirect(post)) return {};

  const path = `/journal/${post.slug}`;
  const image = post.ogImageUrl ?? post.coverImageUrl;
  const base = pageMetadata({
    title: post.seoTitle ?? post.title,
    description: post.description,
    path,
    images: image ? [image] : undefined,
    noIndex: post.noindex,
  });
  return {
    ...base,
    alternates: { canonical: post.canonicalUrl ?? path },
    authors: post.author ? [{ name: post.author.name, url: `/journal/author/${post.author.slug}` }] : undefined,
    openGraph: {
      ...base.openGraph,
      type: "article",
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: post.author ? [absoluteUrl(`/journal/author/${post.author.slug}`)] : undefined,
      section: post.category?.name,
      tags: post.tags.map((t) => t.name),
    },
  };
}

/** schema.org BlogPosting + BreadcrumbList, so search results can show the article properly. */
function jsonLd(post: JournalPost) {
  const url = absoluteUrl(`/journal/${post.slug}`);
  const crumbs = [
    { name: "Home", url: absoluteUrl("/") },
    { name: "Journal", url: absoluteUrl("/journal") },
    ...(post.category ? [{ name: post.category.name, url: absoluteUrl(`/journal/category/${post.category.slug}`) }] : []),
    { name: post.title, url },
  ];
  return [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: post.description,
      url,
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
      ...(post.coverImageUrl && { image: [post.coverImageUrl] }),
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
      wordCount: post.wordCount,
      ...(post.category && { articleSection: post.category.name }),
      ...(post.tags.length && { keywords: post.tags.map((t) => t.name).join(", ") }),
      author: post.author
        ? { "@type": "Person", name: post.author.name, url: absoluteUrl(`/journal/author/${post.author.slug}`), ...(post.author.role && { jobTitle: post.author.role }) }
        : { "@type": "Organization", name: siteConfig.name, url: absoluteUrl("/") },
      publisher: {
        "@type": "Organization",
        name: siteConfig.legalName,
        url: absoluteUrl("/"),
        logo: { "@type": "ImageObject", url: absoluteUrl("/icons/icon-512.png") },
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: c.url })),
    },
  ];
}

/** Shown as "Updated …" only when edited at least a day after publishing. */
const wasUpdated = (p: JournalPost) => new Date(p.updatedAt).getTime() - new Date(p.publishedAt).getTime() > 24 * 60 * 60 * 1000;

export default async function JournalPostPage({ params }: PageProps<"/journal/[slug]">) {
  const { slug } = await params;
  const post = await load(slug);
  if (!post) notFound();
  if (isRedirect(post)) permanentRedirect(`/journal/${post.redirectTo}`); // old URL → 301

  const crumbs: Crumb[] = [
    { label: "Home", href: "/" },
    { label: "Journal", href: "/journal" },
    ...(post.category ? [{ label: post.category.name, href: `/journal/category/${post.category.slug}` }] : []),
    { label: post.title },
  ];
  const products = post.products.map(toProductCardItem);

  return (
    <article className="pb-24 pt-4 sm:pt-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(post)).replace(/</g, "\\u003c") }} />

      <Container>
        <Breadcrumb items={crumbs} />

        {/* ── Header ── */}
        <header className="mx-auto mt-10 max-w-3xl text-center">
          {post.category && (
            <Link href={`/journal/category/${post.category.slug}`} className="text-[11px] font-semibold uppercase tracking-[0.3em] text-gold hover:text-primary">
              {post.category.name}
            </Link>
          )}
          <h1 className="mt-3 font-serif text-4xl font-semibold leading-[1.15] text-dark sm:text-5xl">{post.title}</h1>
          {post.excerpt && <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-muted">{post.excerpt}</p>}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-sm text-muted">
            {post.author && (
              <Link href={`/journal/author/${post.author.slug}`} rel="author" className="flex items-center gap-2 font-medium text-dark hover:text-primary">
                {post.author.avatarUrl && <Image src={post.author.avatarUrl} alt="" width={32} height={32} className="h-8 w-8 rounded-full object-cover" />}
                {post.author.name}
              </Link>
            )}
            {post.author && <span aria-hidden="true">·</span>}
            <time dateTime={post.publishedAt}>{formatJournalDate(post.publishedAt)}</time>
            {wasUpdated(post) && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  Updated <time dateTime={post.updatedAt}>{formatJournalDate(post.updatedAt)}</time>
                </span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>{post.readingMinutes} min read</span>
          </div>
        </header>

        {/* ── Cover ── */}
        {post.coverImageUrl && (
          <div className="relative mx-auto mt-10 aspect-[16/9] max-w-5xl overflow-hidden rounded-3xl bg-background">
            <Image src={post.coverImageUrl} alt={post.coverAlt ?? ""} fill priority sizes="(max-width: 1100px) 100vw, 1024px" className="object-cover" />
          </div>
        )}

        {/* ── Body with table of contents ── */}
        <div className="mx-auto mt-12 grid max-w-6xl gap-10 lg:grid-cols-[220px_minmax(0,1fr)_220px] lg:gap-12">
          <aside className="hidden lg:block">
            <div className="sticky top-28">
              <TableOfContents headings={post.headings} />
            </div>
          </aside>

          <div className="mx-auto w-full min-w-0 max-w-[70ch]">
            <div className="mb-8 lg:hidden">
              <TableOfContents headings={post.headings} compact />
            </div>
            <ArticleBody html={post.html} />

            {post.tags.length > 0 && (
              <ul className="mt-12 flex flex-wrap gap-2" aria-label="Tags">
                {post.tags.map((t) => (
                  <li key={t.slug}>
                    <Link href={`/journal?tag=${t.slug}`} className="inline-flex rounded-full border border-border px-3.5 py-1.5 text-sm text-dark transition-colors hover:border-secondary hover:text-primary">
                      #{t.name}
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-10 flex items-center justify-between gap-4 border-t border-border pt-6">
              <p className="text-sm text-muted">Enjoyed this story? Share it.</p>
              <ShareButton path={`/journal/${post.slug}`} title={post.title} />
            </div>

            {post.author && (
              <div className="mt-10">
                <AuthorCard author={post.author} />
              </div>
            )}
          </div>

          <div aria-hidden="true" className="hidden lg:block" />
        </div>
      </Container>

      {/* ── Shop this story ── */}
      {products.length > 0 && (
        <section aria-labelledby="shop-story" className="mt-20 bg-surface py-16">
          <Container>
            <p className="text-center text-[11px] font-semibold uppercase tracking-[0.3em] text-gold">From the story</p>
            <h2 id="shop-story" className="mt-2 text-center font-serif text-3xl font-semibold text-dark">
              Shop this story
            </h2>
            <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
              {products.map((p) => (
                <li key={p.id}>
                  <ProductCard product={p} />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      {/* ── Related ── */}
      {post.related.length > 0 && (
        <section aria-labelledby="related-posts" className="mt-20">
          <Container>
            <h2 id="related-posts" className="font-serif text-3xl font-semibold text-dark">
              Keep reading
            </h2>
            <ul className="mt-10 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {post.related.map((p) => (
                <li key={p.slug}>
                  <JournalCard post={p} />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}
    </article>
  );
}
