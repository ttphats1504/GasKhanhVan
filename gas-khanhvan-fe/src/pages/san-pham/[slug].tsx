"use client";

import { useRouter } from "next/router";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Gift,
  Phone,
  ShoppingCart,
  Truck,
  ShieldCheck,
  Headphones,
  Minus,
  Plus,
  Star,
} from "lucide-react";
import MainLayout from "@/layouts/MainLayout";
import ProductCard from "@/components/common/ProductCard";
import handleAPI from "@/apis/handleAPI";
import Product from "@/models/Product";
import formatCurrency from "@/utils/formatCurrency";
import ViewedProducts from "@/components/common/ViewedProducts";
import ProductCardSkeleton from "@/components/common/ProductCardSkeleton";
import PageHero from "@/components/common/PageHero";
import Container from "@/components/common/Container";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { addToCart } from "@/redux/slices/cartSlice";
import { FadeIn, Stagger, StaggerItem } from "@/components/motion/MotionBits";
import { NextSeo } from "next-seo";
import JsonLd from "@/components/seo/JsonLd";
import { absoluteUrl, SITE_NAME, SITE_URL } from "@/lib/seo";

const RELATED_PAGE_SIZE = 4;
const TOP_PRODUCTS_LIMIT = 5;

const fetchRelatedProducts = async (
  typeId: number | string,
  excludeId: number | string,
) => {
  try {
    const res: any = await handleAPI(
      `/api/products?page=1&limit=48&typeId=${typeId}`,
      "get",
    );
    const list: Product[] = res?.data || [];
    return list.filter((p) => String(p.id) !== String(excludeId));
  } catch (error) {
    console.error("Error fetching related products:", error);
    return [] as Product[];
  }
};

const fetchTopProducts = async (excludeId: number | string) => {
  try {
    // Prefer featured; fallback to latest list
    let res: any = await handleAPI(
      "/api/products?page=1&limit=12&featured=true",
      "get",
    );
    let list: Product[] = res?.data || [];
    if (list.length < 3) {
      res = await handleAPI("/api/products?page=1&limit=12", "get");
      list = res?.data || [];
    }
    return list
      .filter((p) => String(p.id) !== String(excludeId))
      .slice(0, TOP_PRODUCTS_LIMIT);
  } catch (error) {
    console.error("Error fetching top products:", error);
    return [] as Product[];
  }
};

const ProductDetail = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { slug } = router.query;
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [topProducts, setTopProducts] = useState<Product[]>([]);
  const [relatedPage, setRelatedPage] = useState(1);
  const [product, setProduct] = useState<Product>();
  const [loading, setLoading] = useState(true);
  const [expand, setExpand] = useState(false);
  const [tab, setTab] = useState<"info" | "review">("info");
  const [quantity, setQuantity] = useState(1);
  const [toast, setToast] = useState("");

  const inCart = useAppSelector(state =>
    state.cart.items.find(item => item.product_id === String(product?.id))?.quantity ?? 0
  );
  const remaining = Number(product?.stock) - inCart;
  const handleAddToCart = () => {
    if (!product) return;
    dispatch(
      addToCart({
        product_id: String(product.id),
        stock: Number(product.stock),
        name: product.name,
        price: Number(product.price),
        quantity,
        image: product.image,
      }),
    );
    setQuantity(1);
    setToast("Đã thêm " + quantity + " sản phẩm vào giỏ hàng!");
    window.setTimeout(() => setToast(""), 2500);
  };

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        if (slug) {
          const res: any = await handleAPI("/api/products/slug/" + slug, "get");
          setProduct(res);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    if (slug) fetchProduct();
  }, [slug]);

  useEffect(() => {
    if (!product) return;
    setRelatedPage(1);
    void fetchRelatedProducts(product.typeId, product.id).then(
      setRelatedProducts,
    );
    void fetchTopProducts(product.id).then(setTopProducts);
  }, [product]);

  const relatedTotalPages = Math.max(
    1,
    Math.ceil(relatedProducts.length / RELATED_PAGE_SIZE),
  );
  const pagedRelated = useMemo(() => {
    const start = (relatedPage - 1) * RELATED_PAGE_SIZE;
    return relatedProducts.slice(start, start + RELATED_PAGE_SIZE);
  }, [relatedProducts, relatedPage]);

  useEffect(() => {
    if (!product) return;
    const stored = JSON.parse(
      localStorage.getItem("viewedProducts") || "[]",
    ) as Product[];
    const filtered = stored.filter((p) => p.id !== product.id);
    localStorage.setItem(
      "viewedProducts",
      JSON.stringify([product, ...filtered].slice(0, 50)),
    );
  }, [product]);

  const savePrice = useMemo(() => {
    if (!product?.old_price) return 0;
    const n = Number(product.old_price) - Number(product.price);
    return n > 0 ? n : 0;
  }, [product]);

  const crumbs = [
    { label: "Trang chủ", href: "/" },
    { label: "Sản phẩm", href: "/san-pham" },
    { label: product?.name || "Chi tiết" },
  ];

  if (loading) {
    return (
      <MainLayout fullBleed>
        <PageHero title="Sản phẩm" crumbs={crumbs} />
        <Container className="py-6 md:py-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="aspect-square animate-pulse rounded-2xl bg-slate-100" />
            </div>
            <div className="space-y-3 lg:col-span-4">
              <div className="h-7 w-3/4 animate-pulse rounded bg-slate-100" />
              <div className="h-5 w-1/3 animate-pulse rounded bg-slate-100" />
              <div className="h-10 w-1/2 animate-pulse rounded bg-slate-100" />
            </div>
            <div className="lg:col-span-3">
              <div className="h-48 animate-pulse rounded-2xl bg-slate-100" />
            </div>
          </div>
          <div className="mt-8">
            <ProductCardSkeleton count={4} />
          </div>
        </Container>
      </MainLayout>
    );
  }

  if (!product) {
    return (
      <MainLayout fullBleed>
        <PageHero title="Không tìm thấy" crumbs={crumbs} />
        <Container className="py-16">
          <div className="mx-auto max-w-md rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-12 text-center">
            <p className="text-lg font-bold text-slate-900">
              Không tìm thấy sản phẩm
            </p>
            <p className="mt-2 text-sm text-slate-500">
              Sản phẩm không tồn tại hoặc đã bị xóa.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Button onClick={() => router.push("/")}>Về trang chủ</Button>
              <Button variant="outline" onClick={() => router.back()}>
                Quay lại
              </Button>
            </div>
          </div>
        </Container>
      </MainLayout>
    );
  }

  const inStock = Number(product.stock) > 0;
  const productUrl = absoluteUrl("/san-pham/" + product.slug);
  const productDesc =
    (typeof product.description === "string"
      ? product.description
          .replace(/<[^>]+>/g, " ")
          .replace(/\s+/g, " ")
          .trim()
      : "") || `${product.name} — mua tại ${SITE_NAME}. Giao gas nhanh Quận 7.`;

  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: [product.image].filter(Boolean),
    description: productDesc.slice(0, 300),
    sku: String(product.id),
    brand: {
      "@type": "Brand",
      name: SITE_NAME,
    },
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "VND",
      price: Number(product.price) || 0,
      availability: inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: SITE_NAME,
      },
    },
  };

  return (
    <MainLayout fullBleed>
      <NextSeo
        title={product.name}
        description={productDesc.slice(0, 160)}
        canonical={productUrl}
        openGraph={{
          type: "product",
          url: productUrl,
          title: product.name,
          description: productDesc.slice(0, 160),
          images: product.image
            ? [{ url: product.image, alt: product.name }]
            : undefined,
        }}
      />
      <JsonLd data={productLd} />
      {/* Compact crumbs only — no big PageHero title (duplicates product name) */}
      <div className="border-b border-slate-100 bg-white">
        <Container className="py-3 md:py-3.5">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1 text-sm text-slate-500">
              {crumbs.map((c, i) => {
                const last = i === crumbs.length - 1;
                return (
                  <li key={i} className="flex items-center gap-1">
                    {i > 0 && (
                      <span className="text-slate-300" aria-hidden>
                        /
                      </span>
                    )}
                    {c.href && !last ? (
                      <Link
                        href={c.href}
                        className="font-medium transition-colors hover:text-brand-700"
                      >
                        {c.label}
                      </Link>
                    ) : (
                      <span
                        className={
                          last
                            ? "line-clamp-1 font-medium text-slate-800"
                            : "font-medium text-slate-500"
                        }
                      >
                        {c.label}
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>
        </Container>
      </div>

      <Container className="py-5 md:py-8">
        {toast ? (
          <div className="mb-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-800">
            {toast}
          </div>
        ) : null}

        {/* Main + sticky right column (policy + top products) */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
          {/* LEFT: gallery + buy box + tabs */}
          <div className="min-w-0 space-y-5 lg:col-span-9">
            <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-12 md:gap-6">
              {/* Gallery */}
              <FadeIn y={14} className="md:col-span-6">
                <div className="relative overflow-hidden rounded-2xl border border-slate-100 bg-slate-50">
                  <span
                    className={cn(
                      "absolute left-3 top-3 z-10 rounded-full px-2.5 py-1 text-[11px] font-bold text-white",
                      inStock ? "bg-green-600" : "bg-red-500",
                    )}
                  >
                    {inStock ? "Còn hàng" : "Hết hàng"}
                  </span>
                  <img
                    src={product.image}
                    alt={product.name}
                    className="aspect-square w-full object-contain p-3 sm:p-5"
                  />
                </div>
              </FadeIn>

              {/* Buy box */}
              <FadeIn y={14} delay={0.06} className="md:col-span-6">
                <h1 className="m-0 text-xl font-bold tracking-tight text-slate-900 md:text-2xl">
                  {product.name}
                </h1>
                <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                  <span aria-hidden="true" className="inline-flex items-center gap-0.5 text-amber-500">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-3.5 w-3.5 fill-amber-400"
                      />
                    ))}
                  </span>
                  <span>5/5<span className="sr-only"> sao</span></span>
                </div>

                <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
                  <p className="m-0 text-2xl font-extrabold tracking-tight text-brand-700 md:text-3xl">
                    {product.price ? formatCurrency(product.price) : "LIÊN HỆ"}
                    <span className="ml-2 text-xs font-medium text-slate-400">
                      (Đã gồm VAT)
                    </span>
                  </p>
                  {Number(product.old_price) > 0 ? (
                    <p className="mt-1 text-sm text-slate-500">
                      Giá thị trường:{" "}
                      <span className="line-through">
                        {formatCurrency(product.old_price)}
                      </span>
                    </p>
                  ) : null}
                  {savePrice > 0 ? (
                    <span className="mt-2 inline-flex rounded-full bg-red-50 px-2.5 py-1 text-xs font-bold text-red-600">
                      Tiết kiệm {formatCurrency(savePrice)}
                    </span>
                  ) : (
                    <span className="mt-2 inline-flex rounded-full bg-green-50 px-2.5 py-1 text-xs font-bold text-green-700">
                      Giá tốt
                    </span>
                  )}
                </div>

                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <a
                    href="https://zalo.me/0937762979"
                    target="_blank"
                    rel="noreferrer"
                    className="flex flex-col items-center justify-center rounded-xl bg-[#0068ff] px-3 py-3 text-center text-white transition-colors hover:bg-[#0054cc]"
                  >
                    <span className="flex items-center gap-2 text-sm font-bold">
                      <img src="/assets/zalo.png" alt="" className="h-5 w-5" />
                      Liên hệ Zalo
                    </span>
                    <span className="mt-0.5 text-[11px] text-white/80">
                      Hỗ trợ tức thì
                    </span>
                  </a>
                  <a
                    href="tel:02837731612"
                    className="flex flex-col items-center justify-center rounded-xl border border-brand-200 bg-orange-50 px-3 py-3 text-center transition-colors hover:bg-orange-100"
                  >
                    <span className="flex items-center gap-2 text-sm font-bold text-brand-800">
                      <Phone className="h-4 w-4" />
                      Gọi đặt ngay
                    </span>
                    <span className="mt-0.5 text-[11px] text-slate-500">
                      028 3773 1612
                    </span>
                  </a>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white">
                    <button
                      type="button"
                      aria-label="Giảm"
                      className="flex h-11 w-11 items-center justify-center text-slate-600 hover:bg-slate-50"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-[2.5rem] text-center text-sm font-bold tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Tăng"
                      disabled={quantity >= remaining}
                      className="flex h-11 w-11 items-center justify-center text-slate-600 hover:bg-slate-50"
                      onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <Button
                    size="lg"
                    className="h-11 flex-1 gap-2"
                    disabled={!inStock || quantity > remaining}
                    onClick={handleAddToCart}
                  >
                    <ShoppingCart className="h-4 w-4" />
                    {!inStock ? "Hết hàng" : quantity > remaining ? "Đã đạt giới hạn tồn kho" : "Thêm vào giỏ hàng"}
                  </Button>
                </div>

                {product.description ? (
                  <div className="mt-4 rounded-2xl border border-amber-200 bg-gradient-to-b from-amber-50 to-orange-50/40 p-4 shadow-sm shadow-amber-900/5 sm:p-5">
                    <div className="mb-3 flex items-center gap-2 text-amber-900">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500/15 text-amber-700">
                        <Gift className="h-4 w-4" />
                      </span>
                      <span className="text-[15px] font-bold tracking-tight">
                        Ưu đãi thêm
                      </span>
                    </div>
                    <div
                      className={cn(
                        "prose prose-sm max-w-none text-[14px] leading-relaxed text-slate-800",
                        "[&_li]:my-1.5 [&_p]:my-1.5 [&_strong]:font-bold [&_strong]:text-slate-900",
                        "[&_ul]:my-2 [&_ul]:list-none [&_ul]:pl-0",
                      )}
                      dangerouslySetInnerHTML={{ __html: product.description }}
                    />
                  </div>
                ) : null}
              </FadeIn>
            </div>

            {/* Tabs sit under gallery+buy — no empty stretch */}
            <FadeIn
              y={12}
              delay={0.04}
              className="rounded-2xl border border-slate-100 bg-white"
            >
              <div className="flex border-b border-slate-100">
                {[
                  { id: "info" as const, label: "Thông tin sản phẩm" },
                  { id: "review" as const, label: "Đánh giá" },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={cn(
                      "relative px-4 py-3 text-sm font-semibold transition-colors",
                      tab === t.id
                        ? "text-brand-700"
                        : "text-slate-500 hover:text-slate-800",
                    )}
                  >
                    {t.label}
                    {tab === t.id ? (
                      <span className="absolute inset-x-4 bottom-0 h-0.5 rounded-full bg-brand-600" />
                    ) : null}
                  </button>
                ))}
              </div>
              <div className="p-4 md:p-5">
                {tab === "info" ? (
                  <>
                    <div
                      className={cn(
                        "prose prose-slate max-w-none text-sm leading-relaxed md:text-[15px]",
                        !expand && "max-h-80 overflow-hidden md:max-h-none",
                      )}
                      dangerouslySetInnerHTML={{
                        __html:
                          product.description2 || "<p>Đang cập nhật...</p>",
                      }}
                    />
                    <button
                      type="button"
                      className="mt-3 text-sm font-semibold text-brand-700 md:hidden"
                      onClick={() => setExpand((v) => !v)}
                    >
                      {expand ? "Thu gọn" : "Xem thêm"}
                    </button>
                  </>
                ) : (
                  <p className="m-0 text-sm text-slate-500">
                    Chưa có đánh giá nào. Hãy là người đầu tiên đánh giá sản
                    phẩm này.
                  </p>
                )}
              </div>
            </FadeIn>
          </div>

          {/* RIGHT sticky: policy + top products */}
          <FadeIn y={16} delay={0.1} className="lg:col-span-3">
            <div className="space-y-4 lg:sticky lg:top-24">
              <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                <h3 className="m-0 text-sm font-bold text-brand-700">
                  Chính sách Gas Khánh Vân
                </h3>
                <ul className="mt-3 space-y-3">
                  {[
                    {
                      icon: Truck,
                      t: "Giao hàng nhanh",
                      d: "Miễn phí trong bán kính 5km",
                    },
                    {
                      icon: ShieldCheck,
                      t: "Bảo hành chính hãng",
                      d: "Sản phẩm chính hãng, đủ giấy tờ",
                    },
                    {
                      icon: Headphones,
                      t: "Hỗ trợ 24/7",
                      d: "Hotline 028 3773 1612",
                    },
                  ].map((item) => (
                    <li key={item.t} className="flex gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-brand-600 ring-1 ring-slate-200">
                        <item.icon className="h-4 w-4" />
                      </span>
                      <span>
                        <span className="block text-sm font-semibold text-slate-900">
                          {item.t}
                        </span>
                        <span className="block text-xs text-slate-500">
                          {item.d}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {topProducts.length > 0 ? (
                <div className="rounded-2xl border border-slate-100 bg-white p-4">
                  <h3 className="mb-3.5 text-[15px] font-bold text-slate-900">
                    Sản phẩm nổi bật
                  </h3>
                  <ul className="divide-y divide-slate-100">
                    {topProducts.map((p) => (
                      <li key={p.id}>
                        <Link
                          href={"/san-pham/" + p.slug}
                          className="flex items-center gap-3 py-3 transition-colors hover:bg-orange-50/70"
                        >
                          <div className="h-[4.5rem] w-[4.5rem] shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-white">
                            <img
                              src={p.image}
                              alt=""
                              className="h-full w-full object-contain object-center p-1"
                            />
                          </div>
                          <span className="min-w-0 flex-1">
                            <span className="line-clamp-2 text-sm font-semibold leading-snug text-slate-900">
                              {p.name}
                            </span>
                            <span className="mt-1 block text-[15px] font-extrabold text-brand-700">
                              {formatCurrency(p.price)}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </FadeIn>
        </div>

        {relatedProducts.length > 0 ? (
          <section className="mt-10">
            <FadeIn
              y={10}
              className="mb-4 flex flex-wrap items-end justify-between gap-2"
            >
              <h2 className="section-title m-0">Sản phẩm liên quan</h2>
              <p className="m-0 text-sm text-slate-500">
                {relatedProducts.length} sản phẩm
              </p>
            </FadeIn>
            <Stagger
              className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 md:gap-4"
              stagger={0.04}
            >
              {pagedRelated.map((p) => (
                <StaggerItem key={p.id}>
                  <ProductCard product={p} />
                </StaggerItem>
              ))}
            </Stagger>
            {relatedTotalPages > 1 && (
              <FadeIn
                className="mt-5 flex items-center justify-center gap-2"
                delay={0.05}
              >
                <button
                  type="button"
                  disabled={relatedPage <= 1}
                  onClick={() => setRelatedPage((p) => Math.max(1, p - 1))}
                  className="h-9 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 disabled:opacity-40"
                >
                  Trước
                </button>
                <span className="text-sm tabular-nums text-slate-500">
                  {relatedPage} / {relatedTotalPages}
                </span>
                <button
                  type="button"
                  disabled={relatedPage >= relatedTotalPages}
                  onClick={() =>
                    setRelatedPage((p) => Math.min(relatedTotalPages, p + 1))
                  }
                  className="h-9 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 disabled:opacity-40"
                >
                  Sau
                </button>
              </FadeIn>
            )}
          </section>
        ) : null}

        <FadeIn as="section" y={12} className="mt-10">
          <ViewedProducts excludeProductId={parseInt(String(product.id))} />
        </FadeIn>
      </Container>
    </MainLayout>
  );
};

export default ProductDetail;
