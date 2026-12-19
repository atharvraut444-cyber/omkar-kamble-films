import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { FounderCredentials } from "./FounderCredentials";
import { FounderProfile } from "./FounderProfile";
import {
  pages,
  navigationPages,
  missing,
  packages,
  oneSide,
  engagement,
  services,
  email,
  instagram,
  whatsapp,
} from "./content";
import {
  BehindScenes,
  Picture,
  Gallery,
  pre,
  weddings,
  Cinema,
  Play,
  Player,
  type Photo,
} from "./media";
function Mark() {
  return (
    <Link to="/" className="mark">
      <span>OKF</span>
      <b>
        Omkar
        <br />
        Films
      </b>
      <span className="sr-only"> Home</span>
    </Link>
  );
}
function Header() {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => {
    dialog.current?.close();
    document.body.classList.remove("locked");
  };
  useEffect(
    () => () => {
      document.body.classList.remove("locked");
    },
    [],
  );
  return (
    <header>
      <Mark />
      <nav>
        {navigationPages.slice(1, -1).map(([url, title]) => (
          <NavLink key={url} to={url}>
            {title}
          </NavLink>
        ))}
      </nav>
      <Link to="/contact" className="pill magnet">
        Let’s talk <span>↗</span>
      </Link>
      <button
        className="menu"
        aria-label="Open menu"
        aria-haspopup="dialog"
        onClick={() => {
          dialog.current?.showModal();
          document.body.classList.add("locked");
        }}
      >
        <span />
        <span />
      </button>
      <dialog
        className="menuPanel"
        data-lenis-prevent
        ref={dialog}
        aria-label="Navigation"
        onCancel={close}
      >
        <button
          className="circle close"
          onClick={close}
          aria-label="Close menu"
        >
          ×
        </button>
        {navigationPages.map(([url, title], i) => (
          <NavLink
            key={url}
            style={{ animationDelay: i * 45 + "ms" }}
            onClick={close}
            to={url}
          >
            {title}
          </NavLink>
        ))}
      </dialog>
    </header>
  );
}
const slides: Photo[] = ["w20", "p0", "w1", "p74"];
function Hero() {
  const [slide, set] = useState(0),
    [playing, play] = useState(false);
  const start = useRef<{ x: number; y: number } | null>(null),
    prev = useRef(-1);
  function change(dir: number) {
    prev.current = slide;
    set((x) => (x + dir + slides.length) % slides.length);
  }
  return (
    <section
      className="hero"
      aria-label="Featured photographs"
      onTouchStart={(e) => {
        if ((e.target as Element).closest("button,a")) return;
        const touch = e.touches[0];
        start.current = { x: touch.clientX, y: touch.clientY };
      }}
      onTouchCancel={() => (start.current = null)}
      onTouchEnd={(e) => {
        if (!start.current) return;
        const touch = e.changedTouches[0];
        const dx = start.current.x - touch.clientX;
        const dy = start.current.y - touch.clientY;
        start.current = null;
        if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5)
          change(Math.sign(dx));
      }}
    >
      <div className="slides">
        {[prev.current, slide]
          .map((i) => slides[i])
          .map((id) =>
            id ? (
              <div key={id} className={"slide " + id}>
                <Picture id={id} sizes="100vw" priority />
              </div>
            ) : null,
          )}
      </div>
      <div className="heroText">
        <p className="kicker">Wedding photography &amp; cinematography</p>
        <h1>
          <strong>
            <span>Every moment,</span>
          </strong>
          <strong>
            <span>
              <i>a memory.</i>
            </span>
          </strong>
        </h1>
      </div>
      <div className="tools">
        <button className="watch" onClick={() => play(true)}>
          <Play />
          Watch film
        </button>
        <a href="#studio" className="scroll">
          Scroll to explore <span>↓</span>
        </a>
        <div className="controls">
          <small aria-live="polite">
            0{slide + 1}{" "}
            <span>
              <b style={{ width: (slide + 1) * 25 + "%" }} />
            </span>{" "}
            04
          </small>
          {[-1, 1].map((d) => (
            <button
              key={d}
              className="circle"
              aria-label={d < 0 ? "Previous photograph" : "Next photograph"}
              onClick={() => change(d)}
            >
              <svg
                width="22"
                height="18"
                viewBox="0 0 22 18"
                style={{ transform: d < 0 ? "rotate(180deg)" : "" }}
              >
                <path
                  d="M1 9H20M13 2L20 9L13 16"
                  stroke="currentColor"
                  fill="none"
                />
              </svg>
            </button>
          ))}
        </div>
      </div>
      {playing && <Player index={0} close={() => play(false)} />}
    </section>
  );
}
function Intro() {
  return (
    <section className="founder-section" aria-label="Founder">
      <FounderProfile />
      <FounderCredentials />
    </section>
  );
}
function Feature({ before = false }) {
  return (
    <section className="pad feature">
      <div className="row">
        <h2>
          {before ? "Pre-wedding" : "Wedding"} <i>stories</i>
        </h2>
        <Link className="line" to={before ? "/pre-weddings" : "/weddings"}>
          Explore gallery ↗
        </Link>
      </div>
      <Gallery short items={(before ? pre : weddings).slice(0, 3)} />
    </section>
  );
}
function Work({ before = false }) {
  return (
    <section className="pad work">
      <Gallery items={before ? pre : weddings} />
      <div className="row">
        <Link to="/films" className="line">
          Watch films ↗
        </Link>
        <a className="line" href="/services#packages">
          View packages ↗
        </a>
      </div>
    </section>
  );
}
function Services() {
  return (
    <section className="pad duo services">
      <Picture id="w18" />
      <div>
        {services.map(([title, ...items]) => (
          <div className="service" key={title}>
            <h2>{title}</h2>
            <p>
              {items.length === 1
                ? items[0] === "Destination weddings"
                  ? "Tell us where you’re celebrating to discuss travel and coverage."
                  : "Ask about a printed collection of your wedding photographs."
                : items.join(" · ")}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
function WeddingPackage({
  details,
  isOneSide = false,
}: {
  details: string[];
  isOneSide?: boolean;
}) {
  const [name, price, unit, ...items] = details;
  return (
    <article className="card wedding-package">
      <div>
        <h3>{name}</h3>
        <p>{price}</p>
        <small>{unit}</small>
        {isOneSide && (
          <div className="one-side-note">
            For either the bride’s side or the groom’s side. Travel and extra
            days are agreed separately.
          </div>
        )}
      </div>
      <div>
        <ul>
          {(isOneSide ? oneSide.highlights : items).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <Link
          className="line"
          to={"/contact?collection=" + encodeURIComponent(name)}
        >
          Let’s talk about this ↗
        </Link>
      </div>
    </article>
  );
}
function EngagementPackage() {
  const { name, price, team, deliverables, gift } = engagement;
  return (
    <div className="engagement-packages">
      <h2>
        Engagement <i>package</i>
      </h2>
      <article
        className="card engagement-package"
        aria-labelledby="engagement-name"
      >
        <div>
          <h3 id="engagement-name">{name}</h3>
          <p>{price}</p>
          <Link
            className="line"
            to={"/contact?collection=" + encodeURIComponent(name)}
          >
            Customise Your Package <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <div className="engagement-details">
          <div>
            <h4>Professional Team</h4>
            <ul>
              {team.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Deliverables</h4>
            <ul>
              {deliverables.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="engagement-gift">
            <h4>Complimentary Gift</h4>
            <span>{gift}</span>
          </div>
        </div>
      </article>
    </div>
  );
}
function Packages() {
  return (
    <section
      className="pad prices"
      id="packages"
      tabIndex={-1}
      aria-label="Packages"
    >
      <div>
        <h2>
          Pre-wedding <i>packages</i>
        </h2>
        <div className="three">
          {packages.slice(2).map(([name, price, unit, ...items]) => (
            <article key={name} className="card">
              <h3>{name}</h3>
              <p>{price}</p>
              <small>{unit}</small>
              <ul>
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <Link
                className="line"
                to={"/contact?collection=" + encodeURIComponent(name)}
              >
                Let’s talk about this ↗
              </Link>
            </article>
          ))}
        </div>
      </div>
      <EngagementPackage />
      <div>
        <h2>
          Wedding <i>packages</i>
        </h2>
        <div className="wedding-packages">
          {packages.slice(0, 2).map((details, index) => (
            <WeddingPackage
              key={details[0]}
              details={details}
              isOneSide={index === 0}
            />
          ))}
        </div>
      </div>
      <div className="customised-packages">
        <h2>
          Customised <i>packages</i>
        </h2>
        <Link className="line" to="/contact">
          Customise Your Package <span aria-hidden="true">↗</span>
        </Link>
      </div>
      <p>
        For travel, accommodation, locations, outfits, shoot duration, makeup,
        drone conditions, taxes, albums and cancellation terms, please confirm
        the details with the studio.
      </p>
      <details>
        <summary>Wedding payment schedule</summary>
        <p>
          10% in advance, 40% ten days before the function, 40% on the wedding
          day and 10% after editing and all work is complete. Please ask us
          about payment for pre-wedding shoots.
        </p>
      </details>
      <details>
        <summary>When can we expect our photographs and films?</summary>
        <p>
          Ask whether same-day raw material and reel delivery and an 8–15 day
          turnaround for edited photographs and films are available for your
          event.
        </p>
      </details>
    </section>
  );
}
function Social() {
  return (
    <div className="social">
      <a href={whatsapp()}>WhatsApp · +91 70382 35967 ↗</a>
      <a href={"mailto:" + email}>{email}</a>
      <a href={instagram}>Instagram · @omkar.films_ ↗</a>
    </div>
  );
}
function Contact() {
  const query = new URLSearchParams(useLocation().search).get("collection");
  const choice =
    query === engagement.name
      ? engagement.name
      : packages.find(([name]) => name === query)?.[0] || "";
  const event =
    choice === engagement.name
      ? "Engagement"
      : choice.startsWith("Pre")
        ? "Pre-wedding"
        : choice
          ? "Wedding"
          : "";
  const firstEvent = useRef<HTMLInputElement>(null);
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const events = form.getAll("Event").map(String);
    if (!events.length && firstEvent.current) {
      firstEvent.current.setCustomValidity("Select at least one event.");
      firstEvent.current.reportValidity();
      return;
    }
    const data = Object.fromEntries(form) as Record<string, string>;
    data.Event = events.join(", ");
    window.open(whatsapp(data), "_blank", "noopener,noreferrer");
  }
  return (
    <section className="pad duo contact">
      <div>
        <h2>
          Tell us <i>your story.</i>
        </h2>
        <p>Based in Pune, Maharashtra, India</p>
        <Social />
        <Picture id="p66" />
      </div>
      <form className="grid gap-6" onSubmit={submit}>
        <label>
          Your name
          <input
            name="Name"
            autoComplete="name"
            required
            pattern=".*\S.*"
            maxLength={90}
          />
        </label>
        <fieldset className="event-options">
          <legend>Event type</legend>
          <p>Select all that apply.</p>
          <div>
            {[
              "Wedding",
              "Pre-wedding",
              "Engagement",
              "Haldi or Mehendi",
              "Sangeet or reception",
              "Other",
            ].map((x, i) => (
              <label key={x}>
                <input
                  ref={i === 0 ? firstEvent : undefined}
                  type="checkbox"
                  name="Event"
                  value={x}
                  defaultChecked={x === event}
                  onChange={() => firstEvent.current?.setCustomValidity("")}
                />
                {x}
              </label>
            ))}
          </div>
        </fieldset>
        <label>
          Event date (optional)
          <input type="date" name="Date" />
        </label>
        <label>
          Location
          <input name="Location" required pattern=".*\S.*" maxLength={120} />
        </label>
        <label>
          Package (optional)
          <select name="Package" defaultValue={choice}>
            <option value="">Undecided</option>
            {packages.map(([n]) => (
              <option key={n}>{n}</option>
            ))}
            <option>{engagement.name}</option>
          </select>
        </label>
        <label>
          Message
          <textarea
            name="Message"
            rows={3}
            required
            maxLength={750}
            onChange={(e) =>
              e.target.setCustomValidity(
                e.target.value.trim() ? "" : "Please enter a message.",
              )
            }
          />
        </label>
        <p>
          Opens WhatsApp with a draft for you to review and send. This website
          doesn’t store or submit your details.
        </p>
        <button className="pill">
          Continue to WhatsApp <span>↗</span>
        </button>
      </form>
    </section>
  );
}
function Home() {
  return (
    <>
      <Hero />
      <section id="studio" className="pad statement">
        <p className="kicker">Pune, India · Est. 2019</p>
        <h2>
          We don’t just film moments,
          <br />
          <i>we create memories.</i>
        </h2>
        <p>
          We’re Omkar Films, a team of photographers and filmmakers drawn to the
          quiet looks, happy tears and unexpected laughter of a wedding day.
        </p>
      </section>
      <Feature />
      <Cinema short />
      <Feature before />
      <section className="paths dark pad">
        <Link to="/services">
          Services &amp; packages <i>↗</i>
        </Link>
      </section>
    </>
  );
}
function Footer({ contact }: { contact: boolean }) {
  return (
    <footer className="pad">
      {!contact && (
        <>
          <p className="kicker">Have a date in mind?</p>
          <h2>
            <Link to="/contact">
              <span>
                Let’s <i>talk.</i>
              </span>{" "}
              <span aria-hidden="true">↗</span>
            </Link>
          </h2>
        </>
      )}
      <div className="row">
        <Mark />
        <Social />
      </div>
      <div className="footlinks">
        {navigationPages.map(([path, title]) => (
          <Link key={path} to={path}>
            {title}
          </Link>
        ))}
      </div>
    </footer>
  );
}
export default function App() {
  const { pathname, key, hash } = useLocation();
  const index = pages.findIndex(
    ([path]) => path === (pathname.replace(/\/$/, "") || "/"),
  );
  const page = pages[index] || missing;
  const main = useRef<HTMLElement>(null);
  const initial = useRef(true);
  useEffect(() => {
    const root = main.current;
    if (!root) return;
    const preference = matchMedia(
      "(pointer: coarse) and (prefers-reduced-motion: no-preference)",
    );
    let dispose: (() => void) | undefined;
    let generation = 0;
    const sync = () => {
      const current = ++generation;
      dispose?.();
      dispose = undefined;
      if (preference.matches) {
        import("./mobileMotion")
          .then(({ animateMobile }) => {
            if (current === generation && preference.matches)
              dispose = animateMobile(root);
          })
          .catch(() => {
            /* Content remains visible if motion cannot load. */
          });
      }
    };
    sync();
    preference.addEventListener("change", sync);
    return () => {
      generation++;
      preference.removeEventListener("change", sync);
      dispose?.();
    };
  }, [key, hash]);
  useEffect(() => {
    document.title = page[2] + " | Omkar Films";
    document
      .querySelector("meta[name=description]")
      ?.setAttribute("content", page[3]);
    for (const [selector, attr, value] of [
      ['meta[property="og:title"]', "content", document.title],
      ['meta[property="og:description"]', "content", page[3]],
      ['meta[property="og:url"]', "content", location.href.split("?")[0]],
      ["link[rel=canonical]", "href", location.origin + page[0]],
    ])
      document.querySelector(selector)?.setAttribute(attr, value);
    if (page[0] === "/services" && hash === "#packages") {
      const target = document.getElementById("packages");
      target?.scrollIntoView();
      target?.focus({ preventScroll: true });
    } else if (!initial.current) {
      window.scrollTo(0, 0);
      main.current?.focus({ preventScroll: true });
    }
    initial.current = false;
    try {
      if (index === 0 && !sessionStorage.okf) {
        document.querySelector(".mark")?.classList.add("debut");
        sessionStorage.okf = "1";
      }
    } catch {
      /* Storage disabled */
    }
    let dispose: (() => void) | undefined,
      alive = true;
    if (
      matchMedia("(pointer:fine) and (prefers-reduced-motion:no-preference)")
        .matches
    )
      import("./motion").then((m) => {
        if (alive) dispose = m.animate();
      });
    return () => {
      alive = false;
      dispose?.();
    };
  }, [page, key, index, hash]);
  const body = [
    <Home />,
    <Work />,
    <Work before />,
    <Cinema />,
    <>
      <Intro />
      <BehindScenes />
    </>,
    <>
      <Services />
      <Packages />
    </>,
    <Contact />,
  ][index];
  return (
    <div className={index === 0 ? "home" : "inner"} key={key}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main ref={main} tabIndex={-1} id="main" data-path={page[0]}>
        {index !== 0 && page[0] !== "/about" && (
          <div className="heading">
            <p className="kicker">{index < 0 ? "404" : "Omkar Films"}</p>
            <h1>{page[2]}</h1>
            {page[0] === "/services" && (
              <Link className="line package-jump" to="#packages">
                View packages ↓
              </Link>
            )}
          </div>
        )}
        {body || (
          <Link className="line" to="/">
            Back home ↗
          </Link>
        )}
      </main>
      <Footer contact={page[0] === "/contact"} />
    </div>
  );
}
