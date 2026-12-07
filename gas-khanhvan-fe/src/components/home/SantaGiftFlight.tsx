import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import styles from "@/styles/home/SantaGiftFlight.module.scss";

const flightDuration = 4600;
const releaseAt = 0.8;
const wishes = [
  "Chúc bạn và gia đình một mùa Giáng sinh ấm áp, bình an và đầy tiếng cười.",
  "Chúc những ngày cuối năm của bạn có thêm nhiều niềm vui và những bữa cơm thật ấm cúng.",
  "Chúc bạn đón Giáng sinh an lành bên những người mình yêu thương.",
  "Mong mùa lễ mang đến cho bạn những bất ngờ dễ thương và một năm mới nhiều may mắn.",
];

export default function SantaGiftFlight() {
  const [flying, setFlying] = useState(false);
  const [wish, setWish] = useState<string>();
  const [animateArtwork, setAnimateArtwork] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const nextWish = wishes[Math.floor(Math.random() * wishes.length)];

    if (reducedMotion.matches) {
      setWish(nextWish);
      return;
    }

    const start = 350;
    const timers = [
      window.setTimeout(() => setFlying(true), start),
      window.setTimeout(() => {
        setWish(nextWish);
        setAnimateArtwork(true);
      }, start + flightDuration * releaseAt),
      window.setTimeout(() => setFlying(false), start + flightDuration),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, []);

  if (!flying && !wish) return null;

  return createPortal(
    <>
      <div className={styles.overlay}>
        {flying && (
          <div
            aria-hidden="true"
            className={styles.flight}
            style={{ "--duration": `${flightDuration}ms` } as CSSProperties}
          >
            <Image src="/christmas/santa-sleigh.png" alt="" width={560} height={280} sizes="(max-width: 600px) 38vw, 320px" loading="eager" />
          </div>
        )}
        {wish && (
          <div className={styles.corner}>
            {animateArtwork && (
              <span className={styles.fallingGift} aria-hidden="true" />
            )}
            <div className={styles.artwork} aria-hidden="true">
              <Image src="/christmas/tree-and-gifts.png" alt="" width={150} height={150} />
              {animateArtwork && (
                <video
                  className={videoReady ? styles.videoReady : undefined}
                  autoPlay
                  loop
                  muted
                  playsInline
                  src="/christmas/tree-and-gifts.webm"
                  onTimeUpdate={({ currentTarget }) => {
                    setVideoReady(currentTarget.currentTime >= 1.65);
                  }}
                  onError={() => setVideoReady(false)}
                />
              )}
            </div>
            <button
              type="button"
              className={styles.gift}
              aria-label="Mở quà Giáng sinh"
              title="Mở quà Giáng sinh"
              onClick={() => dialog.current?.showModal()}
            />
          </div>
        )}
      </div>
      <dialog ref={dialog} className={styles.dialog} aria-labelledby="christmas-wish-title">
        <Image src="/christmas/snowman-and-gifts.png" alt="" width={120} height={80} />
        <h2 id="christmas-wish-title">Giáng sinh an lành!</h2>
        <p>{wish}</p>
        <form method="dialog">
          <button type="submit">Đóng lời chúc</button>
        </form>
      </dialog>
    </>,
    document.body,
  );
}
