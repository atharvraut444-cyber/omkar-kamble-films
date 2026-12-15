import { useRef, useEffect, useState } from "react";
import photos from "./photos.json";
import films from "./films.json";
import { Link } from "react-router-dom";
import "photoswipe/style.css";
export type Photo = keyof typeof photos;
function photoOrder(category: string, featured: Photo[]): Photo[] {
  const all = (Object.keys(photos) as Photo[]).filter(
    (id) => photos[id].category === category,
  );
  return [...new Set([...featured, ...all])];
}
export const weddings = photoOrder("Wedding", [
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
]);
export const pre = photoOrder("Pre-wedding", [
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
]);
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
        .filter((width, i, widths) => i === 0 || widths[i - 1] < p.width)
        .map(
          (width) =>
            p.path + "-" + width + ".webp " + Math.min(width, p.width) + "w",
        )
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
  const [visible, show] = useState(24);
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
    <>
      <div className={short ? "triptych" : "gallery"}>
        {items.slice(0, short ? items.length : visible).map((id, i) => (
          <button
            className="frame"
            id={short ? undefined : "photo-" + id}
            key={id}
            onClick={(e) => open(i, e.currentTarget)}
          >
            <Picture
              id={id}
              priority={!short && i === 0}
              sizes="(max-width:700px) 100vw, (max-width:940px) 50vw, 33vw"
            />
            <span aria-hidden>＋</span>
          </button>
        ))}
      </div>
      {!short && items.length > 24 && (
        <div className="gallery-more">
          <p role="status">
            Showing {Math.min(visible, items.length)} of {items.length} photos
          </p>
          {visible < items.length && (
            <button
              type="button"
              className="pill"
              onClick={() => {
                show(visible + 24);
                requestAnimationFrame(() =>
                  document.getElementById("photo-" + items[visible])?.focus(),
                );
              }}
            >
              Show more photos
            </button>
          )}
        </div>
      )}
    </>
  );
}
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
  const { id, title, video } = films[index];
  const [playbackError, setPlaybackError] = useState(false);
  useEffect(() => {
    const d = ref.current!;
    const trigger = document.activeElement;
    d.showModal();
    document.body.classList.add("locked");
    const v = d.querySelector("video")!;
    let attached: import("hls.js").default | undefined;
    let closed = false;
    const play = () => v.play().catch(() => {});
    if (
      video.endsWith(".m3u8") &&
      !v.canPlayType("application/vnd.apple.mpegurl")
    ) {
      import("hls.js")
        .then(({ default: Hls }) => {
          if (closed) return;
          if (!Hls.isSupported()) {
            setPlaybackError(true);
            return;
          }
          attached = new Hls();
          attached.on(Hls.Events.ERROR, (_, error) => {
            if (error.fatal) setPlaybackError(true);
          });
          attached.on(Hls.Events.MANIFEST_PARSED, play);
          attached.loadSource(video);
          attached.attachMedia(v);
        })
        .catch(() => {
          if (!closed) setPlaybackError(true);
        });
    } else {
      v.src = video;
      play();
    }
    return () => {
      closed = true;
      attached?.destroy();
      v.pause();
      v.removeAttribute("src");
      v.load();
      d.close();
      if (trigger instanceof HTMLElement)
        trigger.focus({ preventScroll: true });
      document.body.classList.remove("locked");
    };
  }, [video]);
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
        poster={"/media/" + id + ".jpg"}
        aria-label={title}
        onError={() => setPlaybackError(true)}
      />
      {playbackError && (
        <p role="alert">
          Unable to play this film. Close the player and try again.
        </p>
      )}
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
      {(short ? ["Wedding"] : ["Wedding", "Pre-wedding", "Studio"]).map(
        (group) => (
          <div key={group}>
            {!short && (
              <h3>
                {group === "Studio" ? "Behind the scenes" : group + " films"}
              </h3>
            )}
            <div className="pair">
              {films
                .filter((film) => film.group === group)
                .slice(0, short ? 2 : undefined)
                .map(({ id, title, time }) => (
                  <button
                    key={id}
                    onClick={() =>
                      set(films.findIndex((film) => film.id === id))
                    }
                  >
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
        ),
      )}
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
      {open && (
        <Player
          index={films.findIndex((film) => film.id === "studio")}
          close={() => set(false)}
        />
      )}
    </section>
  );
}
