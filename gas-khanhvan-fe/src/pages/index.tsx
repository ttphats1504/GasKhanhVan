import React, { useEffect, useState } from "react";
import PromotionCarousel from "@/components/common/PromotionCarousel";
import Incentives from "@/components/common/IncentivesSection";
import ProductSection from "@/components/home/ProductSection";
import FeaturedSection from "@/components/home/FeaturedSection";
import Head from "next/head";
import SaleBanner from "@/components/common/SaleBanner";
import HomeLayout from "@/layouts/HomeLayout";
import handleAPI from "@/apis/handleAPI";
import Category from "@/models/Category";
import Brand from "@/models/Brand";
import ProductCardSkeleton from "@/components/common/ProductCardSkeleton";
import { useRouter } from "next/router";
import Container from "@/components/common/Container";

export default function Home() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [router.asPath]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const categoryRes: any = await handleAPI("/api/categories", "get");
        setCategories(
          (categoryRes || []).filter((cat: any) => cat.slug !== "san-pham"),
        );
        const brandRes: any = await handleAPI("/api/brands", "get");
        setBrands(brandRes.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <>
      <Head>
        <title>Cửa Hàng Gas Khánh Vân - Gas Quận 7 Uy Tín Và Chất Lượng</title>
        <meta
          name="google-site-verification"
          content="1576YrYuw5N2zO2oH75ShLXhWDn9rbJAd8DSNBcQYIs"
        />
      </Head>
      <HomeLayout>
        {loading ? (
          <div className="bg-white">
            <div className="h-[280px] w-full animate-pulse bg-slate-200 sm:h-[360px] md:h-[440px] lg:h-[520px]" />
            <Container className="py-4">
              <ProductCardSkeleton count={8} />
            </Container>
          </div>
        ) : (
          <div className="bg-white pb-4">
            <PromotionCarousel />
            <Incentives />
            <SaleBanner />
            <FeaturedSection />

            <Container className="mt-7 md:mt-9">
              <div className="mb-5 flex flex-col items-center md:mb-6">
                <p className="section-kicker">Danh mục nổi bật</p>
                <h2 className="section-title-center mt-1.5">Sản phẩm</h2>
              </div>
            </Container>

            {categories.map((cat: any) =>
              cat.children && cat.children.length > 0 ? (
                cat.children.map((child: Category) => (
                  <div key={"cat-" + child.id} className="section-soft-divide">
                    <ProductSection title={child.name} categoryId={child.id} />
                  </div>
                ))
              ) : (
                <div key={"cat-" + cat.id} className="section-soft-divide">
                  <ProductSection title={cat.name} categoryId={cat.id} />
                </div>
              ),
            )}

            {brands.map((brand: any) => (
              <div key={"brand-" + brand.id} className="section-soft-divide">
                <ProductSection title={brand.name} brandId={brand.id} />
              </div>
            ))}
          </div>
        )}
      </HomeLayout>
    </>
  );
}
