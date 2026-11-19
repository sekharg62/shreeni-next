import type { JournalPost } from "@/types/journal";

/** "In this article": links to the post's H2/H3 sections. Nothing for posts with fewer than 2 sections. */
export default function TableOfContents({ headings, compact = false }: { headings: JournalPost["headings"]; compact?: boolean }) {
  if (headings.length < 2) return null;
  const list = (
    <ol className="space-y-2 border-l border-border text-sm">
      {headings.map((h) => (
        <li key={h.id} className={h.level === 3 ? "pl-7" : "pl-4"}>
          <a href={`#${h.id}`} className="-ml-px block border-l border-transparent leading-snug text-muted transition-colors hover:border-primary hover:text-primary">
            <span className="-ml-[17px] pl-4">{h.text}</span>
          </a>
        </li>
      ))}
    </ol>
  );
  if (compact) {
    return (
      <details className="group rounded-xl border border-border bg-surface p-4">
        <summary className="cursor-pointer list-none text-[11px] font-semibold uppercase tracking-[0.25em] text-gold [&::-webkit-details-marker]:hidden">
          In this article <span className="ml-1 inline-block transition-transform group-open:rotate-180">▾</span>
        </summary>
        <div className="mt-4">{list}</div>
      </details>
    );
  }
  return (
    <nav aria-label="In this article">
      <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.25em] text-gold">In this article</p>
      {list}
    </nav>
  );
}
