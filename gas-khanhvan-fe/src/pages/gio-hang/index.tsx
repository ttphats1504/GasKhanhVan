import CartItems from "@/components/common/CartItems";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ShoppingBag } from "lucide-react";
import MainLayout from "@/layouts/MainLayout";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { clearCart } from "@/redux/slices/cartSlice";
import formatCurrency from "@/utils/formatCurrency";

const action = "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand-700 px-4 text-sm font-bold text-white transition hover:bg-brand-800 active:scale-95 motion-reduce:transform-none";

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
            <CartItems />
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
