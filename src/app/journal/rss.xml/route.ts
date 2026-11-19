import { getJournalFeed } from "@/lib/data/journal";
import { siteConfig } from "@/config/siteConfig";
import { absoluteUrl } from "@/lib/seo";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

/** /journal/rss.xml — RSS 2.0 feed of the latest 30 live posts. */
export async function GET() {
  const posts = (await getJournalFeed()).filter((p) => !p.noindex).slice(0, 30);
  const items = posts
    .map((p) => {
      const url = absoluteUrl(`/journal/${p.slug}`);
      const desc = p.seoDescription ?? p.excerpt ?? "";
      return `    <item>
      <title>${esc(p.title)}</title>
      <link>${esc(url)}</link>
      <guid isPermaLink="true">${esc(url)}</guid>
      <pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate>${desc ? `\n      <description>${esc(desc)}</description>` : ""}${p.author ? `\n      <dc:creator>${esc(p.author.name)}</dc:creator>` : ""}${p.category ? `\n      <category>${esc(p.category.name)}</category>` : ""}${p.coverImageUrl ? `\n      <enclosure url="${esc(p.coverImageUrl)}" type="image/webp" length="0" />` : ""}
    </item>`;
    })
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${esc(`The ${siteConfig.name} Journal`)}</title>
    <link>${esc(absoluteUrl("/journal"))}</link>
    <atom:link href="${esc(absoluteUrl("/journal/rss.xml"))}" rel="self" type="application/rss+xml" />
    <description>Weave guides, saree care and stories from the looms of Bengal.</description>
    <language>en-in</language>${posts[0] ? `\n    <lastBuildDate>${new Date(posts[0].updatedAt).toUTCString()}</lastBuildDate>` : ""}
${items}
  </channel>
</rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=600, s-maxage=600" } });
}
