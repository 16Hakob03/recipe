import { useRecipes } from "../context/RecipesContext.jsx";

// բեռնման և սխալի վիճակները բոլոր էջերի համար
export default function DataGate({ children }) {
  const { loading, error, load } = useRecipes();

  if (loading) return <p role="status">Բեռնվում է…</p>;

  if (error) {
    return (
      <div role="alert">
        <p className="error">Չհաջողվեց բեռնել տվյալները։ {error}</p>
        <button onClick={load}>Կրկին փորձել</button>
      </div>
    );
  }

  return children;
}
