import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { Flame } from "lucide-react";
import FilterSideBar, { FilterOptions } from "../common/FilterSidebar";
import ProductCard from "../common/ProductCard";
import handleAPI from "@/apis/handleAPI";
import Product from "../../../../gkv-admin/src/models/Product";
import Category from "@/models/Category";
import Brand from "@/models/Brand";
import BrandsCarousel from "../common/BrandsCarousel";
import ProductCardSkeleton from "../common/ProductCardSkeleton";
import SortBar, { SortOption } from "../common/SortBar";
import Container from "../common/Container";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface Props {
  cate: Category | undefined;
  selectedBrand?: number | null;
  isFeatured?: boolean;
}

const fetchCategoryById = async (categoryId: number) => {
  const api = `/api/categories/${categoryId}`;
  try {
    const res = await handleAPI(api, "get");
    return res;
  } catch (error) {
    console.error("Error fetching Products:", error);
    return [];
  }
};

const fetchBannerImages = async () => {
  const api = "/api/banners";
  try {
    const res = await handleAPI(api, "get");
    return res;
  } catch (error) {
    console.error("Error fetching Banners:", error);
    return [];
  }
};

const GasCylinderPage = ({
  cate,
  selectedBrand: selectedBrandProp,
  isFeatured,
}: Props) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState<Category | null>();
  const [banners, setBanners] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [selectedBrand, setSelectedBrand] = useState<number | null>(
    selectedBrandProp || null,
  );
  const [sortOption, setSortOption] = useState<SortOption>("default");
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({});

  // Cập nhật selectedBrand nếu prop thay đổi từ ngoài
  useEffect(() => {
    setSelectedBrand(selectedBrandProp || null);
  }, [selectedBrandProp]);

  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const res: any = await handleAPI("/api/brands", "get");
        setBrands(res?.data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchBrands();
  }, []);

  useEffect(() => {
    setProducts([]);
    setBanners([]);
    setCategory(null);

    const fetchData = async () => {
      setLoading(true);

      let typeIds: number[] = [];
      if (cate) {
        typeIds.push(cate.id);
        // Nếu category có children, lấy id của children
        if (cate.children && cate.children.length > 0) {
          typeIds.push(...cate.children.map((c) => c.id));
        }
      }

      let productApi = "/api/products?";

      // Nếu là trang khuyến mãi, chỉ lấy sản phẩm featured
      if (isFeatured) {
        productApi += `featured=true`;
      } else {
        if (selectedBrand) {
          productApi += `brandId=${selectedBrand}`;
          if (typeIds.length) productApi += `&typeId=${typeIds.join(",")}`;
        } else if (typeIds.length) {
          productApi += `typeId=${typeIds.join(",")}`;
        }
      }

      const [productRes, bannerRes, cateRes]: any = await Promise.all([
        handleAPI(productApi, "get"),
        fetchBannerImages(),
        cate ? fetchCategoryById(cate.id) : Promise.resolve(null),
      ]);

      if (productRes?.totalItems) setProducts(productRes.data);
      if (cateRes) setCategory(cateRes);

      // Filter banners by categoryId
      if (bannerRes?.length && cate) {
        const categoryBanners = bannerRes.filter(
          (b: any) => Number(b.categoryId) === Number(cate.id),
        );
        setBanners(categoryBanners.map((b: any) => b.image));
      } else {
        setBanners([]);
      }

      setLoading(false);
    };

    fetchData();
  }, [cate?.id, selectedBrand, isFeatured]);

  const titleText = selectedBrand
    ? brands.find((b) => b.id === selectedBrand)?.name
    : category?.name;

  // Lọc và sắp xếp sản phẩm
  const filteredAndSortedProducts = useMemo(() => {
    let filtered = [...products];

    // Apply filters
    if (filterOptions.priceRange) {
      const [min, max] = filterOptions.priceRange;
      filtered = filtered.filter(
        (p) => Number(p.price) >= min && Number(p.price) <= max,
      );
    }

    if (filterOptions.brands && filterOptions.brands.length > 0) {
      filtered = filtered.filter((p) =>
        filterOptions.brands!.includes(p.brandId),
      );
    }

    if (filterOptions.featured) {
      filtered = filtered.filter((p) => p.isFeatured === 1);
    }

    if (filterOptions.isNew) {
      // Sản phẩm mới: tạo trong vòng 30 ngày
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      filtered = filtered.filter((p) => {
        const createdDate = new Date(p.createdAt || 0);
        return createdDate >= thirtyDaysAgo;
      });
    }

    if (filterOptions.isBestSeller) {
      // Giả sử có field sold_count hoặc dùng isFeatured làm best seller
      filtered = filtered.filter((p) => p.isFeatured === 1);
    }

    // Apply sorting
    switch (sortOption) {
      case "price-asc":
        return filtered.sort((a, b) => Number(a.price) - Number(b.price));

      case "price-desc":
        return filtered.sort((a, b) => Number(b.price) - Number(a.price));

      case "name-asc":
        return filtered.sort((a, b) => a.name.localeCompare(b.name, "vi"));

      case "name-desc":
        return filtered.sort((a, b) => b.name.localeCompare(a.name, "vi"));

      case "newest":
        return filtered.sort((a, b) => {
          const dateA = new Date(a.createdAt || 0).getTime();
          const dateB = new Date(b.createdAt || 0).getTime();
          return dateB - dateA;
        });

      case "discount":
        return filtered.sort((a, b) => {
          const discountA =
            a.old_price && a.old_price > a.price
              ? ((Number(a.old_price) - Number(a.price)) /
                  Number(a.old_price)) *
                100
              : 0;
          const discountB =
            b.old_price && b.old_price > b.price
              ? ((Number(b.old_price) - Number(b.price)) /
                  Number(b.old_price)) *
                100
              : 0;
          return discountB - discountA;
        });

      default:
        return filtered;
    }
  }, [products, sortOption, filterOptions]);

  return (
    <div className="bg-white pb-10 md:pb-14">
      {/* Category banners — full width soft frame */}
      {!isFeatured && banners.length > 0 && (
        <Container className="pt-4 md:pt-6">
          <div className="overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
            <div className="flex snap-x snap-mandatory gap-0 overflow-x-auto">
              {banners.map((url, index) => (
                <img
                  key={index}
                  src={url}
                  alt={`Banner ${index + 1}`}
                  className="h-40 w-full min-w-full snap-center object-cover sm:h-52 md:h-64 lg:h-72"
                />
              ))}
            </div>
          </div>
        </Container>
      )}

      {isFeatured && (
        <Container className="pt-5 md:pt-6">
          <div className="flex items-center gap-3 rounded-2xl border border-orange-100 bg-orange-50/70 px-4 py-3.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white">
              <Flame className="h-5 w-5" />
            </span>
            <div>
              <p className="m-0 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-700">
                Ưu đãi
              </p>
              <h2 className="m-0 text-lg font-bold text-slate-900 md:text-xl">
                Sản phẩm khuyến mãi
              </h2>
            </div>
          </div>
        </Container>
      )}

      {!isFeatured && brands.length > 0 && (
        <Container className="pt-4 md:pt-5">
          <BrandsCarousel
            brands={brands}
            onSelect={(brandId) => setSelectedBrand(brandId)}
            selectedBrand={selectedBrand}
          />
        </Container>
      )}

      {/* Fiama shop layout: sidebar left · grid right */}
      <Container className="mt-5 md:mt-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          <aside className="order-2 lg:order-1 lg:col-span-3">
            <div className="lg:sticky lg:top-24">
              <FilterSideBar
                title="Danh mục sản phẩm"
                onFilterChange={setFilterOptions}
              />
            </div>
          </aside>

          <div className="order-1 min-w-0 lg:order-2 lg:col-span-9">
            {titleText && (
              <h2 className="section-title mb-3 md:mb-4">{titleText}</h2>
            )}

            {!loading && (
              <SortBar
                value={sortOption}
                onChange={setSortOption}
                totalItems={filteredAndSortedProducts.length}
                className="mb-4"
              />
            )}

            {loading ? (
              <ProductCardSkeleton count={9} />
            ) : filteredAndSortedProducts.length > 0 ? (
              <div
                className={cn(
                  "grid grid-cols-2 gap-2.5 sm:grid-cols-2 sm:gap-3",
                  "md:grid-cols-3 md:gap-4 xl:grid-cols-3",
                )}
              >
                {filteredAndSortedProducts.map((cylinder: any) => (
                  <ProductCard key={cylinder.id} product={cylinder} />
                ))}
              </div>
            ) : (
              <div className="flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-12 text-center">
                <p className="m-0 text-lg font-bold text-slate-900">
                  Chưa có sản phẩm nào
                </p>
                <p className="mt-2 max-w-sm text-sm text-slate-500">
                  Danh mục này hiện chưa có sản phẩm. Vui lòng quay lại sau hoặc
                  khám phá các danh mục khác.
                </p>
                <Button asChild className="mt-5">
                  <Link href="/">Về trang chủ</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </Container>
    </div>
  );
};

export default GasCylinderPage;
