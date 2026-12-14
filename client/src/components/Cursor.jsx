import { useEffect, useRef } from "react";
import { isLite } from "../perf.js";

// Sichqoncha ortidan suzuvchi halqa. Video kartochka ustida "PLAY" yozuvli katta doiraga aylanadi.
// Faqat sichqonchali, kuchli kompyuterlarda yoqiladi.
export const cursorEnabled = () =>
  typeof matchMedia !== "undefined" &&
  matchMedia("(pointer: fine)").matches &&
  !matchMedia("(prefers-reduced-motion: reduce)").matches &&
  !isLite();

export default function Cursor() {
  const ring = useRef(null);

  useEffect(() => {
    const el = ring.current;
    let x = -100, y = -100, tx = -100, ty = -100, raf = 0, mode = "";
    document.documentElement.classList.add("has-cursor");

    const loop = () => {
      x += (tx - x) * 0.22;
      y += (ty - y) * 0.22;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(loop) : 0;
    };
    const onMove = (e) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX;
      ty = e.clientY;
      el.classList.add("show");
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const onOver = (e) => {
      const t = e.target;
      const m = t.closest?.(".modal") ? "hide"
        : t.closest?.(".card") ? "card"
        : t.closest?.("a, button, input, select, textarea, label, .tl-tracks") ? "link" : "";
      if (m !== mode) {
        mode = m;
        el.className = `cursor show${m ? " is-" + m : ""}`;
      }
    };
    const onLeave = () => el.classList.remove("show");

    addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    return () => {
      document.documentElement.classList.remove("has-cursor");
      removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("mouseleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="cursor" ref={ring} aria-hidden="true">
      <span className="cursor-ring" />
      <b className="cursor-label">PLAY</b>
    </div>
  );
}
