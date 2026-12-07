import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { AnimationItem } from "lottie-web";
import SantaGiftFlight from "@/components/home/SantaGiftFlight";
import styles from "@/styles/home/ChristmasDecoration.module.scss";

const mode = process.env.NEXT_PUBLIC_CHRISTMAS_DECORATION;
const vietnamCalendar = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Ho_Chi_Minh",
  month: "numeric",
  day: "numeric",
});

function isChristmasSeason(date: Date) {
  const [month, day] = vietnamCalendar.format(date).split("/").map(Number);
  return month === 12 && day <= 25;
}

export default function ChristmasDecoration() {
  const [visible, setVisible] = useState(mode === "on");
  const animationContainer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (mode !== "on" && mode !== "off") {
      setVisible(isChristmasSeason(new Date()));
    }
  }, []);

  useEffect(() => {
    const container = animationContainer.current;
    if (!visible || !container) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let animation: AnimationItem | undefined;
    let controller: AbortController | undefined;

    function updatePlayback() {
      controller?.abort();
      animation?.destroy();
      animation = undefined;
      if (reducedMotion.matches || !container) return;

      const request = new AbortController();
      controller = request;

      void Promise.all([
        import("lottie-web"),
        fetch("/christmas/animation.json", { signal: request.signal }).then((response) => {
          if (!response.ok) throw new Error("Christmas animation unavailable");
          return response.json();
        }),
      ]).then(([{ default: lottie }, animationData]) => {
        if (request.signal.aborted) return;
        animation = lottie.loadAnimation({
          container,
          renderer: "svg",
          rendererSettings: { preserveAspectRatio: "xMidYMid slice" },
          animationData,
          autoplay: true,
          loop: false,
        });
      }).catch(() => {
        // The banner still renders its illustrations if the CDN is unavailable.
      });
    }

    updatePlayback();
    reducedMotion.addEventListener("change", updatePlayback);
    return () => {
      reducedMotion.removeEventListener("change", updatePlayback);
      controller?.abort();
      animation?.destroy();
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div className={styles.banner}>
      <div className={styles.snow} aria-hidden="true" />
      <div ref={animationContainer} className={styles.animation} aria-hidden="true" />
      <div className={styles.scene}>
        <Image
          className={styles.figure}
          src="/christmas/snowman-and-gifts.png"
          alt=""
          width={384}
          height={256}
          sizes="(max-width: 480px) 42px, 72px"
        />
        <p className={styles.greeting}>Giáng sinh an lành</p>
        <Image
          className={`${styles.figure} ${styles.reindeer}`}
          src="/christmas/reindeer-and-gifts.png"
          alt=""
          width={384}
          height={256}
          sizes="(max-width: 480px) 42px, 72px"
        />
      </div>
      <SantaGiftFlight />
    </div>
  );
}
