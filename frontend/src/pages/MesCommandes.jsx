import { useEffect, useState } from "react";
import { api } from "../api/axios";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiPackage, FiCalendar, FiMapPin, FiChevronDown, FiChevronUp, FiShoppingBag, FiArrowRight } from "react-icons/fi";

export default function MesCommandes() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedOrderId, setExpandedOrderId] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const token = localStorage.getItem("token");
                if (!token) {
                    navigate("/login");
                    return;
                }

                const res = await api.get("/orders/myorders");
                setOrders(res.data);
            } catch (err) {
                console.error("Error fetching orders:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, [navigate]);

    const toggleExpand = (id) => {
        setExpandedOrderId(expandedOrderId === id ? null : id);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "En attente": return "bg-yellow-100 text-yellow-800 border-yellow-200";
            case "Confirmé": return "bg-blue-100 text-blue-800 border-blue-200";
            case "Expédié": return "bg-purple-100 text-purple-800 border-purple-200";
            case "Livré": return "bg-green-100 text-green-800 border-green-200";
            case "Annulé": return "bg-red-100 text-red-800 border-red-200";
            default: return "bg-gray-100 text-gray-800 border-gray-200";
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mb-4"></div>
                <p className="text-gray-500 font-medium">Chargement de vos commandes...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                        <FiPackage className="text-blue-600" /> Mes Commandes
                    </h1>
                    <Link to="/" className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">
                        Continuer mes achats <FiArrowRight />
                    </Link>
                </div>

                {orders.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-3xl shadow-sm border border-gray-100 p-12 text-center"
                    >
                        <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
                            <FiShoppingBag className="w-10 h-10 text-blue-500" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">Aucune commande pour le moment</h2>
                        <p className="text-gray-500 mb-8 max-w-md mx-auto">
                            Vous n'avez pas encore passé de commande. Découvrez nos collections et trouvez la paire parfaite !
                        </p>
                        <Link
                            to="/femme"
                            className="inline-flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-xl text-white bg-blue-600 hover:bg-blue-700 shadow-lg hover:shadow-xl transition-all"
                        >
                            Découvrir la boutique
                        </Link>
                    </motion.div>
                ) : (
                    <div className="space-y-6">
                        {orders.map((order) => (
                            <motion.div
                                key={order._id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                layout
                                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
                            >
                                {/* Order Header Summary */}
                                <div
                                    className="p-6 cursor-pointer hover:bg-gray-50 transition-colors"
                                    onClick={() => toggleExpand(order._id)}
                                >
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-3">
                                                <span className="font-bold text-lg text-gray-900">Commande #{order._id.substring(order._id.length - 6).toUpperCase()}</span>
                                                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(order.status)}`}>
                                                    {order.status}
                                                </span>
                                            </div>
                                            <div className="flex items-center text-sm text-gray-500 gap-4">
                                                <span className="flex items-center gap-1">
                                                    <FiCalendar />
                                                    {new Date(order.createdAt).toLocaleDateString('fr-FR', {
                                                        day: 'numeric', month: 'long', year: 'numeric'
                                                    })}
                                                </span>
                                                <span className="hidden md:inline text-gray-300">|</span>
                                                <span className="flex items-center gap-1">
                                                    {order.orderItems?.length || 0} articles
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between md:justify-end gap-6">
                                            <div className="text-right">
                                                <p className="text-sm text-gray-500">Total</p>
                                                <p className="font-bold text-xl text-gray-900">{order.totalPrice.toFixed(3)} TND</p>
                                            </div>
                                            <div className="text-gray-400">
                                                {expandedOrderId === order._id ? <FiChevronUp size={24} /> : <FiChevronDown size={24} />}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Expanded Details */}
                                <AnimatePresence>
                                    {expandedOrderId === order._id && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: "auto", opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            className="border-t border-gray-100 bg-gray-50/50"
                                        >
                                            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                                                {/* Items List */}
                                                <div>
                                                    <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                                        <FiShoppingBag className="text-blue-500" /> Articles commandés
                                                    </h3>
                                                    <div className="space-y-4">
                                                        {order.orderItems.map((item, idx) => (
                                                            <div key={idx} className="flex items-center gap-4 bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                                                                <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                                                                    <img
                                                                        src={item.image.startsWith('http') ? item.image : `http://localhost:5000/uploads/${item.image}`}
                                                                        alt={item.nomProduit}
                                                                        className="w-full h-full object-cover"
                                                                    />
                                                                </div>
                                                                <div className="flex-1 min-w-0">
                                                                    <p className="font-medium text-gray-900 truncate">{item.nomProduit}</p>
                                                                    <div className="text-xs text-gray-500 flex gap-2 mt-1">
                                                                        {item.pointure && <span className="bg-gray-100 px-1.5 py-0.5 rounded">T: {item.pointure}</span>}
                                                                        {item.couleur && (
                                                                            <span className="flex items-center gap-1 bg-gray-100 px-1.5 py-0.5 rounded">
                                                                                C: <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: item.couleur }}></span>
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                                <div className="text-right">
                                                                    <p className="font-medium text-gray-900">{item.price.toFixed(3)} TND</p>
                                                                    <p className="text-xs text-gray-500">x{item.qty}</p>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                {/* Delivery Info */}
                                                <div>
                                                    <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                                        <FiMapPin className="text-green-500" /> Adresse de livraison
                                                    </h3>
                                                    <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm space-y-3 text-sm text-gray-600">
                                                        <p><span className="font-medium text-gray-900">Adresse:</span> {order.shippingAddress.address}</p>
                                                        <div className="flex justify-between">
                                                            <p><span className="font-medium text-gray-900">Ville:</span> {order.shippingAddress.city}</p>
                                                            <p><span className="font-medium text-gray-900">CP:</span> {order.shippingAddress.postalCode}</p>
                                                        </div>
                                                        <p><span className="font-medium text-gray-900">Pays:</span> {order.shippingAddress.country}</p>
                                                        <p><span className="font-medium text-gray-900">Tél:</span> {order.shippingAddress.phone}</p>
                                                    </div>

                                                    <div className="mt-6">
                                                        <h3 className="font-semibold text-gray-900 mb-3">Paiement</h3>
                                                        <div className="flex items-center gap-2 text-sm text-gray-700 bg-green-50 px-4 py-3 rounded-xl border border-green-100">
                                                            <span className="w-2 h-2 rounded-full bg-green-500"></span>
                                                            {order.paymentMethod === 'Cash' ? 'Paiement à la livraison' : order.paymentMethod}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
