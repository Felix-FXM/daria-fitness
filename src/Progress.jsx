import GlassPanel from "./GlassPanel";
import "./Nutrition.css";

function Progress({ meals, workouts }) {
  // Die letzten 7 Tage, ältester zuerst
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    const key = date.toLocaleDateString("sv-SE");

    return {
      key,
      label: date.toLocaleDateString("de-DE", {
        weekday: "short",
        day: "numeric",
        month: "numeric",
      }),
      calories: meals
        .filter((meal) => meal.date === key)
        .reduce((sum, meal) => sum + Number(meal.calories || 0), 0),
    };
  });

  // Höchstes Gewicht pro Übung
  const records = {};
  workouts.forEach((w) => {
    const key = w.name.toLowerCase();
    if (!records[key] || w.weight > records[key].weight) {
      records[key] = w;
    }
  });

  return (
    <div className="nutrition-page">
      <section className="nutrition-heading">
        <div>
          <span className="eyebrow">YOUR PROGRESS</span>
          <h1>Fortschritt.</h1>
          <p>Deine Entwicklung im Blick.</p>
        </div>
      </section>

      <GlassPanel className="nutrition-form">
        <h3>Kalorien der letzten 7 Tage</h3>

        {days.map((day) => (
          <div key={day.key} style={{ marginTop: 16 }}>
            <p style={{ marginBottom: 6 }}>
              {day.label}: {day.calories} kcal
            </p>
            <div className="nutrition-progress">
              <div
                style={{
                  width: `${Math.min((day.calories / 2800) * 100, 100)}%`,
                }}
              />
            </div>
          </div>
        ))}
      </GlassPanel>

      <section className="meal-list">
        <h3>Bestgewichte</h3>

        {workouts.length === 0 ? (
          <GlassPanel className="nutrition-empty">
            <strong>Noch keine Übungen</strong>
            <p>Trage unter „Training“ deine erste Übung ein.</p>
          </GlassPanel>
        ) : (
          Object.values(records).map((w) => (
            <GlassPanel className="meal-item" key={w.id}>
              <div className="meal-information">
                <strong>{w.name}</strong>
                <small>{w.sets} × {w.reps} Wiederholungen</small>
              </div>
              <div className="meal-actions">
                <strong>{w.weight} kg</strong>
              </div>
            </GlassPanel>
          ))
        )}
      </section>
    </div>
  );
}

export default Progress;
