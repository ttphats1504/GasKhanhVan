"use client";

import Container from "../common/Container";
import ProductCard from "../common/ProductCard";
import handleAPI from "@/apis/handleAPI";
import { useEffect, useState } from "react";
import Product from "@/models/Product";
import { cn } from "@/lib/utils";
import { FadeIn, Stagger, StaggerItem } from "@/components/motion/MotionBits";

type ProductSectionProps = {
  title: string;
  categoryId?: number;
  brandId?: number;
  isFeatured?: boolean;
};

const fetchProductDatas = async (
  page = 1,
  limit = 6,
  categoryId?: number,
  brandId?: number,
  isFeatured?: boolean,
) => {
  let api = "/api/products?page=" + page + "&limit=" + limit;
  if (categoryId) api += "&typeId=" + categoryId;
  if (brandId) api += "&brandId=" + brandId;
  if (isFeatured) api += "&featured=true";
  try {
    return await handleAPI(api, "get");
  } catch (error) {
    console.error("Error fetching Products:", error);
    return null;
  }
};

function usePageSize() {
  const [limit, setLimit] = useState(6);
  useEffect(() => {
    const calc = () => {
      const w = window.innerWidth;
      if (w < 640) setLimit(4);
      else if (w < 768) setLimit(6);
      else if (w < 1024) setLimit(8);
      else setLimit(12);
    };
    calc();
    window.addEventListener("resize", calc);
    return () => window.removeEventListener("resize", calc);
  }, []);
  return limit;
}

export default function ProductSection({
  title,
  categoryId,
  brandId,
  isFeatured,
}: ProductSectionProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const limit = usePageSize();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const res: any = await fetchProductDatas(
        page,
        limit,
        categoryId,
        brandId,
        isFeatured,
      );
      if (!cancelled && res) {
        setProducts(res.data || []);
        setTotalItems(res.totalItems || 0);
      }
      if (!cancelled) setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [page, limit, categoryId, brandId, isFeatured]);

  useEffect(() => {
    setPage(1);
  }, [limit, categoryId, brandId, isFeatured]);

  if (!loading && products.length <= 0) return null;

  const totalPages = Math.max(1, Math.ceil(totalItems / limit));

  return (
    <section className="border-t border-slate-100/80 bg-white py-5 first:border-t-0 md:py-6">
      <Container>
        <FadeIn y={10}>
          <h3 className="section-title mb-3.5 md:mb-4">{title}</h3>
        </FadeIn>

        <Stagger
          className={cn(
            "grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3",
            "md:grid-cols-4 md:gap-4 lg:grid-cols-4 xl:grid-cols-6",
          )}
          stagger={0.04}
        >
          {products.map((product) => (
            <StaggerItem key={product.id}>
              <ProductCard product={product} />
            </StaggerItem>
          ))}
        </Stagger>

        {totalItems > limit && (
          <FadeIn
            className="mt-5 flex items-center justify-center gap-2"
            delay={0.05}
          >
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="h-9 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 disabled:opacity-40"
            >
              Trước
            </button>
            <span className="text-sm text-slate-500">
              {page} / {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="h-9 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 disabled:opacity-40"
            >
              Sau
            </button>
          </FadeIn>
        )}
      </Container>
    </section>
  );
}
