"use client";

import React from "react";
import Product from "@/models/Product";
import formatCurrency from "@/utils/formatCurrency";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useAppSelector } from "@/redux/hooks";
import { DeliveryButton, useAddToCart } from "@/components/common/CartFeedback";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
  className?: string;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, className }) => {
  const add = useAddToCart();
  const id = String(product.id);
  const count = useAppSelector(state =>
    state.cart.items.find(item => item.product_id === id)?.quantity ?? 0
  );
  const stock = Number(product.stock);

  const item = {
    product_id: id, name: product.name, price: Number(product.price),
    image: product.image, quantity: 1, stock,
  };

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
        "relative card-shine group flex h-full cursor-pointer flex-col overflow-hidden rounded-xl border border-slate-200 bg-white",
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
        className="absolute left-1 top-1 z-[2] grid size-11 place-items-center rounded-full border border-brand-100 bg-white/95 text-brand-700 shadow-sm hover:bg-brand-50 disabled:text-slate-400"
        onClick={event => add(item, event.currentTarget)}
      >
        <ShoppingCart size={18} />
      </button>
      <div className="mx-1.5 mb-2 flex sm:mx-3 sm:mb-3">
        <DeliveryButton item={item} inCart={count} />
      </div>
    </article>
  );
};

export default ProductCard;
