import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "@fontsource/cormorant-garamond/latin-400.css";
import "@fontsource/cormorant-garamond/latin-400-italic.css";
import "@fontsource-variable/manrope";
import "./style.css";
import "./mobile-motion.css";
import App from "./App";
// Preserve old bookmarks on local previews and hosts without Pages redirects.
if (/^\/packages(?:\.html|\/)?$/.test(location.pathname)) {
  history.replaceState(
    history.state,
    "",
    "/services" + location.search + "#packages",
  );
}
const root = document.getElementById("root")!;
const app = (
  <BrowserRouter>
    <App />
  </BrowserRouter>
);
if (
  root.children.length &&
  !new URLSearchParams(location.search).has("collection") &&
  root.querySelector("main")?.dataset.path ===
    (location.pathname.replace(/\/$/, "") || "/")
)
  hydrateRoot(root, app);
else createRoot(root).render(app);

// Register only in the built site. A failed registration must not interrupt the page.
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  const register = () => {
    navigator.serviceWorker
      .register("/sw.js", { updateViaCache: "none" })
      .catch(() => {
        /* Private browsing or storage restrictions. */
      });
  };
  if (document.readyState === "complete") register();
  else window.addEventListener("load", register, { once: true });
}
