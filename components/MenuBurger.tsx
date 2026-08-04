"use client";

import { useRef } from "react";
import Lottie, { LottieRefCurrentProps } from "lottie-react";
import menuAnimationData from "@/public/assets/menu.json";

export default function MenuBurger() {
  const lottieRef = useRef<LottieRefCurrentProps>(null);
  const directionRef = useRef<1 | -1>(-1);

  const handleClick = () => {
    const anim = lottieRef.current;
    if (anim) {
      anim.setDirection(directionRef.current);
      anim.play();
      directionRef.current = directionRef.current === 1 ? -1 : 1;
    }
    document.body.classList.toggle("menu--visible");
  };

  return (
    <div className="menu__burger" onClick={handleClick}>
      <Lottie
        lottieRef={lottieRef}
        animationData={menuAnimationData}
        loop={false}
        autoplay={false}
      />
    </div>
  );
}
