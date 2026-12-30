// Liest die Antwort von Gemma, auch wenn Text oder ``` um das JSON stehen
export function parseMakros(text) {
  const match = text.match(/\{[^{}]*\}/);
  if (!match) return null;

  try {
    const data = JSON.parse(match[0].replace(/[“”„]/g, '"'));
    const number = (value) => {
      const result = parseFloat(String(value).replace(",", "."));
      return result >= 0 ? Math.round(result) : null;
    };

    const meal = {
      name: String(data.name || "").trim(),
      calories: number(data.calories),
      protein: number(data.protein),
      carbs: number(data.carbs),
      fat: number(data.fat),
    };

    return Object.values(meal).some((v) => v === null || v === "") ? null : meal;
  } catch {
    return null;
  }
}