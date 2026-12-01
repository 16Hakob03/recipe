import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Field from "../components/Field.jsx";
import { useRecipes } from "../context/RecipesContext.jsx";
import { filterRecipes } from "../utils/recipes.js";

export default function RecipeList() {
  const { recipes } = useRecipes();
  const [search, setSearch] = useState("");
  const [maxTime, setMaxTime] = useState("");
  const [sort, setSort] = useState("title");

  const filtered = useMemo(
    () => filterRecipes(recipes, { search, maxTime, sort }),
    [recipes, search, maxTime, sort]
  );

  return (
    <>
      <h2>Բաղադրատոմսեր</h2>
      <Link className="button primary" to="/recipes/new">+ Ավելացնել</Link>

      <div className="toolbar">
        <Field label="Որոնել ըստ բաղադրիչի" type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
        <Field label="Տևողություն" as="select" value={maxTime} onChange={(e) => setMaxTime(e.target.value)}>
          <option value="">Ցանկացած</option>
          <option value="15">Մինչև 15 րոպե</option>
          <option value="30">Մինչև 30 րոպե</option>
          <option value="60">Մինչև 1 ժամ</option>
          <option value="120">Մինչև 2 ժամ</option>
        </Field>
        <Field label="Դասավորել" as="select" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="title">Ըստ անվան</option>
          <option value="time">Ըստ տևողության</option>
        </Field>
      </div>

      {recipes.length === 0 ? (
        <p role="status">Դեռ բաղադրատոմս չկա։ Ավելացրեք առաջինը։</p>
      ) : (
        <p role="status">
          {filtered.length === 0 ? "Որոնմանը համապատասխան բաղադրատոմս չի գտնվել։" : `Գտնվել է՝ ${filtered.length}`}
        </p>
      )}

      <div className="cards">
        {filtered.map((r) => (
          <Link key={r.id} className="card" to={`/recipes/${r.id}`}>
            <strong>{r.title}</strong>
            <span>{r.time} րոպե · {r.servings} չափաբաժին</span>
            <small>{r.ingredients.map((i) => i.name).join(", ")}</small>
          </Link>
        ))}
      </div>
    </>
  );
}
