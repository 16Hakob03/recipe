import { useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import Field from "../components/Field.jsx";
import { useRecipes } from "../context/RecipesContext.jsx";
import { isServings, scaleAmount, toNumber } from "../utils/recipes.js";
import NotFound from "./NotFound.jsx";

export default function RecipeDetails() {
  const { id } = useParams();
  const { recipes } = useRecipes();
  const recipe = recipes.find((r) => r.id === id);

  return recipe ? <Details key={recipe.id} recipe={recipe} /> : <NotFound />;
}

function Details({ recipe }) {
  const { deleteRecipe } = useRecipes();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const fromMenu = params.get("servings");
  const [servings, setServings] = useState(
    isServings(fromMenu ?? "") ? fromMenu : String(recipe.servings)
  );
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const valid = isServings(servings);

  async function handleDelete() {
    if (!window.confirm("Ջնջե՞լ բաղադրատոմսը։")) return;

    setDeleting(true);
    setError("");
    try {
      await deleteRecipe(recipe.id);
      navigate("/", { replace: true });
    } catch (err) {
      setError(`Չհաջողվեց ջնջել։ ${err.message}`);
      setDeleting(false);
    }
  }

  return (
    <>
      <Link to="/">← Բաղադրատոմսերի ցանկ</Link>
      <h2>{recipe.title}</h2>
      <p>Պատրաստման տևողությունը՝ {recipe.time} րոպե</p>

      <Field
        label="Չափաբաժինների թիվը"
        inputMode="numeric"
        value={servings}
        onChange={(e) => setServings(e.target.value)}
        error={valid ? "" : "Մուտքագրեք դրական ամբողջ թիվ։"}
      />

      <h3>Բաղադրիչներ</h3>
      <ul>
        {recipe.ingredients.map((i) => (
          <li key={i.id}>
            {i.name} — {valid ? scaleAmount(i.amount, recipe.servings, toNumber(servings)) : "—"} {i.unit}
          </li>
        ))}
      </ul>

      <h3>Պատրաստման քայլեր</h3>
      <ol>
        {recipe.steps.map((step, index) => (
          <li key={index}>{step}</li>
        ))}
      </ol>

      {error && <p className="error" role="alert">{error}</p>}
      <div className="actions">
        <Link className="button primary" to={`/recipes/${recipe.id}/edit`}>Խմբագրել</Link>
        <button className="danger" onClick={handleDelete} disabled={deleting}>
          {deleting ? "Ջնջվում է…" : "Ջնջել"}
        </button>
      </div>
    </>
  );
}
