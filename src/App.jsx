
import { useEffect, useState } from "react";
import "./App.css";
import "./GlassPanel.css";
import GlassPanel from "./GlassPanel";
import Nutrition from "./Nutrition";
import Training from "./Training";
import Progress from "./Progress";
import LiquidNav from "./LiquidNav";
import TabBar from "./TabBar";
import Dashboard from "./Dashboard";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");

  // Gemeinsamer Datenspeicher für alle Seiten
  const [meals, setMeals] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("daria-meals")) || [];
    } catch {
      return [];
    }
  });

  // Mahlzeiten automatisch speichern
  useEffect(() => {
    localStorage.setItem("daria-meals", JSON.stringify(meals));
  }, [meals]);

  const [workouts, setWorkouts] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("daria-workouts")) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("daria-workouts", JSON.stringify(workouts));
  }, [workouts]);

  const navigation = [
    { name: "Dashboard", icon: "⌂" },
    { name: "Ernährung", icon: "◉" },
    { name: "Training", icon: "◆" },
    { name: "Fortschritt", icon: "↗\uFE0E" },
  ];

  return (
    <div className="app">
      <div className="fixed-wallpaper" />
      <LiquidNav />

      <GlassPanel as="aside" className="sidebar">
        <div className="brand">
          <div className="brand-icon">D</div>

          <div>
            <h2>DARIA</h2>
            <span>YOUR FITNESS COMPANION</span>
          </div>
        </div>

        <div className="nav-label">MENU</div>

        <nav>
          {navigation.map((item) => (
            <button
              key={item.name}
              className={
                activePage === item.name
                  ? "nav-item active"
                  : "nav-item"
              }
              onClick={() => setActivePage(item.name)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">F</div>

            <div>
              <strong>Mein Profil</strong>
              <span>Personal account</span>
            </div>
          </div>
        </div>
      </GlassPanel>

      <main className="main">
        <header className="topbar">
          <span>PERSONAL FITNESS TRACKER</span>
          <div className="date">MONDAY, 28 DECEMBER 2026</div>
        </header>

        {activePage === "Ernährung" ? (
          <Nutrition
            meals={meals}
            setMeals={setMeals}
          />
        ) : activePage === "Training" ? (
          <Training
            workouts={workouts}
            setWorkouts={setWorkouts}
          />
        ) : activePage === "Fortschritt" ? (
          <Progress meals={meals} workouts={workouts} />
        ) : (
          <Dashboard
            meals={meals}
            workouts={workouts}
            onOpen={setActivePage}
          />
        )}

        <footer>DARIA © 2026 · BUILT FOR PROGRESS</footer>
      </main>

      <TabBar items={navigation} active={activePage} onChange={setActivePage} />
    </div>
  );
}

export default App;
