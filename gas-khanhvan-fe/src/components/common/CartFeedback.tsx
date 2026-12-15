import { OrderContactButton } from "@/components/common/OrderContact";
import glass from "@/styles/common/OrderGlass.module.scss";
import ClearCartButton from "@/components/common/ClearCartButton";
import { createContext, useContext, useEffect, useState, type MouseEventHandler, type ReactNode } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { Drawer } from "antd";
import CartItems from "./CartItems";
import formatCurrency from "@/utils/formatCurrency";
import { ArrowRight, Check, ChevronUp, ShoppingCart } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { addToCart, type CartItem } from "@/redux/slices/cartSlice";

const CartFeedback = createContext<(item: CartItem, source: HTMLElement) => void>(() => {});
const MobileCart = createContext<MouseEventHandler<HTMLAnchorElement>>(() => {});
export const useMobileCart = () => useContext(MobileCart);

function animateAddition(source: HTMLElement, quantity: number) {
  const floating = document.getElementById("floating-cart");
  const target = floating?.offsetWidth ? floating.querySelector("svg") : document.getElementById("cart-link");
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

export function AddButton({ item, inCart, onAdded }: {
  item: CartItem;
  inCart: number;
  onAdded?: () => void;
}) {
  const add = useContext(CartFeedback);
  const stock = Number(item.stock);
  const disabled = !(stock >= inCart + item.quantity);
  return (
    <button type="button" disabled={disabled}
      aria-label={disabled ? undefined : "Thêm vào giỏ hàng " + item.name}
      onClick={event => {
        add(item, event.currentTarget);
        onAdded?.();
      }}
      className={glass.primary + " flex min-h-11 min-w-0 flex-1 items-center justify-center gap-1 rounded-xl px-1 py-1 text-xs font-bold leading-tight disabled:bg-slate-200 disabled:text-slate-600 sm:text-sm"}>
      <ShoppingCart size={16} className="shrink-0 max-[430px]:hidden" />
      {!stock ? "Hết hàng" : disabled ? "Đã đạt tối đa" : "Thêm vào giỏ hàng"}
    </button>
  );
}

export function CartFeedbackProvider({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const { pathname } = useRouter();
  const [open, setOpen] = useState(false);
  const { items, totalQuantity, totalAmount } = useAppSelector(state => state.cart);
  const showBar = totalQuantity > 0 && pathname !== "/gio-hang";
  useEffect(() => {
    if (!totalQuantity) setOpen(false);
  }, [totalQuantity]);
  const openCart: MouseEventHandler<HTMLAnchorElement> = event => {
    if (window.matchMedia("(min-width: 1024px)").matches || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    setOpen(true);
  };
  const [notice, setNotice] = useState<CartItem | null>(null);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (!notice || paused) return;
    const timer = window.setTimeout(() => setNotice(null), 3200);
    return () => window.clearTimeout(timer);
  }, [notice, paused]);

  function add(item: CartItem, source: HTMLElement) {
    dispatch(addToCart(item));
    if (window.matchMedia("(min-width: 1024px)").matches) setNotice(item);
    requestAnimationFrame(() => animateAddition(source, item.quantity));
  }

  return (
    <CartFeedback.Provider value={add}>
      <MobileCart.Provider value={openCart}>{children}</MobileCart.Provider>
      {showBar && (
        <div className="h-[calc(5rem+env(safe-area-inset-bottom))] lg:hidden">
          <button
            id="floating-cart"
            type="button"
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-label={`Xem giỏ hàng, ${totalQuantity} sản phẩm, tạm tính ${formatCurrency(totalAmount)}`}
            onClick={() => setOpen(true)}
            className={glass.bar + " fixed inset-x-3 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-[1020] mx-auto motion-safe:animate-in motion-safe:slide-in-from-bottom-4"}
          >
            <span className={glass.icon}>
              <ShoppingCart size={21} strokeWidth={1.65} />
              <span key={totalQuantity} className={glass.count + " motion-safe:animate-pop-in"}>
                {totalQuantity > 99 ? "99+" : totalQuantity}
              </span>
            </span>
            <span aria-live="polite" className="min-w-0 flex-1 text-base font-semibold tabular-nums tracking-tight [overflow-wrap:anywhere]">
              {formatCurrency(totalAmount)}
            </span>
            <ChevronUp size={19} strokeWidth={1.7} className="mr-2 shrink-0 text-slate-700" />
          </button>
        </div>
      )}
      <Drawer rootClassName={glass.drawer} placement="bottom" height={items.length <= 1 ? "min(82dvh, 450px)" : "min(82dvh, 680px)"} open={open} onClose={() => setOpen(false)}
        extra={open && totalQuantity > 0 ? <ClearCartButton /> : null}
        zIndex={1200} title={"Giỏ hàng (" + totalQuantity + ")"}
        footer={
          <div className="pb-[env(safe-area-inset-bottom)]">
            {totalQuantity > 0 && (
              <div className="flex items-center justify-between py-2 text-base">
                Tạm tính <strong aria-live="polite">{formatCurrency(totalAmount)}</strong>
              </div>
            )}
            {totalQuantity > 0 && <OrderContactButton />}
            <button className="min-h-11 w-full font-semibold text-brand-700" onClick={() => setOpen(false)}>
              Chọn thêm sản phẩm
            </button>
          </div>
        }>
        <div data-lenis-prevent>
          {totalQuantity ? <CartItems /> : <p className="py-10 text-center text-slate-500">Giỏ hàng trống</p>}
        </div>
      </Drawer>
      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-6 z-[1050] mx-auto hidden max-w-[410px] lg:block">
        {notice && (
          <Link
            href="/gio-hang"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
            onClick={() => setNotice(null)}
            className={glass.notice + " group pointer-events-auto flex items-center gap-3 text-sm motion-safe:animate-in motion-safe:slide-in-from-bottom-3"}
          >
            <span className={glass.check}><Check size={21} strokeWidth={2.25} /></span>
            <span className="min-w-0 flex-1">
              <strong className="block text-slate-900">Đã thêm vào giỏ</strong>
              <span className="block truncate text-xs font-medium text-slate-600">{notice.quantity} × {notice.name}</span>
            </span>
            <span className="inline-flex min-h-10 shrink-0 items-center gap-1 rounded-full border border-white/80 bg-white/60 px-3 text-[13px] font-semibold text-brand-800 shadow-sm transition-colors group-hover:bg-white">
              Xem giỏ <ArrowRight size={15} />
            </span>
          </Link>
        )}
      </div>
    </CartFeedback.Provider>
  );
}
