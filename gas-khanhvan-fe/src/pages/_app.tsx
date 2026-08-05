import "@/styles/globals.css";
import "antd/dist/reset.css";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import "lenis/dist/lenis.css";
import type { AppProps } from "next/app";
import { Be_Vietnam_Pro } from "next/font/google";
import { DefaultSeo } from "next-seo";
import { ConfigProvider } from "antd";
import { StyleProvider } from "@ant-design/cssinjs";
import FloatButtons from "@/components/common/FloatButtons";
import SmoothScrollProvider from "@/components/providers/SmoothScrollProvider";
import { useRouter } from "next/router";
import { useEffect, useLayoutEffect } from "react";
import { Provider } from "react-redux";
import { store } from "@/redux/store";
import { hydrateCart } from "@/redux/slices/cartSlice";

const beVietnam = Be_Vietnam_Pro({
  weight: ["400", "500", "600", "700", "800"],
  subsets: ["latin", "vietnamese"],
  variable: "--font-be-vietnam",
  display: "swap",
});

const antdTheme = {
  token: {
    colorPrimary: "#ea580c",
    colorInfo: "#ea580c",
    colorSuccess: "#16a34a",
    colorWarning: "#f59e0b",
    colorError: "#dc2626",
    colorLink: "#c2410c",
    borderRadius: 10,
    borderRadiusLG: 10,
    borderRadiusSM: 8,
    fontFamily: "var(--font-be-vietnam), system-ui, sans-serif",
    colorBgLayout: "#fafafa",
    colorBgContainer: "#ffffff",
    controlHeight: 40,
    controlHeightLG: 44,
    boxShadow: "0 4px 16px rgba(15,23,42,0.06)",
    boxShadowSecondary: "0 4px 16px rgba(15,23,42,0.06)",
  },
  components: {
    Button: {
      primaryShadow: "none",
      fontWeight: 600,
      controlHeight: 42,
      borderRadius: 10,
    },
    Card: {
      borderRadiusLG: 10,
      paddingLG: 16,
    },
    Menu: {
      darkItemBg: "transparent",
      darkItemSelectedBg: "transparent",
      darkItemHoverBg: "transparent",
      itemBorderRadius: 8,
    },
    Input: {
      borderRadius: 10,
      activeBorderColor: "#ea580c",
      hoverBorderColor: "#f97316",
    },
  },
};

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter();

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
  }, []);

  useEffect(() => {
    store.dispatch(hydrateCart());
  }, []);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    const timer = setTimeout(() => {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }, 50);

    return () => clearTimeout(timer);
  }, [router.asPath]);

  return (
    <Provider store={store}>
      <DefaultSeo
        title="Đại lý phân phối gas các quận tại cửa hàng gas Khánh Vân - Đại lý Gas Quận 7, Gas Quận 7 Uy Tín Và Chất Lượng"
        description="Cửa hàng Gas, Đại lý Gas Quận 7 tại TP.HCM cùng đội ngũ chuyên nghiệp. Gas Quận 7 Giá Rẻ, Uy Tín Và Chất Lượng. Chúng tôi cung cấp dịch vụ giao Gas Khánh Vân và lắp đặt miễn phí. Các phụ kiện về Gas gọi là có."
        openGraph={{
          type: "website",
          locale: "vi_VN",
          url: "https://gaskhanhvanquan7.vercel.app/",
          siteName: "Cửa Hàng Gas Khánh Vân - Đại lý Gas Quận 7, Gas Quận 7",
        }}
      />
      <StyleProvider hashPriority="high">
        <ConfigProvider theme={antdTheme}>
          <SmoothScrollProvider>
            <main className={`${beVietnam.variable} ${beVietnam.className}`}>
              <FloatButtons />
              <Component {...pageProps} />
            </main>
          </SmoothScrollProvider>
        </ConfigProvider>
      </StyleProvider>
    </Provider>
  );
}
