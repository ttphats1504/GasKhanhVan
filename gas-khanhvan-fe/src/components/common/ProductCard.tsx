"use client";

import React from "react";
import Product from "@/models/Product";
import formatCurrency from "@/utils/formatCurrency";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { addToCart } from "@/redux/slices/cartSlice";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
  className?: string;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, className }) => {
  const dispatch = useAppDispatch();
  const id = String(product.id);
  const count = useAppSelector(state =>
    state.cart.items.find(item => item.product_id === id)?.quantity ?? 0
  );
  const stock = Number(product.stock);

  const discountPercent =
    product.old_price && Number(product.old_price) > Number(product.price)
      ? Math.round(
          ((Number(product.old_price) - Number(product.price)) /
            Number(product.old_price)) *
            100,
        )
      : 0;

  return (
    <article
      className={cn(
        "card-shine group flex h-full cursor-pointer flex-col overflow-hidden rounded-xl border border-slate-200 bg-white",
        "transition-[border-color,box-shadow,transform] duration-200 ease-out will-change-transform",
        "hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift",
        "active:translate-y-0 active:scale-[0.99] active:bg-slate-50",
        "motion-reduce:transform-none motion-reduce:transition-none",
        className,
      )}
    >
      <Link href={"/san-pham/" + product.slug} className="flex flex-1 flex-col">
        <div className="relative aspect-square overflow-hidden bg-gradient-to-b from-slate-50/80 to-white">
          {discountPercent > 0 && (
            <span
              className={cn(
                "badge-shine absolute right-2 top-2 z-[1] inline-flex items-center",
                "rounded-full px-2 py-0.5 text-[11px] font-extrabold tracking-tight text-white",
                "shadow-md shadow-rose-500/25 ring-2 ring-white/90",
                "motion-safe:animate-badge-shimmer motion-safe:animate-pop-in",
              )}
              aria-label={`Giảm ${discountPercent}%`}
            >
              -{discountPercent}%
            </span>
          )}
          <img
            src={product?.image}
            alt={product.name}
            className="h-full w-full object-contain object-center transition-transform duration-300 ease-out group-hover:scale-[1.05] group-active:scale-100 motion-reduce:transition-none"
            loading="lazy"
          />
        </div>
        <div className="flex flex-1 flex-col gap-2 border-t border-slate-100 px-3 pb-3.5 pt-2.5 text-center">
          <h3 className="line-clamp-2 min-h-[2.5em] text-sm font-semibold leading-snug text-slate-900">
            {product.name}
          </h3>
          <div className="mt-auto flex flex-wrap items-baseline justify-center gap-1.5">
            <span className="text-[15px] font-bold text-brand-700">
              {formatCurrency(product.price) || "LIÊN HỆ"}
            </span>
            {Number(product.old_price) > Number(product.price) && (
              <span className="text-xs text-slate-400 line-through">
                {formatCurrency(product.old_price)}
              </span>
            )}
          </div>
        </div>
      </Link>
      <button
        type="button"
        disabled={!(stock > count)}
        aria-label={"Thêm " + product.name + " vào giỏ"}
        className="mx-3 mb-3 flex min-h-10 items-center justify-center gap-1 rounded-lg bg-brand-600 px-1 text-sm font-semibold text-white hover:bg-brand-700 disabled:cursor-default disabled:bg-slate-200 disabled:text-slate-600"
        onClick={() => dispatch(addToCart({
          product_id: id, name: product.name, price: Number(product.price),
          image: product.image, quantity: 1, stock,
        }))}
      >
        <ShoppingCart size={16} />
        <span aria-live="polite">{!stock ? "Hết hàng" : count ? "Trong giỏ (" + count + ")" : "Thêm vào giỏ"}</span>
      </button>
    </article>
  );
};

export default ProductCard;
