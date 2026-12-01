import { makeId } from "../utils/recipes.js";

// Եթե VITE_API_URL-ը տրված է, աշխատում ենք սերվերի հետ (REST)։
// Հակառակ դեպքում սկզբնական տվյալները գալիս են JSON ֆայլից,
// իսկ փոփոխությունները պահվում են localStorage-ում։
const API_URL = import.meta.env.VITE_API_URL;
const SEED_URL = `${import.meta.env.BASE_URL}data/recipes.json`;
const STORAGE_KEY = "recipes";

async function request(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error(`Սերվերի սխալ (${response.status})`);
  // DELETE-ը կարող է դատարկ պատասխան վերադարձնել
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

const send = (url, method, body) =>
  request(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });

function readLocal() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : null;
}

const writeLocal = (recipes) => localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));

async function getLocal() {
  const saved = readLocal();
  if (saved) return saved;

  const seed = await request(SEED_URL);
  writeLocal(seed);
  return seed;
}

// որոշ սերվերներ id-ն թիվ են վերադարձնում, իսկ URL-ից այն գալիս է որպես տեքստ
const normalize = (recipe) => ({ ...recipe, id: String(recipe.id) });

const remoteApi = {
  async getAll() {
    const data = await request(`${API_URL}/recipes`);
    return Array.isArray(data) ? data.map(normalize) : data;
  },
  create: async (data) => normalize(await send(`${API_URL}/recipes`, "POST", data)),
  update: async (id, data) => normalize(await send(`${API_URL}/recipes/${id}`, "PUT", { ...data, id })),
  remove: (id) => send(`${API_URL}/recipes/${id}`, "DELETE"),
};

const localApi = {
  getAll: getLocal,
  async create(data) {
    const recipe = { ...data, id: makeId() };
    writeLocal([...(await getLocal()), recipe]);
    return recipe;
  },
  async update(id, data) {
    const recipe = { ...data, id };
    writeLocal((await getLocal()).map((r) => (r.id === id ? recipe : r)));
    return recipe;
  },
  async remove(id) {
    writeLocal((await getLocal()).filter((r) => r.id !== id));
  },
};

export const recipesApi = API_URL ? remoteApi : localApi;
