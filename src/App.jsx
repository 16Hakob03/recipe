import { NavLink, Route, Routes } from "react-router-dom";
import DataGate from "./components/DataGate.jsx";
import NotFound from "./pages/NotFound.jsx";
import RecipeDetails from "./pages/RecipeDetails.jsx";
import RecipeForm from "./pages/RecipeForm.jsx";
import RecipeList from "./pages/RecipeList.jsx";
import WeekMenu from "./pages/WeekMenu.jsx";

export default function App() {
  return (
    <div className="app">
      <header>
        <h1>Իմ բաղադրատոմսերը</h1>
        <nav>
          <NavLink className="button" to="/" end>Բաղադրատոմսեր</NavLink>
          <NavLink className="button" to="/menu">Շաբաթվա ճաշացանկ</NavLink>
        </nav>
      </header>

      <main>
        <DataGate>
          <Routes>
            <Route path="/" element={<RecipeList />} />
            <Route path="/recipes/new" element={<RecipeForm />} />
            <Route path="/recipes/:id" element={<RecipeDetails />} />
            <Route path="/recipes/:id/edit" element={<RecipeForm />} />
            <Route path="/menu" element={<WeekMenu />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </DataGate>
      </main>
    </div>
  );
}
