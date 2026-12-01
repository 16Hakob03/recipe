import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Field from "../components/Field.jsx";
import { useRecipes } from "../context/RecipesContext.jsx";
import { makeId, toNumber, validateRecipe } from "../utils/recipes.js";
import NotFound from "./NotFound.jsx";

const UNITS = ["գ", "կգ", "մլ", "լ", "հատ", "ճ/գ", "թ/գ", "բաժակ"];

const emptyIngredient = () => ({ id: makeId(), name: "", amount: "", unit: "գ" });
const emptyStep = () => ({ id: makeId(), text: "" });

export default function RecipeForm() {
  const { id } = useParams();
  const { recipes } = useRecipes();
  const recipe = recipes.find((r) => r.id === id);

  if (id && !recipe) return <NotFound />;
  return <Form key={id || "new"} recipe={recipe} />;
}

function Form({ recipe }) {
  const { addRecipe, updateRecipe } = useRecipes();
  const navigate = useNavigate();
  const formRef = useRef(null);

  const [form, setForm] = useState(() =>
    recipe
      ? { ...recipe, steps: recipe.steps.map((text) => ({ id: makeId(), text })) }
      : { title: "", time: "", servings: "", ingredients: [emptyIngredient()], steps: [emptyStep()] }
  );
  const [submitted, setSubmitted] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  // սխալները ցույց ենք տալիս առաջին ուղարկումից հետո
  const errors = submitted ? validateRecipe(form) : {};

  // անհաջող ուղարկումից հետո ֆոկուսը տանում ենք առաջին սխալ դաշտ
  useEffect(() => {
    if (submitted) formRef.current.querySelector('[aria-invalid="true"]')?.focus();
  }, [submitted]);

  const setField = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const changeItem = (list, id, changes) =>
    setForm((f) => ({ ...f, [list]: f[list].map((x) => (x.id === id ? { ...x, ...changes } : x)) }));

  const removeItem = (list, id) => setForm((f) => ({ ...f, [list]: f[list].filter((x) => x.id !== id) }));

  function moveStep(index, direction) {
    const copy = [...form.steps];
    [copy[index], copy[index + direction]] = [copy[index + direction], copy[index]];
    setField("steps", copy);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitted((n) => n + 1);
    if (Object.keys(validateRecipe(form)).length > 0) return;

    const data = {
      title: form.title.trim(),
      time: toNumber(form.time),
      servings: toNumber(form.servings),
      ingredients: form.ingredients.map((i) => ({ ...i, name: i.name.trim(), amount: toNumber(i.amount) })),
      steps: form.steps.map((s) => s.text.trim()),
    };

    setSaving(true);
    setSaveError("");
    try {
      const saved = recipe ? await updateRecipe(recipe.id, data) : await addRecipe(data);
      navigate(`/recipes/${saved.id}`);
    } catch (err) {
      setSaveError(`Չհաջողվեց պահպանել։ ${err.message}`);
      setSaving(false);
    }
  }

  return (
    <>
      <h2>{recipe ? "Խմբագրել բաղադրատոմսը" : "Նոր բաղադրատոմս"}</h2>

      <form ref={formRef} onSubmit={handleSubmit} noValidate>
        <Field label="Անվանում" value={form.title} error={errors.title} onChange={(e) => setField("title", e.target.value)} />
        <Field label="Տևողություն (րոպե)" inputMode="decimal" value={form.time} error={errors.time} onChange={(e) => setField("time", e.target.value)} />
        <Field label="Չափաբաժինների թիվը" inputMode="numeric" value={form.servings} error={errors.servings} onChange={(e) => setField("servings", e.target.value)} />

        <h3>Բաղադրիչներ</h3>
        {form.ingredients.map((i, index) => (
          <fieldset className="row" key={i.id}>
            <legend>Բաղադրիչ {index + 1}</legend>
            <Field label="Անվանում" value={i.name} error={errors[`name-${i.id}`]} onChange={(e) => changeItem("ingredients", i.id, { name: e.target.value })} />
            <Field label="Քանակ" inputMode="decimal" value={i.amount} error={errors[`amount-${i.id}`]} onChange={(e) => changeItem("ingredients", i.id, { amount: e.target.value })} />
            <Field label="Միավոր" as="select" value={i.unit} onChange={(e) => changeItem("ingredients", i.id, { unit: e.target.value })}>
              {UNITS.map((u) => <option key={u}>{u}</option>)}
            </Field>
            <button type="button" aria-label={`Հեռացնել բաղադրիչ ${index + 1}-ը`} onClick={() => removeItem("ingredients", i.id)}>✕</button>
          </fieldset>
        ))}
        {errors.ingredients && <p className="error">{errors.ingredients}</p>}
        <button type="button" aria-invalid={Boolean(errors.ingredients)} onClick={() => setField("ingredients", [...form.ingredients, emptyIngredient()])}>
          + Բաղադրիչ
        </button>

        <h3>Պատրաստման քայլեր</h3>
        {form.steps.map((s, index) => (
          <div className="row" key={s.id}>
            <Field label={`Քայլ ${index + 1}`} as="textarea" value={s.text} error={errors[`step-${s.id}`]} onChange={(e) => changeItem("steps", s.id, { text: e.target.value })} />
            <button type="button" aria-label={`Քայլ ${index + 1}-ը տանել վերև`} disabled={index === 0} onClick={() => moveStep(index, -1)}>↑</button>
            <button type="button" aria-label={`Քայլ ${index + 1}-ը տանել ներքև`} disabled={index === form.steps.length - 1} onClick={() => moveStep(index, 1)}>↓</button>
            <button type="button" aria-label={`Հեռացնել քայլ ${index + 1}-ը`} onClick={() => removeItem("steps", s.id)}>✕</button>
          </div>
        ))}
        {errors.steps && <p className="error">{errors.steps}</p>}
        <button type="button" aria-invalid={Boolean(errors.steps)} onClick={() => setField("steps", [...form.steps, emptyStep()])}>
          + Քայլ
        </button>

        {saveError && <p className="error" role="alert">{saveError}</p>}
        <div className="actions">
          <button type="submit" className="primary" disabled={saving}>{saving ? "Պահպանվում է…" : "Պահպանել"}</button>
          <button type="button" onClick={() => navigate(recipe ? `/recipes/${recipe.id}` : "/")}>Չեղարկել</button>
        </div>
      </form>
    </>
  );
}
