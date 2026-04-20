import { NextRequest } from "next/server";

/**
 * Reverse geocode: lat/lng → { zip, city, state }.
 * Uses OpenStreetMap Nominatim (no API key). For production consider rate limits or a dedicated provider.
 */
export async function GET(request: NextRequest) {
  const lat = request.nextUrl.searchParams.get("lat");
  const lng = request.nextUrl.searchParams.get("lng");
  if (!lat || !lng) {
    return Response.json({ error: "lat and lng required" }, { status: 400 });
  }
  const numLat = parseFloat(lat);
  const numLng = parseFloat(lng);
  if (Number.isNaN(numLat) || Number.isNaN(numLng)) {
    return Response.json({ error: "Invalid lat or lng" }, { status: 400 });
  }

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${numLat}&lon=${numLng}&format=json`;
    const res = await fetch(url, {
      headers: { "User-Agent": "AllyHomeServices/1.0 (contact@allyhomeserv.com)" },
    });
    if (!res.ok) {
      return Response.json({ error: "Geocode failed" }, { status: 502 });
    }
    const data = (await res.json()) as {
      address?: { postcode?: string; city?: string; town?: string; village?: string; state?: string };
    };
    const addr = data?.address ?? {};
    const zip = (addr.postcode ?? "").replace(/\s.*$/, "").slice(0, 5);
    const city = addr.city ?? addr.town ?? addr.village ?? "";
    const state = addr.state ?? "";
    return Response.json({ zip, city, state });
  } catch (e) {
    console.error("Geocode error:", e);
    return Response.json({ error: "Geocode failed" }, { status: 502 });
  }
}
