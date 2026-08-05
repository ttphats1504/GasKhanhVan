import handleAPI from "@/apis/handleAPI";
import { CustomBreadcrumbItem } from "@/components/common/CustomBreadcrumbs";
import GasCylinderPage from "@/components/gascylinder/GasCylinderPage";
import CategoryLayout from "@/layouts/CategoryLayout";
import Category from "@/models/Category";
import Brand from "@/models/Brand";
import { useRouter } from "next/router";
import { useEffect, useMemo, useState } from "react";
import ViewedProducts from "@/components/common/ViewedProducts";
import ProductCardSkeleton from "@/components/common/ProductCardSkeleton";
import PageHero from "@/components/common/PageHero";
import Container from "@/components/common/Container";

export const fetchCategoryBySlug = async (slug: string) => {
  try {
    const res: any = await handleAPI(`/api/categories/slug/${slug}`, "get");
    return res;
  } catch (err) {
    console.error("Failed to fetch category:", err);
    return null;
  }
};

export const fetchBrandBySlug = async (slug: string) => {
  try {
    const res: any = await handleAPI(`/api/brands/slug/${slug}`, "get");
    return res;
  } catch (err) {
    console.error("Failed to fetch brand:", err);
    return null;
  }
};

export default function CategoryPagePage() {
  const router = useRouter();
  const [breadcrumbs, setBreadcrumbs] = useState<CustomBreadcrumbItem[]>([]);
  const [category, setCategory] = useState<Category | null>(null);
  const [brand, setBrand] = useState<Brand | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);

  // Force scroll to top when component mounts or route changes
  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [router.asPath]);

  useEffect(() => {
    const loadData = async () => {
      let slugParam = router.query.slug;
      if (!slugParam) return;

      const slugArray = Array.isArray(slugParam) ? slugParam : [slugParam];
      const lastSlug = slugArray[slugArray.length - 1];

      // Kiểm tra nếu là trang khuyến mãi
      if (lastSlug === "khuyen-mai") {
        setIsFeatured(true);
        setBreadcrumbs([
          { label: "Trang chủ", href: "/" },
          { label: "Khuyến mãi", href: "/khuyen-mai" },
        ]);
        setLoading(false);
        return;
      }

      // Thử tìm category trước
      const cat = await fetchCategoryBySlug(lastSlug);
      if (cat) {
        setCategory(cat);
      } else {
        const b = await fetchBrandBySlug(lastSlug);
        if (b) setBrand(b);
      }

      // Tạo breadcrumbs
      const breadcrumbItems: CustomBreadcrumbItem[] = await Promise.all(
        slugArray.map(async (s, i) => {
          const catItem = await fetchCategoryBySlug(s);
          const brandItem = !catItem ? await fetchBrandBySlug(s) : null;
          return {
            label:
              catItem?.name ||
              brandItem?.name ||
              decodeURIComponent(s.replace(/-/g, " ")),
            href: "/" + slugArray.slice(0, i + 1).join("/"),
          };
        }),
      );

      setBreadcrumbs([{ label: "Trang chủ", href: "/" }, ...breadcrumbItems]);
      setIsFeatured(false);
      setLoading(false);
    };

    loadData();
  }, [router.query.slug]);

  const pageTitle = useMemo(() => {
    if (isFeatured) return "Khuyến mãi";
    if (category?.name) return category.name;
    if (brand?.name) return brand.name;
    const last = breadcrumbs[breadcrumbs.length - 1];
    return last?.label || "Sản phẩm";
  }, [isFeatured, category, brand, breadcrumbs]);

  if (loading) {
    return (
      <CategoryLayout>
        <div className="border-b border-slate-100 bg-slate-50/80 py-10 md:py-12">
          <div className="mx-auto h-8 w-48 animate-pulse rounded bg-slate-200" />
          <div className="mx-auto mt-3 h-4 w-40 animate-pulse rounded bg-slate-200" />
        </div>
        <Container className="py-6">
          <ProductCardSkeleton count={9} />
        </Container>
      </CategoryLayout>
    );
  }

  return (
    <CategoryLayout>
      <PageHero title={pageTitle} crumbs={breadcrumbs} />
      <GasCylinderPage
        cate={category || undefined}
        selectedBrand={brand?.id || null}
        isFeatured={isFeatured}
      />
      <Container className="pb-10 pt-2 md:pb-14">
        <ViewedProducts />
      </Container>
    </CategoryLayout>
  );
}
