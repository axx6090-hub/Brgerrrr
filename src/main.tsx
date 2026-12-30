import "./index.css";
import "./studio.css";
import { MotionConfig } from "motion/react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { MotionProvider } from "./shared/MotionProvider";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <MotionProvider>
        <App />
      </MotionProvider>
    </MotionConfig>
  </StrictMode>,
);
