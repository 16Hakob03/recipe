export const makeId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

// ընդունում ենք և՛ 1.5, և՛ 1,5
export const toNumber = (value) => Number(String(value).trim().replace(",", "."));

export const isPositive = (value) => {
  const n = toNumber(value);
  return Number.isFinite(n) && n > 0;
};

export const isServings = (value) => isPositive(value) && Number.isInteger(toNumber(value));

export function scaleAmount(amount, from, to) {
  const result = (amount * to) / from;
  // շատ փոքր քանակը չպետք է կլորացվի 0-ի
  return result < 0.01 ? Number(result.toPrecision(2)) : Math.round(result * 100) / 100;
}

export function filterRecipes(recipes, { search, maxTime, sort }) {
  const query = search.trim().toLowerCase();

  return recipes
    .filter((r) => !query || r.ingredients.some((i) => i.name.toLowerCase().includes(query)))
    .filter((r) => !maxTime || r.time <= Number(maxTime))
    .sort((a, b) => (sort === "time" ? a.time - b.time : a.title.localeCompare(b.title, "hy")));
}

// վերադարձնում է { դաշտի_անուն: սխալի_տեքստ }
export function validateRecipe(form) {
  const errors = {};

  if (!form.title.trim()) errors.title = "Գրեք անվանումը։";
  if (!isPositive(form.time)) errors.time = "Տևողությունը պետք է լինի դրական թիվ։";
  if (!isServings(form.servings)) errors.servings = "Մուտքագրեք դրական ամբողջ թիվ։";

  if (form.ingredients.length === 0) errors.ingredients = "Ավելացրեք առնվազն մեկ բաղադրիչ։";
  form.ingredients.forEach((i) => {
    if (!i.name.trim()) errors[`name-${i.id}`] = "Գրեք բաղադրիչի անվանումը։";
    if (!isPositive(i.amount)) errors[`amount-${i.id}`] = "Քանակը պետք է լինի դրական թիվ։";
  });

  if (form.steps.length === 0) errors.steps = "Ավելացրեք առնվազն մեկ քայլ։";
  form.steps.forEach((s) => {
    if (!s.text.trim()) errors[`step-${s.id}`] = "Գրեք քայլի նկարագրությունը։";
  });

  return errors;
}
