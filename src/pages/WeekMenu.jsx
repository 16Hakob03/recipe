import { Link } from "react-router-dom";
import Field from "../components/Field.jsx";
import { useRecipes } from "../context/RecipesContext.jsx";
import { isServings, toNumber } from "../utils/recipes.js";

const DAYS = ["Երկուշաբթի", "Երեքշաբթի", "Չորեքշաբթի", "Հինգշաբթի", "Ուրբաթ", "Շաբաթ", "Կիրակի"];
const MEALS = ["Նախաճաշ", "Ճաշ", "Ընթրիք"];

export default function WeekMenu() {
  const { recipes, menu, setMenu } = useRecipes();

  function chooseRecipe(key, recipeId) {
    const copy = { ...menu };
    const recipe = recipes.find((r) => r.id === recipeId);

    if (recipe) {
      copy[key] = { recipeId, servings: recipe.servings };
    } else {
      delete copy[key];
    }
    setMenu(copy);
  }

  const changeServings = (key, servings) => setMenu({ ...menu, [key]: { ...menu[key], servings } });

  return (
    <>
      <h2>Շաբաթվա ճաշացանկ</h2>
      {recipes.length === 0 && <p role="status">Ճաշացանկ կազմելու համար նախ ավելացրեք բաղադրատոմս։</p>}
      <button onClick={() => window.confirm("Մաքրե՞լ ամբողջ ճաշացանկը։") && setMenu({})}>Մաքրել</button>

      <div className="week">
        {DAYS.map((day) => (
          <section key={day}>
            <h3>{day}</h3>
            {MEALS.map((meal) => {
              const key = `${day}-${meal}`;
              const item = menu[key];
              const recipe = item && recipes.find((r) => r.id === item.recipeId);

              return (
                <div key={meal}>
                  <Field label={meal} as="select" value={recipe?.id || ""} onChange={(e) => chooseRecipe(key, e.target.value)}>
                    <option value="">Ընտրված չէ</option>
                    {recipes.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
                  </Field>

                  {recipe && (
                    <>
                      <Field
                        label={`Չափաբաժիններ (${meal})`}
                        inputMode="numeric"
                        value={item.servings}
                        error={isServings(item.servings) ? "" : "Մուտքագրեք դրական ամբողջ թիվ։"}
                        onChange={(e) => changeServings(key, e.target.value)}
                        // սխալ արժեքը չենք թողնում պահված
                        onBlur={() => !isServings(item.servings) && changeServings(key, recipe.servings)}
                      />
                      {isServings(item.servings) && (
                        <Link to={`/recipes/${recipe.id}?servings=${toNumber(item.servings)}`}>Դիտել բաղադրիչները</Link>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </section>
        ))}
      </div>
    </>
  );
}
