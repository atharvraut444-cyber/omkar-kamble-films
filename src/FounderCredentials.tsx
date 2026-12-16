import { useEffect, useRef, useState } from "react";
import "./founder.css";

const statistics = [
  { value: 500, suffix: "+", label: "Weddings Captured" },
  { value: 7, suffix: "+", label: "Years of Artistry" },
  { value: 30, suffix: "+", label: "Cities Covered" },
  { value: 100, suffix: "%", label: "Heartfelt Stories" },
];

function Stat({ value, suffix, label }: (typeof statistics)[number]) {
  const [count, setCount] = useState(value);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!el || motion.matches || !("IntersectionObserver" in window)) return;
    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const progress = Math.min((now - start) / 1100, 1);
          setCount(Math.round(value * (1 - Math.pow(1 - progress, 3))));
          if (progress < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.25 },
    );
    observer.observe(el);
    const finish = () => {
      if (motion.matches) {
        observer.disconnect();
        cancelAnimationFrame(frame);
        setCount(value);
      }
    };
    motion.addEventListener("change", finish);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", finish);
    };
  }, [value]);
  return (
    <div ref={ref} className="founder-stat">
      <dt>{label}</dt>
      <dd>
        <span aria-hidden="true">
          {count}
          {suffix}
        </span>
        <span className="founder-sr-only">
          {value}
          {suffix}
        </span>
      </dd>
    </div>
  );
}

export function FounderCredentials() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!root || motion.matches || !("IntersectionObserver" in window)) return;
    const elements = [...root.querySelectorAll<HTMLElement>(".founder-reveal")];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting }) => {
          if (isIntersecting) {
            target.classList.add("is-visible");
            observer.unobserve(target);
          }
        });
      },
      { threshold: 0.12 },
    );
    elements.forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      el.classList.add("will-reveal");
      observer.observe(el);
    });
    const finish = () => {
      if (motion.matches)
        elements.forEach((el) => el.classList.remove("will-reveal"));
    };
    motion.addEventListener("change", finish);
    return () => {
      observer.disconnect();
      elements.forEach((el) =>
        el.classList.remove("will-reveal", "is-visible"),
      );
      motion.removeEventListener("change", finish);
    };
  }, []);
  return (
    <div ref={ref} className="founder-credentials pad">
      <div className="founder-reveal">
        <p className="kicker">The experience</p>
        <dl className="founder-stats">
          {statistics.map((stat) => (
            <Stat key={stat.label} {...stat} />
          ))}
        </dl>
      </div>
      <div className="founder-certification founder-reveal">
        <figure>
          <img
            src="/media/omkar-amf-certificate-800.webp"
            srcSet="/media/omkar-amf-certificate-480.webp 480w, /media/omkar-amf-certificate-800.webp 800w, /media/omkar-amf-certificate-1200.webp 1200w"
            sizes="(max-width: 700px) 88vw, 38vw"
            width="1200"
            height="1600"
            loading="lazy"
            alt="Omkar Kamble receiving his course completion certificate at Amol Markad Films"
          />
        </figure>
        <div>
          <p className="kicker">Professional certification</p>
          <h3>
            Cinematography <i>Master Course</i>
          </h3>
          <p>
            Omkar Kamble completed the Basic to Advanced Cinematography, Video
            Editing &amp; Colour Grading Master Course at AMF (Amol Markad
            Films).
          </p>
        </div>
      </div>
    </div>
  );
}
