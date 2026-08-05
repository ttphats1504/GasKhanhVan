import { ReactNode } from "react";
import Navbar from "@/components/common/Navbar";
import HeadTag from "@/components/home/HeadTag";
import Footer from "@/components/common/Footer";
import ContactSection from "@/components/common/ContactSection";
import SearchHeader from "@/components/common/SearchHeader";
import Container from "@/components/common/Container";

type MainLayoutProps = {
  children: ReactNode;
  /** When true, children own layout (PageHero / Container). Default wraps Container. */
  fullBleed?: boolean;
};

export default function MainLayout({
  children,
  fullBleed = false,
}: MainLayoutProps) {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      <HeadTag />
      <SearchHeader />
      <Navbar />
      <main className="w-full bg-white">
        {fullBleed ? (
          children
        ) : (
          <Container className="py-4 md:py-6">{children}</Container>
        )}
      </main>
      <ContactSection />
      <Footer />
    </div>
  );
}
