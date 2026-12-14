import { useEffect, useMemo, useRef } from "react";

// Pastdagi montaj dasturi uslubidagi timeline: bo'limlar — kliplar, playhead — sahifa qayerda turgani.
// Timeline ustida bosib-surib sahifani "scrub" qilish mumkin.
const SECTIONS = [
  { sel: ".hero", label: "Intro" },
  { sel: "#works", label: "Ishlar" },
  { sel: "#services", label: "Xizmatlar" },
  { sel: "#contact", label: "Buyurtma" },
];
const FPS = 25;
const pad = (n) => String(n).padStart(2, "0");
const timecode = (sec) => {
  const f = Math.floor((sec % 1) * FPS);
  const s = Math.floor(sec);
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(f)}`;
};

// Tasodifiy ko'rinadigan, lekin har safar bir xil to'lqin shakli
function waveBars(n) {
  let x = 7;
  return Array.from({ length: n }, (_, i) => {
    x = (x * 9301 + 49297) % 233280;
    const r = x / 233280;
    const env = 0.45 + 0.55 * Math.abs(Math.sin(i / 9));
    return Math.max(0.12, r * env);
  });
}

export default function Timeline({ runtime, hidden }) {
  const root = useRef(null);
  const clips = useRef(null);
  const tc = useRef(null);
  const bars = useMemo(() => waveBars(120), []);

  useEffect(() => {
    const el = root.current;
    let raf = 0;

    const layout = () => {
      const doc = document.documentElement.scrollHeight;
      const kids = clips.current.children;
      SECTIONS.forEach((s, i) => {
        const node = document.querySelector(s.sel);
        if (node && kids[i]) kids[i].style.flexGrow = Math.max(node.offsetHeight / doc, 0.05);
      });
    };

    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      el.style.setProperty("--p", p);
      tc.current.textContent = timecode(p * runtime);
      // Faol klipni belgilash
      const mid = scrollY + innerHeight / 2;
      [...clips.current.children].forEach((c, i) => {
        const node = document.querySelector(SECTIONS[i].sel);
        const on = node && mid >= node.offsetTop && mid < node.offsetTop + node.offsetHeight;
        c.classList.toggle("on", !!on);
      });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };

    layout();
    update();
    const ro = new ResizeObserver(() => { layout(); onScroll(); });
    ro.observe(document.body);
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      ro.disconnect();
      removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [runtime]);

  // Bosib-surish: timeline'dagi nuqta → sahifadagi o'rin
  const scrub = (e) => {
    const track = e.currentTarget;
    const seek = (ev) => {
      const r = clips.current.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width));
      const max = document.documentElement.scrollHeight - innerHeight;
      scrollTo({ top: p * max, behavior: "instant" });
    };
    seek(e);
    track.setPointerCapture?.(e.pointerId);
    const up = () => {
      track.removeEventListener("pointermove", seek);
      track.removeEventListener("pointerup", up);
      track.removeEventListener("pointercancel", up);
    };
    track.addEventListener("pointermove", seek);
    track.addEventListener("pointerup", up);
    track.addEventListener("pointercancel", up);
  };

  return (
    <div className={`timeline${hidden ? " hide" : ""}`} ref={root} aria-hidden="true">
      <div className="tl-head">
        <span className="tl-tc" ref={tc}>00:00:00:00</span>
        <span className="tl-total">{timecode(runtime).slice(0, 8)}</span>
      </div>
      <div className="tl-tracks" onPointerDown={scrub}>
        <div className="tl-row">
          <span className="tl-lbl">V1</span>
          <div className="tl-clips" ref={clips}>
            {SECTIONS.map((s) => (
              <span className="tl-clip" key={s.sel}><b>{s.label}</b></span>
            ))}
          </div>
        </div>
        <div className="tl-row audio">
          <span className="tl-lbl">A1</span>
          <div className="tl-wave">
            <div className="tl-bars">{bars.map((h, i) => <i key={i} style={{ height: `${h * 100}%` }} />)}</div>
            <div className="tl-bars played">{bars.map((h, i) => <i key={i} style={{ height: `${h * 100}%` }} />)}</div>
          </div>
        </div>
        <span className="tl-playhead" />
      </div>
    </div>
  );
}
