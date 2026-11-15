import type { Metadata } from "next";
import LegalPage, { LegalLink, LegalList, type LegalSection } from "@/components/legal/LegalPage";
import { siteConfig } from "@/config/siteConfig";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Returns & Exchange",
  description: `How returns, exchanges and refunds work at ${siteConfig.name}: the 7-day window, what's eligible and how to request one.`,
  path: "/returns",
});

// DRAFT — confirm the window, exclusions and refund timing before launch.
const LAST_UPDATED = "12 November 2026";

const { name, contact } = siteConfig;
const email = <LegalLink href={`mailto:${contact.email}`}>{contact.email}</LegalLink>;

const sections: LegalSection[] = [
  {
    id: "promise",
    title: "Our promise",
    body: (
      <p>
        We want you to love your {name} saree. If it isn&apos;t right, you can return or exchange it within 7 days of
        delivery, and if it arrives damaged or isn&apos;t what you ordered, we&apos;ll put it right at no cost to you.
      </p>
    ),
  },
  {
    id: "window",
    title: "The 7-day window",
    body: (
      <p>
        You can ask for a return or exchange up to <strong>7 days after delivery</strong>. The date of delivery shown in
        your order (or by the courier) is day 0.
      </p>
    ),
  },
  {
    id: "eligible",
    title: "What can be returned",
    body: (
      <>
        <p>To be returned or exchanged, a saree must be:</p>
        <LegalList>
          <li>unused, unwashed and in its original condition;</li>
          <li>with its original tags and packaging intact;</li>
          <li>with the blouse piece (if included) uncut and unstitched.</li>
        </LegalList>
        <p>These can&apos;t be returned unless they arrived damaged or wrong:</p>
        <LegalList>
          <li>sarees with a stitched blouse, or customised to your order;</li>
          <li>sarees that have had a fall, pico or other work added after delivery.</li>
        </LegalList>
        <p>
          Small irregularities in the weave and slight colour differences are a natural part of handloom work, not defects
          (see our <LegalLink href="/terms#handloom">Terms</LegalLink>).
        </p>
      </>
    ),
  },
  {
    id: "damaged",
    title: "Damaged, defective or wrong item",
    body: (
      <>
        <p>
          Tell us within <strong>48 hours of delivery</strong>, with photos of the saree and the packaging. An unboxing
          video helps us resolve it fastest.
        </p>
        <p>We&apos;ll arrange a free pickup and send a replacement, or a full refund if the saree is no longer available.</p>
      </>
    ),
  },
  {
    id: "request",
    title: "How to request a return or exchange",
    body: (
      <>
        <LegalList>
          <li>
            <strong>With an account</strong>: open a request from{" "}
            <LegalLink href="/account/support/new">Help &amp; Support</LegalLink> and choose &ldquo;Return or
            refund&rdquo;.
          </li>
          <li>
            <strong>As a guest</strong>: write to {email} or WhatsApp {contact.phone}.
          </li>
        </LegalList>
        <p>Please include your order number, the reason, and photos if anything is damaged. We reply within one working day.</p>
      </>
    ),
  },
  {
    id: "pickup",
    title: "Sending it back",
    body: (
      <p>
        Once approved, we&apos;ll arrange a pickup from your address where our courier offers it. If pickup isn&apos;t
        available at your PIN code, we&apos;ll tell you how to send it back. Please pack the saree securely in its original
        packaging.
      </p>
    ),
  },
  {
    id: "exchange",
    title: "Exchanges",
    body: (
      <p>
        You can exchange for another saree of the same or a different price, subject to stock. If the new saree costs more
        you pay the difference; if it costs less, we refund the difference.
      </p>
    ),
  },
  {
    id: "refunds",
    title: "Refunds",
    body: (
      <>
        <p>
          When the returned saree reaches us and passes a quality check, we start your refund to your{" "}
          <strong>original payment method</strong>. It usually shows in your account within{" "}
          <strong>5–7 business days</strong>, depending on your bank.
        </p>
        <p>
          If you cancel an order before it&apos;s packed, the refund starts straight away. See{" "}
          <LegalLink href="/terms#cancellations">Cancelling an order</LegalLink>.
        </p>
      </>
    ),
  },
  {
    id: "help",
    title: "Need help?",
    body: (
      <p>
        Not sure whether something qualifies? Write to {email} or call us on {contact.phone} ({contact.supportHours}). We&apos;re
        happy to help.
      </p>
    ),
  },
];

export default function ReturnsPage() {
  return (
    <LegalPage
      title="Returns & Exchange"
      summary="Easy 7-day returns and exchanges, and a free fix if anything arrives damaged or wrong."
      lastUpdated={LAST_UPDATED}
      sections={sections}
      related={[
        { href: "/shipping", label: "Shipping & Delivery" },
        { href: "/terms", label: "Terms and Conditions" },
        { href: "/privacy", label: "Privacy Policy" },
      ]}
    />
  );
}
