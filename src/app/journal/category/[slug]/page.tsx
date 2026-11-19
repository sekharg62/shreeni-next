import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Container from "@/components/Container";
import Breadcrumb from "@/components/Breadcrumb";
import JournalGrid, { JournalGridSkeleton, JournalHeading } from "@/components/journal/JournalGrid";
import { getJournalCategories, getJournalCategory, getJournalPosts } from "@/lib/data/journal";
import { absoluteUrl, pageMetadata, snippet } from "@/lib/seo";

const PLACEHOLDER = "__placeholder__";

export async function generateStaticParams() {
  const list = await getJournalCategories();
  return (list.length ? list.map((c) => c.slug) : [PLACEHOLDER]).map((slug) => ({ slug }));
}

const load = (slug: string) => (slug === PLACEHOLDER ? Promise.resolve(null) : getJournalCategory(slug));
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export async function generateMetadata({ params }: PageProps<"/journal/category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = await load(slug);
  if (!c) return { title: "Not Found" };
  return pageMetadata({
    title: c.seoTitle ?? `${c.name} · Journal`,
    description: c.seoDescription ?? snippet(c.description ?? `${c.name}: stories and guides from the Shreeni Journal.`),
    path: `/journal/category/${c.slug}`,
    noIndex: (c.postCount ?? 0) === 0,
  });
}

async function Posts({ slug, searchParams }: { slug: string; searchParams: PageProps<"/journal/category/[slug]">["searchParams"] }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(one(sp.page)) || 1);
  const list = await getJournalPosts({ category: slug, page, limit: 12 });
  return (
    <JournalGrid
      page={list}
      hrefFor={(p) => `/journal/category/${slug}${p > 1 ? `?page=${p}` : ""}`}
      emptyText="No stories in this topic yet"
    />
  );
}

/** /journal/category/[slug] — a topic hub. */
export default async function JournalCategoryPage({ params, searchParams }: PageProps<"/journal/category/[slug]">) {
  const { slug } = await params;
  const c = await load(slug);
  if (!c) notFound();
  return (
    <section className="pb-24 pt-4 sm:pt-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: c.name,
            url: absoluteUrl(`/journal/category/${c.slug}`),
            ...(c.description && { description: c.description }),
            isPartOf: { "@type": "Blog", url: absoluteUrl("/journal") },
          }).replace(/</g, "\\u003c"),
        }}
      />
      <Container>
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Journal", href: "/journal" }, { label: c.name }]} />
        <div className="mt-10">
          <JournalHeading eyebrow="Journal topic" title={c.name} intro={c.description} />
        </div>
        <div className="mt-16">
          <Suspense fallback={<JournalGridSkeleton />}>
            <Posts slug={c.slug} searchParams={searchParams} />
          </Suspense>
        </div>
      </Container>
    </section>
  );
}
