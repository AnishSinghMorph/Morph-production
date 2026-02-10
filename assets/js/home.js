(function($, win, doc, App) {
  "use strict";

  //--------------------------------------------------
  // LOADER
  //--------------------------------------------------
  const loader = document.querySelector(".loader");

  //--------------------------------------------------
  // LENIS SETUP
  //--------------------------------------------------
  const lenis = new Lenis({
    smooth: true,
    lerp: 0.08
  });

  // Sync Lenis → ScrollTrigger
  lenis.on("scroll", ScrollTrigger.update);

  gsap.ticker.add(time => {
    lenis.raf(time * 1000);
  });

  gsap.ticker.lagSmoothing(0);

  //--------------------------------------------------
  // IMPORTANT: SCROLLER PROXY (FIXES PIN DRIFT)
  //--------------------------------------------------
  ScrollTrigger.scrollerProxy(document.body, {
    scrollTop(value) {
      if (arguments.length) {
        lenis.scrollTo(value, { immediate: true });
      } else {
        return lenis.scroll; // ✅ correct property
      }
    },

    getBoundingClientRect() {
      return {
        top: 0,
        left: 0,
        width: window.innerWidth,
        height: window.innerHeight
      };
    }
  });

  ScrollTrigger.defaults({
    scroller: document.body
  });

  //--------------------------------------------------
  // WAIT FOR PAGE LOAD
  //--------------------------------------------------
  let videosReady = 0;
  const TOTAL_VIDEOS = 2;

  $(win).on("load", function() {
    if (loader) loader.classList.add("hidden");

    const video = document.getElementById("intro-video");

    video.src = window.matchMedia("(max-width:767px)").matches
      ? "assets/video/mobile-banner.mp4"
      : "assets/video/web-banner.mp4";

    video.load();

    setupScrollVideo({
      videoId: "intro-video",
      container: ".intro-container",
      scrollLength: 4500,
      refreshPriority: 2 // 👈 FIRST PIN
    });

    setupScrollVideo({
      videoId: "outro-video",
      container: ".outro-container",
      scrollLength: 3500,
      refreshPriority: 1 // 👈 SECOND PIN
    });
  });

  //--------------------------------------------------
  // SCROLL VIDEO SETUP
  //--------------------------------------------------
  function setupScrollVideo({
    videoId,
    container,
    scrollLength,
    refreshPriority
  }) {
    const video = doc.getElementById(videoId);
    if (!video) return;

    video.pause();
    video.load();

    // hide to prevent first-frame flash
    video.style.opacity = 0;

    video.addEventListener(
      "canplay",
      () => {
        // force first frame
        video.currentTime = 0.01;
        video.style.opacity = 1;

        const duration = video.duration;
        const proxy = { time: 0 };

        gsap.to(proxy, {
          time: duration,
          ease: "none",

          scrollTrigger: {
            trigger: container,
            start: "top top",
            end: `+=${scrollLength}`,
            scrub: 0.6,
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            fastScrollEnd: true,
            refreshPriority: refreshPriority
          },

          // frame snapping = smooth decoder
          onUpdate: () => {
            if (video.readyState >= 2) {
              const fps = 30;
              video.currentTime = Math.round(proxy.time * fps) / fps;
            }
          }
        });

        //--------------------------------------------------
        // REFRESH ONLY AFTER ALL PINS EXIST
        //--------------------------------------------------
        videosReady++;

        if (videosReady === TOTAL_VIDEOS) {
          requestAnimationFrame(() => {
            ScrollTrigger.refresh(true);
          });
        }
      },
      { once: true }
    );
  }

  return App;
})(jQuery, window, document, window.App || {});
