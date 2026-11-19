/**
 * The article HTML from the backend (already sanitised there: known tags/attributes only, every text escaped).
 * Styled here with Tailwind child selectors, so it doesn't depend on a global stylesheet.
 */
export default function ArticleBody({ html }: { html: string }) {
  return (
    <div
      className={[
        "text-[17px] leading-[1.85] text-dark/85",
        "[&>*+*]:mt-6",
        "[&_h2]:mt-14 [&_h2]:scroll-mt-28 [&_h2]:font-serif [&_h2]:text-[1.9rem] [&_h2]:font-semibold [&_h2]:leading-snug [&_h2]:text-dark",
        "[&_h3]:mt-10 [&_h3]:scroll-mt-28 [&_h3]:font-serif [&_h3]:text-[1.4rem] [&_h3]:font-semibold [&_h3]:leading-snug [&_h3]:text-dark",
        "[&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_a]:decoration-secondary/60 [&_a]:decoration-2 [&_a]:underline-offset-4 hover:[&_a]:decoration-primary",
        "[&_strong]:font-semibold [&_strong]:text-dark",
        "[&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:mt-2 [&_li]:pl-1 [&_li::marker]:text-secondary",
        "[&_blockquote]:border-l-2 [&_blockquote]:border-secondary [&_blockquote]:pl-6 [&_blockquote]:font-serif [&_blockquote]:text-[1.35rem] [&_blockquote]:italic [&_blockquote]:leading-relaxed [&_blockquote]:text-dark",
        "[&_hr]:my-12 [&_hr]:border-0 [&_hr]:border-t [&_hr]:border-border",
        "[&_figure]:my-10 [&_img]:h-auto [&_img]:w-full [&_img]:rounded-2xl [&_figcaption]:mt-3 [&_figcaption]:text-center [&_figcaption]:text-sm [&_figcaption]:italic [&_figcaption]:text-muted",
        "[&_code]:rounded [&_code]:bg-background [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-[0.9em]",
        "[&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-dark [&_pre]:p-5 [&_pre]:text-surface [&_pre_code]:bg-transparent",
        "[&_.table-wrap]:overflow-x-auto [&_table]:w-full [&_table]:border-collapse [&_table]:text-[15px]",
        "[&_th]:border-b-2 [&_th]:border-secondary/50 [&_th]:bg-background [&_th]:px-4 [&_th]:py-3 [&_th]:text-left [&_th]:font-semibold [&_th]:text-dark",
        "[&_td]:border-b [&_td]:border-border [&_td]:px-4 [&_td]:py-3 [&_td]:align-top [&_th_p]:m-0 [&_td_p]:m-0",
      ].join(" ")}
      // Safe: built and sanitised on the server from the editor's document (no raw HTML is ever stored).
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
