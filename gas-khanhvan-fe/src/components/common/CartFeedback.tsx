import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { CircleCheck } from "lucide-react";
import { useAppDispatch } from "@/redux/hooks";
import { addToCart, type CartItem } from "@/redux/slices/cartSlice";

const CartFeedback = createContext<(item: CartItem, source: HTMLElement) => void>(() => {});
export const useAddToCart = () => useContext(CartFeedback);

function animateAddition(source: HTMLElement, quantity: number) {
  const target = document.getElementById("cart-link");
  if (!target || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const from = source.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  const dot = document.createElement("span");
  dot.textContent = "+" + quantity;
  dot.setAttribute("aria-hidden", "true");
  dot.className = "pointer-events-none fixed z-[1100] grid size-9 place-items-center rounded-full border-2 border-white bg-brand-700 text-xs font-bold text-white shadow-lg";
  const x = from.left + from.width / 2;
  const y = from.top + from.height / 2;
  dot.style.left = x - 18 + "px";
  dot.style.top = y - 18 + "px";
  document.body.appendChild(dot);
  const dx = to.left + to.width / 2 - x;
  const dy = to.top + to.height / 2 - y;
  const flight = dot.animate([
    { transform: "scale(.7)" },
    { transform: "translateY(-32px) scale(1.1)", offset: .25 },
    { transform: "translate(" + dx + "px," + dy + "px) scale(.4)" },
  ], { duration: 560, easing: "ease-in-out" });
  flight.oncancel = () => dot.remove();
  flight.onfinish = () => {
    dot.remove();
    target.animate([{ transform: "scale(1)" }, { transform: "scale(1.22)" }, { transform: "scale(1)" }], 280);
  };
}

export function DeliveryButton({ item, inCart }: { item: CartItem; inCart: number }) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [opening, setOpening] = useState(false);
  const available = Number(item.stock) > 0;

  async function openDelivery() {
    setOpening(true);
    // Returning from the delivery form should not add another unit.
    if (item.quantity > inCart) {
      dispatch(addToCart({ ...item, quantity: item.quantity - inCart }));
    }
    try {
      await router.push("/checkout");
    } finally {
      setOpening(false);
    }
  }

  return (
    <button type="button" disabled={!available || opening} onClick={openDelivery}
      className="min-h-11 min-w-0 flex-1 rounded-xl bg-brand-700 px-1 py-1 text-xs font-bold leading-tight text-white transition hover:bg-brand-800 active:scale-95 disabled:bg-slate-200 disabled:text-slate-600 motion-reduce:transform-none sm:text-sm">
      {available ? "Đặt giao hàng ngay" : "Hết hàng"}
    </button>
  );
}

export function CartFeedbackProvider({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const [notice, setNotice] = useState<CartItem | null>(null);
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 2400);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function add(item: CartItem, source: HTMLElement) {
    dispatch(addToCart(item));
    setNotice(item);
    animateAddition(source, item.quantity);
  }

  return (
    <CartFeedback.Provider value={add}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-3 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-[1050] mx-auto max-w-sm">
        {notice && (
          <div className="flex items-center gap-2 rounded-2xl bg-slate-900 px-3 py-2 text-sm text-white shadow-xl motion-safe:animate-pop-in">
            <CircleCheck size={20} className="shrink-0 text-emerald-400" />
            <div className="min-w-0 flex-1">
              <strong>Đã thêm vào giỏ</strong>
              <p className="truncate text-xs text-slate-300">{notice.quantity} × {notice.name}</p>
            </div>
            <Link className="pointer-events-auto grid min-h-11 shrink-0 place-items-center px-1 font-bold text-orange-300" href="/gio-hang" onClick={() => setNotice(null)}>Xem giỏ</Link>
          </div>
        )}
      </div>
    </CartFeedback.Provider>
  );
}
