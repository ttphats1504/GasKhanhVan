import { OrderContactButton } from "@/components/common/OrderContact";
import glass from "@/styles/common/OrderGlass.module.scss";
import ClearCartButton from "@/components/common/ClearCartButton";
import { createContext, useContext, useEffect, useState, type MouseEventHandler, type ReactNode } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { Drawer } from "antd";
import CartItems from "./CartItems";
import formatCurrency from "@/utils/formatCurrency";
import { CircleCheck, ChevronUp, ShoppingCart } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { addToCart, type CartItem } from "@/redux/slices/cartSlice";

const CartFeedback = createContext<(item: CartItem, source: HTMLElement) => void>(() => {});
const MobileCart = createContext<MouseEventHandler<HTMLAnchorElement>>(() => {});
export const useMobileCart = () => useContext(MobileCart);

function animateAddition(source: HTMLElement, quantity: number) {
  const floating = document.getElementById("floating-cart");
  const target = floating?.offsetWidth ? floating : document.getElementById("cart-link");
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
      aria-label={disabled ? undefined : "Thêm " + item.name + " vào giỏ"}
      onClick={event => {
        add(item, event.currentTarget);
        onAdded?.();
      }}
      className={glass.primary + " flex min-h-11 min-w-0 flex-1 items-center justify-center gap-1 rounded-xl px-1 py-1 text-xs font-bold leading-tight disabled:bg-slate-200 disabled:text-slate-600 sm:text-sm"}>
      <ShoppingCart size={16} className="shrink-0 max-[350px]:hidden" />
      {!stock ? "Hết hàng" : disabled ? "Đã đạt tối đa" : "Thêm vào giỏ"}
    </button>
  );
}

export function CartFeedbackProvider({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const { pathname } = useRouter();
  const [open, setOpen] = useState(false);
  const { totalQuantity, totalAmount } = useAppSelector(state => state.cart);
  const showBar = totalQuantity > 0 && !["/gio-hang", "/checkout", "/dat-hang-thanh-cong"].includes(pathname);
  const openCart: MouseEventHandler<HTMLAnchorElement> = event => {
    if (window.matchMedia("(min-width: 1024px)").matches || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    setOpen(true);
  };
  const [notice, setNotice] = useState<CartItem | null>(null);
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 2400);
    return () => window.clearTimeout(timer);
  }, [notice]);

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
          <div className={glass.bar + " fixed inset-x-2 bottom-[calc(.75rem+env(safe-area-inset-bottom))] z-[1020] mx-auto max-w-md motion-safe:animate-in motion-safe:slide-in-from-bottom-4"}>
            <button id="floating-cart" type="button" aria-haspopup="dialog" onClick={() => setOpen(true)}
              className="flex min-h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-2xl text-slate-900">
              <ShoppingCart size={20} className="shrink-0 text-brand-700 max-[359px]:hidden" />
              <span className="min-w-0 text-left">
                <span className="flex items-center gap-1 text-xs font-semibold">
                  Giỏ hàng
                  <span key={totalQuantity} className="rounded-full bg-brand-700 px-1.5 text-white motion-safe:animate-pop-in">{totalQuantity}</span>
                </span>
                <strong aria-live="polite" className="block text-sm [overflow-wrap:anywhere]">{formatCurrency(totalAmount)}</strong>
              </span>
              <ChevronUp size={16} className="shrink-0" />
            </button>
            <OrderContactButton />
          </div>
        </div>
      )}
      <Drawer rootClassName={glass.drawer} placement="bottom" height="min(82dvh, 680px)" open={open} onClose={() => setOpen(false)}
        extra={open && totalQuantity > 0 ? <ClearCartButton /> : null}
        zIndex={1200} title={"Giỏ hàng (" + totalQuantity + ")"}
        footer={
          <div className="pb-[env(safe-area-inset-bottom)]">
            {totalQuantity > 0 && (
              <div className="flex items-center justify-between py-2 text-base">
                Tạm tính <strong aria-live="polite">{formatCurrency(totalAmount)}</strong>
              </div>
            )}
            <div className="flex gap-2">
              <OrderContactButton className="min-w-0 flex-1" />
              {totalQuantity > 0 && pathname !== "/checkout" && (
                <Link href="/checkout" className={glass.primary + " flex min-h-12 flex-1 items-center justify-center rounded-2xl px-2 text-center text-sm font-bold"}>
                  Đặt giao hàng ngay
                </Link>
              )}
            </div>
            <button className="min-h-11 w-full font-semibold text-brand-700" onClick={() => setOpen(false)}>
              {pathname === "/checkout" ? "Quay lại thông tin giao hàng" : "Chọn thêm sản phẩm"}
            </button>
          </div>
        }>
        <div data-lenis-prevent>
          {totalQuantity ? <CartItems /> : <p className="py-10 text-center text-slate-500">Giỏ hàng trống</p>}
        </div>
      </Drawer>
      <div role="status" className="pointer-events-none fixed inset-x-3 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-[1050] mx-auto hidden max-w-sm lg:block">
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
