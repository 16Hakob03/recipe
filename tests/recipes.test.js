import { test } from "node:test";
import assert from "node:assert/strict";
import { filterRecipes, isPositive, isServings, scaleAmount, validateRecipe } from "../src/utils/recipes.js";

const form = {
  title: "Փլավ",
  time: "40",
  servings: "2",
  ingredients: [{ id: "a", name: "Բրինձ", amount: "100", unit: "գ" }],
  steps: [{ id: "s", text: "Եփել" }],
};

test("2 չափաբաժնի 100 գ-ը 4-ի համար դառնում է 200 գ", () => {
  assert.equal(scaleAmount(100, 2, 4), 200);
});

test("քանակը պետք է լինի դրական", () => {
  for (const bad of ["0", "-1", "", "abc", "Infinity"]) assert.equal(isPositive(bad), false, bad);
  assert.equal(isPositive("1,5"), true);
});

test("չափաբաժինը պետք է լինի դրական ամբողջ թիվ", () => {
  for (const bad of ["0", "-2", "1.5", ""]) assert.equal(isServings(bad), false, bad);
  assert.equal(isServings("4"), true);
});

test("ճիշտ ձևը սխալ չունի", () => {
  assert.deepEqual(validateRecipe(form), {});
});

test("սխալները կապվում են համապատասխան դաշտի հետ", () => {
  const errors = validateRecipe({ ...form, title: " ", ingredients: [{ id: "a", name: "", amount: "-5" }] });
  assert.deepEqual(Object.keys(errors).sort(), ["amount-a", "name-a", "title"]);
});

test("որոնում, զտում, դասավորում և դատարկ արդյունք", () => {
  const list = [
    { title: "Բ", time: 40, ingredients: [{ name: "Բրինձ" }] },
    { title: "Ա", time: 15, ingredients: [{ name: "Ձու" }] },
  ];
  const titles = (options) =>
    filterRecipes(list, { search: "", maxTime: "", sort: "title", ...options }).map((r) => r.title);

  assert.deepEqual(titles({}), ["Ա", "Բ"]);
  assert.deepEqual(titles({ sort: "time" }), ["Ա", "Բ"]);
  assert.deepEqual(titles({ search: "բրի" }), ["Բ"]);
  assert.deepEqual(titles({ maxTime: "15" }), ["Ա"]);
  assert.deepEqual(titles({ search: "շոկոլադ" }), []);
  assert.equal(list[0].title, "Բ"); // սկզբնական ցանկը չի փոխվում
});
