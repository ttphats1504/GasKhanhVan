import glass from "@/styles/common/OrderGlass.module.scss";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { removeFromCart, increaseQuantity, decreaseQuantity } from "@/redux/slices/cartSlice";
import formatCurrency from "@/utils/formatCurrency";

const step = "grid size-11 place-items-center rounded-xl lg:rounded-full text-slate-800 enabled:hover:bg-brand-50 enabled:active:bg-brand-100 disabled:text-slate-300";

export default function CartItems() {
  const dispatch = useAppDispatch();
  const items = useAppSelector(state => state.cart.items);
  return (
    <ul className="grid min-w-0 grid-cols-1 gap-3">
      {items.map(item => (
        <li key={item.product_id} className={glass.item + " grid grid-cols-[72px_minmax(0,1fr)_44px] items-center gap-x-2 gap-y-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:grid-cols-[96px_minmax(0,1fr)_44px] sm:gap-x-4 sm:p-5 lg:rounded-3xl"}>
          <div className="grid aspect-square place-items-center overflow-hidden rounded-xl bg-slate-50 text-slate-400 lg:rounded-2xl lg:bg-white/80 lg:shadow-sm sm:row-span-2">
            {item.image ? <img src={item.image} alt="" className="h-full w-full object-contain" /> : <ShoppingBag />}
          </div>
          <div className="[overflow-wrap:anywhere]">
            <h2 className="text-sm font-bold leading-snug sm:text-base">{item.name}</h2>
            <p className="mt-1 text-sm text-slate-500">{formatCurrency(item.price)}</p>
          </div>
          <button aria-label={"Xóa " + item.name} onClick={() => dispatch(removeFromCart(item.product_id))}
            className="grid size-11 place-items-center self-start rounded-full text-slate-500 lg:bg-white/50 hover:bg-red-50 hover:text-red-600">
            <Trash2 size={18} />
          </button>
          <div className="col-span-full flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 sm:col-start-2 sm:border-0 sm:pt-0">
            <div className="flex items-center rounded-xl border border-slate-200 lg:rounded-full lg:border-white lg:bg-white/60 lg:shadow-sm">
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
  );
}
