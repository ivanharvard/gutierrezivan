import React from "react";
import ReactDOM from "react-dom/client";
import { Analytics } from "@vercel/analytics/react";
import App from "./App";
import "./styles/global.css";
import { DevBoundary } from "./DevBoundary";

const root = document.getElementById("root")!;
const app = (
  <React.StrictMode>
    <DevBoundary>
      <App />
    </DevBoundary>
  </React.StrictMode>
);

// the built page is prerendered but the dev server's is not
if (root.firstElementChild) {
  ReactDOM.hydrateRoot(root, app);
} else {
  ReactDOM.createRoot(root).render(app);
}

ReactDOM.createRoot(document.body.appendChild(document.createElement("div"))).render(<Analytics />);
