import type { Metadata } from "next";
import { Suspense } from "react";
import { Lock } from "lucide-react";
import Container from "@/components/Container";
import CheckoutView from "@/components/checkout/CheckoutView";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <section className="py-10 sm:py-14">
      <Container>
        <header className="mb-8">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.25em] text-secondary">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" /> Secure checkout
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-dark sm:text-4xl">Checkout</h1>
        </header>
        {/* Cart, sign-in state and saved addresses all live in the browser. */}
        <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-surface" />}>
          <CheckoutView />
        </Suspense>
      </Container>
    </section>
  );
}
