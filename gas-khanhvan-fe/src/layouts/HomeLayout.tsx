import Navbar from "@/components/common/Navbar";
import React, { ReactNode, useEffect, useState } from "react";
import HeadTag from "@/components/home/HeadTag";
import Footer from "@/components/common/Footer";
import SearchHeader from "@/components/common/SearchHeader";
import ContactSection from "@/components/common/ContactSection";
import BrandsCarousel from "@/components/common/BrandsCarousel";
import Brand from "@/models/Brand";
import handleAPI from "@/apis/handleAPI";
import Container from "@/components/common/Container";
import ChristmasDecoration from "@/components/home/ChristmasDecoration";

type HomeLayoutProps = {
  children: ReactNode;
};

/** No Ant Layout — avoids gray side gutters */
export default function HomeLayout({ children }: HomeLayoutProps) {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [selectedBrand, setSelectedBrand] = useState<number | null>(null);

  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const res: any = await handleAPI("/api/brands", "get");
        setBrands(res?.data || []);
      } catch (error) {
        console.error(error);
      }
    };
    fetchBrands();
  }, []);

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <HeadTag />
      <SearchHeader />
      <Navbar />
      <ChristmasDecoration />
      <main className="w-full bg-white">{children}</main>
      {brands.length > 0 && (
        <Container className="py-4 md:py-6">
          <BrandsCarousel
            brands={brands}
            onSelect={(brandId) => setSelectedBrand(brandId)}
            selectedBrand={selectedBrand}
          />
        </Container>
      )}
      <ContactSection />
      <Footer />
    </div>
  );
}
