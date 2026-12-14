import { useEffect, useRef } from "react";
import hero from "../assets/hero.webp";
import Tilt3D from "./Tilt3D.jsx";
import { isLite } from "../perf.js";

// Raqam ekranga chiqqanda 0 dan sanab boradi
function CountUp({ to, suffix = "" }) {
  const el = useRef(null);
  useEffect(() => {
    const node = el.current;
    let raf;
    node.textContent = 0 + suffix;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = (t) => {
        const p = Math.min(1, (t - t0) / 1200);
        node.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + suffix;
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    });
    io.observe(node);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [to, suffix]);
  return <b ref={el}>{to}{suffix}</b>;
}

// Kamera ko'rinishi: burchaklar, REC va yurib turgan taymkod
function Viewfinder() {
  const tc = useRef(null);
  useEffect(() => {
    const t0 = Date.now();
    const pad = (n) => String(n).padStart(2, "0");
    const id = setInterval(() => {
      const ms = Date.now() - t0;
      const s = Math.floor(ms / 1000);
      tc.current.textContent = `${pad(Math.floor(s / 60))}:${pad(s % 60)}:${pad(Math.floor((ms % 1000) / 40))}`;
    }, isLite() ? 1000 : 80);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="viewfinder" aria-hidden="true">
      <i className="vf-c tl" /><i className="vf-c tr" /><i className="vf-c bl" /><i className="vf-c br" />
      <span className="vf-rec"><i />REC</span>
      <span className="vf-tc" ref={tc}>00:00:00</span>
      <span className="vf-info">1080p · 60 FPS</span>
    </div>
  );
}

export default function Hero({ profile, count, categories, onReel }) {
  return (
    <section className="hero">
      <div className="hero-photo">
        <Viewfinder />
        <Tilt3D src={hero} alt={profile.name} />
      </div>
      <div className="hero-text">
        <p className="script">portfolio</p>
        <h1>By.<span>Hojiakbar</span></h1>
        <p className="role">{profile.role}</p>
        <p className="about">{profile.about}</p>
        <div className="hero-actions">
          <button className="btn reel-btn" onClick={onReel}>
            <span className="reel-btn-ico"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></span>
            Showreel'ni ko'rish
          </button>
          <a href="#contact" className="btn ghost">Buyurtma berish</a>
        </div>
        <div className="hero-stats">
          <div><CountUp to={count} suffix="+" /><span>tayyor edit</span></div>
          <div><CountUp to={categories} /><span>yo'nalish</span></div>
          <div><CountUp to={60} /><span>FPS gacha</span></div>
        </div>
      </div>
    </section>
  );
}
