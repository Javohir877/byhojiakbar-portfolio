import { useCallback, useEffect, useRef, useState } from "react";
import { CATEGORIES, posterSrc, videoSrc } from "../works.js";
import { isLite, setPaused } from "../perf.js";
import { sfx } from "../sfx.js";
import Ico, { CATEGORY_ICON } from "./Ico.jsx";

// Showreel: barcha editlarning eng zo'r lahzalari ketma-ket, montaj kesimlari bilan.
// Ikki <video> navbatma-navbat ishlaydi — biri o'ynayotganda keyingisi oldindan yuklanadi,
// shuning uchun kesimlar orasida qora ekran bo'lmaydi.
const CLIP = 2.8; // har bir lahza necha soniya

const startOf = (w) => Math.max(0, Math.min((w.duration || 10) * 0.38, (w.duration || 10) - CLIP - 0.3));

export default function Showreel({ works, onClose, onOpen }) {
  const [i, setI] = useState(0);
  const [active, setActive] = useState(0); // qaysi <video> ko'rinib turibdi (0 yoki 1)
  const [muted, setMuted] = useState(false);
  const [paused, setPausedState] = useState(false);
  const [cut, setCut] = useState(0);
  const vids = [useRef(null), useRef(null)];
  const fill = useRef(null);
  const state = useRef({ i: 0, active: 0, paused: false });
  const q = isLite() ? 480 : 720;
  const n = works.length;

  // Videoni berilgan lahzaga tayyorlab qo'yish
  const prime = useCallback((v, w) => {
    if (!v) return;
    const at = startOf(w);
    v.dataset.id = w.id;
    v.dataset.start = at;
    v.src = videoSrc(w, q);
    const seek = () => { try { v.currentTime = at; } catch {} };
    if (v.readyState >= 1) seek();
    else v.addEventListener("loadedmetadata", seek, { once: true });
    v.load?.();
  }, [q]);

  // Keyingi (yoki oldingi) lahzaga kesib o'tish
  const go = useCallback((dir = 1) => {
    const s = state.current;
    const next = (s.i + dir + n) % n;
    const cur = vids[s.active].current;
    const other = vids[1 - s.active].current;
    if (dir !== 1 || other.dataset.id !== works[next].id) prime(other, works[next]);
    else if (other.readyState >= 1) other.currentTime = Number(other.dataset.start);
    other.muted = cur.muted;
    if (!s.paused) other.play().catch(() => {});
    cur.pause();
    s.i = next;
    s.active = 1 - s.active;
    setI(next);
    setActive(s.active);
    setCut((c) => c + 1);
    sfx.swoosh(dir);
    // Bo'shagan videoga undan keyingi lahzani oldindan yuklaymiz
    setTimeout(() => prime(cur, works[(next + 1) % n]), 60);
  }, [n, prime, works]);

  // Birinchi ikki lahzani tayyorlash
  useEffect(() => {
    prime(vids[0].current, works[0]);
    prime(vids[1].current, works[1 % n]);
    vids[0].current.play().catch(() => {
      // Brauzer ovozli avtomatik ijroni bloklasa — ovozsiz boshlaymiz
      vids[0].current.muted = true;
      setMuted(true);
      vids[0].current.play().catch(() => {});
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Progress va avtomatik kesim
  useEffect(() => {
    let raf;
    const tick = () => {
      const s = state.current;
      const v = vids[s.active].current;
      if (v && !s.paused) {
        const p = (v.currentTime - Number(v.dataset.start || 0)) / CLIP;
        if (fill.current) fill.current.style.transform = `scaleX(${Math.min(1, Math.max(0, p))})`;
        if (p >= 1 || v.ended) go(1);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [go]);

  const togglePause = useCallback(() => {
    const s = state.current;
    s.paused = !s.paused;
    setPausedState(s.paused);
    const v = vids[s.active].current;
    if (s.paused) v.pause(); else v.play().catch(() => {});
    sfx.play(!s.paused);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleMute = () => {
    const m = !muted;
    setMuted(m);
    vids.forEach((r) => { if (r.current) r.current.muted = m; });
  };

  // Klaviatura — eng so'nggi funksiyalarni ref orqali o'qiymiz, effekt faqat bir marta ulanadi
  const keys = useRef({});
  keys.current = { go, togglePause, toggleMute, onClose };
  useEffect(() => {
    setPaused(true);
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      const k = keys.current;
      if (e.key === "Escape") k.onClose();
      else if (e.key === "ArrowRight") k.go(1);
      else if (e.key === "ArrowLeft") k.go(-1);
      else if (e.key === " ") { e.preventDefault(); k.togglePause(); }
      else if (e.key.toLowerCase() === "m") k.toggleMute();
    };
    addEventListener("keydown", onKey);
    const els = vids.map((r) => r.current);
    return () => {
      setPaused(false);
      document.body.style.overflow = "";
      removeEventListener("keydown", onKey);
      els.forEach((v) => { if (v) { v.pause(); v.removeAttribute("src"); v.load(); } });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const w = works[i];

  return (
    <div className="modal reel" role="dialog" aria-label="Showreel">
      <img className="reel-bg" src={posterSrc(w)} alt="" key={`bg${w.id}`} />
      <div className={`reel-stage${cut ? (cut % 2 ? " c1" : " c2") : ""}`}>
        {[0, 1].map((k) => (
          <video key={k} ref={vids[k]} className={active === k ? "on" : ""} playsInline preload="auto" />
        ))}
      </div>

      <div className="reel-top">
        <span className="reel-badge"><i />SHOWREEL</span>
        <div className="reel-btns">
          <button onClick={toggleMute} aria-label={muted ? "Ovozni yoqish" : "Ovozni o'chirish"}>
            <svg viewBox="0 0 24 24">{muted
              ? <path d="M3 9v6h4l5 5V4L7 9H3zm18.7 0-1.4-1.4L17.6 10.3 14.9 7.6 13.5 9l2.7 2.7-2.7 2.7 1.4 1.4 2.7-2.7 2.7 2.7 1.4-1.4-2.7-2.7z" />
              : <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z" />}</svg>
          </button>
          <button onClick={onClose} aria-label="Yopish">
            <svg viewBox="0 0 24 24"><path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z" /></svg>
          </button>
        </div>
      </div>

      <div className="reel-bottom">
        <div className="reel-segs">
          {works.map((x, k) => (
            <span key={x.id} className={k < i ? "done" : ""}>
              {k === i && <i ref={fill} />}
            </span>
          ))}
        </div>
        <div className="reel-info">
          <div className="reel-text" key={w.id}>
            <span className="reel-tag"><Ico name={CATEGORY_ICON[w.category]} size={14} />{CATEGORIES[w.category]}</span>
            <b>{w.title}</b>
          </div>
          <div className="reel-ctl">
            <button onClick={() => go(-1)} aria-label="Oldingi"><svg viewBox="0 0 24 24"><path d="M6 6h2v12H6zm3.5 6 8.5 6V6z" /></svg></button>
            <button onClick={togglePause} aria-label={paused ? "Davom ettirish" : "Pauza"}>
              <svg viewBox="0 0 24 24">{paused ? <path d="M8 5v14l11-7z" /> : <path d="M6 5h4v14H6zM14 5h4v14h-4z" />}</svg>
            </button>
            <button onClick={() => go(1)} aria-label="Keyingi"><svg viewBox="0 0 24 24"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" /></svg></button>
            <button className="btn reel-full" onClick={() => onOpen(w.id)}>To'liq ko'rish</button>
          </div>
        </div>
      </div>
    </div>
  );
}
