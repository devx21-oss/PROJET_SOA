import { useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { FiCamera } from "react-icons/fi";

export default function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    nom: "",
    prenom: "",
    email: "",
    motDePasse: "",
  });
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhoto(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = new FormData();
    data.append("nom", formData.nom);
    data.append("prenom", formData.prenom);
    data.append("email", formData.email);
    data.append("motDePasse", formData.motDePasse);
    if (photo) {
      data.append("photo", photo);
    }

    try {
      await axios.post(
        "http://localhost:5000/api/users/register",
        data,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      await Swal.fire({
        title: "Succès 🎉",
        text: "Votre compte a été créé avec succès.",
        icon: "success",
        confirmButtonText: "OK",
      });

      navigate("/login");

    } catch (err) {
      console.error(err);
      Swal.fire({
        title: "Erreur ❌",
        text: err.response?.data?.message || "Une erreur est survenue.",
        icon: "error",
        confirmButtonText: "OK",
      });
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100 px-4 py-8">
      <div className="bg-white shadow-xl rounded-2xl p-8 w-full max-w-md">
        <h2 className="text-3xl font-bold text-center mb-6 text-gray-800">
          Créer un compte
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Photo Upload */}
          <div className="flex flex-col items-center mb-6">
            <div className="relative w-24 h-24 mb-2">
              <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-dashed border-gray-300 bg-gray-50 flex items-center justify-center">
                {preview ? (
                  <img src={preview} alt="Aperçu" className="w-full h-full object-cover" />
                ) : (
                  <FiCamera className="text-gray-400 text-3xl" />
                )}
              </div>
              <label className="absolute bottom-0 right-0 bg-blue-600 text-white p-2 rounded-full cursor-pointer hover:bg-blue-700 transition shadow-lg">
                <FiCamera className="w-4 h-4" />
                <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
              </label>
            </div>
            <p className="text-sm text-gray-500">Ajouter une photo de profil (optionnel)</p>
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-1">Nom</label>
            <input
              type="text"
              name="nom"
              placeholder="Votre nom"
              value={formData.nom}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-1">Prénom</label>
            <input
              type="text"
              name="prenom"
              placeholder="Votre prénom"
              value={formData.prenom}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-1">Email</label>
            <input
              type="email"
              name="email"
              placeholder="exemple@gmail.com"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-1">Mot de passe</label>
            <input
              type="password"
              name="motDePasse"
              placeholder="••••••••"
              value={formData.motDePasse}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700 transition font-bold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            S'inscrire
          </button>

        </form>

        <p className="text-center text-gray-600 text-sm mt-6">
          Vous avez déjà un compte ?
          <a href="/login" className="text-blue-600 hover:underline ml-1 font-semibold">
            Se connecter
          </a>
        </p>

      </div>
    </div>
  );
}
