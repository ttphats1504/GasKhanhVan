"use client";

import React from "react";
import Product from "@/models/Product";
import formatCurrency from "@/utils/formatCurrency";
import { useRouter } from "next/router";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface ProductCardProps {
  product: Product;
  className?: string;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, className }) => {
  const router = useRouter();

  const discountPercent =
    product.old_price && Number(product.old_price) > Number(product.price)
      ? Math.round(
          ((Number(product.old_price) - Number(product.price)) /
            Number(product.old_price)) *
            100,
        )
      : 0;

  const go = () => router.push("/san-pham/" + product.slug);

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={go}
      onKeyDown={(e) => e.key === "Enter" && go()}
      className={cn(
        /* overflow-hidden clips media (khung vàng trong ảnh) to same radius as card border */
        "group flex h-full cursor-pointer flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors duration-150",
        "hover:border-slate-300 active:bg-slate-50",
        className,
      )}
    >
      {/* Media flush to card edges — no inset padding so gold frame matches border */}
      <div className="relative aspect-square overflow-hidden bg-white">
        {discountPercent > 0 && (
          <Badge
            variant="sale"
            className="absolute left-0 top-2.5 z-[1] rounded-l-none rounded-r-md px-2.5 py-1 shadow-sm"
          >
            -{discountPercent}%
          </Badge>
        )}
        <img
          src={product?.image}
          alt={product.name}
          /* contain = full gold frame visible; no padding = flush to card clip */
          className="h-full w-full object-contain object-center transition-transform duration-300 group-hover:scale-[1.02]"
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
    </article>
  );
};

export default ProductCard;
