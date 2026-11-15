import type { Metadata } from "next";
import LegalPage, { LegalLink, LegalList, type LegalSection } from "@/components/legal/LegalPage";
import { FREE_DELIVERY_FROM } from "@/config/constants";
import { siteConfig } from "@/config/siteConfig";
import { formatINR } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Shipping & Delivery",
  description: `Where ${siteConfig.name} delivers, delivery charges and timelines, and how to track your order.`,
  path: "/shipping",
});

// DRAFT — timelines are estimates to confirm with your courier partner before launch.
const LAST_UPDATED = "12 November 2026";

const { name, contact } = siteConfig;
const email = <LegalLink href={`mailto:${contact.email}`}>{contact.email}</LegalLink>;

const sections: LegalSection[] = [
  {
    id: "where",
    title: "Where we deliver",
    body: (
      <>
        <p>
          We deliver across India, to every PIN code our courier partners serve. You can check your PIN code on any
          product page under <strong>Check delivery</strong>.
        </p>
        <p>
          We don&apos;t ship outside India yet. For overseas or bulk enquiries, write to {email} and we&apos;ll see what
          we can do.
        </p>
      </>
    ),
  },
  {
    id: "charges",
    title: "Delivery charges",
    body:
      // Same setting the bag and checkout use, so this page always matches what's charged.
      FREE_DELIVERY_FROM <= 0 ? (
        <p>
          <strong>Delivery is free on every order</strong>, wherever you are in India. There are no hidden charges at
          checkout.
        </p>
      ) : (
        <p>
          Delivery is <strong>free on orders of {formatINR(FREE_DELIVERY_FROM)} and above</strong>. Below that, a small
          delivery charge is shown at checkout before you pay.
        </p>
      ),
  },
  {
    id: "processing",
    title: "When we dispatch",
    body: (
      <p>
        Your order is confirmed as soon as payment is received. We pack and hand it to our courier within{" "}
        <strong>1–2 business days</strong> of confirmation. Orders confirmed on Sundays or public holidays are dispatched
        the next business day.
      </p>
    ),
  },
  {
    id: "timelines",
    title: "Delivery times",
    body: (
      <>
        <p>After dispatch, most parcels arrive within:</p>
        <LegalList>
          <li>
            <strong>Metro cities</strong>: 3–5 business days
          </li>
          <li>
            <strong>Rest of India</strong>: 5–7 business days
          </li>
          <li>
            <strong>Remote areas</strong> (hill states, islands, some rural PIN codes): a little longer
          </li>
        </LegalList>
        <p>These are estimates. Festive seasons, weather and courier delays can add a few days; we&apos;ll keep you updated.</p>
      </>
    ),
  },
  {
    id: "tracking",
    title: "Tracking your order",
    body: (
      <>
        <p>Follow your order at every step: Order confirmed → Packed → Shipped → Delivered.</p>
        <LegalList>
          <li>
            With an account, see it in <LegalLink href="/account/orders">My Orders</LegalLink>.
          </li>
          <li>
            As a guest, use <LegalLink href="/track">Track order</LegalLink> with your order number and the phone or email
            you used.
          </li>
        </LegalList>
        <p>Once shipped, your order shows the courier&apos;s name and tracking number.</p>
      </>
    ),
  },
  {
    id: "cod",
    title: "Cash on delivery",
    body: (
      <p>
        Cash on delivery is <strong>coming soon</strong>. For now, orders are paid online at checkout. When COD is
        available, the amount to pay will be shown on your order and on the parcel.
      </p>
    ),
  },
  {
    id: "receiving",
    title: "Receiving your parcel",
    body: (
      <>
        <p>
          Please check that the parcel is sealed and undamaged before you accept it. If the packaging looks tampered with,
          you may refuse it and tell us.
        </p>
        <p>
          We recommend recording a short video while opening the parcel: it makes any claim for a damaged or wrong item much
          quicker. See our <LegalLink href="/returns">Returns Policy</LegalLink> for what to do if something isn&apos;t
          right.
        </p>
      </>
    ),
  },
  {
    id: "failed",
    title: "Missed deliveries and address changes",
    body: (
      <>
        <p>
          Couriers usually try to deliver more than once and may call the phone number on your order. Please keep it
          reachable.
        </p>
        <p>
          Need to change the address? Contact us before your order is shipped. If a parcel comes back to us undelivered,
          we&apos;ll get in touch to send it again or refund you.
        </p>
      </>
    ),
  },
  {
    id: "help",
    title: "Need help?",
    body: (
      <p>
        Questions about a delivery? Write to {email}, call or WhatsApp us on {contact.phone} ({contact.supportHours}), or
        raise a request from <LegalLink href="/account/support">your account</LegalLink>. Please have your order number
        handy.
      </p>
    ),
  },
];

export default function ShippingPage() {
  return (
    <LegalPage
      title="Shipping & Delivery"
      summary={`How your ${name} saree reaches you: where we deliver, what it costs and how long it takes.`}
      lastUpdated={LAST_UPDATED}
      sections={sections}
      related={[
        { href: "/returns", label: "Returns Policy" },
        { href: "/terms", label: "Terms and Conditions" },
        { href: "/privacy", label: "Privacy Policy" },
      ]}
    />
  );
}
