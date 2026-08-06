"use client";

import { Carousel } from "antd";
import { useEffect, useState } from "react";
import handleAPI from "@/apis/handleAPI";
import styles from "../../styles/common/PromotionCarousel.module.scss";
import Banner from "@/models/Banner";
import { FadeIn } from "@/components/motion/MotionBits";

const PromotionCarousel = () => {
  const [banners, setBanners] = useState<Banner[]>([]);

  useEffect(() => {
    const fetchBanners = async () => {
      try {
        const res: any = await handleAPI("/api/banners", "get");
        if (res?.length) {
          const homepageBanners = res.filter(
            (banner: Banner) => !banner.categoryId,
          );
          setBanners(
            homepageBanners.sort((a: any, b: any) => a.order - b.order),
          );
        }
      } catch (error) {
        console.error("Error fetching banners:", error);
      }
    };

    fetchBanners();
  }, []);

  if (banners.length === 0) {
    return null;
  }

  return (
    <FadeIn as="section" y={10} className={styles.hero}>
      <div className={styles.frame} aria-label="Banner khuyến mãi">
        <div className={styles.content}>
          {/*
            adaptiveHeight: slide height = image natural height (width 100%).
            No fixed frame / object-fit cover → full banner content visible.
          */}
          <Carousel
            autoplay
            autoplaySpeed={5000}
            effect="fade"
            dots
            draggable
            adaptiveHeight
          >
            {banners.map((banner) => (
              <div key={banner.id} className={styles.slide}>
                <img
                  src={banner.image}
                  alt={`Banner ${banner.id}`}
                  className={styles.image_content}
                  draggable={false}
                />
              </div>
            ))}
          </Carousel>
        </div>
      </div>
    </FadeIn>
  );
};

export default PromotionCarousel;
