import Link from "next/link";
import { NotebookPen } from "lucide-react";
import Pagination from "@/components/ui/Pagination";
import JournalCard from "./JournalCard";
import type { JournalPage } from "@/types/journal";

/** A paged grid of posts, with an empty state. Used by the Journal home, category and author pages. */
export default function JournalGrid({ page, hrefFor, emptyText }: { page: JournalPage; hrefFor: (p: number) => string; emptyText: string }) {
  if (page.data.length === 0) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-dashed border-border px-6 py-14 text-center">
        <NotebookPen className="mx-auto h-8 w-8 text-secondary" aria-hidden="true" />
        <p className="mt-4 font-serif text-xl font-semibold text-dark">{emptyText}</p>
        <Link href="/journal" className="mt-4 inline-block text-sm font-semibold text-primary hover:underline">
          Back to the Journal
        </Link>
      </div>
    );
  }
  return (
    <>
      <ul className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {page.data.map((p) => (
          <li key={p.slug}>
            <JournalCard post={p} />
          </li>
        ))}
      </ul>
      <Pagination page={page.meta.page} totalPages={page.meta.totalPages} hrefFor={hrefFor} />
    </>
  );
}

export function JournalGridSkeleton() {
  return (
    <div aria-hidden="true" className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i}>
          <div className="aspect-[16/10] animate-pulse rounded-2xl bg-border/50" />
          <div className="mt-5 h-3 w-1/3 animate-pulse rounded bg-border/60" />
          <div className="mt-3 h-6 w-4/5 animate-pulse rounded bg-border/60" />
          <div className="mt-3 h-4 w-full animate-pulse rounded bg-border/50" />
        </div>
      ))}
    </div>
  );
}

/** Gold eyebrow + serif title + diamond rule, centred. */
export function JournalHeading({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: string | null }) {
  return (
    <header className="mx-auto max-w-3xl text-center">
      <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-gold">{eyebrow}</p>
      <h1 className="mt-3 font-serif text-4xl font-semibold leading-tight text-dark sm:text-5xl">{title}</h1>
      <span aria-hidden="true" className="mx-auto mt-5 flex w-fit items-center gap-1.5 text-secondary">
        <span className="h-px w-10 bg-current" />
        <span className="h-1.5 w-1.5 rotate-45 border border-current" />
        <span className="h-px w-10 bg-current" />
      </span>
      {intro && <p className="mt-5 text-lg leading-relaxed text-muted">{intro}</p>}
    </header>
  );
}
