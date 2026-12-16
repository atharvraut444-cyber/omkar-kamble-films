import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function animateFounder(root: HTMLElement) {
  const media = gsap.matchMedia();
  media.add(
    "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    () => {
      const context = gsap.context(() => {
        gsap.from(".founder-hello, .founder-name", {
          y: 18,
          opacity: 0,
          duration: 0.8,
          stagger: 0.12,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });
        gsap.from(".founder-portrait-motion img", {
          y: 20,
          opacity: 0,
          duration: 1,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });
        gsap.from(".founder-profile-stats, .founder-profile-quote", {
          y: 16,
          opacity: 0,
          duration: 0.75,
          stagger: 0.1,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: ".founder-profile-stats",
            start: "top 95%",
            once: true,
          },
        });
        const portrait = root.querySelector(".founder-portrait-motion");
        if (portrait) {
          gsap.to(portrait, {
            yPercent: 1.5,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          });
        }
      }, root);
      return () => context.revert();
    },
  );
  return () => media.revert();
}
