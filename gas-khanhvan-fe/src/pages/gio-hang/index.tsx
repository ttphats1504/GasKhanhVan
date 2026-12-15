import Link from "next/link";
import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import MainLayout from "@/layouts/MainLayout";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { removeFromCart, increaseQuantity, decreaseQuantity, clearCart } from "@/redux/slices/cartSlice";
import formatCurrency from "@/utils/formatCurrency";

const action = "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand-700 px-4 text-sm font-bold text-white transition hover:bg-brand-800 active:scale-95 motion-reduce:transform-none";
const step = "grid size-11 place-items-center rounded-xl text-slate-800 enabled:hover:bg-brand-50 enabled:active:bg-brand-100 disabled:text-slate-300";

export default function CartPage() {
  const dispatch = useAppDispatch();
  const { items, totalAmount, totalQuantity } = useAppSelector(state => state.cart);

  if (!items.length) return (
    <MainLayout>
      <div className="flex flex-col items-center gap-5 py-16 text-center">
        <span className="rounded-full bg-brand-50 p-6 text-brand-700"><ShoppingBag size={38} /></span>
        <h1 className="text-xl font-bold">Giỏ hàng trống</h1>
        <Link href="/" className={action}>Xem sản phẩm <ArrowRight size={18} /></Link>
      </div>
    </MainLayout>
  );

  return (
    <MainLayout fullBleed>
      <div className="bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-5 pb-[calc(9rem+env(safe-area-inset-bottom))] sm:px-6 lg:py-10">
          <Link href="/" className="inline-flex items-center gap-2 pb-4 text-sm font-medium text-slate-600 hover:text-brand-700">
            <ArrowLeft size={16} /> Chọn thêm sản phẩm
          </Link>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight lg:text-3xl">Giỏ hàng</h1>
            <button className="min-h-11 text-sm text-slate-500 hover:text-red-600"
              onClick={() => { if (window.confirm("Xóa tất cả sản phẩm khỏi giỏ hàng?")) dispatch(clearCart()); }}>
              Xóa tất cả
            </button>
          </div>
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
            <ul className="grid min-w-0 grid-cols-1 gap-3">
              {items.map(item => (
                <li key={item.product_id} className="grid grid-cols-[72px_minmax(0,1fr)_44px] items-center gap-x-2 gap-y-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:grid-cols-[96px_minmax(0,1fr)_44px] sm:gap-x-4 sm:p-5">
                  <div className="grid aspect-square place-items-center overflow-hidden rounded-xl bg-slate-50 text-slate-400 sm:row-span-2">
                    {item.image ? <img src={item.image} alt="" className="h-full w-full object-contain" /> : <ShoppingBag />}
                  </div>
                  <div className="[overflow-wrap:anywhere]">
                    <h2 className="text-sm font-bold leading-snug sm:text-base">{item.name}</h2>
                    <p className="mt-1 text-sm text-slate-500">{formatCurrency(item.price)}</p>
                  </div>
                  <button aria-label={"Xóa " + item.name} onClick={() => dispatch(removeFromCart(item.product_id))}
                    className="grid size-11 place-items-center self-start rounded-full text-slate-500 hover:bg-red-50 hover:text-red-600">
                    <Trash2 size={18} />
                  </button>
                  <div className="col-span-full flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 sm:col-start-2 sm:border-0 sm:pt-0">
                    <div className="flex items-center rounded-xl border border-slate-200">
                      <button aria-label={"Giảm số lượng " + item.name} className={step} disabled={item.quantity <= 1}
                        onClick={() => dispatch(decreaseQuantity(item.product_id))}><Minus size={16} /></button>
                      <span key={item.quantity} className="min-w-7 text-center text-sm font-bold tabular-nums motion-safe:animate-pop-in">{item.quantity}</span>
                      <button aria-label={"Tăng số lượng " + item.name} className={step} disabled={item.quantity >= (item.stock ?? Infinity)}
                        onClick={() => dispatch(increaseQuantity(item.product_id))}><Plus size={16} /></button>
                    </div>
                    <strong className="ml-auto text-base text-brand-700 sm:text-lg">{formatCurrency(item.price * item.quantity)}</strong>
                  </div>
                </li>
              ))}
            </ul>
            <aside className="fixed inset-x-0 bottom-0 z-[900] flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-white px-4 pt-3 pb-[calc(.75rem+env(safe-area-inset-bottom))] shadow-[0_-6px_24px_#0f172a0a] lg:sticky lg:top-32 lg:grid lg:gap-5 lg:rounded-2xl lg:border lg:p-6 lg:shadow-sm">
              <h2 className="hidden border-b border-slate-100 pb-4 text-lg font-bold lg:block">Tổng đơn hàng</h2>
              <div aria-live="polite">
                <p className="text-xs text-slate-600 lg:text-sm">Tạm tính ({totalQuantity})</p>
                <strong className="text-lg text-brand-700 lg:text-2xl">{formatCurrency(totalAmount)}</strong>
              </div>
              <Link href="/checkout" className={action + " grow max-[380px]:w-full sm:grow-0"}>
                Đặt giao hàng ngay
                <ArrowRight size={18} />
              </Link>
            </aside>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
