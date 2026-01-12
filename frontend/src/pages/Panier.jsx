import React, { useEffect, useState, useCallback } from "react";
import { api } from "../api/axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiX, FiCheck } from "react-icons/fi";
import { useCart } from "../context/CartContext";

const Panier = () => {
  const [panier, setPanier] = useState({ items: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    address: "",
    city: "",
    postalCode: "",
    country: "Tunisie",
    phone: ""
  });

  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const { fetchCartCount } = useCart();

  /* =========================
     LOCAL CART
  ========================= */
  const getLocalCart = () =>
    JSON.parse(localStorage.getItem("localCart") || "[]");

  const saveLocalCart = (cart) => {
    localStorage.setItem("localCart", JSON.stringify(cart));
    setPanier({
      items: cart,
      total: cart.reduce(
        (s, i) => s + i.product.prix * i.quantity,
        0
      ),
    });
  };

  /* =========================
     FETCH PANIER
  ========================= */
  const fetchPanier = useCallback(async () => {
    setLoading(true);

    if (!token) {
      saveLocalCart(getLocalCart());
      setLoading(false);
      return;
    }

    try {
      const res = await api.get("/panier", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPanier(res.data);
    } catch {
      setPanier({ items: [], total: 0 });
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchPanier();
  }, [fetchPanier]);

  /* =========================
     ACTIONS
  ========================= */
  const updateQuantity = async (productId, qty) => {
    if (qty < 1) return;

    if (!token) {
      saveLocalCart(
        getLocalCart().map(item =>
          item.product._id === productId
            ? { ...item, quantity: qty }
            : item
        )
      );
      return;
    }

    try {
      setUpdatingId(productId);
      await api.put(
        "/panier/update",
        { productId, quantity: qty },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchPanier();
    } catch {
      toast.error("Erreur modification quantité");
    } finally {
      setUpdatingId(null);
    }
  };

  const removeProduct = async (productId) => {
    if (!token) {
      saveLocalCart(
        getLocalCart().filter(i => i.product._id !== productId)
      );
      return;
    }

    try {
      setUpdatingId(productId);
      await api.delete(`/panier/supprimer/${productId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchPanier();
      fetchCartCount(); // Update global cart count
    } catch {
      toast.error("Erreur suppression");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleOpenCheckout = () => {
    if (!token) {
      toast.info("Connectez-vous pour commander");
      navigate("/login", { state: { redirectTo: "/panier" } });
      return;
    }
    setIsCheckoutOpen(true);
  };

  const livraison = panier.total > 300 ? 0 : 7.000;
  const total = panier.total + livraison;

  const submitOrder = async (e) => {
    e.preventDefault();

    // Validate form
    if (!formData.address || !formData.city || !formData.phone) {
      toast.error("Veuillez remplir tous les champs obligatoires");
      return;
    }

    try {
      const orderItems = panier.items.map(item => ({
        product: item.product._id,
        nomProduit: item.product.nomProduit,
        qty: item.quantity,
        image: item.product.image,
        price: item.product.prix,
        couleur: item.couleur,
        pointure: item.pointure
      }));

      await api.post(
        "/orders",
        {
          orderItems,
          shippingAddress: formData,
          paymentMethod: "Cash", // Default for now
          totalPrice: total
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success("Commande confirmée avec succès ! 🎉");
      setPanier({ items: [], total: 0 });
      setIsCheckoutOpen(false);
      fetchCartCount(); // Update global count to 0

      // Redirect to orders or home
      setTimeout(() => navigate('/mes-commandes'), 1500);

    } catch (err) {
      console.error(err);
      toast.error("Erreur lors de la commande");
    }
  };

  /* =========================
     UI
  ========================= */
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8 flex items-center gap-3">
        <span>🛒</span> Mon Panier
      </h1>

      {panier.items.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl shadow-sm text-center border border-gray-100">
          <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-4xl text-gray-300">🛍️</span>
          </div>
          <p className="text-xl text-gray-900 font-medium mb-2">Votre panier est vide</p>
          <p className="text-gray-500 mb-8">Découvrez nos nouvelles collections et trouvez votre bonheur.</p>
          <button onClick={() => navigate('/femme')} className="px-8 py-3 bg-black text-white rounded-full font-medium hover:bg-gray-800 transition shadow-lg hover:shadow-xl">
            Commencer le shopping
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* LISTE PRODUITS */}
          <div className="lg:col-span-2 space-y-4">
            {panier.items.map((item) => (
              <div
                key={item._id || item.product._id}
                className="flex flex-col sm:flex-row items-center gap-6 bg-white p-6 rounded-2xl shadow-sm border border-gray-100 transition hover:shadow-md"
              >
                {/* Image */}
                <div className="w-24 h-24 flex-shrink-0 bg-gray-50 rounded-xl overflow-hidden">
                  <img
                    src={item.product.image?.startsWith('http') ? item.product.image : `http://localhost:5000/uploads/${item.product.image}`}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 text-center sm:text-left">
                  <p className="font-bold text-lg text-gray-900">{item.product.nomProduit}</p>
                  <div className="text-sm text-gray-500 mt-1 space-y-1">
                    <p className="font-medium text-gray-900">{item.product.prix.toFixed(3)} TND</p>
                    <div className="flex items-center justify-center sm:justify-start gap-4 mt-2">
                      {item.couleur && (
                        <p className="flex items-center gap-2 text-xs">
                          Couleur:
                          <span className="inline-block w-4 h-4 rounded-full border border-gray-200 shadow-sm" style={{ backgroundColor: item.couleur }}></span>
                        </p>
                      )}
                      {item.pointure && <p className="text-xs bg-gray-100 px-2 py-0.5 rounded">Taille: {item.pointure}</p>}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition"
                    onClick={() =>
                      updateQuantity(item.product._id, item.quantity - 1)
                    }
                    disabled={updatingId === item.product._id}
                  >
                    -
                  </button>

                  <span className="w-8 text-center font-medium">{item.quantity}</span>

                  <button
                    className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition"
                    onClick={() =>
                      updateQuantity(item.product._id, item.quantity + 1)
                    }
                    disabled={updatingId === item.product._id}
                  >
                    +
                  </button>
                </div>

                <button
                  className="text-gray-400 hover:text-red-500 transition p-2"
                  onClick={() => removeProduct(item.product._id)}
                  disabled={updatingId === item.product._id}
                  title="Supprimer"
                >
                  <FiX />
                </button>
              </div>
            ))}
          </div>

          {/* RESUME */}
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 h-fit sticky top-24">
            <h2 className="text-xl font-bold mb-6">Résumé de la commande</h2>

            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-gray-600">
                <span>Sous-total</span>
                <span>{panier.total.toFixed(3)} TND</span>
              </div>

              <div className="flex justify-between text-gray-600">
                <span>Livraison</span>
                <span>{livraison === 0 ? <span className="text-green-600 font-medium">Gratuite</span> : `${livraison.toFixed(3)} TND`}</span>
              </div>
            </div>

            <div className="border-t border-dashed border-gray-200 my-4"></div>

            <div className="flex justify-between text-xl font-bold mb-8">
              <span>Total</span>
              <span>{total.toFixed(3)} TND</span>
            </div>

            <button
              onClick={handleOpenCheckout}
              className="w-full py-4 rounded-xl bg-black text-white font-bold text-lg hover:bg-gray-800 transition shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              Passer la commande
            </button>

            <p className="text-xs text-center text-gray-400 mt-4">
              Livraison gratuite à partir de 300 TND
            </p>
          </div>
        </div>
      )}

      {/* CHECKOUT MODAL */}
      <AnimatePresence>
        {isCheckoutOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setIsCheckoutOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-8">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold">Confirmation de commande</h2>
                  <button onClick={() => setIsCheckoutOpen(false)} className="p-2 hover:bg-gray-100 rounded-full transition">
                    <FiX className="w-6 h-6" />
                  </button>
                </div>

                <form onSubmit={submitOrder} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Adresse de livraison</label>
                    <input
                      type="text"
                      required
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-black focus:border-black outline-none transition"
                      placeholder="Numéro, Rue, Quartier..."
                      value={formData.address}
                      onChange={e => setFormData({ ...formData, address: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Ville</label>
                      <input
                        type="text"
                        required
                        className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-black focus:border-black outline-none transition"
                        placeholder="Tunis, Sousse..."
                        value={formData.city}
                        onChange={e => setFormData({ ...formData, city: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Code Postal</label>
                      <input
                        type="text"
                        required
                        className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-black focus:border-black outline-none transition"
                        placeholder="1000"
                        value={formData.postalCode}
                        onChange={e => setFormData({ ...formData, postalCode: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
                    <input
                      type="tel"
                      required
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-black focus:border-black outline-none transition"
                      placeholder="+216 12 345 678"
                      value={formData.phone}
                      onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>

                  <div className="bg-gray-50 p-4 rounded-xl mt-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-gray-600">Total à payer</span>
                      <span className="font-bold text-lg">{total.toFixed(3)} TND</span>
                    </div>
                    <p className="text-xs text-gray-500">Paiement à la livraison (Cash on Delivery)</p>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-4 mt-2 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 transition shadow-lg hover:shadow-green-200 flex items-center justify-center gap-2"
                  >
                    <FiCheck /> Confirmer la commande
                  </button>
                </form>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Panier;
