(function($, win, doc, App) {
  "use strict";

  const loader = document.querySelector(".loader");

  // -----------------------------
  // WINDOW LOAD
  // -----------------------------
  $(win).on("load", function() {
    if (loader) {
      loader.classList.add("hidden");
    }

    initSmoothScroll();
    setupIntroVideo();
    setupOutroVideo();
  });

  // -----------------------------
  // LENIS SMOOTH SCROLL
  // -----------------------------
  function initSmoothScroll() {
    const lenis = new Lenis({
      smooth: true,
      lerp: 0.08
    });

    lenis.on("scroll", ScrollTrigger.update);

    gsap.ticker.add(time => {
      lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);
  }

  // -----------------------------
  // INTRO VIDEO (Replaces Canvas)
  // -----------------------------
  function setupIntroVideo() {
    const video = document.getElementById("intro-video");
    if (!video) return;

    const isMobile = window.innerWidth < 768;

    // 👇 Change paths to yours
    video.src = isMobile
      ? "assets/video/mobile-banner.mp4"
      : "assets/video/web-banner.mp4";

    video.load();
    video.pause();
    video.muted = true;

    video.addEventListener("loadedmetadata", () => {
      const duration = video.duration;

      // 🔥 critical small delay
      requestAnimationFrame(() => {
        setTimeout(() => {
          const proxy = { time: 0 };

          gsap.to(proxy, {
            time: duration,
            ease: "none",
            scrollTrigger: {
              trigger: ".intro-container",
              start: "top top",
              end: "+=4000",
              scrub: 0.6,
              pin: true,
              anticipatePin: 1,
              invalidateOnRefresh: true
            },
            onUpdate: () => {
              if (video.readyState >= 2) {
                video.currentTime = proxy.time;
              }
            }
          });

          ScrollTrigger.refresh();
        }, 200);
      });
    });
  }

  // -----------------------------
  // OUTRO VIDEO (Your Existing One)
  // -----------------------------
  function setupOutroVideo() {
    const video = document.getElementById("outro-video");
    if (!video) return;

    // set source ONLY now
    video.src = "assets/video/morph-logo.mp4";

    video.load();
    video.pause();
    video.muted = true;
    video.playsInline = true;

    video.addEventListener("loadedmetadata", () => {
      const duration = video.duration;

      requestAnimationFrame(() => {
        setTimeout(() => {
          // ⭐ force first frame
          video.currentTime = 0.01;

          const proxy = { time: 0 };

          gsap.to(proxy, {
            time: duration,
            ease: "none",

            scrollTrigger: {
              trigger: ".outro-container",
              start: "top top",
              end: "+=3500",
              scrub: 0.6,
              pin: true,
              anticipatePin: 1,
              invalidateOnRefresh: true
            },

            onUpdate: () => {
              if (video.readyState >= 2) {
                video.currentTime = proxy.time;
              }
            }
          });

          ScrollTrigger.refresh();
        }, 200);
      });
    });
  }

  // -----------------------------
  // REFRESH ON RESIZE
  // -----------------------------
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 200);
  });

  return App;
})(jQuery, window, document, window.App || {});
