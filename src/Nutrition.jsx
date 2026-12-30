import { useState } from "react";
import GlassPanel from "./GlassPanel";
import PhotoImport from "./PhotoImport";
import "./Nutrition.css";

function Nutrition({ meals, setMeals }) {
  const today = new Date().toLocaleDateString("sv-SE");

  const [name, setName] = useState("");
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fat, setFat] = useState("");
  const [category, setCategory] = useState("Frühstück");

  const todayMeals = meals.filter((meal) => meal.date === today);

  const totalCalories = todayMeals.reduce(
    (sum, meal) => sum + Number(meal.calories || 0),
    0
  );

  const totalProtein = todayMeals.reduce(
    (sum, meal) => sum + Number(meal.protein || 0),
    0
  );

  const totalCarbs = todayMeals.reduce(
    (sum, meal) => sum + Number(meal.carbs || 0),
    0
  );

  const totalFat = todayMeals.reduce(
    (sum, meal) => sum + Number(meal.fat || 0),
    0
  );

  const calorieGoal = 2800;
  const proteinGoal = 120;

  // Werte aus der Foto-Analyse ins Formular übernehmen
  function fillForm(meal) {
    setName(meal.name);
    setCalories(String(meal.calories));
    setProtein(String(meal.protein));
    setCarbs(String(meal.carbs));
    setFat(String(meal.fat));
  }

  function addMeal(event) {
    event.preventDefault();

    if (!name.trim() || calories === "" || protein === "") {
      return;
    }

    const newMeal = {
      id: Date.now(),
      name: name.trim(),
      calories: Number(calories),
      protein: Number(protein),
      carbs: Number(carbs) || 0,
      fat: Number(fat) || 0,
      category,
      date: today,
    };

    setMeals((previousMeals) => [...previousMeals, newMeal]);

    setName("");
    setCalories("");
    setProtein("");
    setCarbs("");
    setFat("");
  }

  function deleteMeal(id) {
    setMeals((previousMeals) =>
      previousMeals.filter((meal) => meal.id !== id)
    );
  }

  return (
    <div className="nutrition-page">
      <section className="nutrition-heading">
        <div>
          <span className="eyebrow">YOUR NUTRITION</span>
          <h1>Ernährung.</h1>
          <p>Behalte deine tägliche Ernährung im Blick.</p>
        </div>

        <span className="today">HEUTE</span>
      </section>

      <section className="nutrition-stats">
        <GlassPanel className="nutrition-stat">
          <span>Kalorien</span>
          <h2>{totalCalories} <small>/ {calorieGoal} kcal</small></h2>

          <div className="nutrition-progress">
            <div
              style={{
                width: `${Math.min(
                  (totalCalories / calorieGoal) * 100,
                  100
                )}%`,
              }}
            />
          </div>
        </GlassPanel>

        <GlassPanel className="nutrition-stat">
          <span>Protein</span>
          <h2>{totalProtein} <small>/ {proteinGoal} g</small></h2>

          <div className="nutrition-progress">
            <div
              style={{
                width: `${Math.min(
                  (totalProtein / proteinGoal) * 100,
                  100
                )}%`,
              }}
            />
          </div>
        </GlassPanel>
      </section>

      <section className="macro-overview">
        <GlassPanel className="macro-card">
          <span>Kohlenhydrate</span>
          <strong>{totalCarbs} g</strong>
        </GlassPanel>

        <GlassPanel className="macro-card">
          <span>Fett</span>
          <strong>{totalFat} g</strong>
        </GlassPanel>
      </section>

      <PhotoImport onResult={fillForm} />

      <GlassPanel className="nutrition-form">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">FOOD TRACKER</span>
            <h3>Mahlzeit hinzufügen</h3>
          </div>
          <span className="panel-icon">＋</span>
        </div>

        <form onSubmit={addMeal}>
          <label>
            Mahlzeit
            <input
              type="text"
              placeholder="z. B. Haferflocken mit Banane"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </label>

          <label>
            Kategorie
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option>Frühstück</option>
              <option>Mittagessen</option>
              <option>Abendessen</option>
              <option>Snack</option>
            </select>
          </label>

          <div className="nutrition-input-grid">
            <label>
              Kalorien (kcal)
              <input
                type="number"
                min="0"
                placeholder="500"
                value={calories}
                onChange={(event) => setCalories(event.target.value)}
                required
              />
            </label>

            <label>
              Protein (g)
              <input
                type="number"
                min="0"
                placeholder="30"
                value={protein}
                onChange={(event) => setProtein(event.target.value)}
                required
              />
            </label>

            <label>
              Kohlenhydrate (g)
              <input
                type="number"
                min="0"
                placeholder="60"
                value={carbs}
                onChange={(event) => setCarbs(event.target.value)}
              />
            </label>

            <label>
              Fett (g)
              <input
                type="number"
                min="0"
                placeholder="15"
                value={fat}
                onChange={(event) => setFat(event.target.value)}
              />
            </label>
          </div>

          <button type="submit" className="nutrition-add-button">
            + Mahlzeit speichern
          </button>
        </form>
      </GlassPanel>

      <section className="meal-list">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">TODAY'S FOOD</span>
            <h3>Deine Mahlzeiten</h3>
          </div>
          <span className="today">{todayMeals.length} Einträge</span>
        </div>

        {todayMeals.length === 0 ? (
          <GlassPanel className="nutrition-empty">
            <strong>Noch keine Mahlzeiten</strong>
            <p>Füge deine erste Mahlzeit hinzu.</p>
          </GlassPanel>
        ) : (
          todayMeals.map((meal) => (
            <GlassPanel className="meal-item" key={meal.id}>
              <div className="meal-information">
                <span>{meal.category}</span>
                <strong>{meal.name}</strong>
                <small>
                  {meal.protein} g Protein · {meal.carbs} g Kohlenhydrate ·{" "}
                  {meal.fat} g Fett
                </small>
              </div>

              <div className="meal-actions">
                <strong>{meal.calories} kcal</strong>
                <button
                  type="button"
                  onClick={() => deleteMeal(meal.id)}
                  aria-label="Mahlzeit löschen"
                >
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

export default Nutrition;