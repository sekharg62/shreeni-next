import { cacheLife, cacheTag } from "next/cache";
import { CACHE_TAGS } from "@/config/constants";
import { getApiErrorStatus } from "@/lib/api";
import { journalService, type JournalListParams } from "@/services/journalService";
import type { JournalAuthor, JournalCategory, JournalFeedItem, JournalPage, JournalPost } from "@/types/journal";

/*
 * Cached Journal data for server components. Admin edits (and scheduled posts going live) show within
 * about a minute. Optional pieces fall back to empty on errors; a missing post/category/author is null (404).
 */

const EMPTY_PAGE = (page = 1, limit = 12): JournalPage => ({ data: [], meta: { page, limit, total: 0, totalPages: 1 } });

export async function getJournalPosts(params: JournalListParams): Promise<JournalPage> {
  "use cache";
  cacheTag(CACHE_TAGS.journal);
  try {
    const page = await journalService.list(params);
    cacheLife("minutes");
    return page;
  } catch (err) {
    console.error("[journal] list failed:", err instanceof Error ? err.message : err);
    cacheLife("seconds");
    return EMPTY_PAGE(params.page, params.limit);
  }
}

/** The post, `{ redirectTo }` for an old slug, or null when it doesn't exist / isn't live. */
export async function getJournalPost(slug: string): Promise<JournalPost | { redirectTo: string } | null> {
  "use cache";
  cacheTag(CACHE_TAGS.journal, CACHE_TAGS.products);
  cacheLife("minutes");
  try {
    return await journalService.post(slug);
  } catch (err) {
    if (getApiErrorStatus(err) === 404) return null;
    throw err;
  }
}

export async function getJournalCategories(): Promise<JournalCategory[]> {
  "use cache";
  cacheTag(CACHE_TAGS.journal);
  try {
    const list = await journalService.categories();
    cacheLife("minutes");
    return list;
  } catch {
    cacheLife("seconds");
    return [];
  }
}

export async function getJournalCategory(slug: string): Promise<JournalCategory | null> {
  "use cache";
  cacheTag(CACHE_TAGS.journal);
  cacheLife("minutes");
  try {
    return await journalService.category(slug);
  } catch (err) {
    if (getApiErrorStatus(err) === 404) return null;
    throw err;
  }
}

export async function getJournalAuthor(slug: string): Promise<JournalAuthor | null> {
  "use cache";
  cacheTag(CACHE_TAGS.journal);
  cacheLife("minutes");
  try {
    return await journalService.author(slug);
  } catch (err) {
    if (getApiErrorStatus(err) === 404) return null;
    throw err;
  }
}

/** Every live post (sitemap, RSS, prerendering); [] if the backend is unreachable. */
export async function getJournalFeed(): Promise<JournalFeedItem[]> {
  "use cache";
  cacheTag(CACHE_TAGS.journal);
  try {
    const list = await journalService.feed();
    cacheLife("minutes");
    return list;
  } catch {
    cacheLife("seconds");
    return [];
  }
}
