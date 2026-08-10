"use client";

import { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import type { LottieRefCurrentProps } from "lottie-react";

// lottie-web is ~250KB of JS for one burger icon. Loading it dynamically keeps
// it out of the first-load bundle of every page - the icon is above the fold
// but it's decorative (the button works before the animation arrives), so
// trading a frame of pop-in for a smaller critical bundle is the right call.
const BurgerAnimation = dynamic(() => import("./MenuBurgerAnimation"), { ssr: false });

type MenuBurgerProps = {
  open: boolean;
  onToggle: () => void;
};

export default function MenuBurger({ open, onToggle }: MenuBurgerProps) {
  const lottieRef = useRef<LottieRefCurrentProps>(null);
  const isFirstRender = useRef(true);

  // Driven off `open` rather than off the click, so the icon also animates
  // back to ☰ when something else closes the menu (a nav link, a route
  // change). The previous version tracked its own direction and started at
  // -1, which played the animation backwards from frame 0 on the very first
  // click - nothing rendered, and the icon was a click out of phase from
  // then on.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const anim = lottieRef.current;
    if (!anim) return;
    anim.setDirection(open ? 1 : -1);
    anim.play();
  }, [open]);

  return (
    <button
      type="button"
      className="menu__burger"
      onClick={onToggle}
      aria-expanded={open}
      aria-label={open ? "Close menu" : "Open menu"}
      // Tailwind's preflight is disabled site-wide, so native <button> chrome
      // has to be cleared by hand or the burger renders in a grey box.
      style={{ background: "none", border: 0, padding: 0, font: "inherit", color: "inherit" }}
    >
      <BurgerAnimation lottieRef={lottieRef} />
    </button>
  );
}
