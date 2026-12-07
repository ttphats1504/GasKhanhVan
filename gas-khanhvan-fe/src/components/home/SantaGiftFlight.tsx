import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import styles from "@/styles/home/SantaGiftFlight.module.scss";

const flightDuration = 5200;
const wishes = [
  "Chúc bạn và gia đình một mùa Giáng sinh ấm áp, bình an và đầy tiếng cười.",
  "Chúc những ngày cuối năm của bạn có thêm nhiều niềm vui và những bữa cơm thật ấm cúng.",
  "Chúc bạn đón Giáng sinh an lành bên những người mình yêu thương.",
  "Mong mùa lễ mang đến cho bạn những bất ngờ dễ thương và một năm mới nhiều may mắn.",
];

type Gift = {
  id: number;
  left: number;
  altitude: number;
  fall: number;
  wish: string;
};

export default function SantaGiftFlight() {
  const [flight, setFlight] = useState<Gift>();
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [opened, setOpened] = useState<Gift>();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timers: number[] = [];
    const firstLeft = 16 + Math.random() * 21;
    const secondLeft = 62 + Math.random() * 18;
    const firstWish = Math.floor(Math.random() * wishes.length);
    const secondWish = (firstWish + 1 + Math.floor(Math.random() * (wishes.length - 1))) % wishes.length;

    const drops = [
      { id: 0, left: firstLeft, altitude: 28, fall: 21 + Math.random() * 8, wish: wishes[firstWish] },
      { id: 1, left: secondLeft, altitude: 43, fall: 19 + Math.random() * 8, wish: wishes[secondWish] },
    ];

    if (reducedMotion.matches) {
      setGifts(drops);
      return;
    }

    for (const gift of drops) {
      const start = 350 + gift.id * 7400;
      const progress = (gift.id === 0 ? gift.left : 100 - gift.left) / 100;
      timers.push(window.setTimeout(() => setFlight(gift), start));
      timers.push(window.setTimeout(() => setGifts((current) => [...current, gift]), start + flightDuration * progress));
      timers.push(window.setTimeout(() => setFlight(undefined), start + flightDuration));
    }

    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, []);

  if (!flight && gifts.length === 0) return null;

  return createPortal(
    <>
      <div className={styles.overlay}>
        {flight && (
          <div
            key={flight.id}
            aria-hidden="true"
            className={styles.flight}
            data-direction={flight.id === 0 ? "right" : "left"}
            style={{ "--altitude": `${flight.altitude}dvh`, "--duration": `${flightDuration}ms` } as CSSProperties}
          >
            <Image src="/christmas/santa-sleigh.png" alt="" width={560} height={280} sizes="(max-width: 600px) 38vw, 320px" loading="eager" />
          </div>
        )}
        {gifts.map((gift) => (
          <button
            key={gift.id}
            type="button"
            className={styles.gift}
            aria-label={`Mở quà Giáng sinh ${gift.id + 1}`}
            style={{
              "--gift-left": `${gift.left}%`,
              "--gift-top": `${gift.altitude + gift.fall}dvh`,
              "--fall": `-${gift.fall}dvh`,
            } as CSSProperties}
            onClick={() => {
              setOpened(gift);
              dialog.current?.showModal();
            }}
          >
            <span className={styles.box} aria-hidden="true" />
            <span>Mở quà</span>
          </button>
        ))}
      </div>
      <dialog ref={dialog} className={styles.dialog} aria-labelledby="christmas-wish-title">
        <Image src="/christmas/snowman-and-gifts.png" alt="" width={120} height={80} />
        <h2 id="christmas-wish-title">Giáng sinh an lành!</h2>
        <p>{opened?.wish}</p>
        <form method="dialog">
          <button type="submit">Đóng lời chúc</button>
        </form>
      </dialog>
    </>,
    document.body,
  );
}
