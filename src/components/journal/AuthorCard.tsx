import Image from "next/image";
import Link from "next/link";
import type { JournalAuthor } from "@/types/journal";

const SOCIAL_LABEL: Record<string, string> = { instagram: "Instagram", x: "X", linkedin: "LinkedIn", website: "Website" };

/** "About the author" box under a post (and the header of the author page). */
export default function AuthorCard({ author, linkName = true }: { author: JournalAuthor; linkName?: boolean }) {
  const socials = Object.entries(author.socialLinks ?? {}).filter(([, url]) => typeof url === "string" && /^https?:\/\//.test(url));
  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-6 sm:flex-row sm:items-start">
      <span className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-secondary/50 bg-background font-serif text-3xl text-primary">
        {author.avatarUrl ? <Image src={author.avatarUrl} alt="" fill sizes="80px" className="object-cover" /> : author.name.charAt(0)}
      </span>
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-gold">Written by</p>
        <p className="mt-1 font-serif text-xl font-semibold text-dark">
          {linkName ? (
            <Link href={`/journal/author/${author.slug}`} rel="author" className="hover:text-primary">
              {author.name}
            </Link>
          ) : (
            author.name
          )}
        </p>
        {author.role && <p className="text-sm text-muted">{author.role}</p>}
        {author.bio && <p className="mt-3 leading-relaxed text-dark/75">{author.bio}</p>}
        {socials.length > 0 && (
          <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {socials.map(([key, url]) => (
              <a key={key} href={url} target="_blank" rel="noopener noreferrer me" className="font-medium text-primary hover:underline">
                {SOCIAL_LABEL[key] ?? key}
              </a>
            ))}
          </p>
        )}
      </div>
    </div>
  );
}
