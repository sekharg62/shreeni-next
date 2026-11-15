import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import { ArrowRight, BadgeCheck, HandHeart, Scale } from "lucide-react";
import Container from "@/components/Container";
import { CACHE_TAGS } from "@/config/constants";
import { siteConfig } from "@/config/siteConfig";
import { homePickService } from "@/services/homePickService";
import { pageMetadata } from "@/lib/seo";

// NOTE: Starter copy. Replace with Shreeni's real story (founder, year, place, people) before launch,
// and swap the catalogue photos for real photos of the looms and weavers when you have them.

export const metadata: Metadata = pageMetadata({
  title: "Our Story",
  description: `How ${siteConfig.name} brings Bengal's handwoven sarees — Baluchori, Jamdani, Tant and more — from the loom to your wardrobe.`,
  path: "/about/story",
});

const VALUES = [
  {
    icon: HandHeart,
    title: "Handwoven",
    body: "Every saree comes off a loom in Bengal, woven thread by thread by weaving families and small workshops.",
  },
  {
    icon: Scale,
    title: "Fairly priced",
    body: "Working close to the craft keeps prices honest for you, and more of what you pay reaches the hands that made it.",
  },
  {
    icon: BadgeCheck,
    title: "Honestly described",
    body: "Fabric, weave, size and care, stated plainly, and photographed as the saree really looks. If it says pure silk, it is.",
  },
];

/** The journey of a saree (not dated company history, so nothing here has to be invented). */
const JOURNEY = [
  { title: "At the loom", body: "A weaver spends days, sometimes weeks, on a single saree: setting the warp, then weaving the body, border and pallu by hand." },
  { title: "Chosen by us", body: "We visit weavers and workshops across Bengal and pick only the pieces we would gift to our own families." },
  { title: "Checked & described", body: "Each saree is checked by hand, measured, photographed as it is and described plainly." },
  { title: "To your door", body: "Folded with care and packed to arrive the way it left the loom, with real people to help if it doesn't." },
];

/** Catalogue photos for the page: the admin's Handpicked sarees (plain product photos). [] if unavailable. */
async function storyPhotos(): Promise<string[]> {
  "use cache";
  cacheTag(CACHE_TAGS.homePicks, CACHE_TAGS.products);
  try {
    const picks = await homePickService.list(8);
    cacheLife("minutes");
    // Unique only: two products can share a photo, and each section should show a different one.
    return [...new Set(picks.map((p) => p.image).filter((u): u is string => Boolean(u)))];
  } catch {
    cacheLife("seconds");
    return [];
  }
}

/** Gold diamond rule used under headings. */
function Rule({ center = false }: { center?: boolean }) {
  return (
    <span aria-hidden="true" className={`mt-4 flex w-fit items-center gap-1.5 text-secondary ${center ? "mx-auto" : ""}`}>
      <span className="h-px w-10 bg-current" />
      <span className="h-1.5 w-1.5 rotate-45 border border-current" />
      <span className="h-px w-10 bg-current" />
    </span>
  );
}

/** A photo in the temple-arch frame used across the site; burgundy panel when there's no photo. */
function ArchPhoto({ src, sizes, className = "" }: { src: string | undefined; sizes: string; className?: string }) {
  return (
    <div className={`rounded-t-full border border-secondary/50 p-2 ${className}`}>
      <div className="relative aspect-[3/4] overflow-hidden rounded-t-full bg-gradient-to-br from-primary to-dark ring-1 ring-secondary/30">
        {src && <Image src={src} alt="" fill sizes={sizes} className="object-cover" />}
      </div>
    </div>
  );
}

/** Line drawing of a handloom: frame, warp threads, the woven cloth and a shuttle. Decorative. */
function LoomIllustration() {
  return (
    <svg viewBox="0 0 320 260" aria-hidden="true" className="w-full max-w-sm text-secondary" fill="none" stroke="currentColor" strokeLinecap="round">
      {/* frame */}
      <path d="M30 240 V40 M290 240 V40 M20 40 H300 M20 240 H300" strokeWidth="2.5" />
      <path d="M40 70 H280 M40 200 H280" strokeWidth="2" />
      {/* warp threads */}
      {Array.from({ length: 23 }, (_, i) => (
        <path key={i} d={`M${50 + i * 10} 70 V200`} strokeWidth="0.8" opacity="0.7" />
      ))}
      {/* woven cloth growing from the bottom, with a border band */}
      <rect x="48" y="150" width="224" height="50" fill="currentColor" opacity="0.18" stroke="none" />
      <path d="M48 160 H272 M48 166 H272" strokeWidth="1.2" />
      {Array.from({ length: 14 }, (_, i) => (
        <path key={`m${i}`} d={`M${56 + i * 16} 182 l6 -8 l6 8 z`} fill="currentColor" stroke="none" opacity="0.55" />
      ))}
      {/* beater bar */}
      <path d="M40 140 H280" strokeWidth="3" />
      {/* shuttle with its thread */}
      <path d="M150 116 Q168 106 186 116 Q168 126 150 116 Z" fill="currentColor" stroke="none" opacity="0.85" />
      <path d="M186 116 C 220 118, 240 132, 262 140" strokeWidth="0.9" strokeDasharray="3 3" />
      {/* lotus at the top of the frame */}
      <path d="M160 18 C166 26 166 34 160 40 C154 34 154 26 160 18 Z" fill="currentColor" stroke="none" />
      <path d="M160 40 C152 38 146 32 145 25 C152 27 157 32 160 40 Z M160 40 C168 38 174 32 175 25 C168 27 163 32 160 40 Z" fill="currentColor" stroke="none" opacity="0.7" />
    </svg>
  );
}

function Eyebrow({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return <p className={`text-[11px] font-semibold uppercase tracking-[0.3em] ${light ? "text-secondary" : "text-secondary"}`}>{children}</p>;
}

export default async function OurStoryPage() {
  const photos = await storyPhotos();
  const [hero, first, second, third] = photos;

  return (
    <>
      {/* ── Hero: large photo, words over a soft burgundy fade ── */}
      <section className="relative isolate overflow-hidden bg-dark text-surface">
        {hero && <Image src={hero} alt="" fill priority sizes="100vw" className="-z-10 object-cover object-[center_25%]" />}
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-dark via-dark/80 to-dark/20" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-dark/70 to-transparent" />
        <Container className="flex min-h-[460px] items-center py-20 sm:min-h-[560px]">
          <div className="max-w-xl">
            <Eyebrow light>Our Story</Eyebrow>
            <h1 className="mt-4 font-serif text-4xl font-semibold leading-tight sm:text-6xl">Woven in Bengal, made to be treasured</h1>
            <Rule />
            <p className="mt-6 text-lg leading-relaxed text-surface/85">
              {siteConfig.name} began with a simple wish: to make the sarees we grew up admiring — the storytelling pallus
              of Baluchori, the airy grace of Jamdani, the everyday comfort of Tant — easy to find, honestly described, and
              fairly priced.
            </p>
          </div>
        </Container>
      </section>

      {/* ── Story, told beside photos ── */}
      <section className="py-20 sm:py-28">
        <Container>
          <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:gap-20">
            <div>
              <Eyebrow>Where it began</Eyebrow>
              <h2 className="mt-3 font-serif text-3xl font-semibold text-dark sm:text-4xl">Beautiful weaves that never travelled</h2>
              <Rule />
              <div className="mt-6 space-y-4 text-[17px] leading-relaxed text-dark/75">
                <p>
                  From {siteConfig.location.city}, we saw how many beautiful weaves never travelled beyond their villages,
                  and how hard it was to know whether a &ldquo;silk&rdquo; or &ldquo;handloom&rdquo; saree bought online
                  was the real thing.
                </p>
                <p>
                  So we went to the source. We spend our time with weavers and small workshops, learning what makes each
                  weave special and choosing only the pieces we would gift to our own families.
                </p>
              </div>
            </div>
            <ArchPhoto src={first} sizes="(max-width: 1024px) 80vw, 420px" className="mx-auto w-full max-w-sm" />
          </div>

          <div className="mx-auto mt-24 grid max-w-6xl items-center gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] lg:gap-20">
            <div className="relative order-last mx-auto w-full max-w-sm lg:order-first">
              <ArchPhoto src={second} sizes="(max-width: 1024px) 80vw, 420px" />
              {third && (
                <div className="absolute -bottom-8 -right-6 hidden w-36 rounded-t-full border border-secondary/50 bg-background p-1.5 shadow-xl sm:block">
                  <div className="relative aspect-[3/4] overflow-hidden rounded-t-full">
                    <Image src={third} alt="" fill sizes="144px" className="object-cover" />
                  </div>
                </div>
              )}
            </div>
            <div>
              <Eyebrow>What we do today</Eyebrow>
              <h2 className="mt-3 font-serif text-3xl font-semibold text-dark sm:text-4xl">Curated, checked, and plainly told</h2>
              <Rule />
              <div className="mt-6 space-y-4 text-[17px] leading-relaxed text-dark/75">
                <p>
                  We curate sarees from across Bengal, describe each one plainly — fabric, weave, size and care — and
                  photograph them as they really look.
                </p>
                <p>
                  Behind every order is a small team that checks each saree by hand before it ships, and stays with you
                  after it arrives.
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ── From loom to you: the journey of a saree ── */}
      <section className="relative overflow-hidden bg-dark py-20 text-surface sm:py-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_15%_40%,rgba(184,134,70,0.16),transparent_70%)]"
        />
        <Container className="relative">
          <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
            <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
              <Eyebrow light>The craft</Eyebrow>
              <h2 className="mt-3 font-serif text-3xl font-semibold sm:text-4xl">From the loom to you</h2>
              <Rule />
              <p className="mt-6 max-w-md leading-relaxed text-surface/75">
                No two handwoven sarees are quite alike. Here is the path each one takes before it reaches your wardrobe.
              </p>
              <div className="mt-10 w-full max-w-xs lg:max-w-sm">
                <LoomIllustration />
              </div>
            </div>

            <ol className="relative space-y-10 border-l border-secondary/30 pl-10">
              {JOURNEY.map((step, i) => (
                <li key={step.title} className="relative">
                  <span className="absolute -left-[3.15rem] top-0 flex h-9 w-9 items-center justify-center rounded-full border border-secondary bg-dark font-serif text-base text-secondary">
                    {i + 1}
                  </span>
                  <h3 className="font-serif text-xl font-semibold">{step.title}</h3>
                  <p className="mt-2 max-w-lg leading-relaxed text-surface/75">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>

      {/* ── Values ── */}
      <section className="py-20 sm:py-28">
        <Container>
          <div className="text-center">
            <Eyebrow>What we stand for</Eyebrow>
            <h2 className="mt-3 font-serif text-3xl font-semibold text-dark sm:text-4xl">Three promises in every saree</h2>
            <Rule center />
          </div>
          <ul className="mx-auto mt-14 grid max-w-5xl gap-6 md:grid-cols-3">
            {VALUES.map(({ icon: Icon, title, body }) => (
              <li
                key={title}
                className="group flex flex-col items-center rounded-t-[999px] border border-border bg-surface px-7 pb-9 pt-14 text-center transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-secondary/60 hover:shadow-[0_24px_48px_-28px_rgba(50,21,27,0.5)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-full border border-secondary/60 text-secondary transition-colors duration-300 group-hover:bg-secondary group-hover:text-surface">
                  <Icon className="h-7 w-7" strokeWidth={1.5} aria-hidden="true" />
                </span>
                <h3 className="mt-6 font-serif text-2xl font-semibold text-dark">{title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{body}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* ── Quote ── */}
      <section className="bg-surface py-20 sm:py-24">
        <Container>
          <figure className="mx-auto max-w-3xl text-center">
            <span aria-hidden="true" className="font-serif text-7xl leading-none text-secondary/60">
              &ldquo;
            </span>
            <blockquote className="-mt-4 font-serif text-2xl italic leading-relaxed text-dark sm:text-3xl">
              A saree is never just six yards of fabric. It carries a weaver&apos;s patience, a region&apos;s history, and
              the memories of everyone who wears it.
            </blockquote>
            <Rule center />
            <figcaption className="mt-4 text-xs font-semibold uppercase tracking-[0.25em] text-secondary">
              The {siteConfig.name} team
            </figcaption>
          </figure>
        </Container>
      </section>

      {/* ── CTA ── */}
      <section className="py-16 sm:py-20">
        <Container>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-dark px-6 py-14 text-center text-surface sm:px-12">
            <div aria-hidden="true" className="pointer-events-none absolute inset-4 rounded-2xl border border-secondary/40" />
            <h2 className="font-serif text-3xl font-semibold sm:text-4xl">See the craft up close</h2>
            <p className="mx-auto mt-3 max-w-lg text-surface/80">Discover the weaves we love and how they&apos;re made.</p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/about/craftsmanship"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-surface/60 px-7 text-sm font-semibold uppercase tracking-[0.18em] transition-colors hover:bg-surface hover:text-primary"
              >
                Our craftsmanship
              </Link>
              <Link
                href="/sarees"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-surface px-7 text-sm font-semibold uppercase tracking-[0.18em] text-primary transition-colors hover:bg-background"
              >
                Shop the weaves <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
