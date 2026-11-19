// App-wide constants. Import from "@/config/constants".

/**
 * Next.js cache tags for server-fetched catalogue data.
 * Pass one to `revalidateTag` / `updateTag` to refresh that data right away.
 */
export const CACHE_TAGS = {
  banners: "banners",
  homePicks: "home-picks",
  journal: "journal",
  categories: "categories",
  products: "products",
  reviews: "reviews",
} as const;

export type CacheTag = (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS];

/** Category slugs the storefront depends on. Must exist in the admin. */
export const CATEGORY_SLUGS = {
  /** Parent whose sub-categories fill "Our Top Categories" on the home page. */
  homeTopCategoriesParent: "saree",
} as const;

/** Products in the homepage "Handpicked for You" section: all on desktop, the first half on phones (backend allows up to 24). */
export const HOME_PICKS_LIMIT = 8;

/**
 * Delivery is free on orders of this many rupees or more; 0 = free on every order.
 * MUST match the backend's FREE_SHIPPING_FROM (shreeni-backend/src/modules/orders/order-pricing.ts),
 * which is what's actually charged. The cart uses it to show "Free delivery" or a progress bar.
 */
export const FREE_DELIVERY_FROM = 0;

/** Products per page on listing pages (backend allows up to 48). */
export const PRODUCTS_PER_PAGE = 24;

/** How many related products the product page shows (backend allows up to 12). */
export const RELATED_PRODUCTS_LIMIT = 8;

/** Reviews per page on the product page (backend allows up to 20). */
export const REVIEWS_PER_PAGE = 5;
