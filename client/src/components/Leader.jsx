import { useEffect, useState } from "react";

// Kino plyonkasining boshidagi 3-2-1 sanog'i (film leader).
// Har sessiyada bir marta ko'rsatiladi, bosilsa darhol o'tkazib yuboriladi.
const KEY = "byx-leader";
export const shouldShowLeader = () => {
  try {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    if (new URLSearchParams(location.hash.slice(1)).get("v")) return false; // to'g'ridan-to'g'ri video havolasi
    return !sessionStorage.getItem(KEY);
  } catch {
    return false;
  }
};

export default function Leader({ onDone }) {
  const [n, setN] = useState(3);
  const [out, setOut] = useState(false);

  useEffect(() => {
    try { sessionStorage.setItem(KEY, "1"); } catch {}
    const t = [
      setTimeout(() => setN(2), 520),
      setTimeout(() => setN(1), 1040),
      setTimeout(() => setOut(true), 1520),
      setTimeout(onDone, 1900),
    ];
    return () => t.forEach(clearTimeout);
  }, [onDone]);

  return (
    <div className={`leader${out ? " out" : ""}`} onClick={onDone} aria-hidden="true">
      <div className="leader-frame">
        <span className="leader-cross h" />
        <span className="leader-cross v" />
        <span className="leader-ring r1" />
        <span className="leader-ring r2" />
        <span className="leader-sweep" key={n} />
        <b className="leader-num" key={`n${n}`}>{n}</b>
      </div>
      <div className="leader-meta">
        <span><i />REC</span>
        <span>BY.HOJIAKBAR</span>
        <span>00:00:0{3 - n}:00</span>
      </div>
    </div>
  );
}
