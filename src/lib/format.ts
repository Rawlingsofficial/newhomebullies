/** "(555) 123-4567" -> "+15551234567" for tel: and sms: links. */
export function phoneHref(phone: string) {
  const digits = phone.replace(/[^\d+]/g, "");
  if (!digits) return "";
  if (digits.startsWith("+")) return digits;
  return digits.length === 10 ? `+1${digits}` : digits;
}

export function mapsHref(location: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`;
}

export const statusLabel = {
  available: "Available",
  reserved: "Reserved",
  sold: "Sold",
} as const;
