(function($, win, doc, App) {
  "use strict";

  //--------------------------------------------------
  // LOADER
  //--------------------------------------------------
  const loader = document.querySelector(".loader");

  //--------------------------------------------------
  // DEVICE DETECTION
  //--------------------------------------------------
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  const prefersReducedMotion = win.matchMedia("(prefers-reduced-motion: reduce)").matches;

  //--------------------------------------------------
  // LENIS SETUP (tuned for smooth video scrub)
  //--------------------------------------------------
  const lenis = new Lenis({
    smooth: true,
    lerp: isMobile ? 0.12 : 0.1,
    wheelMultiplier: isMobile ? 0.8 : 1,
    touchMultiplier: 1.5,
    smoothWheel: true
  });

  // Sync Lenis → ScrollTrigger
  lenis.on("scroll", ScrollTrigger.update);

  gsap.ticker.add(time => {
    lenis.raf(time * 1000);
  });

  gsap.ticker.lagSmoothing(0);

  //--------------------------------------------------
  // RESPONSIVE VIDEO SOURCE HELPER
  //--------------------------------------------------
  function getVideoSrc(videoId) {
    if (videoId === "intro-video") {
      return win.matchMedia("(max-width:767px)").matches
        ? "assets/video/mobile-banner.mp4"
        : "assets/video/Optimized-Web-Banner-1.mp4";
    }
    return null;
  }

  //--------------------------------------------------
  // WAIT FOR PAGE LOAD
  //--------------------------------------------------
  let videosReady = 0;
  const TOTAL_VIDEOS = 2;

  $(win).on("load", function() {
    // Keep loader visible until intro video is ready
    const introVideo = doc.getElementById("intro-video");

    // Set correct video source for device
    const correctSrc = getVideoSrc("intro-video");
    if (correctSrc) {
      introVideo.src = correctSrc;
    }

    // Only start loading intro video when user scrolls near it
    let introLoaded = false;
    function maybeLoadIntro() {
      if (!introLoaded && win.scrollY < 500) {
        introLoaded = true;
        introVideo.load();
        setupScrollVideo({
          videoId: "intro-video",
          container: ".intro-container",
          scrollLength: isMobile ? 3000 : 4500,
          refreshPriority: 2
        });
      }
    }

    // Load intro video immediately if user is at top
    maybeLoadIntro();
    win.addEventListener("scroll", maybeLoadIntro, { once: true, passive: true });

    setupScrollVideo({
      videoId: "outro-video",
      container: ".outro-container",
      scrollLength: isMobile ? 2500 : 3500,
      refreshPriority: 1
    });

    // Handle orientation / resize: swap video source
    let resizeTimer;
    win.addEventListener("resize", function() {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function() {
        const newSrc = getVideoSrc("intro-video");
        if (newSrc && introVideo.src.indexOf(newSrc) === -1) {
          introVideo.src = newSrc;
          introVideo.load();
        }
      }, 500);
    });
  });

  //--------------------------------------------------
  // SCROLL VIDEO SETUP (OPTIMISED)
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

    // Hide to prevent first-frame flash
    video.style.opacity = 0;

    // Throttle: only seek when the browser can actually decode
    let seekPending = false;
    let targetTime = 0;

    function seekVideo() {
      if (video.readyState >= 2 && !video.seeking) {
        video.currentTime = targetTime;
      }
      seekPending = false;
    }

    function initScrollTrigger() {
      // Hide loader when intro video is ready
      if (videoId === "intro-video" && loader) {
        loader.classList.add("hidden");
      }
      
      // Force first frame, then reveal
      video.currentTime = 0.01;
      video.style.opacity = 1;

      const duration = video.duration;
      if (!duration || isNaN(duration)) return;

      const proxy = { time: 0 };

      gsap.to(proxy, {
        time: duration,
        ease: "none",

        scrollTrigger: {
          trigger: container,
          start: "top top",
          end: "+=" + scrollLength,
          scrub: isMobile ? 1.5 : 1,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          fastScrollEnd: true,
          refreshPriority: refreshPriority
        },

        onUpdate: () => {
          // Snap to frame grid for smoother decoding
          const fps = 24;
          targetTime = Math.round(proxy.time * fps) / fps;

          // Only request a seek if one isn't already pending
          if (!seekPending) {
            seekPending = true;
            requestAnimationFrame(seekVideo);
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
    }

    let initialized = false;

    function tryInit() {
      if (initialized) return;
      if (video.readyState >= 2 && video.duration) {
        initialized = true;
        initScrollTrigger();
      }
    }

    // Listen for multiple events as fallback
    video.addEventListener("canplaythrough", tryInit, { once: true });
    video.addEventListener("loadeddata", tryInit, { once: true });

    // Force load if not already loading
    if (video.readyState < 2) {
      video.load();
    }

    // Fallback: poll readyState for stubborn browsers
    let pollCount = 0;
    const pollInterval = setInterval(() => {
      pollCount++;
      if (initialized || pollCount > 100) {
        clearInterval(pollInterval);
        // Last resort: if still not initialized after 10s, force it
        if (!initialized && video.duration) {
          initialized = true;
          initScrollTrigger();
        }
        return;
      }
      tryInit();
    }, 100);
  }

  return App;
})(jQuery, window, document, window.App || {});