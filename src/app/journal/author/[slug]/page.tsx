import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Container from "@/components/Container";
import Breadcrumb from "@/components/Breadcrumb";
import AuthorCard from "@/components/journal/AuthorCard";
import JournalGrid, { JournalGridSkeleton } from "@/components/journal/JournalGrid";
import { getJournalAuthor, getJournalPosts } from "@/lib/data/journal";
import { absoluteUrl, pageMetadata, snippet } from "@/lib/seo";

const PLACEHOLDER = "__placeholder__";

// Author pages render on first visit (then stay cached); the build needs one param.
export function generateStaticParams() {
  return [{ slug: PLACEHOLDER }];
}

const load = (slug: string) => (slug === PLACEHOLDER ? Promise.resolve(null) : getJournalAuthor(slug));
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export async function generateMetadata({ params }: PageProps<"/journal/author/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const a = await load(slug);
  if (!a) return { title: "Not Found" };
  return pageMetadata({
    title: `${a.name} · Journal`,
    description: snippet(a.bio ?? `Stories by ${a.name} on the Shreeni Journal.`),
    path: `/journal/author/${a.slug}`,
    images: a.avatarUrl ? [a.avatarUrl] : undefined,
  });
}

async function Posts({ slug, searchParams }: { slug: string; searchParams: PageProps<"/journal/author/[slug]">["searchParams"] }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(one(sp.page)) || 1);
  const list = await getJournalPosts({ author: slug, page, limit: 12 });
  return <JournalGrid page={list} hrefFor={(p) => `/journal/author/${slug}${p > 1 ? `?page=${p}` : ""}`} emptyText="No stories yet" />;
}

/** /journal/author/[slug] — a writer's profile and their posts. */
export default async function JournalAuthorPage({ params, searchParams }: PageProps<"/journal/author/[slug]">) {
  const { slug } = await params;
  const a = await load(slug);
  if (!a) notFound();
  const sameAs = Object.values(a.socialLinks ?? {}).filter((u): u is string => typeof u === "string" && /^https?:\/\//.test(u));
  return (
    <section className="pb-24 pt-4 sm:pt-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ProfilePage",
            mainEntity: {
              "@type": "Person",
              name: a.name,
              url: absoluteUrl(`/journal/author/${a.slug}`),
              ...(a.role && { jobTitle: a.role }),
              ...(a.bio && { description: a.bio }),
              ...(a.avatarUrl && { image: a.avatarUrl }),
              ...(sameAs.length && { sameAs }),
            },
          }).replace(/</g, "\\u003c"),
        }}
      />
      <Container>
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Journal", href: "/journal" }, { label: a.name }]} />
        <h1 className="sr-only">{a.name}</h1>
        <div className="mx-auto mt-10 max-w-3xl">
          <AuthorCard author={a} linkName={false} />
        </div>
        <h2 className="mt-16 font-serif text-3xl font-semibold text-dark">Stories by {a.name}</h2>
        <div className="mt-10">
          <Suspense fallback={<JournalGridSkeleton />}>
            <Posts slug={a.slug} searchParams={searchParams} />
          </Suspense>
        </div>
      </Container>
    </section>
  );
}
