import { useState } from "react";
import GlassPanel from "./GlassPanel";
import "./Nutrition.css";

const EMPTY = { name: "", sets: "", reps: "", weight: "" };

const FIELDS = [
  { key: "sets", label: "Sätze", placeholder: "3", min: 1, step: 1 },
  { key: "reps", label: "Wiederholungen", placeholder: "10", min: 1, step: 1 },
  { key: "weight", label: "Gewicht (kg)", placeholder: "40", min: 0, step: 0.5 },
];

function Training({ workouts, setWorkouts }) {
  const today = new Date().toLocaleDateString("sv-SE");
  const [form, setForm] = useState(EMPTY);
  const todayWorkouts = workouts.filter((w) => w.date === today);

  function change(key, value) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  function addWorkout(event) {
    event.preventDefault();
    if (!form.name.trim()) return;

    const newWorkout = {
      id: Date.now(),
      name: form.name.trim(),
      sets: Number(form.sets),
      reps: Number(form.reps),
      weight: Number(form.weight),
      date: today,
    };

    setWorkouts((previous) => [...previous, newWorkout]);
    setForm(EMPTY);
  }

  function deleteWorkout(id) {
    setWorkouts((previous) => previous.filter((w) => w.id !== id));
  }

  return (
    <div className="nutrition-page">
      <section className="nutrition-heading">
        <div>
          <span className="eyebrow">YOUR WORKOUT</span>
          <h1>Training.</h1>
          <p>Halte deine Übungen fest.</p>
        </div>
        <span className="today">HEUTE</span>
      </section>

      <GlassPanel className="nutrition-form">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">WORKOUT TRACKER</span>
            <h3>Übung hinzufügen</h3>
          </div>
          <span className="panel-icon">＋</span>
        </div>

        <form onSubmit={addWorkout}>
          <label>
            Übung
            <input
              type="text"
              placeholder="z. B. Bankdrücken"
              value={form.name}
              onChange={(e) => change("name", e.target.value)}
              required
            />
          </label>

          <div className="nutrition-input-grid">
            {FIELDS.map((field) => (
              <label key={field.key}>
                {field.label}
                <input
                  type="number"
                  min={field.min}
                  step={field.step}
                  placeholder={field.placeholder}
                  value={form[field.key]}
                  onChange={(e) => change(field.key, e.target.value)}
                  required
                />
              </label>
            ))}
          </div>

          <button type="submit" className="nutrition-add-button">
            + Übung speichern
          </button>
        </form>
      </GlassPanel>

      <section className="meal-list">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">TODAY'S WORKOUT</span>
            <h3>Deine Übungen</h3>
          </div>
          <span className="today">{todayWorkouts.length} Einträge</span>
        </div>

        {todayWorkouts.length === 0 ? (
          <GlassPanel className="nutrition-empty">
            <strong>Noch keine Übungen</strong>
            <p>Füge deine erste Übung hinzu.</p>
          </GlassPanel>
        ) : (
          todayWorkouts.map((w) => (
            <GlassPanel className="meal-item" key={w.id}>
              <div className="meal-information">
                <strong>{w.name}</strong>
                <small>{w.sets} × {w.reps} Wiederholungen</small>
              </div>
              <div className="meal-actions">
                <strong>{w.weight} kg</strong>
                <button type="button" onClick={() => deleteWorkout(w.id)}>
                  Löschen
                </button>
              </div>
            </GlassPanel>
          ))
        )}
      </section>
    </div>
  );
}

export default Training;
