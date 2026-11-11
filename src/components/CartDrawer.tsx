"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { AlertCircle, ArrowRight, Info, Lock, ShoppingBag, Truck, X } from "lucide-react";
import { isBlocked, useCart, type CartItem } from "@/context/CartContext";
import { formatINR } from "@/lib/format";
import QuantityStepper from "@/components/ui/QuantityStepper";
import { FREE_DELIVERY_FROM } from "@/config/constants";
import { productService } from "@/services/productService";
import type { ProductCardItem } from "@/types/product";

const noop = () => () => {};

/** Weaves suggested in the empty bag. */
const POPULAR = [
  { label: "Baluchori", href: "/sarees/baluchori" },
  { label: "Jamdani", href: "/sarees/jamdani" },
  { label: "Tant", href: "/sarees/tant" },
  { label: "Kantha Stitch", href: "/sarees/kantha-stitch" },
];

export default function CartDrawer() {
  const { isOpen, closeCart, items, itemCount, subtotal, removeItem, updateQuantity, changed } = useCart();
  const blockedCount = items.filter(isBlocked).length;
  // false on the server, true in the browser: the drawer is portalled into <body>.
  const mounted = useSyncExternalStore(noop, () => true, () => false);

  // Lock body scroll while the drawer is open.
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Close on Escape.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeCart();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, closeCart]);

  if (!mounted) return null;

  // What the struck-through prices add up to, minus what's paid: shown as "You save".
  const savings = items
    .filter((i) => !isBlocked(i))
    .reduce((n, i) => n + (i.compareAtPrice != null && i.compareAtPrice > i.price ? (i.compareAtPrice - i.price) * i.quantity : 0), 0);

  return createPortal(
    <div className={`fixed inset-0 z-[70] ${isOpen ? "pointer-events-auto" : "pointer-events-none"}`} aria-hidden={!isOpen}>
      {/* Backdrop */}
      <div
        onClick={closeCart}
        className={`absolute inset-0 bg-dark/55 backdrop-blur-[2px] transition-opacity duration-300 ${isOpen ? "opacity-100" : "opacity-0"}`}
      />

      {/* Drawer panel — slides in from the right */}
      <aside
        role="dialog"
        aria-label="Shopping bag"
        aria-modal="true"
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-surface shadow-2xl transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 pb-4 pt-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-secondary">Shreeni</p>
            <h2 className="mt-0.5 flex items-center gap-2 font-serif text-2xl font-semibold text-dark">
              Your Bag
              {itemCount > 0 && (
                <span className="rounded-full bg-background px-2.5 py-0.5 font-sans text-xs font-semibold text-muted">
                  {itemCount} item{itemCount === 1 ? "" : "s"}
                </span>
              )}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close bag"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-dark transition-colors hover:border-dark hover:bg-background"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {items.length === 0 ? (
          <EmptyBag onClose={closeCart} />
        ) : (
          <>
            <DeliveryNote subtotal={subtotal} />

            {changed && (
              <p className="flex items-start gap-2 bg-amber-50 px-5 py-3 text-xs text-amber-900">
                <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                Some prices or stock changed since you added these items. Your bag shows the latest.
              </p>
            )}

            <div className="flex-1 overflow-y-auto">
              <ul className="divide-y divide-border px-5">
                {items.map((item) => (
                  <CartLine
                    key={item.id}
                    item={item}
                    onClose={closeCart}
                    onRemove={() => removeItem(item.id)}
                    onQuantity={(q) => updateQuantity(item.id, q)}
                  />
                ))}
              </ul>
              <AlsoLike slug={items.find((i) => i.slug)?.slug ?? null} exclude={items.map((i) => i.slug)} open={isOpen} onClose={closeCart} />
            </div>

            {/* Footer / checkout */}
            <div className="border-t border-border bg-background/60 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
              <dl className="space-y-1.5 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-muted">Subtotal</dt>
                  <dd className="font-serif text-xl font-semibold text-dark">{formatINR(subtotal)}</dd>
                </div>
                {savings > 0 && (
                  <div className="flex items-center justify-between text-green-700">
                    <dt>You save</dt>
                    <dd className="font-semibold">{formatINR(savings)}</dd>
                  </div>
                )}
              </dl>
              <p className="mt-1.5 text-xs text-muted">
                {blockedCount > 0
                  ? `${blockedCount} unavailable item${blockedCount === 1 ? " is" : "s are"} not included. Remove ${blockedCount === 1 ? "it" : "them"} to check out.`
                  : "Taxes included. Coupons are applied at checkout."}
              </p>
              <Link
                href="/checkout"
                onClick={closeCart}
                className="mt-4 flex h-13 w-full items-center justify-center gap-2 rounded-md bg-primary text-sm font-semibold uppercase tracking-[0.18em] text-surface shadow-sm transition-[background-color,transform] duration-200 hover:bg-dark active:scale-[0.99]"
              >
                <Lock className="h-4 w-4" aria-hidden="true" /> Secure checkout
              </Link>
              <button
                type="button"
                onClick={closeCart}
                className="mt-2 w-full py-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted transition-colors hover:text-primary"
              >
                Continue shopping
              </button>
            </div>
          </>
        )}
      </aside>
    </div>,
    document.body,
  );
}

/** "Free delivery on every order", or a progress bar towards the free-delivery amount. */
function DeliveryNote({ subtotal }: { subtotal: number }) {
  const free = FREE_DELIVERY_FROM <= 0 || subtotal >= FREE_DELIVERY_FROM;
  const pct = FREE_DELIVERY_FROM > 0 ? Math.min(100, (subtotal / FREE_DELIVERY_FROM) * 100) : 100;
  return (
    <div className="mx-5 mb-2 rounded-xl border border-secondary/30 bg-secondary/5 px-4 py-3">
      <p className="flex items-center gap-2 text-sm text-dark">
        <Truck className="h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
        {free ? (
          <span>
            <span className="font-semibold">Free delivery</span>
            {FREE_DELIVERY_FROM <= 0 ? " on every order" : " unlocked for this order"}
          </span>
        ) : (
          <span>
            Add <span className="font-semibold">{formatINR(FREE_DELIVERY_FROM - subtotal)}</span> more for free delivery
          </span>
        )}
      </p>
      {FREE_DELIVERY_FROM > 0 && (
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-border/70" aria-hidden="true">
          <div className="h-full rounded-full bg-secondary transition-[width] duration-500 ease-out" style={{ width: `${pct}%` }} />
        </div>
      )}
    </div>
  );
}

function CartLine({
  item,
  onClose,
  onRemove,
  onQuantity,
}: {
  item: CartItem;
  onClose: () => void;
  onRemove: () => void;
  onQuantity: (q: number) => void;
}) {
  const href = item.slug ? `/products/${item.slug}` : null;
  const onSale = item.compareAtPrice != null && item.compareAtPrice > item.price;
  const photo = (
    <div className="h-28 w-[84px] shrink-0 overflow-hidden rounded-lg bg-background">
      {item.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={item.image} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover/ln:scale-105" />
      )}
    </div>
  );

  return (
    <li className={`group/ln flex gap-4 py-4 ${isBlocked(item) ? "opacity-70" : ""}`}>
      {href ? (
        <Link href={href} onClick={onClose} tabIndex={-1} aria-hidden="true">
          {photo}
        </Link>
      ) : (
        photo
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="line-clamp-2 font-serif text-[15px] font-semibold leading-snug text-dark">
          {href ? (
            <Link href={href} onClick={onClose} className="transition-colors hover:text-primary">
              {item.name}
            </Link>
          ) : (
            item.name
          )}
        </p>
        {item.size ? (
          <p className="mt-0.5 text-xs text-muted">Size: {item.size}</p>
        ) : item.slug ? (
          <Link href={`/products/${item.slug}`} onClick={onClose} className="mt-0.5 text-xs font-semibold text-amber-700 underline underline-offset-2">
            Choose a size
          </Link>
        ) : null}
        <p className="mt-1 flex flex-wrap items-baseline gap-x-2 text-sm">
          <span className="font-semibold text-primary">{formatINR(item.price * item.quantity)}</span>
          {onSale && (
            <span className="text-xs text-muted line-through">
              <span className="sr-only">Original price </span>
              {formatINR(item.compareAtPrice! * item.quantity)}
            </span>
          )}
        </p>
        <LineNote item={item} />

        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
          {!isBlocked(item) ? (
            <QuantityStepper value={item.quantity} onChange={onQuantity} min={1} max={item.maxQuantity} size="sm" />
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${item.name}`}
            className="text-xs font-medium text-muted underline-offset-4 transition-colors hover:text-red-600 hover:underline"
          >
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}

/** Why a line changed or can't be bought. */
function LineNote({ item }: { item: CartItem }) {
  if (!item.issue) {
    return item.maxQuantity !== undefined && item.maxQuantity <= 3 && item.quantity >= item.maxQuantity ? (
      <p className="mt-1 text-xs text-amber-700">Only {item.maxQuantity} left</p>
    ) : null;
  }
  const text =
    item.issue === "QUANTITY_REDUCED"
      ? `Only ${item.maxQuantity} left — quantity updated`
      : item.issue === "OUT_OF_STOCK"
        ? "Out of stock — remove to continue"
        : "No longer available — remove to continue";
  const tone = item.issue === "QUANTITY_REDUCED" ? "text-amber-700" : "text-red-700";
  return (
    <p className={`mt-1 flex items-center gap-1 text-xs font-medium ${tone}`}>
      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {text}
    </p>
  );
}

/** Empty bag: arch-framed bag, a warm line and the popular weaves. */
function EmptyBag({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-8 pb-10 text-center">
      <div className="rounded-t-full border border-secondary/50 p-1.5">
        <div className="flex h-28 w-24 items-center justify-center rounded-t-full bg-background">
          <ShoppingBag className="h-9 w-9 text-secondary" strokeWidth={1.4} aria-hidden="true" />
        </div>
      </div>
      <p className="mt-6 font-serif text-xl font-semibold text-dark">Your bag is empty</p>
      <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">
        Every saree here is handpicked from the looms of Bengal. Find one you&apos;ll treasure.
      </p>
      <Link
        href="/sarees"
        onClick={onClose}
        className="mt-6 inline-flex h-12 items-center justify-center gap-2 rounded-md bg-primary px-7 text-sm font-semibold uppercase tracking-[0.18em] text-surface transition-colors hover:bg-dark"
      >
        Explore sarees <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
      <p className="mt-8 text-[11px] font-semibold uppercase tracking-[0.25em] text-secondary">Popular weaves</p>
      <ul className="mt-3 flex flex-wrap justify-center gap-2">
        {POPULAR.map((w) => (
          <li key={w.href}>
            <Link
              href={w.href}
              onClick={onClose}
              className="inline-flex rounded-full border border-border px-3.5 py-1.5 text-sm text-dark transition-colors hover:border-secondary hover:text-primary"
            >
              {w.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Up to 4 related sarees for the first product in the bag (fetched when the bag opens). */
function AlsoLike({
  slug,
  exclude,
  open,
  onClose,
}: {
  slug: string | null;
  exclude: (string | undefined)[];
  open: boolean;
  onClose: () => void;
}) {
  const [cache, setCache] = useState<Record<string, ProductCardItem[]>>({});
  const list = slug ? cache[slug] : undefined;

  useEffect(() => {
    if (!open || !slug || cache[slug]) return;
    let alive = true;
    productService
      .related(slug, { limit: 6 })
      .then((r) => alive && setCache((c) => ({ ...c, [slug]: r })))
      .catch(() => alive && setCache((c) => ({ ...c, [slug]: [] })));
    return () => {
      alive = false;
    };
  }, [open, slug, cache]);

  const shown = (list ?? []).filter((p) => p.slug && !exclude.includes(p.slug) && p.inStock !== false).slice(0, 4);
  if (shown.length === 0) return null;

  return (
    <section aria-label="You may also like" className="mt-2 border-t border-border px-5 pb-5 pt-5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-secondary">You may also like</p>
      <ul className="no-scrollbar -mx-5 mt-3 flex snap-x gap-3 overflow-x-auto scroll-px-5 px-5">
        {shown.map((p) => (
          <li key={p.id} className="w-[124px] shrink-0 snap-start">
            <Link href={`/products/${p.slug}`} onClick={onClose} className="group/al block">
              <div className="aspect-[3/4] overflow-hidden rounded-lg bg-background">
                {p.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.image} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover/al:scale-105" />
                )}
              </div>
              <p className="mt-2 line-clamp-2 text-xs font-medium leading-snug text-dark group-hover/al:text-primary">{p.name}</p>
              <p className="mt-0.5 text-xs font-semibold text-primary">{formatINR(p.price)}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
