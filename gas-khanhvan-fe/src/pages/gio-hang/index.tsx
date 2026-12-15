import { OrderContactButton } from "@/components/common/OrderContact";
import glass from "@/styles/common/OrderGlass.module.scss";
import ClearCartButton from "@/components/common/ClearCartButton";
import CartItems from "@/components/common/CartItems";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ShoppingBag } from "lucide-react";
import MainLayout from "@/layouts/MainLayout";
import { useAppSelector } from "@/redux/hooks";
import formatCurrency from "@/utils/formatCurrency";

const action = glass.primary + " inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-2 text-center text-sm font-bold";

export default function CartPage() {
  const { items, totalAmount, totalQuantity } = useAppSelector(state => state.cart);

  if (!items.length) return (
    <MainLayout>
      <div className="flex flex-col items-center gap-5 py-16 text-center">
        <span className="rounded-full bg-brand-50 p-6 text-brand-700"><ShoppingBag size={38} /></span>
        <h1 className="text-xl font-bold">Giỏ hàng trống</h1>
        <OrderContactButton className="px-4" />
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
            <ClearCartButton />
          </div>
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
            <CartItems />
            <aside className={glass.summary + " fixed inset-x-0 bottom-0 z-[900] flex flex-wrap items-center justify-between gap-2 rounded-t-2xl px-4 pt-3 pb-[calc(.75rem+env(safe-area-inset-bottom))] lg:sticky lg:top-32 lg:grid lg:gap-5 lg:rounded-2xl lg:p-6"}>
              <h2 className="hidden border-b border-slate-100 pb-4 text-lg font-bold lg:block">Tổng đơn hàng</h2>
              <div aria-live="polite" className="flex w-full items-center justify-between lg:block">
                <p className="text-xs text-slate-600 lg:text-sm">Tạm tính ({totalQuantity})</p>
                <strong className="text-lg text-brand-700 lg:text-2xl">{formatCurrency(totalAmount)}</strong>
              </div>
              <div className="grid w-full grid-cols-2 gap-2 lg:grid-cols-1">
                <OrderContactButton />
                <Link href="/checkout" className={action}>
                  Đặt giao hàng ngay
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
