import { useEffect, useRef, useState } from "react";
import GlassPanel from "./GlassPanel";
import { lensMap } from "./LiquidNav";
import "./TabBar.css";

// Verzerrt Rot, Grün und Blau unterschiedlich stark: ergibt den Regenbogenrand
function LensFilter({ map }) {
  const channels = [
    { name: "r", factor: 1.12, matrix: "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" },
    { name: "g", factor: 1, matrix: "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" },
    { name: "b", factor: 0.88, matrix: "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" },
  ];

  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <filter id="lens-warp" x="0" y="0" width={map.w} height={map.h}
        filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
        {/* neutrales Grau als Rückfall, falls das Bild nicht geladen wird */}
        <feFlood floodColor="rgb(128,128,0)" result="neutral" />
        <feImage href={map.url} x="0" y="0" width={map.w} height={map.h} result="image" />
        <feMerge result="map">
          <feMergeNode in="neutral" />
          <feMergeNode in="image" />
        </feMerge>
        {channels.map((c) => [
          <feDisplacementMap key={c.name} in="SourceGraphic" in2="map"
            scale={map.scale * c.factor} xChannelSelector="R" yChannelSelector="G"
            result={`${c.name}-moved`} />,
          <feColorMatrix key={`${c.name}-color`} in={`${c.name}-moved`} values={c.matrix} result={c.name} />,
        ])}
        <feComposite in="r" in2="g" operator="arithmetic" k2="1" k3="1" result="rg" />
        <feComposite in="rg" in2="b" operator="arithmetic" k2="1" k3="1" />
      </filter>
    </svg>
  );
}

export default function TabBar({ items, active, onChange }) {
  const track = useRef(null);
  const timer = useRef(null);
  const start = useRef(null); // wo der Finger aufgesetzt wurde
  const [drag, setDrag] = useState(null); // Position beim Ziehen (0 bis 3)
  const [moving, setMoving] = useState(false);

  const [map, setMap] = useState(null);

  // Verzerrungsbild in Linsengröße erzeugen (neu bei Größenänderung)
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width) setMap(lensMap(Math.round(width / items.length) + 12, Math.round(height) + 22));
    });
    observer.observe(track.current);
    return () => observer.disconnect();
  }, [items.length]);

  const index = items.findIndex((item) => item.name === active);
  const position = drag ?? index;
  const lens = drag !== null || moving;

  function positionFrom(event) {
    const box = track.current.getBoundingClientRect();
    const x = (event.clientX - box.left) / (box.width / items.length) - 0.5;
    return Math.max(0, Math.min(items.length - 1, x));
  }

  function select(i) {
    if (i !== index) {
      setMoving(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setMoving(false), 450);
    }
    onChange(items[i].name);
  }

  const content = (item) => (
    <>
      <span className="tab-icon">{item.icon}</span>
      {item.name}
    </>
  );

  return (
    <nav className="tabbar">
      {map && <LensFilter map={map} />}
      <GlassPanel className="tabbar-glass" />
      <div
        className="tabbar-track"
        ref={track}
        style={{ "--pos": position }}
        data-lens={lens || undefined}
        data-dragging={drag !== null || undefined}
        onPointerDown={(e) => {
          e.preventDefault(); // kein Fokusrahmen beim Antippen
          e.currentTarget.setPointerCapture(e.pointerId);
          start.current = e.clientX;
        }}
        onPointerMove={(e) => {
          if (start.current === null) return;
          // erst ab 6 px Bewegung ist es ein Ziehen, sonst ein Antippen
          if (drag !== null || Math.abs(e.clientX - start.current) > 6) {
            setDrag(positionFrom(e));
          }
        }}
        onPointerUp={(e) => {
          if (start.current === null) return;
          start.current = null;
          select(Math.round(positionFrom(e)));
          setDrag(null);
        }}
        onPointerCancel={() => {
          start.current = null;
          setDrag(null);
        }}
      >
        <div className="tab-base">
        {items.map((item, i) => (
          <button
            key={item.name}
            className={i === index ? "tab selected" : "tab"}
            aria-current={i === index ? "page" : undefined}
            onClick={(e) => e.detail === 0 && select(i)} // nur Tastatur
          >
            {content(item)}
          </button>
        ))}
        </div>

        {/* Schieber: zeigt beim Bewegen eine vergrößerte Kopie der Icons */}
        <div
          className="tab-slider"
          aria-hidden="true"
        >
          <div className="lens-window">
            <div className="lens-warp">
            <div className="lens-zoom">
              <div className="lens-row">
                {items.map((item) => (
                  <span className="tab" key={item.name}>{content(item)}</span>
                ))}
              </div>
            </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
