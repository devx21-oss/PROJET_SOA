import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import { CartProvider } from "./context/CartContext";
import { WishlistProvider } from "./context/WishlistContext";

// Pages
import Accueil from "./pages/Accueil";
import FemmePage from "./pages/FemmePage";
import HommePage from "./pages/HommePage";
import KidsPage from "./pages/KidsPage";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Panier from "./pages/Panier";
import Favoris from "./pages/Favoris";
import ProfilPage from "./pages/Profil";
import MesCommandes from "./pages/MesCommandes";
import Dashboard from "./pages/admin/Dashboard";
import Contact from "./pages/Contact";

function App() {
  return (
    <CartProvider>
      <WishlistProvider>
        <BrowserRouter>
          <Routes>
            {/* Pages normales (Navbar + Footer) */}
            <Route element={<Layout />}>
              <Route path="/" element={<Accueil />} />
              <Route path="/femme" element={<FemmePage />} />
              <Route path="/homme" element={<HommePage />} />
              <Route path="/kids" element={<KidsPage />} />
              <Route path="/panier" element={<Panier />} />
              <Route path="/favoris" element={<Favoris />} />
              <Route path="/profil" element={<ProfilPage />} />
              <Route path="/mes-commandes" element={<MesCommandes />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/dashboard" element={<Dashboard />} />
            </Route>

            {/* Auth pages sans layout */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Routes>
        </BrowserRouter>
      </WishlistProvider>
    </CartProvider>
  );
}

export default App;
