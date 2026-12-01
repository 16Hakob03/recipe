import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { recipesApi } from "../api/recipesApi.js";
import { useLocalStorage } from "../hooks/useLocalStorage.js";

const RecipesContext = createContext(null);

export function RecipesProvider({ children }) {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [menu, setMenu] = useLocalStorage("weekMenu", {});

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await recipesApi.getAll();
      if (!Array.isArray(data)) throw new Error("Սխալ ձևաչափի տվյալներ");
      setRecipes(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const addRecipe = useCallback(async (data) => {
    const created = await recipesApi.create(data);
    setRecipes((list) => [...list, created]);
    return created;
  }, []);

  const updateRecipe = useCallback(async (id, data) => {
    const updated = await recipesApi.update(id, data);
    setRecipes((list) => list.map((r) => (r.id === id ? updated : r)));
    return updated;
  }, []);

  const deleteRecipe = useCallback(
    async (id) => {
      await recipesApi.remove(id);
      setRecipes((list) => list.filter((r) => r.id !== id));
      // ջնջվածը հանում ենք նաև ճաշացանկից
      setMenu((old) => Object.fromEntries(Object.entries(old).filter(([, item]) => item.recipeId !== id)));
    },
    [setMenu]
  );

  const value = useMemo(
    () => ({ recipes, loading, error, load, addRecipe, updateRecipe, deleteRecipe, menu, setMenu }),
    [recipes, loading, error, load, addRecipe, updateRecipe, deleteRecipe, menu, setMenu]
  );

  return <RecipesContext.Provider value={value}>{children}</RecipesContext.Provider>;
}

export const useRecipes = () => useContext(RecipesContext);
