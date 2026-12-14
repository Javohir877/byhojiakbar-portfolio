// Ikki kesishgan lenta — montaj uslublari va texnikalar cheksiz suzib o'tadi
const TOP = ["Velocity edit", "Beat sync", "Slow motion", "60 FPS", "Topaz Video AI", "Motion blur", "Rang korreksiyasi", "VFX o'tishlar"];
const BOTTOM = ["Shake effektlar", "Matn animatsiyasi", "Kinematik rang", "Smooth o'tishlar", "Ovoz dizayni", "Reels / Shorts", "1080p sifat"];

function Track({ items }) {
  const row = (k) => (
    <span className="rb-set" aria-hidden={k > 0 || undefined} key={k}>
      {items.map((t) => (
        <span className="rb-item" key={t}>{t}<i className="rb-star" /></span>
      ))}
    </span>
  );
  return <div className="rb-track">{row(0)}{row(1)}</div>;
}

export default function Ribbon() {
  return (
    <div className="ribbon" role="presentation">
      <div className="rb-band a"><Track items={TOP} /></div>
      <div className="rb-band b"><Track items={BOTTOM} /></div>
    </div>
  );
}
