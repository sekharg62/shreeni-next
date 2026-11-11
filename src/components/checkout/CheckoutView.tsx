"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Mail, MapPin, Phone, ShoppingBag, Sparkles, User } from "lucide-react";
import AddressBook from "@/components/address/AddressBook";
import AddressFields, { focusFirstAddressError } from "@/components/address/AddressFields";
import Input from "@/components/ui/Input";
import IndiaPhonePrefix from "@/components/ui/IndiaPhonePrefix";
import CheckoutSteps from "./CheckoutSteps";
import OrderSummary, { needsSize } from "./OrderSummary";
import PlaceOrderPanel from "./PlaceOrderPanel";
import { useCheckoutQuote } from "./useCheckoutQuote";
import { useAuth } from "@/context/AuthContext";
import { isBlocked, useCart, type CartItem } from "@/context/CartContext";
import { trackEcommerce } from "@/lib/analytics";
import { useToast } from "@/context/ToastContext";
import { getApiErrorMessage, getApiErrorStatus } from "@/lib/api";
import { addressLines, emptyAddress, formatPhone, validateAddress, type AddressErrors } from "@/lib/address";
import { saveLastOrder } from "@/lib/lastOrder";
import { orderService } from "@/services/orderService";
import type { Address, AddressInput } from "@/types/address";
import type { PaymentOption } from "@/types/order";

/** Guest details survive a reload (this tab only). */
const GUEST_KEY = "shreeni_checkout_guest";
/** Older builds saved the confirmed delivery choice here; cleared after an order. */
const DRAFT_KEY = "shreeni_checkout";

type GuestDraft = { email: string; phone: string; address: AddressInput };
type ContactErrors = { email?: string; phone?: string };
type Delivery = { name: string; phone: string; lines: string[] };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Lines that can be bought now, as analytics items. */
const buyable = (items: CartItem[]) =>
  items
    .filter((i) => !isBlocked(i))
    .map((i) => ({ productId: i.productId, name: i.name, price: i.price, quantity: i.quantity, size: i.size, category: i.category }));

function readGuest(): GuestDraft {
  try {
    const raw = window.sessionStorage.getItem(GUEST_KEY);
    if (raw) return JSON.parse(raw) as GuestDraft;
  } catch {
    /* ignore */
  }
  return { email: "", phone: "", address: { ...emptyAddress(), label: "OTHER" } };
}

function Section({ step, title, done, children }: { step: number; title: string; done?: boolean; children: React.ReactNode }) {
  return (
    <section aria-labelledby={`step-${step}`} className="rounded-2xl border border-border bg-surface p-5 shadow-[0_12px_32px_-24px_rgba(50,21,27,0.4)] sm:p-7">
      <h2 id={`step-${step}`} className="mb-6 flex items-center gap-3 font-serif text-xl font-semibold text-dark">
        <span
          aria-hidden="true"
          className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${
            done ? "bg-secondary text-surface" : "border-2 border-secondary text-secondary"
          }`}
        >
          {done ? <CheckCircle2 className="h-4 w-4" /> : step}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

export default function CheckoutView() {
  const { user, status, signOut } = useAuth();
  const { items, ready, subtotal, itemCount, changed, refresh, clearCart } = useCart();
  const toast = useToast();
  const router = useRouter();

  const [guest, setGuest] = useState<GuestDraft | null>(null);
  const [contactErrors, setContactErrors] = useState<ContactErrors>({});
  const [addressErrors, setAddressErrors] = useState<AddressErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [selected, setSelected] = useState<Address | null>(null);
  const [review, setReview] = useState<Delivery | null>(null);
  const [selectError, setSelectError] = useState(false);
  const guestRef = useRef<HTMLDivElement>(null);
  const reviewRef = useRef<HTMLDivElement>(null);
  const [payment, setPayment] = useState<PaymentOption>("TEST");
  const [placing, setPlacing] = useState(false);
  /** Set once the order exists, so the emptied cart doesn't flash "Your cart is empty" before the redirect. */
  const [placedNumber, setPlacedNumber] = useState<string | null>(null);
  /** One key per checkout: retries and double clicks can't create a second order. */
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const { quote, loading: quoteLoading, coupon, couponError, applyCoupon, removeCoupon } = useCheckoutQuote(items, ready && !placedNumber);

  // Re-check prices and stock when checkout opens.
  useEffect(() => {
    refresh();
  }, [refresh]);

  // Load the guest draft once (browser only).
  useEffect(() => {
    void Promise.resolve().then(() => setGuest(readGuest()));
  }, []);

  // Save the guest draft as they type.
  useEffect(() => {
    if (!guest) return;
    try {
      window.sessionStorage.setItem(GUEST_KEY, JSON.stringify(guest));
    } catch {
      /* ignore */
    }
  }, [guest]);

  useEffect(() => {
    if (review) reviewRef.current?.focus();
  }, [review]);

  // Checkout funnel: "begin_checkout" once the cart is loaded ("add_shipping_info" is sent when the address is confirmed).
  const began = useRef(false);
  useEffect(() => {
    if (!ready || began.current || items.length === 0) return;
    began.current = true;
    trackEcommerce("begin_checkout", buyable(items));
  }, [ready, items]);

  // Items without a size, or that sold out / went off sale, must be fixed first.
  const blocked = items.filter((i) => needsSize(i) || isBlocked(i));

  if (placedNumber) {
    return (
      <>
        <CheckoutSteps current={3} />
        <div role="status" className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-2xl border border-border bg-surface p-10 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden="true" />
          <p className="font-medium text-dark">Order placed! Taking you to your confirmation…</p>
        </div>
      </>
    );
  }

  /* ───── loading / empty ───── */
  if (!ready || status === "loading" || !guest) {
    return (
      <div aria-busy="true" aria-label="Loading checkout" className="grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="space-y-4">
          {[0, 1].map((i) => (
            <div key={i} className="h-48 animate-pulse rounded-lg bg-surface" />
          ))}
        </div>
        <div className="hidden h-80 animate-pulse rounded-lg bg-surface lg:block" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center rounded-2xl border border-border bg-surface px-8 py-12 text-center">
        <div className="rounded-t-full border border-secondary/50 p-1.5">
          <div className="flex h-24 w-20 items-center justify-center rounded-t-full bg-background">
            <ShoppingBag className="h-8 w-8 text-secondary" strokeWidth={1.4} aria-hidden="true" />
          </div>
        </div>
        <h2 className="mt-6 font-serif text-2xl font-semibold text-dark">Your bag is empty</h2>
        <p className="mt-2 text-sm text-muted">Add a saree you love, then come back to check out.</p>
        <Link
          href="/sarees"
          className="mt-6 inline-flex h-12 items-center rounded-md bg-primary px-7 text-sm font-semibold uppercase tracking-[0.18em] text-surface transition-colors hover:bg-dark"
        >
          Explore sarees
        </Link>
      </div>
    );
  }

  const signedIn = status === "signed-in" && !!user;
  const setG = (patch: Partial<GuestDraft>) => {
    const next = { ...guest, ...patch };
    setGuest(next);
    if (submitted) {
      setContactErrors(validateContact(next));
      setAddressErrors(validateAddress(next.address));
    }
  };

  function validateContact(g: GuestDraft): ContactErrors {
    const e: ContactErrors = {};
    if (!EMAIL.test(g.email.trim())) e.email = "Enter a valid email for your order updates";
    if (!/^[6-9]\d{9}$/.test(g.phone)) e.phone = "Enter a valid 10-digit mobile number";
    return e;
  }

  const continueToReview = () => {
    if (blocked.length) {
      toast.error("Some items in your cart can't be ordered. Remove or update them to continue.");
      return;
    }
    let delivery: Delivery;
    if (signedIn) {
      if (!selected) {
        setSelectError(true);
        return;
      }
      delivery = { name: selected.receiverName, phone: selected.receiverPhone, lines: addressLines(selected) };
      saveDraft({ type: "customer", addressId: selected.id });
    } else {
      setSubmitted(true);
      const ce = validateContact(guest);
      const ae = validateAddress(guest.address);
      setContactErrors(ce);
      setAddressErrors(ae);
      if (ce.email) return guestRef.current?.querySelector<HTMLElement>("#co-email")?.focus();
      if (ce.phone) return guestRef.current?.querySelector<HTMLElement>("#co-phone")?.focus();
      if (Object.keys(ae).length) return focusFirstAddressError(document.getElementById("guest-address"), ae, "guest");
      delivery = { name: guest.address.receiverName, phone: guest.address.receiverPhone, lines: addressLines(guest.address as Address) };
      saveDraft({ type: "guest", email: guest.email.trim(), phone: guest.phone, address: guest.address });
    }
    setReview(delivery);
    trackEcommerce("add_shipping_info", buyable(items));
  };

  /** Place the order with the details confirmed on the review step. */
  async function placeOrder() {
    if (placing || !quote) return;
    const lines = items.filter((i) => i.variantId && !isBlocked(i)).map((i) => ({ variantId: i.variantId!, quantity: i.quantity }));
    const contact = signedIn
      ? { addressId: selected?.id }
      : {
          guest: {
            email: guest!.email.trim(),
            phone: guest!.phone,
            address: guest!.address,
          },
        };
    setPlacing(true);
    trackEcommerce("add_payment_info", buyable(items), { payment_type: payment, ...(coupon && { coupon }) });
    try {
      const order = await orderService.place({ items: lines, couponCode: coupon ?? undefined, paymentMethod: payment, idempotencyKey, ...contact });
      saveLastOrder(order);
      setPlacedNumber(order.orderNumber);
      try {
        window.sessionStorage.removeItem(DRAFT_KEY);
        window.sessionStorage.removeItem(GUEST_KEY);
      } catch {
        /* ignore */
      }
      clearCart();
      router.replace(`/checkout/success/${order.orderNumber}`);
    } catch (err) {
      const status = getApiErrorStatus(err);
      const message = getApiErrorMessage(err, "We couldn't place your order. Please try again.");
      toast.error(message);
      if (status === 409) {
        // Stock or prices changed: reload the cart so the summary shows what can be bought now.
        refresh();
      } else if (status === 400 && coupon && /coupon/i.test(message)) {
        removeCoupon();
      }
      setPlacing(false);
    }
  }

  function saveDraft(data: object) {
    try {
      window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ ...data, savedAt: Date.now() }));
    } catch {
      /* ignore */
    }
  }

  /* ───── review ───── */
  if (review) {
    return (
      <>
      <CheckoutSteps current={2} />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start">
        <div className="space-y-5">
          <OrderSummary variant="bar" items={items} subtotal={subtotal} count={itemCount} quote={quote} />
          <div
            ref={reviewRef}
            tabIndex={-1}
            className="rounded-2xl border border-border bg-surface p-5 shadow-[0_12px_32px_-24px_rgba(50,21,27,0.4)] outline-none sm:p-7"
          >
            <h2 className="font-serif text-xl font-semibold text-dark">Review your details</h2>
            <dl className="mt-5 grid gap-5 text-sm sm:grid-cols-2">
              <div>
                <dt className="mb-1 font-semibold text-dark">Contact</dt>
                <dd className="text-dark/80">
                  {signedIn ? user.email : guest.email}
                  <br />
                  {formatPhone(signedIn ? user.phone : `+91${guest.phone}`)}
                </dd>
              </div>
              <div>
                <dt className="mb-1 flex items-center justify-between font-semibold text-dark">Deliver to</dt>
                <dd className="text-dark/80">
                  <span className="font-medium text-dark">{review.name}</span>
                  {review.lines.map((l) => (
                    <span key={l} className="block">
                      {l}
                    </span>
                  ))}
                  <span className="block text-muted">Mobile: {formatPhone(review.phone.startsWith("+") ? review.phone : `+91${review.phone}`)}</span>
                </dd>
              </div>
            </dl>
            <button type="button" onClick={() => setReview(null)} className="mt-5 text-sm font-semibold text-primary hover:text-secondary">
              Change details
            </button>
          </div>

          <PlaceOrderPanel
            quote={quote}
            quoteLoading={quoteLoading}
            coupon={coupon}
            couponError={couponError}
            onApplyCoupon={applyCoupon}
            onRemoveCoupon={removeCoupon}
            payment={payment}
            onPaymentChange={setPayment}
            placing={placing}
            disabled={blocked.length > 0}
            onPlace={() => void placeOrder()}
          />
          {!signedIn && (
            <p className="text-center text-sm text-muted">
              <Link href="/account?mode=signup&next=/checkout" className="font-semibold text-primary hover:text-secondary">
                Create an account
              </Link>{" "}
              to save this address — next time checkout is just one tap.
            </p>
          )}
        </div>
        <OrderSummary variant="sidebar" items={items} subtotal={subtotal} count={itemCount} quote={quote} />
      </div>
      </>
    );
  }

  /* ───── form ───── */
  return (
    <>
    <CheckoutSteps current={1} />
    <div className="grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start">
      <div className="space-y-5">
        <OrderSummary variant="bar" items={items} subtotal={subtotal} count={itemCount} quote={quote} />

        {blocked.length > 0 && (
          <p role="alert" className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            {blocked.length === 1 ? "1 item is" : `${blocked.length} items are`} out of stock or unavailable. Remove{" "}
            {blocked.length === 1 ? "it" : "them"} from your cart to continue — see the order summary.
          </p>
        )}
        {changed && blocked.length === 0 && (
          <p role="status" className="rounded-lg border border-sky-200 bg-sky-50 p-4 text-sm text-sky-900">
            Some prices or stock changed since you added these items. Your order summary shows the latest.
          </p>
        )}

        {/* 1 · Contact */}
        <Section step={1} title="Contact" done={signedIn}>
          {signedIn ? (
            <div className="space-y-2 text-sm">
              <p className="flex items-center gap-2 text-dark">
                <User className="h-4 w-4 text-muted" aria-hidden="true" />
                {[user.firstName, user.lastName].filter(Boolean).join(" ")}
              </p>
              {user.email && (
                <p className="flex items-center gap-2 text-dark">
                  <Mail className="h-4 w-4 text-muted" aria-hidden="true" />
                  {user.email}
                </p>
              )}
              <p className="flex items-center gap-2 text-dark">
                <Phone className="h-4 w-4 text-muted" aria-hidden="true" />
                {formatPhone(user.phone)}
              </p>
              <p className="pt-1 text-muted">
                Not you?{" "}
                <button
                  type="button"
                  onClick={() => {
                    signOut();
                    toast.info("Signed out — you can continue as a guest");
                  }}
                  className="font-semibold text-primary hover:text-secondary"
                >
                  Sign out
                </button>
              </p>
            </div>
          ) : (
            <div ref={guestRef} className="space-y-5">
              <div className="flex flex-col gap-3 rounded-lg bg-background p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="flex items-start gap-2 text-sm text-dark">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
                  <span>
                    <span className="font-semibold">Have an account?</span> Sign in for faster checkout — your saved addresses are ready, no
                    need to type them again.
                  </span>
                </p>
                <div className="flex shrink-0 gap-2">
                  <Link href="/account?next=/checkout" className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-surface hover:bg-dark">
                    Sign in
                  </Link>
                  <Link
                    href="/account?mode=signup&next=/checkout"
                    className="rounded-md border border-primary px-4 py-2 text-sm font-semibold text-primary hover:bg-primary hover:text-surface"
                  >
                    Sign up
                  </Link>
                </div>
              </div>
              <p className="text-sm text-muted">Or continue as a guest:</p>
              <div className="grid gap-5 sm:grid-cols-2">
                <Input
                  id="co-email"
                  label="Email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={guest.email}
                  onChange={(e) => setG({ email: e.target.value })}
                  error={contactErrors.email}
                  hint="Order updates are sent here."
                />
                <Input
                  id="co-phone"
                  label="Mobile number"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  prefix={<IndiaPhonePrefix />}
                  placeholder="10-digit number"
                  value={guest.phone}
                  onChange={(e) => {
                    const phone = e.target.value.replace(/\D/g, "").slice(-10);
                    // Pre-fill the receiver's number while it's still empty or matching.
                    const a = guest.address;
                    setG({ phone, address: !a.receiverPhone || a.receiverPhone === guest.phone ? { ...a, receiverPhone: phone } : a });
                  }}
                  error={contactErrors.phone}
                />
              </div>
            </div>
          )}
        </Section>

        {/* 2 · Delivery address */}
        <Section step={2} title="Delivery address">
          {signedIn ? (
            <div>
              <p className="mb-4 text-sm text-muted">Choose where to deliver, or add a new address.</p>
              <AddressBook
                mode="select"
                selectedId={selected?.id ?? null}
                onSelect={(a) => {
                  setSelected(a);
                  if (a) setSelectError(false);
                }}
                prefill={{
                  receiverName: [user.firstName, user.lastName].filter(Boolean).join(" "),
                  receiverPhone: user.phone.replace(/\D/g, "").slice(-10),
                }}
              />
              {selectError && (
                <p role="alert" className="mt-3 text-sm text-red-600">
                  Choose or add a delivery address.
                </p>
              )}
            </div>
          ) : (
            <GuestAddress value={guest.address} errors={addressErrors} onChange={(address) => setG({ address })} />
          )}
        </Section>

        <div className="flex flex-col-reverse items-center gap-4 sm:flex-row sm:justify-between">
          <Link href="/" className="text-sm font-semibold text-primary hover:text-secondary">
            ← Continue shopping
          </Link>
          <button
            type="button"
            onClick={continueToReview}
            className="inline-flex h-13 w-full items-center justify-center gap-2 rounded-md bg-primary px-8 text-sm font-semibold uppercase tracking-[0.18em] text-surface shadow-sm transition-colors hover:bg-dark sm:w-auto"
          >
            <MapPin className="h-4 w-4" aria-hidden="true" /> Deliver here &amp; continue
          </button>
        </div>
      </div>

      <OrderSummary variant="sidebar" items={items} subtotal={subtotal} count={itemCount} quote={quote} />
    </div>
    </>
  );
}

/** Guest address fields (ids "guest-*", so the parent can focus the first error). */
function GuestAddress({ value, errors, onChange }: { value: AddressInput; errors: AddressErrors; onChange: (a: AddressInput) => void }) {
  return (
    <div id="guest-address">
      <AddressFields value={value} onChange={onChange} errors={errors} idPrefix="guest" hideLabel />
    </div>
  );
}
