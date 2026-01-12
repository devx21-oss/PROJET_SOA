import { useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    motDePasse: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const { data } = await axios.post(
        "http://localhost:5000/api/users/login",
        formData
      );

      // Save token + user data
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data));

      await Swal.fire({
        title: "Bienvenue ! 👋",
        text: "Connexion réussie.",
        icon: "success",
        confirmButtonText: "Continuer",
      });

      // Redirect based on role
      if (data.role === "admin") navigate("/");
      else if (data.role === "vendeur") navigate("/vendeur/dashboard");
      else navigate("/"); // client => Accueil

    } catch (err) {
      Swal.fire({
        title: "Erreur ❌",
        text: err.response?.data?.message || "Email ou mot de passe incorrect.",
        icon: "error",
        confirmButtonText: "OK",
      });
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100 px-4">
      <div className="bg-white shadow-lg rounded-xl p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">
          Connexion
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Email */}
          <div>
            <label className="block text-gray-700 font-medium mb-1">
              Email
            </label>
            <input
              type="email"
              name="email"
              placeholder="exemple@gmail.com"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              required
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-gray-700 font-medium mb-1">
              Mot de passe
            </label>
            <input
              type="password"
              name="motDePasse"
              placeholder="••••••••"
              value={formData.motDePasse}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              required
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition duration-200 font-semibold"
          >
            Se connecter
          </button>

        </form>

        <p className="text-center text-gray-600 text-sm mt-4">
          Vous n'avez pas un compte ?
          <a href="/register" className="text-blue-600 hover:underline ml-1">
            Créer un compte
          </a>
        </p>

      </div>
    </div>
  );
}
