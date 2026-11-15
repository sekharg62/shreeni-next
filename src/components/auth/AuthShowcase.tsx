import Image from "next/image";
import { Check } from "lucide-react";
import type { AuthMode } from "./AuthForm";

/** What an account actually gives you (all live features). */
const BENEFITS = [
  "Saved addresses for faster checkout",
  "Track every order in one place",
  "Your wishlist on every device",
  "Review the sarees you love",
];

/** Gold jaal lattice, used when there's no photo. */
function Jaal() {
  return (
    <svg aria-hidden="true" className="absolute inset-0 h-full w-full text-secondary opacity-25">
      <defs>
        <pattern id="auth-jaal" width="64" height="88" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="0.9">
            <path d="M0 0 C0 22 32 22 32 44 C32 66 64 66 64 88" />
            <path d="M64 0 C64 22 32 22 32 44 C32 66 0 66 0 88" />
          </g>
          <circle cx="32" cy="44" r="2" fill="currentColor" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#auth-jaal)" />
    </svg>
  );
}

/**
 * The photo side of the sign-in / sign-up screen: a saree from the catalogue (or a burgundy
 * jaal panel without one), a thin gold inner frame, and words that change with the mode.
 * `compact` is the slim banner shown above the form on phones.
 */
export default function AuthShowcase({ mode, image, compact = false }: { mode: AuthMode; image: string | null; compact?: boolean }) {
  const signup = mode === "signup";
  const title = signup ? "Join the Shreeni family" : "Welcome back to Shreeni";
  const line = signup
    ? "Handwoven sarees from the looms of Bengal, and an account that makes them easier to keep close."
    : "Your bag, wishlist and orders are waiting, just as you left them.";

  return (
    <div className={`relative isolate overflow-hidden bg-gradient-to-br from-primary to-dark text-surface ${compact ? "h-40" : "h-full min-h-[560px]"}`}>
      {image ? (
        <Image
          src={image}
          alt=""
          fill
          priority
          sizes={compact ? "100vw" : "(max-width: 1024px) 100vw, 560px"}
          className="-z-10 object-cover object-top"
        />
      ) : (
        <Jaal />
      )}
      {/* Shade so the words always read over the photo. */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 -z-10 ${compact ? "bg-gradient-to-t from-dark/90 via-dark/50 to-dark/10" : "bg-gradient-to-t from-dark/95 via-dark/45 to-dark/5"}`}
      />
      {/* Thin gold inner frame, like the category cards. */}
      {!compact && <div aria-hidden="true" className="pointer-events-none absolute inset-4 rounded-2xl border border-secondary/50" />}

      <div className={`flex h-full flex-col justify-end ${compact ? "p-5" : "p-10"}`}>
        <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-secondary">Shreeni</p>
        <h2 className={`mt-2 font-serif font-semibold leading-tight ${compact ? "text-2xl" : "text-4xl"}`}>{title}</h2>
        {!compact && (
          <>
            <span aria-hidden="true" className="mt-4 flex w-fit items-center gap-1.5 text-secondary">
              <span className="h-px w-10 bg-current" />
              <span className="h-1.5 w-1.5 rotate-45 border border-current" />
              <span className="h-px w-10 bg-current" />
            </span>
            <p className="mt-4 max-w-sm font-serif text-lg italic leading-relaxed text-surface/85">{line}</p>
            {signup && (
              <ul className="mt-6 space-y-2.5 text-sm text-surface/90">
                {BENEFITS.map((b) => (
                  <li key={b} className="flex items-center gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-secondary/70 text-secondary">
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                    {b}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  );
}
