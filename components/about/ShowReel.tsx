"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { useMounted } from "@/lib/useMounted";

const SHOWREEL_SRC = "https://morph-production.s3.ap-south-1.amazonaws.com/Morph_film Showreel__.mp4";

export default function ShowReel() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLElement>(null);
  const leftH1Ref = useRef<HTMLHeadingElement>(null);
  const rightH1Ref = useRef<HTMLHeadingElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const centerVideoRef = useRef<HTMLVideoElement>(null);
  const cursorFollowRef = useRef<HTMLDivElement>(null);

  const popupRef = useRef<HTMLDivElement>(null);
  const popupVideoRef = useRef<HTMLVideoElement>(null);
  const seekLineRef = useRef<HTMLDivElement>(null);
  const cursorFollowPopupRef = useRef<HTMLDivElement>(null);
  const pauseControlRef = useRef<HTMLSpanElement>(null);
  const muteControlRef = useRef<HTMLSpanElement>(null);

  const [popupOpen, setPopupOpen] = useState(false);
  const mounted = useMounted();

  // Scale / text-slide timeline, scrubbed across the height of `wrapperRef`.
  // Deliberately uses CSS `position: sticky` on `containerRef` (set via inline
  // style below) instead of ScrollTrigger's `pin: true` - pinning reparents
  // the section into a GSAP-created wrapper behind React's back, which
  // conflicts with React's own unmount bookkeeping on route change (throws a
  // removeChild NotFoundError). Sticky achieves the same visual "pinned while
  // scrolling through it" effect with zero DOM mutation, so there's nothing
  // for GSAP to revert and nothing for React to conflict with.
  useGSAP(
    () => {
      const wrapper = wrapperRef.current;
      const left = leftRef.current;
      const right = rightRef.current;
      const leftH1 = leftH1Ref.current;
      const rightH1 = rightH1Ref.current;
      if (!wrapper || !left || !right || !leftH1 || !rightH1) return;

      const leftParentWidth = left.offsetWidth;
      const rightParentWidth = right.offsetWidth;
      const leftTextWidth = leftH1.offsetWidth;
      const rightTextWidth = rightH1.offsetWidth;

      const leftEndPosition = leftParentWidth / 2 - leftTextWidth / 2;
      const rightEndPosition = -(rightParentWidth / 2) + rightTextWidth / 2;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrapper,
          scrub: true,
          start: "top top",
          end: "bottom bottom",
        },
      });

      tl.fromTo(centerVideoRef.current, { scale: 0.35 }, { scale: 1, ease: "power2.out" });
      tl.fromTo(leftH1, { x: "0%" }, { x: leftEndPosition, ease: "power2.out" }, "<");
      tl.fromTo(rightH1, { x: "0%" }, { x: rightEndPosition, ease: "power2.out" }, "<");
    },
    { scope: wrapperRef }
  );

  // Cursor-follow (video-animation-container hover) + cursor-follow-popup + pag-wrapper hide hack
  useEffect(() => {
    const container = containerRef.current;
    const cursorFollow = cursorFollowRef.current;
    const cursorFollowPopup = cursorFollowPopupRef.current;
    if (!container || !cursorFollow || !cursorFollowPopup) return;

    gsap.set(cursorFollow, { autoAlpha: 0 });
    gsap.set(cursorFollowPopup, { autoAlpha: 0 });

    const onMouseMove = (e: MouseEvent) => {
      const offset = 10;
      const cursorWidth = 85;

      gsap.to(cursorFollow, { x: e.clientX + offset, y: e.clientY - cursorWidth / 2, ease: "power3", duration: 0.2 });

      const pagWrapper = document.querySelector<HTMLElement>("#pag-wrapper");
      if (popupRef.current?.style.display === "flex") {
        gsap.to(cursorFollowPopup, {
          x: e.clientX + offset,
          y: e.clientY - cursorWidth / 2,
          ease: "power3",
          duration: 0.2,
        });
        document.body.style.overflow = "hidden";
        if (pagWrapper) {
          pagWrapper.style.position = "absolute";
          pagWrapper.style.top = "-9999px";
        }
      } else {
        document.body.style.overflow = "auto";
        if (pagWrapper) pagWrapper.style.position = "static";
      }
    };

    document.addEventListener("mousemove", onMouseMove);

    const onEnter = () => gsap.to(cursorFollow, { autoAlpha: 1, duration: 0.3 });
    const onLeave = () => gsap.to(cursorFollow, { autoAlpha: 0, duration: 0.3 });
    container.addEventListener("mouseenter", onEnter);
    container.addEventListener("mouseleave", onLeave);

    return () => {
      document.removeEventListener("mousemove", onMouseMove);
      container.removeEventListener("mouseenter", onEnter);
      container.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  const openPopup = () => {
    document.body.style.overflow = "hidden";
    setPopupOpen(true);
    const video = popupVideoRef.current;
    if (video) {
      video.currentTime = 0;
      video.play();
    }
  };

  const closePopup = () => {
    document.body.style.overflow = "auto";
    popupVideoRef.current?.pause();
    setPopupOpen(false);
  };

  return (
    <>
      <section className="video-container">
        <video
          id="embed-responsive-item"
          className="embed-responsive-item"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
        >
          <source src={SHOWREEL_SRC} type="video/mp4" />
        </video>
        <div className="play-button-outer">
          <div className="play-button"></div>
        </div>
      </section>

      <div ref={wrapperRef} style={{ height: "300vh" }}>
        <section
          className="video-animation-container"
          ref={containerRef as never}
          onClick={openPopup}
          style={{ position: "sticky", top: 0 }}
        >
          <div className="video-animation">
            <div className="left" ref={leftRef}>
              <h1 ref={leftH1Ref}>Show</h1>
            </div>
            <div className="right" ref={rightRef}>
              <h1 ref={rightH1Ref}>Reel</h1>
            </div>
            <div className="center">
              <video ref={centerVideoRef} autoPlay muted loop playsInline preload="none">
                <source src={SHOWREEL_SRC} type="video/mp4" />
              </video>
              <div className="video-overlay"></div>
            </div>
          </div>

          <div className="cursor-follow" ref={cursorFollowRef}>
            <p className="font-nitti">Play</p>
          </div>
        </section>
      </div>

      {mounted &&
        createPortal(
          <>
            <div
              className="popup"
              ref={popupRef}
              style={{ display: popupOpen ? "flex" : "none" }}
              onMouseEnter={() => gsap.to(cursorFollowPopupRef.current, { autoAlpha: 1, duration: 0.3 })}
              onMouseLeave={() => gsap.to(cursorFollowPopupRef.current, { autoAlpha: 0, duration: 0.3 })}
              onClick={(e) => {
                if (e.target === popupRef.current || e.target === popupVideoRef.current) {
                  closePopup();
                }
              }}
            >
              <div className="popup-content">
                <div className="popup-video-container">
                  <video
                    className="popup-video"
                    muted
                    ref={popupVideoRef}
                    onEnded={closePopup}
                    onTimeUpdate={() => {
                      const video = popupVideoRef.current;
                      const seekLine = seekLineRef.current;
                      if (!video || !seekLine || !video.duration) return;
                      const progress = (video.currentTime / video.duration) * 100;
                      seekLine.style.background = `linear-gradient(to right, #ffffff ${progress}%, #ffffff52 ${progress}%)`;
                    }}
                  >
                    <source src={SHOWREEL_SRC} type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                </div>
                <div className="controls">
                  <span
                    className="font-nitti"
                    ref={pauseControlRef}
                    onClick={() => {
                      const video = popupVideoRef.current;
                      const control = pauseControlRef.current;
                      if (!video || !control) return;
                      if (!video.paused) {
                        video.pause();
                        control.innerText = "Play";
                      } else {
                        video.play();
                        control.innerText = "Pause";
                      }
                    }}
                  >
                    Pause
                  </span>
                  <div
                    ref={seekLineRef}
                    onClick={(e) => {
                      const video = popupVideoRef.current;
                      const seekLine = seekLineRef.current;
                      if (!video || !seekLine || !video.duration) return;
                      const rect = seekLine.getBoundingClientRect();
                      const clickX = e.clientX - rect.left;
                      video.currentTime = (clickX / rect.width) * video.duration;
                    }}
                  ></div>
                  <span
                    className="font-nitti"
                    ref={muteControlRef}
                    onClick={() => {
                      const video = popupVideoRef.current;
                      const control = muteControlRef.current;
                      if (!video || !control) return;
                      video.muted = !video.muted;
                      control.innerText = video.muted ? "Unmute" : "Mute";
                    }}
                  >
                    Mute
                  </span>
                </div>
              </div>
            </div>
            <div className="cursor-follow-popup" ref={cursorFollowPopupRef}>
              <p className="font-nitti">{popupOpen ? "Close" : "Play"}</p>
            </div>
          </>,
          document.body
        )}
    </>
  );
}
