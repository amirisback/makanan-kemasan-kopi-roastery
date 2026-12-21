export type PixelEventName =
  | "PageView"
  | "ViewContent"
  | "AddToCart"
  | "InitiateCheckout"
  | "Purchase";

export interface PixelEventPayload {
  content_ids?: string[];
  content_name?: string;
  content_category?: string;
  content_type?: "product" | "product_group";
  currency?: "IDR";
  value?: number;
  num_items?: number;
  order_id?: string;
  page_path?: string;
  items?: Array<{
    item_id: string;
    item_name: string;
    price: number;
    quantity: number;
    variant?: string;
  }>;
}

interface AnalyticsWindow extends Window {
  fbq?: (
    command: "track",
    eventName: PixelEventName,
    payload?: PixelEventPayload
  ) => void;
  ttq?: {
    track?: (eventName: PixelEventName, payload?: PixelEventPayload) => void;
  };
  gtag?: (
    command: "event",
    eventName: string,
    payload?: Record<string, unknown>
  ) => void;
}

const GA4_EVENT_MAP: Record<PixelEventName, string> = {
  PageView: "page_view",
  ViewContent: "view_item",
  AddToCart: "add_to_cart",
  InitiateCheckout: "begin_checkout",
  Purchase: "purchase",
};

/**
 * Safe client-side analytics wrapper for Meta Pixel, TikTok Pixel, and GA4.
 * Never throws when third-party scripts are blocked or absent.
 */
export function trackPixelEvent(
  eventName: PixelEventName,
  payload: PixelEventPayload = {}
): void {
  if (typeof window === "undefined") {
    return;
  }

  const enrichedPayload: PixelEventPayload = {
    currency: "IDR",
    ...payload,
  };

  if (process.env.NODE_ENV === "development") {
    console.info(`[Pixel:${eventName}]`, enrichedPayload);
  }

  const win = window as AnalyticsWindow;

  try {
    if (typeof win.fbq === "function") {
      win.fbq("track", eventName, enrichedPayload);
    }
  } catch {
    // Ignore third-party pixel script errors
  }

  try {
    if (win.ttq && typeof win.ttq.track === "function") {
      win.ttq.track(eventName, enrichedPayload);
    }
  } catch {
    // Ignore third-party pixel script errors
  }

  try {
    if (typeof win.gtag === "function") {
      win.gtag("event", GA4_EVENT_MAP[eventName], {
        currency: enrichedPayload.currency,
        value: enrichedPayload.value,
        transaction_id: enrichedPayload.order_id,
        items: enrichedPayload.items,
        page_path: enrichedPayload.page_path,
      });
    }
  } catch {
    // Ignore third-party analytics script errors
  }
}
