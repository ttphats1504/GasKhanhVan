import { ReactNode } from "react";
import HeadTag from "@/components/home/HeadTag";
import Footer from "@/components/common/Footer";
import SearchHeader from "@/components/common/SearchHeader";
import ContactSection from "@/components/common/ContactSection";
import Navbar from "@/components/common/Navbar";

type CategoryLayoutProps = {
  children: ReactNode;
};

/** Shop layout — white full-bleed, same shell as HomeLayout (Fiama) */
export default function CategoryLayout({ children }: CategoryLayoutProps) {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      <HeadTag />
      <SearchHeader />
      <Navbar />
      <main className="w-full bg-white">{children}</main>
      <ContactSection />
      <Footer />
    </div>
  );
}
