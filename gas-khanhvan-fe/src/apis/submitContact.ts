import type { CartItem } from "../redux/slices/cartSlice";

export interface ContactDetails {
  customer_name: string;
  phone: string;
  address: string;
}

export async function submitContact(customer: ContactDetails, items: CartItem[], token?: string) {
  const base = process.env.NEXT_PUBLIC_ORDER_API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
  const response = await fetch(base.replace(/\/$/, "") + "/api/contact-requests", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      customer_name: customer.customer_name.trim(),
      phone: customer.phone.trim(),
      address: customer.address.trim(),
      request_token: token,
      items: items.map(({ product_id, price, quantity }) => ({ product_id, price, quantity })),
    }),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.success !== true) {
    throw new Error(result?.message || "Chưa thể xác nhận. Vui lòng thử lại.");
  }
}
