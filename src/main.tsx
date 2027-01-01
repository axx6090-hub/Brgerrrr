import "./index.css";
import "./studio.css";
import { MotionConfig } from "motion/react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { MotionProvider } from "./shared/MotionProvider";
import { start } from "./catalog";
const admin=new URLSearchParams(location.search).get("admin")==="1" || location.hash==="#admin";
start(admin).then(async()=>{
const App=admin?(await import("./Admin")).Admin:(await import("./App")).App;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <MotionProvider>
        <App />
      </MotionProvider>
    </MotionConfig>
  </StrictMode>,
);
});
