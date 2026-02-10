(function($, win, doc, App) {
  "use strict";

  const loader = document.querySelector(".loader");

  $(win).on("load", function() {
    if (loader) {
      loader.classList.add("hidden");
    }

    setupPinnedVideo();
  });


    const lenis = new Lenis({
        smooth: true,
        lerp: 0.08
    });

    lenis.on("scroll", ScrollTrigger.update);

    gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);


function setupPinnedVideo(){

    const video = document.getElementById("outro-video");
    if(!video) return;

    video.pause();
    video.load();

    video.addEventListener("loadedmetadata", ()=>{

        const duration = video.duration;

        const proxy = { time: 0 };

        gsap.to(proxy,{
            time: duration,
            ease:"none",

            scrollTrigger:{
                trigger: ".outro-container",
                start:"top top",
                end:"+=4500", // ⭐ longer = smoother
                scrub: 0.6,  // ⭐ magic range: 0.4–0.8
                pin:true,
                anticipatePin:1,
                invalidateOnRefresh:true
            },

            onUpdate:()=>{
                if(video.readyState >= 2){
                    video.currentTime = Math.round(proxy.time * 30) / 30;
                }
            }
        });

        ScrollTrigger.refresh();
    });
}

  $(function() {

    async function setupAnimation({
      canvasId,
      frameCount,
      imagePath,
      containerSelector,
      scrollDuration
    }) {
      const canvas = document.getElementById(canvasId);
      const context = canvas.getContext("2d");

      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;

      const animationData = { frame: 0 };
      const images = await preloadImages(frameCount, imagePath);
      if (!images.length) return;

      // render first frame before ScrollTrigger
      render(0);

      function render(frameIndex) {
        const img = images[frameIndex];
        if (img) {
          const scale = Math.max(
            canvas.width / img.width,
            canvas.height / img.height
          );
          const renderWidth = img.width * scale;
          const renderHeight = img.height * scale;
          const xOffset = (canvas.width - renderWidth) / 2;
          const yOffset = (canvas.height - renderHeight) / 2;
          context.clearRect(0, 0, canvas.width, canvas.height);
          context.drawImage(img, xOffset, yOffset, renderWidth, renderHeight);
        }
      }

      gsap.to(animationData, {
        frame: frameCount - 1,
        snap: "frame",
        ease: "none",
        scrollTrigger: {
          trigger: containerSelector,
          start: "top top",
          end: `+=${scrollDuration}`,
          pin: true,
          pinSpacing: true,
          scrub: 1
          // invalidateOnRefresh: true,
        },
        onUpdate: () => {
          render(Math.floor(animationData.frame));
        }
      });

      let resizeTimer;
      window.addEventListener("resize", () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          canvas.width = window.innerWidth;
          canvas.height = window.innerHeight;
          render(Math.floor(animationData.frame));
          ScrollTrigger.refresh();
        }, 150);
      });
    }

    async function preloadImages(frameCount, imagePath) {
      const images = new Array(frameCount);
      const promises = Array.from({ length: frameCount }, (_, i) => {
        return new Promise((resolve, reject) => {
          const img = new Image();
          img.src = `${imagePath}/${String(i + 1).padStart(3, "0")}.jpg`;
          img.onload = () => {
            images[i] = img;
            resolve();
          };
          img.onerror = () => reject(`Failed to load image ${i + 1}`);
        });
      });

      try {
        await Promise.allSettled(promises);
        return images.filter(Boolean);
      } catch (err) {
        console.error("Image Preloading Error:", err);
        return images.filter(Boolean);
      }
    }

    const imagePath =
      window.innerWidth >= 768
        ? "https://pub-3e60da7e81e34bba944aa2f364468d00.r2.dev/Web"
        : "https://pub-3e60da7e81e34bba944aa2f364468d00.r2.dev/Mobile";

    Promise.all([
      setupAnimation({
        canvasId: "hero-lightpass",
        frameCount: 465,
        imagePath,
        containerSelector: ".canvas-container",
        scrollDuration: 3000
      }),
      // setupAnimation({
      //     canvasId: "video-outro",
      //     frameCount: 305,
      //     imagePath: "https://morph-production.s3.ap-south-1.amazonaws.com/intro_1",
      //     containerSelector: ".outro-container",
      //     scrollDuration: 2000,
      // })

    ]).then(() => {
    //     setupScrollVideo();
    //   ScrollTrigger.refresh(true);
    });

  });

  return App;
})(jQuery, window, document, window.App || {});
