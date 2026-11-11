import { Check } from "lucide-react";

const STEPS = ["Bag", "Details", "Review & pay", "Done"] as const;

/**
 * Where the shopper is in checkout: Bag ✓ → Details → Review & pay → Done.
 * `current` is the index of the step in progress (1 = details, 2 = review, 3 = placed).
 */
export default function CheckoutSteps({ current }: { current: 1 | 2 | 3 }) {
  return (
    <nav aria-label="Checkout progress" className="mb-8">
      <ol className="flex items-center">
        {STEPS.map((label, i) => {
          const done = i < current;
          const active = i === current;
          return (
            <li key={label} className={`flex items-center ${i < STEPS.length - 1 ? "flex-1" : ""}`}>
              <span className="flex items-center gap-2" aria-current={active ? "step" : undefined}>
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                    done
                      ? "bg-secondary text-surface"
                      : active
                        ? "border-2 border-primary text-primary"
                        : "border border-border text-muted"
                  }`}
                >
                  {done ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : i + 1}
                </span>
                <span
                  className={`whitespace-nowrap text-xs font-semibold uppercase tracking-[0.14em] ${
                    active ? "text-primary" : done ? "text-dark" : "text-muted"
                  } ${active ? "" : "hidden sm:inline"}`}
                >
                  {label}
                  {done && <span className="sr-only"> (completed)</span>}
                </span>
              </span>
              {i < STEPS.length - 1 && (
                <span aria-hidden="true" className={`mx-3 h-px flex-1 ${done ? "bg-secondary" : "bg-border"}`} />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
