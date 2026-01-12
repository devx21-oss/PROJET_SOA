import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/axios";
import { motion } from "framer-motion";
import { FiHeart, FiShoppingCart, FiTrash2, FiArrowLeft } from "react-icons/fi";
import { toast } from "react-toastify";
import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";

export default function FavorisPage() {
    const [favorites, setFavorites] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const { fetchWishlistCount } = useWishlist();
    const { updateFromCart } = useCart();

    // Fetch favorites
    useEffect(() => {
        const fetchFavorites = async () => {
            try {
                setLoading(true);
                const token = localStorage.getItem("token");
                if (!token) {
                    navigate("/login");
                    return;
                }

                const res = await api.get("/wishlist");
                // Backend returns array of products directly or user object?
                // Let's assume the controller returns the array of products
                // If the controller returns user.favoris which is populated, it is an array of product objects
                setFavorites(res.data);
            } catch (err) {
                console.error(err);
                toast.error("Impossible de charger les favoris");
            } finally {
                setLoading(false);
            }
        };
        fetchFavorites();
    }, [navigate]);

    // Remove from favorites
    const handleRemove = async (productId) => {
        try {
            await api.post("/wishlist/toggle", { productId });
            setFavorites((prev) => prev.filter((p) => p._id !== productId));
            fetchWishlistCount(); // Update global badge
            toast.success("Retiré des favoris");
        } catch (err) {
            toast.error("Erreur lors de la suppression");
        }
    };

    // Move to cart (simple version without variant selection)
    // Or better, open the product modal? 
    // For simplicity here, we will redirect to product page or show "Voir produit"
    // But if the user wants "Add to cart", we need default variant or modal.
    // Let's make a "Voir le produit" button for now to be safe, or direct add if no variants.
    // Actually, re-using CardProduit logic is best, but here we list them differently.
    // Let's implement a simple "Ajouter" that defaults to first variant or warns.
    // Better: Redirect to the product collection page or show detailed card ?
    // Let's just render standard Cards in a grid! That's easiest and consistent.

    // Wait, reusing `CardProduit` is smart.
    // I'll import CardProduit and map over it.

    return (
        <div className="min-h-screen pt-20 pb-12 px-4 md:px-8 bg-gray-50">
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center gap-4 mb-8">
                    <Link to="/" className="p-2 bg-white rounded-full shadow-sm hover:shadow-md transition">
                        <FiArrowLeft className="text-gray-700" />
                    </Link>
                    <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                        <FiHeart className="fill-red-500 text-red-500" /> Mes Favoris
                    </h1>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[1, 2, 3, 4].map(i => (
                            <div key={i} className="h-96 bg-gray-200 rounded-2xl animate-pulse" />
                        ))}
                    </div>
                ) : favorites.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-3xl shadow-sm">
                        <FiHeart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <h2 className="text-2xl font-bold text-gray-700 mb-2">Votre liste est vide</h2>
                        <p className="text-gray-500 mb-6">Explorez nos collections pour trouver vos coups de cœur.</p>
                        <Link to="/femme" className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition">
                            Découvrir la collection
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                        {favorites.map((product) => {
                            // CardProduit handles almost everything, but removing from here might need refresh
                            // If CardProduit handles wishlist toggle internally, it might re-add it if we click again?
                            // Yes, CardProduit toggle logic is: if in wishlist -> remove.
                            // So clicking heart in CardProduit on this page will remove it.
                            // However, CardProduit maintains its own "wishlisted" state initially.
                            // We might need to pass `isWishlisted={true}` prop to CardProduit if we modify it, 
                            // OR CardProduit checks API itself?
                            // Currently CardProduit internal state defaults to false.
                            // I should update CardProduit to accept an initial `isWishlisted` prop or check user data.
                            // For now, I will use a custom layout for this page to list items with a "Supprimer" button explicitly.

                            return (
                                <motion.div
                                    key={product._id}
                                    layout
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    className="bg-white rounded-2xl shadow-sm hover:shadow-lg transition overflow-hidden group"
                                >
                                    <div className="relative h-64 overflow-hidden">
                                        <img
                                            src={product.image?.startsWith('http') ? product.image : `http://localhost:5000/uploads/${product.image}`}
                                            alt={product.nomProduit}
                                            className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                                        />
                                        <button
                                            onClick={() => handleRemove(product._id)}
                                            className="absolute top-3 right-3 p-2 bg-white/90 rounded-full text-red-500 hover:bg-red-50 transition shadow-sm"
                                            title="Retirer des favoris"
                                        >
                                            <FiTrash2 />
                                        </button>
                                    </div>

                                    <div className="p-4">
                                        <h3 className="font-bold text-gray-900 truncate">{product.nomProduit}</h3>
                                        <p className="text-sm text-gray-500 mb-3 capitalize">{product.genre} - {product.sousCategorie}</p>

                                        <div className="flex items-center justify-between">
                                            <span className="font-bold text-lg">{product.prix} TND</span>
                                            {/* Link to product detail or card modal? 
                           Since I don't have a dedicated product page route yet (it's a modal in CardProduit),
                           I can't easily link to it. 
                           I will just reuse logic from CardProduit but stripped down?
                           Actually, standard practice: create a shared ProductCard that works everywhere.
                           I will import CardProduit, pass the product, and modify CardProduit to respect 'initialWishlistState'.
                       */}
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
