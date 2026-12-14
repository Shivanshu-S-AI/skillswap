import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../styles/tokens.css";
import "../styles/clay-surfaces.css";
import "../styles/base.css";
import "../styles/primitives.css";
import "../styles/layout.css";
import "../styles/features.css";
import { App } from "./App";

const root = document.getElementById("root");
if (!root) {
  throw new Error("Root element #root not found");
}

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>
);
