import { prisma } from "./db";

export type EventName =
  | "page_view"
  | "zip_entered"
  | "location_detected"
  | "hero_search"
  | "category_click"
  | "wizard_start"
  | "wizard_submit"
  | "wizard_step"
  | "request_submitted"
  | "bids_view"
  | "bid_selected"
  | "booking_confirmed"
  | "vendor_apply_start"
  | "vendor_invite_received"
  | "vendor_bid_submitted"
  | "admin_approval";

export async function trackEvent(
  name: EventName,
  payload?: Record<string, unknown>,
  opts?: { userId?: string; requestId?: string }
) {
  if (!prisma) return;
  await prisma.analyticsEvent.create({
    data: {
      name,
      userId: opts?.userId ?? null,
      requestId: opts?.requestId ?? null,
      payload: payload ? JSON.stringify(payload) : null,
    },
  });
}
