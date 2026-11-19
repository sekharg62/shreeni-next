import type { PageMeta } from "./api";
import type { ProductCardDto } from "./product";

/** A post in lists (cards). */
export type JournalCard = {
  slug: string;
  title: string;
  excerpt: string | null;
  coverImageUrl: string | null;
  coverAlt: string | null;
  publishedAt: string;
  updatedAt: string;
  readingMinutes: number;
  isFeatured: boolean;
  category: { name: string; slug: string } | null;
  author: { name: string; slug: string; avatarUrl: string | null } | null;
};

export type JournalPage = { data: JournalCard[]; meta: PageMeta };

export type JournalAuthor = {
  name: string;
  slug: string;
  role: string | null;
  bio: string | null;
  avatarUrl: string | null;
  socialLinks: Partial<Record<"instagram" | "x" | "linkedin" | "website", string>> | null;
};

/** `GET /journal/posts/:slug` — a full article. `html` is server-rendered and sanitised. */
export type JournalPost = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  description: string;
  html: string;
  headings: { id: string; text: string; level: 2 | 3 }[];
  wordCount: number;
  readingMinutes: number;
  coverImageUrl: string | null;
  coverAlt: string | null;
  publishedAt: string;
  updatedAt: string;
  isFeatured: boolean;
  seoTitle: string | null;
  focusKeyword: string | null;
  canonicalUrl: string | null;
  ogImageUrl: string | null;
  noindex: boolean;
  author: JournalAuthor | null;
  category: { name: string; slug: string } | null;
  tags: { name: string; slug: string }[];
  products: ProductCardDto[];
  related: JournalCard[];
};

export type JournalCategory = {
  name: string;
  slug: string;
  description: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  postCount?: number;
};

export type JournalFeedItem = {
  slug: string;
  title: string;
  excerpt: string | null;
  seoDescription: string | null;
  coverImageUrl: string | null;
  publishedAt: string;
  updatedAt: string;
  noindex: boolean;
  author: { name: string } | null;
  category: { name: string } | null;
};
