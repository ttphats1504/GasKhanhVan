/** Canonical site URL — single source of truth for SEO */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://gaskhanhvan.com";

export const SITE_NAME = "Cửa Hàng Gas Khánh Vân";
export const SITE_NAME_FULL =
  "Cửa Hàng Gas Khánh Vân - Gas Quận 7 Uy Tín Và Chất Lượng";

export const DEFAULT_DESCRIPTION =
  "Đại lý Gas Quận 7 TP.HCM — giao gas nhanh 24/7, lắp đặt miễn phí. Gas chính hãng Petrolimex, Saigon Petro. Hotline 028 3773 1612.";

export const DEFAULT_KEYWORDS =
  "gas quận 7, đại lý gas quận 7, cửa gas quận 7, gas khánh vân, gas bình 12kg, gas bình 45kg, giao gas tận nơi quận 7";

export const BUSINESS = {
  phone: "+842837731612",
  phoneDisplay: "028 3773 1612",
  phoneAlt: "028 3773 1966",
  email: "contact@gaskhanhvan.com",
  areaServed: "Quận 7, TP. Hồ Chí Minh",
  streetAddress: "Quận 7",
  addressLocality: "Hồ Chí Minh",
  addressRegion: "Hồ Chí Minh",
  addressCountry: "VN",
} as const;

export function absoluteUrl(path = "/"): string {
  if (!path || path === "/") return SITE_URL + "/";
  return SITE_URL + (path.startsWith("/") ? path : "/" + path);
}