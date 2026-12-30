import GlassPanel from "./GlassPanel";
import "./Dashboard.css";

const RINGS = [
  { label: "Kalorien", unit: "kcal", key: "calories", goal: 2800, color: "#ff5c7a", r: 66 },
  { label: "Protein", unit: "g", key: "protein", goal: 120, color: "#b6f55a", r: 48 },
  { label: "Training", unit: "", key: "training", goal: 1, color: "#6fe8ff", r: 30 },
];

function Card({ title, onOpen, wide, children }) {
  return (
    <GlassPanel className={wide ? "dash-card wide" : "dash-card"}>
      <div className="dash-title">
        <h2>{title}</h2>
        {onOpen && (
          <button onClick={onOpen} aria-label={`${title} öffnen`}>›</button>
        )}
      </div>
      {children}
    </GlassPanel>
  );
}

export default function Dashboard({ meals, workouts, onOpen }) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    const key = date.toLocaleDateString("sv-SE");
    const list = meals.filter((meal) => meal.date === key);
    const sum = (field) => list.reduce((s, m) => s + Number(m[field] || 0), 0);

    return {
      key,
      label: date.toLocaleDateString("de-DE", { weekday: "narrow" }),
      calories: sum("calories"),
      protein: sum("protein"),
    };
  });

  const today = days[6];
  const todayWorkouts = workouts.filter((w) => w.date === today.key);
  const last = workouts[workouts.length - 1];
  const values = { ...today, training: todayWorkouts.length > 0 ? 1 : 0 };

  const chart = (field, color, unit) => {
    const max = Math.max(1, ...days.map((d) => d[field]));
    return (
      <>
        <span>Heute</span>
        <strong className="dash-value">
          {today[field]} <small>{unit}</small>
        </strong>
        <div className="dash-chart">
          {days.map((d) => (
            <div key={d.key}>
              <i style={{ height: `${(d[field] / max) * 100}%`, background: color }} />
              <span>{d.label}</span>
            </div>
          ))}
        </div>
      </>
    );
  };

  return (
    <div className="dashboard">
      <header>
        <h1>Übersicht</h1>
        <div className="dash-avatar">F</div>
      </header>

      <Card title="Tagesringe" wide>
        <div className="dash-rings">
          <svg viewBox="0 0 160 160" role="img" aria-label="Tagesringe">
            {RINGS.map((ring) => {
              const length = 2 * Math.PI * ring.r;
              const part = Math.min(values[ring.key] / ring.goal, 1);
              return (
                <g key={ring.key} fill="none" stroke={ring.color} strokeWidth="15">
                  <circle cx="80" cy="80" r={ring.r} opacity="0.22" />
                  {part > 0 && (
                    <circle cx="80" cy="80" r={ring.r} strokeLinecap="round"
                      strokeDasharray={`${part * length} ${length}`}
                      transform="rotate(-90 80 80)" />
                  )}
                </g>
              );
            })}
          </svg>
          <div>
            {RINGS.map((ring) => (
              <p key={ring.key}>
                {ring.label}
                <strong style={{ color: ring.color }}>
                  {values[ring.key]}/{ring.goal} {ring.unit}
                </strong>
              </p>
            ))}
          </div>
        </div>
      </Card>

      <Card title="Kalorien" onOpen={() => onOpen("Ernährung")}>
        {chart("calories", "#ffb0c0", "kcal")}
      </Card>
      <Card title="Protein" onOpen={() => onOpen("Ernährung")}>
        {chart("protein", "#d4ff94", "g")}
      </Card>

      <Card title="Training" onOpen={() => onOpen("Training")}>
        <span>{last ? last.name : "Noch kein Training"}</span>
        <strong className="dash-value">
          {last ? last.weight : 0} <small>kg</small>
        </strong>
        {last && <span>{last.sets} × {last.reps}</span>}
      </Card>
      <Card title="Aktivität">
        <span>Heute</span>
        <strong className="dash-value">0 <small>km</small></strong>
      </Card>

      <Card title="Mahlzeiten" wide onOpen={() => onOpen("Ernährung")}>
        {meals.filter((m) => m.date === today.key).slice(-3).reverse().map((m) => (
          <p key={m.id}>{m.name} – {m.calories} kcal</p>
        ))}
        {today.calories === 0 && <p>Noch keine Mahlzeiten heute</p>}
      </Card>
    </div>
  );
}
