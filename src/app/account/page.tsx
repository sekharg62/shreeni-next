import type { Metadata } from "next";
import { Suspense } from "react";
import Container from "@/components/Container";
import AccountView from "@/components/auth/AccountView";
import { cacheLife, cacheTag } from "next/cache";
import { CACHE_TAGS } from "@/config/constants";
import { homePickService } from "@/services/homePickService";

export const metadata: Metadata = {
  title: "My Account",
  description: "Sign in or create your Shreeni account to review sarees, shop faster and track orders.",
  // Personal page: keep it out of search results.
  robots: { index: false, follow: true },
};

/**
 * A saree for the sign-in screen: the photo of the first "Handpicked for You" product, so the
 * admin chooses it (Marketing › Homepage picks). Plain product photos, unlike category posters,
 * have no text printed on them. null → the burgundy jaal panel.
 */
async function showcaseImage(): Promise<string | null> {
  "use cache";
  cacheTag(CACHE_TAGS.homePicks, CACHE_TAGS.products);
  try {
    const picks = await homePickService.list(4);
    cacheLife("minutes");
    return picks.find((p) => p.image)?.image ?? null;
  } catch {
    cacheLife("seconds");
    return null;
  }
}

export default async function AccountPage() {
  const image = await showcaseImage();
  return (
    <section className="py-10 sm:py-16">
      <Container>
        {/* AccountView reads ?next= / ?mode=, so it renders in the browser. */}
        <Suspense fallback={<div className="mx-auto h-[560px] w-full max-w-5xl animate-pulse rounded-3xl bg-background" />}>
          <AccountView showcaseImage={image} />
        </Suspense>
      </Container>
    </section>
  );
}
