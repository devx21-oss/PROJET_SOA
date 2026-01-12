import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { api } from "../api/axios";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import {
  FiShoppingCart,
  FiHeart,
  FiStar,
  FiTruck,
  FiPackage,
  FiCheckCircle,
  FiTag,
  FiShare2,
  FiEye
} from "react-icons/fi";

export default function CardProduit({ produit, initialWishlisted = false }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [selectedCouleur, setSelectedCouleur] = useState(null);
  const [selectedPointure, setSelectedPointure] = useState(null);
  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const navigate = useNavigate();
  const { updateFromCart } = useCart();
  const { fetchWishlistCount } = useWishlist();

  const [currentImage, setCurrentImage] = useState(produit.image);

  // Helper for image URL
  const getImageSrc = (img) => {
    if (!img) return "https://via.placeholder.com/300x300?text=StepLux";
    return img.startsWith('http') ? img : `http://localhost:5000/uploads/${img}`;
  };

  const allImages = [produit.image, ...(produit.images || [])].filter((val, index, self) => val && self.indexOf(val) === index);


  const imageUrl = produit.image
    ? produit.image.startsWith('http')
      ? produit.image
      : `http://localhost:5000/uploads/${produit.image}`
    : "https://via.placeholder.com/300x300?text=StepLux";

  // Fonction pour ajouter au panier
  const handleAddToCart = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");
      if (!token) {
        toast.info("Veuillez vous connecter pour ajouter au panier");
        navigate("/login");
        return;
      }

      if (!selectedPointure && produit.pointures?.length > 0) {
        toast.warning("Veuillez sélectionner une pointure");
        setLoading(false);
        return;
      }

      if (!selectedCouleur && produit.couleurs?.length > 0) {
        toast.warning("Veuillez sélectionner une couleur");
        setLoading(false);
        return;
      }

      const res = await api.post("/panier/ajouter", {
        productId: produit._id,
        quantity: quantity,
        couleur: selectedCouleur,
        pointure: selectedPointure
      });

      updateFromCart(res.data);
      toast.success("Produit ajouté au panier !");

      setTimeout(() => {
        setOpen(false);
        setQuantity(1);
      }, 1500);

    } catch (err) {
      console.error("Add to cart error:", err);
      toast.error(err.response?.data?.message || "Erreur lors de l'ajout au panier");
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour ajouter à la liste de souhaits
  const handleAddToWishlist = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        toast.info("Connectez-vous pour utiliser les favoris");
        return;
      }

      const res = await api.post("/wishlist/toggle", {
        productId: produit._id
      });

      const isAdded = res.data.type === 'added';
      setWishlisted(isAdded);
      fetchWishlistCount(); // Update global count

      toast.success(res.data.message);
    } catch (err) {
      console.error("Wishlist error:", err);
      setWishlisted(!wishlisted);
      toast.error("Erreur favoris");
    }
  };

  const formatPrix = (prix) => {
    return new Intl.NumberFormat('fr-TN', {
      style: 'currency',
      currency: 'TND',
      minimumFractionDigits: 3
    }).format(prix);
  };

  const getPrixPromo = () => {
    if (produit.promotion) {
      const prixPromo = produit.prix * (1 - produit.promotion / 100);
      return formatPrix(prixPromo);
    }
    return null;
  };

  return (
    <>
      {/* ----- CARD ----- */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ scale: 1.01 }}
        className="group w-full h-full cursor-pointer bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col"
        onClick={() => {
          setCurrentImage(produit.image);
          setOpen(true);
        }}
      >
        {/* Image */}
        <div className="relative overflow-hidden">
          <img
            src={imageUrl}
            alt={produit.nomProduit}
            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              e.target.src = "https://via.placeholder.com/300x300?text=StepLux";
            }}
          />

          {/* Wishlist */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleAddToWishlist();
            }}
            className="absolute top-3 right-3 bg-white/90 p-2 rounded-full hover:scale-110 transition shadow-sm"
          >
            <FiHeart className={`w-5 h-5 transition-colors ${wishlisted ? "fill-red-500 text-red-500" : "text-gray-400 hover:text-red-500"}`} />
          </button>
        </div>

        {/* Content */}
        <div className="p-3 flex flex-col flex-1">
          <div className="flex justify-between items-start mb-1">
            <h3 className="font-bold text-base text-gray-900 line-clamp-1">
              {produit.nomProduit}
            </h3>
            <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full">
              {produit.genre}
            </span>
          </div>

          <p className="text-gray-600 text-sm line-clamp-2 mb-2">
            {produit.description}
          </p>

          {/* Prix */}
          <div className="mb-2">
            {produit.promotion ? (
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg">{getPrixPromo()}</span>
                <span className="text-sm text-gray-400 line-through">
                  {formatPrix(produit.prix)}
                </span>
              </div>
            ) : (
              <span className="font-bold text-lg">
                {formatPrix(produit.prix)}
              </span>
            )}
          </div>

          {/* Stock + details (يلزق لتحت) */}
          <div className="mt-auto flex items-center justify-between text-sm">
            <span className="text-green-600 flex items-center gap-1">
              <FiPackage />
              {produit.stock} en stock
            </span>
            <span className="text-blue-600 flex items-center gap-1">
              <FiEye />
              Voir détails
            </span>
          </div>
        </div>
      </motion.div>


      {/* ----- MODAL ----- */}
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          >
            <motion.div
              className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden relative"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header avec bouton fermer */}
              <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white z-10">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold">{produit.nomProduit}</h2>
                  <button
                    onClick={() => setOpen(false)}
                    className="text-white hover:text-gray-200 text-2xl transition-transform hover:scale-110"
                  >
                    ✖
                  </button>
                </div>
                <div className="flex items-center gap-3 mt-2">
                  <span className="text-sm bg-white/20 px-3 py-1 rounded-full capitalize">
                    {produit.genre}
                  </span>
                  <span className="text-sm bg-white/20 px-3 py-1 rounded-full">
                    {produit.sousCategorie}
                  </span>
                </div>
              </div>

              <div className="overflow-y-auto max-h-[calc(90vh-120px)]">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-8">
                  {/* Colonne gauche - Image et options */}
                  <div>
                    {/* Image principale */}
                    <div className="mb-6">
                      <img
                        src={getImageSrc(currentImage)}
                        alt={produit.nomProduit}
                        className="w-full h-96 object-cover rounded-2xl shadow-lg"
                      />
                    </div>

                    {/* Galerie d'images */}
                    {allImages.length > 1 && (
                      <div className="flex gap-3 mb-6 overflow-x-auto pb-2">
                        {allImages.map((img, i) => (
                          <div
                            key={i}
                            onClick={() => setCurrentImage(img)}
                            className={`w-20 h-20 rounded-lg cursor-pointer overflow-hidden border-2 transition-all flex-shrink-0 ${currentImage === img ? 'border-blue-600 opacity-100' : 'border-transparent opacity-70 hover:opacity-100'
                              }`}
                          >
                            <img
                              src={getImageSrc(img)}
                              alt={`Vue ${i + 1}`}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Sélection de couleur */}
                    {produit.couleurs?.length > 0 && (
                      <div className="mb-6">
                        <h3 className="font-semibold text-gray-900 mb-3">Couleurs disponibles</h3>
                        <div className="flex flex-wrap gap-3">
                          {produit.couleurs.map((couleur, index) => (
                            <button
                              key={index}
                              onClick={() => setSelectedCouleur(couleur)}
                              className={`w-10 h-10 rounded-full border-2 transition-all ${selectedCouleur === couleur
                                ? 'border-blue-500 scale-110'
                                : 'border-gray-300 hover:border-gray-400'
                                }`}
                              style={{ backgroundColor: couleur }}
                              aria-label={`Couleur ${couleur}`}
                              title={couleur}
                            />
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Sélection de pointure */}
                    {produit.pointures?.length > 0 && (
                      <div className="mb-6">
                        <h3 className="font-semibold text-gray-900 mb-3">Pointures disponibles</h3>
                        <div className="flex flex-wrap gap-3">
                          {produit.pointures.map((pointure, index) => (
                            <button
                              key={index}
                              onClick={() => setSelectedPointure(pointure)}
                              className={`px-4 py-2 rounded-lg border transition-all ${selectedPointure === pointure
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'bg-gray-100 text-gray-700 border-gray-300 hover:border-gray-400'
                                }`}
                            >
                              {pointure}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Colonne droite - Détails et actions */}
                  <div>
                    {/* Description */}
                    <div className="mb-6">
                      <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
                      <p className="text-gray-700 leading-relaxed">{produit.description}</p>
                    </div>

                    {/* Prix et promotion */}
                    <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl">
                      <div className="flex items-center justify-between">
                        <div>
                          {produit.promotion ? (
                            <div className="space-y-1">
                              <div className="flex items-center gap-3">
                                <span className="text-3xl font-bold text-gray-900">
                                  {getPrixPromo()}
                                </span>
                                <span className="text-lg text-gray-500 line-through">
                                  {formatPrix(produit.prix)}
                                </span>
                                <span className="bg-red-500 text-white text-sm font-bold px-3 py-1 rounded-full">
                                  -{produit.promotion}%
                                </span>
                              </div>
                              <p className="text-sm text-green-600">
                                Économisez {formatPrix(produit.prix * produit.promotion / 100)}
                              </p>
                            </div>
                          ) : (
                            <span className="text-3xl font-bold text-gray-900">
                              {formatPrix(produit.prix)}
                            </span>
                          )}
                        </div>

                        {/* Stock */}
                        <div className="text-right">
                          <div className={`flex items-center gap-1 ${produit.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                            <FiPackage />
                            <span className="font-medium">{produit.stock} unités</span>
                          </div>
                          {produit.stock < 10 && produit.stock > 0 && (
                            <p className="text-xs text-orange-600 mt-1">Stock limité !</p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Sélection quantité */}
                    <div className="mb-6">
                      <h3 className="font-semibold text-gray-900 mb-3">Quantité</h3>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setQuantity(Math.max(1, quantity - 1))}
                          className="w-10 h-10 flex items-center justify-center border border-gray-300 rounded-lg hover:bg-gray-50"
                        >
                          -
                        </button>
                        <div className="w-16 h-10 flex items-center justify-center border border-gray-300 rounded-lg font-medium">
                          {quantity}
                        </div>
                        <button
                          onClick={() => setQuantity(Math.min(produit.stock, quantity + 1))}
                          className="w-10 h-10 flex items-center justify-center border border-gray-300 rounded-lg hover:bg-gray-50"
                        >
                          +
                        </button>
                        <span className="text-sm text-gray-500">
                          Maximum: {produit.stock}
                        </span>
                      </div>
                    </div>

                    {/* Garanties */}
                    <div className="mb-6 grid grid-cols-2 gap-3">
                      <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                        <FiTruck className="text-green-500" />
                        <div>
                          <p className="text-sm font-medium">Livraison rapide</p>
                          <p className="text-xs text-gray-500">24-48h</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                        <FiCheckCircle className="text-blue-500" />
                        <div>
                          <p className="text-sm font-medium">Garantie 2 ans</p>
                          <p className="text-xs text-gray-500">100% satisfait</p>
                        </div>
                      </div>
                    </div>

                    {/* Boutons d'action */}
                    <div className="space-y-3">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleAddToCart}
                        disabled={loading || produit.stock === 0}
                        className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${loading
                          ? 'bg-gray-400 cursor-not-allowed'
                          : produit.stock === 0
                            ? 'bg-gray-300 cursor-not-allowed'
                            : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700'
                          } text-white shadow-lg`}
                      >
                        {loading ? (
                          <span className="flex items-center justify-center gap-2">
                            <div className="w-5 h-5 border-t-2 border-white border-solid rounded-full animate-spin"></div>
                            Ajout en cours...
                          </span>
                        ) : produit.stock === 0 ? (
                          'Rupture de stock'
                        ) : (
                          <span className="flex items-center justify-center gap-2">
                            <FiShoppingCart />
                            Ajouter au panier - {formatPrix(produit.prix * quantity)}
                          </span>
                        )}
                      </motion.button>

                      <div className="grid grid-cols-2 gap-3">
                        <button
                          onClick={handleAddToWishlist}
                          className={`py-3 rounded-xl border transition-all flex items-center justify-center gap-2 ${wishlisted
                            ? 'bg-red-50 border-red-200 text-red-600'
                            : 'bg-white border-gray-300 text-gray-700 hover:border-gray-400'
                            }`}
                        >
                          <FiHeart className={wishlisted ? 'fill-red-500' : ''} />
                          {wishlisted ? 'Retirer' : 'Favoris'}
                        </button>
                        <button className="py-3 rounded-xl border border-gray-300 bg-white text-gray-700 hover:border-gray-400 transition-all flex items-center justify-center gap-2">
                          <FiShare2 />
                          Partager
                        </button>
                      </div>
                    </div>

                    {/* Détails supplémentaires */}
                    <div className="mt-6 pt-6 border-t border-gray-200">
                      <h3 className="font-semibold text-gray-900 mb-3">Détails du produit</h3>
                      <div className="space-y-2 text-sm text-gray-600">
                        <div className="flex justify-between">
                          <span>Catégorie:</span>
                          <span className="font-medium">{produit.sousCategorie}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Genre:</span>
                          <span className="font-medium capitalize">{produit.genre}</span>
                        </div>
                        {produit.materiaux && (
                          <div className="flex justify-between">
                            <span>Matériaux:</span>
                            <span className="font-medium">{produit.materiaux}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast Container */}
      <ToastContainer position="bottom-right" />
    </>
  );
}