import Image from "next/image";
import Link from "next/link";
import type { JournalCard as Card } from "@/types/journal";

const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
export const formatJournalDate = (iso: string) => dateFmt.format(new Date(iso));

/** A post in the Journal grids. `large` is the featured post at the top of the Journal. */
export default function JournalCard({ post, large = false, priority = false }: { post: Card; large?: boolean; priority?: boolean }) {
  const href = `/journal/${post.slug}`;
  return (
    <article className={`group relative ${large ? "grid items-center gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-12" : "flex h-full flex-col"}`}>
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className={`relative block overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-dark ${large ? "aspect-[16/10]" : "aspect-[16/10]"}`}
      >
        {post.coverImageUrl && (
          <Image
            src={post.coverImageUrl}
            alt={post.coverAlt ?? ""}
            fill
            priority={priority}
            sizes={large ? "(max-width: 1024px) 100vw, 760px" : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 420px"}
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
          />
        )}
      </Link>
      <div className={large ? "" : "flex flex-1 flex-col pt-5"}>
        <p className="flex flex-wrap items-center gap-x-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
          {post.category && <span>{post.category.name}</span>}
          {post.category && <span aria-hidden="true">◆</span>}
          <span className="text-muted">{post.readingMinutes} min read</span>
        </p>
        <h3 className={`mt-2 font-serif font-semibold leading-snug text-dark ${large ? "text-3xl sm:text-4xl" : "line-clamp-2 text-xl"}`}>
          {/* Whole card is clickable through this link's ::after. */}
          <Link href={href} className="transition-colors after:absolute after:inset-0 hover:text-primary focus-visible:outline-none focus-visible:underline">
            {post.title}
          </Link>
        </h3>
        {post.excerpt && (
          <p className={`mt-3 leading-relaxed text-dark/70 ${large ? "text-lg" : "line-clamp-3 text-[15px]"}`}>{post.excerpt}</p>
        )}
        <p className={`flex items-center gap-2 text-sm text-muted ${large ? "mt-6" : "mt-auto pt-4"}`}>
          {post.author?.avatarUrl && (
            <Image src={post.author.avatarUrl} alt="" width={28} height={28} className="h-7 w-7 rounded-full object-cover" />
          )}
          {post.author && <span className="font-medium text-dark">{post.author.name}</span>}
          {post.author && <span aria-hidden="true">·</span>}
          <time dateTime={post.publishedAt}>{formatJournalDate(post.publishedAt)}</time>
        </p>
      </div>
    </article>
  );
}
