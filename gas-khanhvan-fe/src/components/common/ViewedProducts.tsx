"use client";

import { useEffect, useState } from "react";
import ProductCard from "./ProductCard";
import Product from "@/models/Product";
import { cn } from "@/lib/utils";

interface ViewedProductsProps {
  excludeProductId?: number;
  pageSize?: number;
  className?: string;
}

const ViewedProducts = ({
  excludeProductId,
  pageSize = 4,
  className,
}: ViewedProductsProps) => {
  const [viewedProducts, setViewedProducts] = useState<Product[]>([]);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const stored = JSON.parse(
      localStorage.getItem("viewedProducts") || "[]",
    ) as Product[];
    let filtered = stored;
    if (excludeProductId) {
      filtered = stored.filter(
        (p) => parseInt(String(p.id)) !== excludeProductId,
      );
    }
    setViewedProducts(filtered);
    setCurrentPage(1);
  }, [excludeProductId]);

  if (!viewedProducts.length) return null;

  const total = viewedProducts.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const startIndex = (currentPage - 1) * pageSize;
  const pagedProducts = viewedProducts.slice(startIndex, startIndex + pageSize);

  return (
    <section className={cn("mt-2", className)}>
      <h2 className="section-title mb-4">Sản phẩm đã xem</h2>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 md:gap-4">
        {pagedProducts.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
      {totalPages > 1 && (
        <div className="mt-5 flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="h-9 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 disabled:opacity-40"
          >
            Trước
          </button>
          <span className="text-sm tabular-nums text-slate-500">
            {currentPage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            className="h-9 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 disabled:opacity-40"
          >
            Sau
          </button>
        </div>
      )}
    </section>
  );
};

export default ViewedProducts;
