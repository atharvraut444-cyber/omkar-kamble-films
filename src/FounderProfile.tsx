import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Stat, statistics } from "./FounderCredentials";
import "./founder-profile.css";

export function FounderProfile() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    let active = true;
    let cleanup: (() => void) | undefined;
    const preference = matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    const sync = () => {
      cleanup?.();
      cleanup = undefined;
      if (preference.matches) {
        import("./founderMotion")
          .then(({ animateFounder }) => {
            if (active && preference.matches && !cleanup)
              cleanup = animateFounder(root);
          })
          .catch(() => {
            /* The profile remains fully visible without motion. */
          });
      }
    };
    sync();
    preference.addEventListener("change", sync);
    return () => {
      active = false;
      preference.removeEventListener("change", sync);
      cleanup?.();
    };
  }, []);

  return (
    <div ref={ref} className="founder-profile pad">
      <div className="founder-profile-grid">
        <div className="founder-profile-intro">
          <p className="kicker">About the founder</p>
          <h1>
            <span className="founder-hello">Hello,</span>
            <span className="founder-name">I’m Omkar Kamble.</span>
          </h1>
          <p className="founder-role">
            Founder of Omkar Films | Filmmaker &amp; Visual Storyteller
          </p>
        </div>
        <figure className="founder-profile-portrait">
          <div className="founder-portrait-motion">
            <img
              src="/media/founder-beige-560.webp"
              srcSet="/media/founder-beige-360.webp 360w, /media/founder-beige-560.webp 560w, /media/founder-beige-970.webp 970w"
              sizes="(max-width: 700px) 75vw, 32vw"
              width="970"
              height="1388"
              alt="Omkar Kamble in a grey suit"
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
          </div>
        </figure>
        <dl
          className="founder-stats founder-profile-stats"
          aria-label="Founder achievements"
        >
          {statistics.map((stat) => (
            <Stat key={stat.label} {...stat} />
          ))}
        </dl>
        <div className="founder-profile-quote">
          <blockquote>
            I believe every wedding has a unique story. My passion is to capture
            real emotions and meaningful moments, turning them into timeless
            memories.
          </blockquote>
          <Link className="line" to="/services">
            Explore services ↗
          </Link>
        </div>
      </div>
    </div>
  );
}
