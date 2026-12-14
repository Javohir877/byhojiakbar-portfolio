import { useCallback, useEffect, useMemo, useState } from "react";
import Background from "./components/Background.jsx";
import Hero from "./components/Hero.jsx";
import Works from "./components/Works.jsx";
import Services from "./components/Services.jsx";
import Player from "./components/Player.jsx";
import Contact from "./components/Contact.jsx";
import { CATEGORIES, PROFILE, WORKS } from "./works.js";
import { addView, getViews } from "./api.js";
import useReveal from "./useReveal.js";
import useSfx from "./useSfx.js";
import SoundToggle from "./components/SoundToggle.jsx";
import Leader, { shouldShowLeader } from "./components/Leader.jsx";
import Showreel from "./components/Showreel.jsx";
import Timeline from "./components/Timeline.jsx";
import Ribbon from "./components/Ribbon.jsx";
import Cursor, { cursorEnabled } from "./components/Cursor.jsx";

// Pin qilinganlar birinchi, qolganlari — eng yangisi birinchi
const ORDERED = [...WORKS.filter((w) => w.pinned), ...WORKS.filter((w) => !w.pinned).reverse()];
// Eng so'nggi 3 ta edit "Yangi" belgisini oladi
const NEW_IDS = new Set(WORKS.filter((w) => !w.pinned).slice(-3).map((w) => w.id));
// Showreel: eng yangilari birinchi
const REEL = WORKS.filter((w) => !w.pinned).reverse().concat(WORKS.filter((w) => w.pinned));
// Barcha editlarning umumiy davomiyligi — timeline taymkodi uchun
const RUNTIME = WORKS.reduce((s, w) => s + (w.duration || 0), 0);
const CAT_COUNT = new Set(WORKS.map((w) => w.category)).size;
const CURSOR = cursorEnabled();

// Manzildagi #v=video-id orqali videoni to'g'ridan-to'g'ri ochish
const idFromHash = () => new URLSearchParams(location.hash.slice(1)).get("v");
const setHash = (id) =>
  history.replaceState(null, "", id ? `#v=${id}` : location.pathname + location.search);

export default function App() {
  const [filter, setFilter] = useState("all");
  const [openId, setOpenId] = useState(() => (ORDERED.some((w) => w.id === idFromHash()) ? idFromHash() : null));
  const [views, setViews] = useState({});

  const shown = useMemo(
    () => (filter === "all" ? ORDERED : ORDERED.filter((w) => w.category === filter)),
    [filter]
  );
  // Pleyer ochiq videoning ro'yxatini ishlatadi; filtrdan tashqarida bo'lsa — hammasini
  const playlist = shown.some((w) => w.id === openId) ? shown : ORDERED;
  const openIndex = playlist.findIndex((w) => w.id === openId);

  useReveal();
  // Kinematik kirish chiziqlari animatsiyadan keyin olib tashlanadi
  const [leader, setLeader] = useState(shouldShowLeader);
  const endLeader = useCallback(() => setLeader(false), []);
  const [intro, setIntro] = useState(true);
  useEffect(() => {
    if (leader) return;
    const t = setTimeout(() => setIntro(false), 1500);
    return () => clearTimeout(t);
  }, [leader]);
  const [reel, setReel] = useState(false);
  useSfx();

  useEffect(() => {
    getViews().then(setViews);
  }, []);

  useEffect(() => {
    if (!openId) return;
    setHash(openId);
    addView(openId).then((n) => n != null && setViews((v) => ({ ...v, [openId]: n })));
  }, [openId]);

  const close = () => {
    setOpenId(null);
    setHash(null);
  };

  return (
    <>
      <Background />
      {leader && <Leader onDone={endLeader} />}
      {intro && !leader && <div className="intro-bars" aria-hidden="true" />}
      {CURSOR && <Cursor />}
      <header className="nav">
        <a href="#top" className="logo">By.<span>Hojiakbar</span></a>
        <nav>
          <a href="#works">Ishlar</a>
          <a href="#services">Xizmatlar</a>
          <SoundToggle />
          <a href="#contact" className="nav-cta">Buyurtma</a>
        </nav>
      </header>

      <main id="top">
        <Hero profile={PROFILE} count={WORKS.length} categories={CAT_COUNT} onReel={() => setReel(true)} />
        <Works works={shown} total={ORDERED} filter={filter} onFilter={setFilter} views={views} onOpen={setOpenId} newIds={NEW_IDS} />
        <Ribbon />
        <Services />
        <Contact profile={PROFILE} />
      </main>

      <footer>© {new Date().getFullYear()} By.Hojiakbar · Video Editor</footer>

      <Timeline runtime={RUNTIME} hidden={openIndex >= 0 || reel} />

      {reel && (
        <Showreel
          works={REEL}
          onClose={() => setReel(false)}
          onOpen={(id) => { setReel(false); setOpenId(id); }}
        />
      )}

      {openIndex >= 0 && (
        <Player
          works={playlist}
          index={openIndex}
          onChange={(i) => setOpenId(playlist[i].id)}
          onClose={close}
        />
      )}
    </>
  );
}
