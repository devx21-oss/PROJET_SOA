import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FiUser, FiMail, FiShield, FiClock, FiEdit2, FiLogOut, FiShoppingBag, FiArrowLeft } from "react-icons/fi";
import { api } from "../api/axios";
import { toast } from "react-toastify";

export default function ProfilPage() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const token = localStorage.getItem("token");
                if (!token) {
                    navigate("/login");
                    return;
                }

                const res = await api.get("/users/profile");
                setUser(res.data);
            } catch (err) {
                console.error(err);
                toast.error("Impossible de charger le profil");
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("userRole");
        window.location.href = "/";
    };

    const getPhotoUrl = (photo) => {
        if (!photo || photo === "default.png") return null;
        return photo.startsWith('http') ? photo : `http://localhost:5000/uploads/${photo}`;
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (!user) return null;

    return (
        <div className="min-h-screen bg-gray-50 pt-24 pb-12 px-4">
            <div className="max-w-4xl mx-auto">

                {/* Header */}
                <div className="mb-8 flex items-center justify-between">
                    <Link to="/" className="flex items-center text-gray-600 hover:text-blue-600 transition">
                        <FiArrowLeft className="mr-2" /> Retour à l'accueil
                    </Link>
                    <h1 className="text-3xl font-bold text-gray-900">Mon Profil</h1>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

                    {/* Sidebar / User Card */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="md:col-span-1"
                    >
                        <div className="bg-white rounded-3xl shadow-sm overflow-hidden text-center p-6 border border-gray-100">
                            <div className="w-32 h-32 mx-auto rounded-full bg-gradient-to-r from-blue-500 to-purple-500 p-1 mb-4 flex items-center justify-center">
                                {/* Avatar placeholder or user image if available */}
                                <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-4xl font-bold text-blue-600 overflow-hidden">
                                    {getPhotoUrl(user.photo) ? (
                                        <img src={getPhotoUrl(user.photo)} alt="Profil" className="w-full h-full object-cover" />
                                    ) : (
                                        user.nom?.[0]?.toUpperCase() || "U"
                                    )}
                                </div>
                            </div>
                            <h2 className="text-xl font-bold text-gray-900 capitalize mb-1">
                                {user.prenom} {user.nom}
                            </h2>
                            <p className="text-sm text-gray-500 mb-6">{user.role}</p>

                            <div className="flex flex-col gap-3">
                                <button className="flex items-center justify-center gap-2 w-full py-2.5 bg-blue-50 text-blue-600 rounded-xl font-medium hover:bg-blue-100 transition">
                                    <FiEdit2 /> Modifier le profil
                                </button>
                                <button
                                    onClick={handleLogout}
                                    className="flex items-center justify-center gap-2 w-full py-2.5 bg-red-50 text-red-600 rounded-xl font-medium hover:bg-red-100 transition">
                                    <FiLogOut /> Déconnexion
                                </button>
                            </div>
                        </div>
                    </motion.div>

                    {/* Details Content */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 }}
                        className="md:col-span-2 space-y-6"
                    >
                        {/* Informations Personnelles */}
                        <div className="bg-white rounded-3xl shadow-sm p-8 border border-gray-100">
                            <h3 className="text-lg font-bold text-gray-900 mb-6 pb-2 border-b border-gray-100">
                                Informations Personnelles
                            </h3>

                            <div className="space-y-6">
                                <div className="flex items-start gap-4">
                                    <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
                                        <FiUser className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500 mb-1">Nom complet</p>
                                        <p className="font-semibold text-gray-900 capitalize">{user.prenom} {user.nom}</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4">
                                    <div className="p-3 bg-purple-50 rounded-xl text-purple-600">
                                        <FiMail className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500 mb-1">Adresse Email</p>
                                        <p className="font-semibold text-gray-900">{user.email}</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4">
                                    <div className="p-3 bg-green-50 rounded-xl text-green-600">
                                        <FiShield className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500 mb-1">Type de compte</p>
                                        <span className="inline-block px-3 py-1 bg-green-100 text-green-700 text-sm font-medium rounded-full capitalize">
                                            {user.role}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4">
                                    <div className="p-3 bg-orange-50 rounded-xl text-orange-600">
                                        <FiClock className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500 mb-1">Membre depuis</p>
                                        <p className="font-semibold text-gray-900">
                                            {new Date(user.createdAt || Date.now()).toLocaleDateString('fr-FR', {
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric'
                                            })}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Recent Activity / Shortcuts */}
                        <div className="grid grid-cols-2 gap-4">
                            <Link to="/mes-commandes" className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-md transition cursor-pointer">
                                <div className="flex items-center gap-3 mb-2">
                                    <FiShoppingBag className="text-blue-600 w-5 h-5" />
                                    <span className="font-bold text-gray-900">Commandes</span>
                                </div>
                                <p className="text-sm text-gray-500">Voir l'historique de vos achats</p>
                            </Link>

                            <div className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-md transition cursor-pointer">
                                <div className="flex items-center gap-3 mb-2">
                                    <FiShield className="text-purple-600 w-5 h-5" />
                                    <span className="font-bold text-gray-900">Sécurité</span>
                                </div>
                                <p className="text-sm text-gray-500">Modifier mot de passe</p>
                            </div>
                        </div>

                    </motion.div>
                </div>
            </div>
        </div>
    );
}
