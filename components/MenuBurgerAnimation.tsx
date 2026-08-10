"use client";

import Lottie, { type LottieRefCurrentProps } from "lottie-react";
import type { RefObject } from "react";
import menuAnimationData from "@/public/assets/menu.json";

/**
 * Split out of MenuBurger purely so `next/dynamic` has something to lazy-load:
 * this module is what pulls in lottie-web and the animation JSON, keeping both
 * out of the first-load bundle.
 */
export default function MenuBurgerAnimation({
  lottieRef,
}: {
  lottieRef: RefObject<LottieRefCurrentProps | null>;
}) {
  return (
    <Lottie lottieRef={lottieRef} animationData={menuAnimationData} loop={false} autoplay={false} />
  );
}
