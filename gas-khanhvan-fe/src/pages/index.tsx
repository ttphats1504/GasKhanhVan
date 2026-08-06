import React, { useEffect, useMemo, useState } from "react";
import PromotionCarousel from "@/components/common/PromotionCarousel";
import Incentives from "@/components/common/IncentivesSection";
import ProductSection from "@/components/home/ProductSection";
import FeaturedSection from "@/components/home/FeaturedSection";
import { NextSeo } from "next-seo";
import SaleBanner from "@/components/common/SaleBanner";
import HomeLayout from "@/layouts/HomeLayout";
import handleAPI from "@/apis/handleAPI";
import Category from "@/models/Category";
import Brand from "@/models/Brand";
import ProductCardSkeleton from "@/components/common/ProductCardSkeleton";
import { useRouter } from "next/router";
import Container from "@/components/common/Container";
import JsonLd from "@/components/seo/JsonLd";
import {
  absoluteUrl,
  BUSINESS,
  DEFAULT_DESCRIPTION,
  SITE_NAME,
  SITE_NAME_FULL,
  SITE_URL,
} from "@/lib/seo";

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

  const localBusinessLd = useMemo(
    () => ({
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      "@id": SITE_URL + "/#business",
      name: SITE_NAME,
      alternateName: "Gas Khánh Vân Quận 7",
      url: SITE_URL + "/",
      image: absoluteUrl("/og-default.jpg"),
      telephone: BUSINESS.phone,
      priceRange: "$$",
      address: {
        "@type": "PostalAddress",
        addressLocality: BUSINESS.addressLocality,
        addressRegion: BUSINESS.addressRegion,
        addressCountry: BUSINESS.addressCountry,
        streetAddress: BUSINESS.streetAddress,
      },
      geo: {
        "@type": "GeoCoordinates",
        // Update with exact coords when available
        addressCountry: "VN",
      },
      areaServed: {
        "@type": "AdministrativeArea",
        name: BUSINESS.areaServed,
      },
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
            "Sunday",
          ],
          opens: "00:00",
          closes: "23:59",
        },
      ],
      contactPoint: [
        {
          "@type": "ContactPoint",
          telephone: BUSINESS.phone,
          contactType: "customer service",
          areaServed: "VN",
          availableLanguage: ["Vietnamese"],
        },
      ],
    }),
    [],
  );

  const websiteLd = useMemo(
    () => ({
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE_NAME,
      url: SITE_URL + "/",
      inLanguage: "vi-VN",
      potentialAction: {
        "@type": "SearchAction",
        target: absoluteUrl("/san-pham?q={search_term_string}"),
        "query-input": "required name=search_term_string",
      },
    }),
    [],
  );

  return (
    <>
      <NextSeo
        title={SITE_NAME_FULL}
        titleTemplate="%s"
        description={DEFAULT_DESCRIPTION}
        canonical={SITE_URL + "/"}
        additionalMetaTags={[
          {
            name: "google-site-verification",
            content: "1576YrYuw5N2zO2oH75ShLXhWDn9rbJAd8DSNBcQYIs",
          },
        ]}
        openGraph={{
          url: SITE_URL + "/",
          title: SITE_NAME_FULL,
          description: DEFAULT_DESCRIPTION,
          images: [
            {
              url: absoluteUrl("/og-default.jpg"),
              width: 1200,
              height: 630,
              alt: SITE_NAME_FULL,
            },
          ],
        }}
      />
      <JsonLd data={[localBusinessLd, websiteLd]} />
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

            {/* ProductSection returns null when empty — no empty divide wrappers */}
            {categories.map((cat: any) =>
              cat.children && cat.children.length > 0 ? (
                cat.children.map((child: Category) => (
                  <ProductSection
                    key={"cat-" + child.id}
                    title={child.name}
                    categoryId={child.id}
                  />
                ))
              ) : (
                <ProductSection
                  key={"cat-" + cat.id}
                  title={cat.name}
                  categoryId={cat.id}
                />
              ),
            )}

            {brands.map((brand: any) => (
              <ProductSection
                key={"brand-" + brand.id}
                title={brand.name}
                brandId={brand.id}
              />
            ))}
          </div>
        )}
      </HomeLayout>
    </>
  );
}
