import type { CartItem } from "../redux/slices/cartSlice";

export interface CheckoutForm {
  customer_name: string;
  phone: string;
  address: string;
}

export async function submitOrder(customer: CheckoutForm, items: CartItem[]) {
  const base = process.env.NEXT_PUBLIC_ORDER_API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
  const response = await fetch(base.replace(/\/$/, "") + "/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      customer_name: customer.customer_name.trim(),
      phone: customer.phone.trim(),
      address: customer.address.trim(),
      items: items.map(({ product_id, price, quantity }) => ({ product_id, price, quantity })),
    }),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.success !== true || !Number.isSafeInteger(result.data?.order_id)) {
    throw new Error(result?.message || "Không thể xác nhận đơn hàng. Vui lòng liên hệ cửa hàng.");
  }
  return {
    id: result.data.order_id as number,
    needsCall: result.data.notification_sent === false,
  };
}
