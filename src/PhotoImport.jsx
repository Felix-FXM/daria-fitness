import { useState } from "react";
import GlassPanel from "./GlassPanel";
import { parseMakros } from "./parseMakros";

const PROMPT = `Schätze die Nährwerte des Essens auf dem Foto für die gesamte sichtbare Portion.
Antworte nur mit JSON, ohne weiteren Text. Alle Werte außer name sind Zahlen.
Format: {"name": "kurzer Name", "calories": kcal, "protein": Gramm, "carbs": Gramm, "fat": Gramm}`;

export default function PhotoImport({ onResult }) {
  const [answer, setAnswer] = useState("");
  const [message, setMessage] = useState("");

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(PROMPT);
      setMessage("Prompt kopiert. Jetzt in Edge Gallery → Ask Image einfügen.");
    } catch {
      setMessage("Kopieren nicht möglich. Markiere den Prompt unten von Hand.");
    }
  }

  function apply() {
    const meal = parseMakros(answer);
    if (!meal) {
      setMessage("Keine gültigen Werte gefunden. Kopiere die ganze Antwort von Gemma.");
      return;
    }
    onResult(meal);
    setAnswer("");
    setMessage("Werte stehen im Formular. Bitte prüfen und speichern.");
  }

  return (
    <GlassPanel className="nutrition-form">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">FOTO-ANALYSE</span>
          <h3>Mit Gemma auf dem Handy</h3>
        </div>
      </div>

      <button type="button" className="nutrition-add-button" onClick={copyPrompt}>
        1. Prompt kopieren
      </button>
      <p>2. In Edge Gallery ein Foto machen, Prompt senden, Antwort kopieren.</p>

      <label>
        3. Antwort einfügen
        <textarea
          rows="4"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder='{"name": "…", "calories": 0, …}'
          style={{ width: "100%", boxSizing: "border-box", fontSize: 16 }}
        />
      </label>
      <button type="button" className="nutrition-add-button" onClick={apply}>
        Werte übernehmen
      </button>

      <p role="status">{message}</p>
      <details>
        <summary>Prompt anzeigen</summary>
        <p style={{ userSelect: "text", whiteSpace: "pre-wrap" }}>{PROMPT}</p>
      </details>
    </GlassPanel>
  );
}