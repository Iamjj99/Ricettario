import fs from 'node:fs/promises';
import path from 'node:path';

const OUT_FILE = path.resolve('src/assets/vegan-ideas.json');

async function main() {
  const res = await fetch('https://www.themealdb.com/api/json/v1/1/filter.php?c=Vegan');
  if (!res.ok) {
    throw new Error(`Errore fetch: ${res.status}`);
  }
  const data = await res.json();
  const meals = (data.meals ?? []).slice(0, 12);

  const ideas = [];
  for (const meal of meals) {
    const detailRes = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${meal.idMeal}`);
    if (!detailRes.ok) continue;
    const detailData = await detailRes.json();
    const item = detailData.meals?.[0];
    if (!item) continue;

    const ingredients = [];
    for (let i = 1; i <= 20; i++) {
      const ing = (item[`strIngredient${i}`] || '').trim();
      const measure = (item[`strMeasure${i}`] || '').trim();
      if (ing) {
        ingredients.push(measure ? `${measure} ${ing}`.trim() : ing);
      }
    }

    const steps = (item.strInstructions || '')
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);

    ideas.push({
      id: `mealdb-${item.idMeal}`,
      title: item.strMeal,
      category: 'Vegana · Web',
      prepTimeMinutes: 25,
      ingredients,
      steps: steps.length ? steps : ['Consulta la preparazione completa.'],
    });
  }

  if (ideas.length === 0) {
    throw new Error('Nessuna idea recuperata, mantengo il JSON esistente.');
  }

  await fs.writeFile(OUT_FILE, JSON.stringify(ideas, null, 2) + '\n', 'utf8');
  console.log(`Aggiornate ${ideas.length} idee in ${OUT_FILE}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
