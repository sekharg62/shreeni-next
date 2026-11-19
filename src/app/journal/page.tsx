import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import Container from "@/components/Container";
import Breadcrumb from "@/components/Breadcrumb";
import JournalCard from "@/components/journal/JournalCard";
import JournalGrid, { JournalGridSkeleton, JournalHeading } from "@/components/journal/JournalGrid";
import { getJournalCategories, getJournalPosts } from "@/lib/data/journal";
import { siteConfig } from "@/config/siteConfig";
import { absoluteUrl, pageMetadata } from "@/lib/seo";

const base = pageMetadata({
  title: "The Journal",
  description: `Weave guides, saree care and stories from the looms of Bengal, from the ${siteConfig.name} team.`,
  path: "/journal",
});
export const metadata: Metadata = {
  ...base,
  // RSS discovery for feed readers.
  alternates: { ...base.alternates, types: { "application/rss+xml": [{ url: "/journal/rss.xml", title: `The ${siteConfig.name} Journal` }] } },
};

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** Posts, the featured one first (page 1). Reads ?page= and ?tag=, so it streams in. */
async function Listing({ searchParams }: { searchParams: PageProps<"/journal">["searchParams"] }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(one(sp.page)) || 1);
  const tagRaw = one(sp.tag);
  const tag = tagRaw && SLUG.test(tagRaw) ? tagRaw : undefined;
  const first = page === 1 && !tag;

  const [featured, list, categories] = await Promise.all([
    first ? getJournalPosts({ featured: true, limit: 1 }) : null,
    getJournalPosts({ page, limit: 12, tag }),
    getJournalCategories(),
  ]);
  const hero = first ? (featured?.data[0] ?? list.data[0] ?? null) : null;
  const grid = { ...list, data: list.data.filter((p) => p.slug !== hero?.slug) };
  const topics = categories.filter((c) => (c.postCount ?? 0) > 0);
  const hrefFor = (p: number) => `/journal${p > 1 || tag ? "?" : ""}${[tag && `tag=${tag}`, p > 1 && `page=${p}`].filter(Boolean).join("&")}`;

  return (
    <>
      {/* Tag views are thin near-duplicates of the Journal: keep them out of search, follow their links. */}
      {tag && <meta name="robots" content="noindex, follow" />}

      {topics.length > 0 && (
        <nav aria-label="Journal topics" className="mx-auto mt-10 flex max-w-4xl flex-wrap justify-center gap-2">
          <Link href="/journal" className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${!tag ? "bg-primary text-surface" : "border border-border text-dark hover:border-primary"}`}>
            All stories
          </Link>
          {topics.map((c) => (
            <Link key={c.slug} href={`/journal/category/${c.slug}`} className="rounded-full border border-border px-4 py-2 text-sm font-medium text-dark transition-colors hover:border-primary hover:text-primary">
              {c.name}
            </Link>
          ))}
        </nav>
      )}

      {tag && (
        <p className="mt-10 text-center text-sm text-muted">
          Stories tagged <span className="font-semibold text-dark">{tag.replace(/-/g, " ")}</span> ·{" "}
          <Link href="/journal" className="font-semibold text-primary hover:underline">
            See all
          </Link>
        </p>
      )}

      {hero && (
        <div className="mt-14 border-b border-border pb-16">
          <JournalCard post={hero} large priority />
        </div>
      )}

      <div className="mt-14">
        <JournalGrid page={grid} hrefFor={hrefFor} emptyText={hero ? "More stories are on the way" : "Our first stories are on the way"} />
      </div>

      {/* schema.org: the Journal as a blog with its latest posts */}
      {first && list.data.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Blog",
              name: `The ${siteConfig.name} Journal`,
              url: absoluteUrl("/journal"),
              publisher: { "@type": "Organization", name: siteConfig.legalName, url: absoluteUrl("/") },
              blogPost: [hero, ...grid.data].filter(Boolean).slice(0, 10).map((p) => ({
                "@type": "BlogPosting",
                headline: p!.title,
                url: absoluteUrl(`/journal/${p!.slug}`),
                datePublished: p!.publishedAt,
                ...(p!.coverImageUrl && { image: p!.coverImageUrl }),
              })),
            }).replace(/</g, "\\u003c"),
          }}
        />
      )}
    </>
  );
}

/** /journal — the Shreeni Journal home. */
export default function JournalHome({ searchParams }: PageProps<"/journal">) {
  return (
    <section className="pb-24 pt-4 sm:pt-6">
      <Container>
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Journal" }]} />
        <div className="mt-10">
          <JournalHeading
            eyebrow={`The ${siteConfig.name} Journal`}
            title="Stories from the looms of Bengal"
            intro="Weave guides, saree care and the people behind every thread."
          />
        </div>
        <Suspense fallback={<div className="mt-16"><JournalGridSkeleton /></div>}>
          <Listing searchParams={searchParams} />
        </Suspense>
      </Container>
    </section>
  );
}
