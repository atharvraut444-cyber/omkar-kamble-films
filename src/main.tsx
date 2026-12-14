import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "@fontsource/cormorant-garamond/latin-400.css";
import "@fontsource/cormorant-garamond/latin-400-italic.css";
import "@fontsource-variable/manrope";
import "./style.css";
import App from "./App";
const root = document.getElementById("root")!;
const app = (
  <BrowserRouter>
    <App />
  </BrowserRouter>
);
if (
  root.children.length &&
  root.querySelector("main")?.dataset.path ===
    (location.pathname.replace(/\/$/, "") || "/")
)
  hydrateRoot(root, app);
else createRoot(root).render(app);
