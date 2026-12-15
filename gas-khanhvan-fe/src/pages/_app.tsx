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
import { CartFeedbackProvider } from "@/components/common/CartFeedback";
import { OrderContactProvider } from "@/components/common/OrderContact";
import FloatButtons from "@/components/common/FloatButtons";
import SmoothScrollProvider from "@/components/providers/SmoothScrollProvider";
import { useRouter } from "next/router";
import { useEffect } from "react";
import { Provider } from "react-redux";
import { store } from "@/redux/store";
import { hydrateCart } from "@/redux/slices/cartSlice";
import {
  absoluteUrl,
  DEFAULT_DESCRIPTION,
  DEFAULT_KEYWORDS,
  SITE_NAME,
  SITE_NAME_FULL,
  SITE_URL,
} from "@/lib/seo";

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

  // Backup scroll-top (client only). Primary handler is SmoothScrollProvider + Lenis.
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.__lenis?.scrollTo(0, { immediate: true });
    } catch {
      /* ignore */
    }
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [router.asPath]);

  return (
    <Provider store={store}>
      <DefaultSeo
        defaultTitle={SITE_NAME_FULL}
        titleTemplate={`%s | ${SITE_NAME}`}
        description={DEFAULT_DESCRIPTION}
        canonical={SITE_URL + "/"}
        additionalMetaTags={[
          { name: "keywords", content: DEFAULT_KEYWORDS },
          { name: "geo.region", content: "VN-SG" },
          { name: "geo.placename", content: "Quận 7, Hồ Chí Minh" },
          { name: "format-detection", content: "telephone=yes" },
        ]}
        openGraph={{
          type: "website",
          locale: "vi_VN",
          url: SITE_URL + "/",
          siteName: SITE_NAME,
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
        twitter={{
          cardType: "summary_large_image",
        }}
        additionalLinkTags={[{ rel: "icon", href: "/favicon.ico" }]}
      />
      <StyleProvider hashPriority="high">
        <ConfigProvider theme={antdTheme}>
          <SmoothScrollProvider>
            <main className={`${beVietnam.variable} ${beVietnam.className}`}>
              <OrderContactProvider key={router.pathname}>
                <CartFeedbackProvider>
                  {!["/gio-hang", "/checkout", "/dat-hang-thanh-cong"].includes(router.pathname) && <FloatButtons />}
                  <Component {...pageProps} />
                </CartFeedbackProvider>
              </OrderContactProvider>
            </main>
          </SmoothScrollProvider>
        </ConfigProvider>
      </StyleProvider>
    </Provider>
  );
}
