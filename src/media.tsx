import { useRef, useEffect, useState } from "react";
import photos from "./photos.json";
import { Link } from "react-router-dom";
import "photoswipe/style.css";
export type Photo = keyof typeof photos;
export const weddings: Photo[] = [
  "w1",
  "w17",
  "w25",
  "w20",
  "w22",
  "w18",
  "w14",
  "w42",
  "w39",
  "w12",
  "w0",
  "w19",
];
export const pre: Photo[] = [
  "p0",
  "p57",
  "p66",
  "p19",
  "p50",
  "p7",
  "p10",
  "p11",
  "p14",
  "p74",
];
export function Picture({
  id,
  priority = false,
  sizes = "(max-width:700px) 100vw, 40vw",
}: {
  id: Photo;
  priority?: boolean;
  sizes?: string;
}) {
  const p = photos[id];
  return (
    <img
      src={p.path + "-800.webp"}
      width={p.width}
      height={p.height}
      alt={p.alt}
      srcSet={[480, 800, 1200, 1920]
        .map((w) => p.path + "-" + w + ".webp " + w + "w")
        .join(",")}
      sizes={sizes}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      style={{ objectPosition: "50% " + p.focus + "%" }}
    />
  );
}
export function Gallery({
  items,
  short = false,
}: {
  items: Photo[];
  short?: boolean;
}) {
  const box = useRef<import("photoswipe").default | null>(null);
  useEffect(() => () => box.current?.destroy(), []);
  async function open(index: number, el: HTMLButtonElement) {
    const { default: Viewer } = await import("photoswipe");
    if (!el.isConnected || box.current) return;
    const viewer = new Viewer({
      index,
      dataSource: items.map((id) => {
        const p = photos[id];
        return { ...p, src: p.path + "-1920.webp" };
      }),
      showHideAnimationType: "fade",
      bgOpacity: 0.96,
      returnFocus: false,
    });
    box.current = viewer;
    viewer.on("destroy", () => {
      box.current = null;
      document.body.classList.remove("locked");
      el.focus({ preventScroll: true });
    });
    document.body.classList.add("locked");
    viewer.init();
  }
  return (
    <div className={short ? "triptych" : "gallery"}>
      {items.map((id, i) => (
        <button
          className="frame"
          key={id}
          onClick={(e) => open(i, e.currentTarget)}
        >
          <Picture id={id} priority={!short && i === 0} />
          <span aria-hidden>＋</span>
        </button>
      ))}
    </div>
  );
}
export const films = [
  [
    "2_3",
    "Marigold & ivory",
    "01:06",
    "A bride in gold, exchanged garlands and a wedding beneath flowers.",
  ],
  [
    "2_0",
    "A shower of petals",
    "01:31",
    "A couple in red and white celebrate together as petals fall.",
  ],
  [
    "3_0",
    "At the water’s edge",
    "00:21",
    "A walk along the shore and a run through a palm grove.",
  ],
  [
    "3_4",
    "Under the palms",
    "00:47",
    "A picnic for two in the shade of coconut palms.",
  ],
  [
    "studio",
    "Behind the scenes",
    "00:25",
    "Our team photographing couples at the beach and filming a portrait session in the city.",
  ],
];
export function Play() {
  return (
    <span className="circle">
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
        <path fill="currentColor" d="M3 1.5 15 8 3 14.5Z" />
      </svg>
    </span>
  );
}
export function Player({ index, close }: { index: number; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [id, title, , desc] = films[index];
  useEffect(() => {
    const d = ref.current!;
    const trigger = document.activeElement;
    d.showModal();
    document.body.classList.add("locked");
    const v = d.querySelector("video")!;
    v.play().catch(() => {});
    return () => {
      v.pause();
      d.close();
      if (trigger instanceof HTMLElement)
        trigger.focus({ preventScroll: true });
      document.body.classList.remove("locked");
    };
  }, []);
  return (
    <dialog
      data-lenis-prevent
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      aria-label={title}
    >
      <button className="close circle" onClick={close} aria-label="Close film">
        ×
      </button>
      <video
        controls
        playsInline
        src={"/media/" + id + ".mp4"}
        poster={"/media/" + id + ".jpg"}
        aria-label={title}
        aria-describedby="scene"
      />
      <p id="scene">{desc}</p>
    </dialog>
  );
}
export function Cinema({ short = false }) {
  const [active, set] = useState(-1);
  return (
    <section className="cinema pad dark">
      <div className="row">
        <h2>
          In <i>motion</i>
        </h2>
        {short && (
          <Link to="/films" className="line">
            All films ↗
          </Link>
        )}
      </div>
      {["Wedding films", "Pre-wedding films"]
        .slice(0, short ? 1 : 2)
        .map((group, i) => (
          <div key={group}>
            {!short && <h3>{group}</h3>}
            <div className="pair">
              {films.slice(i * 2, i * 2 + 2).map(([id, title, time], j) => (
                <button key={id} onClick={() => set(i * 2 + j)}>
                  <span className="poster">
                    <img
                      src={"/media/" + id + ".jpg"}
                      width="1280"
                      height="720"
                      alt=""
                      loading="lazy"
                    />
                    <Play />
                  </span>
                  <span className="row">
                    {title}
                    <small>{time}</small>
                  </span>
                </button>
              ))}
            </div>
          </div>
        ))}
      {active >= 0 && <Player index={active} close={() => set(-1)} />}
    </section>
  );
}

export function BehindScenes() {
  const [open, set] = useState(false);
  return (
    <section className="duo pad dark backstage">
      <div>
        <p className="kicker">On location · 00:25</p>
        <h2>
          Behind the <i>scenes</i>
        </h2>
        <p>
          We don’t want your wedding film to feel like just another wedding
          video. We want it to feel like you.
        </p>
        <button className="line" onClick={() => set(true)}>
          Watch the team at work ▷
        </button>
      </div>
      <button
        className="poster"
        aria-label="Play behind the scenes"
        onClick={() => set(true)}
      >
        <img
          src="/media/studio.jpg"
          alt=""
          width="720"
          height="1280"
          loading="lazy"
        />
        <Play />
      </button>
      {open && <Player index={4} close={() => set(false)} />}
    </section>
  );
}
