import { apiClient } from "@/lib/api";
import { ENDPOINTS } from "@/lib/api/endpoints";
import type { JournalAuthor, JournalCategory, JournalFeedItem, JournalPage, JournalPost } from "@/types/journal";

export type JournalListParams = { page?: number; limit?: number; category?: string; tag?: string; author?: string; featured?: boolean };

/** The Journal (blog). Public, no token. */
export const journalService = {
  async list(params: JournalListParams = {}): Promise<JournalPage> {
    const { data } = await apiClient.get<JournalPage>(ENDPOINTS.journal.posts, { params });
    return data;
  },
  /** A live post, or { redirectTo } when the slug was renamed. 404 → throws. */
  async post(slug: string): Promise<JournalPost | { redirectTo: string }> {
    const { data } = await apiClient.get<JournalPost | { redirectTo: string }>(ENDPOINTS.journal.post(slug));
    return data;
  },
  async categories(): Promise<JournalCategory[]> {
    const { data } = await apiClient.get<JournalCategory[]>(ENDPOINTS.journal.categories);
    return Array.isArray(data) ? data : [];
  },
  async category(slug: string): Promise<JournalCategory> {
    const { data } = await apiClient.get<JournalCategory>(ENDPOINTS.journal.category(slug));
    return data;
  },
  async author(slug: string): Promise<JournalAuthor> {
    const { data } = await apiClient.get<JournalAuthor>(ENDPOINTS.journal.author(slug));
    return data;
  },
  async feed(): Promise<JournalFeedItem[]> {
    const { data } = await apiClient.get<JournalFeedItem[]>(ENDPOINTS.journal.feed);
    return Array.isArray(data) ? data : [];
  },
};
