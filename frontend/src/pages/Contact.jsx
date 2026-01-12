import { useState } from "react";
import { motion } from "framer-motion";
import { FaPaperPlane, FaEnvelope, FaUser, FaTag, FaMapMarkerAlt, FaPhoneAlt, FaInstagram, FaFacebook, FaTwitter } from "react-icons/fa";
import { api } from "../api/axios";
import { toast } from "react-toastify";

export default function Contact() {
    const [formData, setFormData] = useState({
        nom: "",
        email: "",
        sujet: "",
        message: "",
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post("/contact", formData);
            toast.success("Message envoyé avec succès !");
            setFormData({ nom: "", email: "", sujet: "", message: "" });
        } catch (error) {
            console.error(error);
            toast.error("Erreur lors de l'envoi du message.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 pt-20 pb-12 relative">
            {/* Header Section with Background - Increased height and added relative positioning context */}
            <div className="bg-gradient-to-r from-blue-900 to-purple-900 h-[32rem] w-full absolute top-0 left-0 z-0 rounded-b-[3rem] shadow-lg"></div>

            <div className="container mx-auto px-4 relative z-10 pt-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="text-center text-white mb-16"
                >
                    <h1 className="text-4xl md:text-6xl font-extrabold mb-6 tracking-tight drop-shadow-md">
                        Contactez-nous
                    </h1>
                    <p className="text-lg md:text-xl text-blue-100 max-w-2xl mx-auto font-light">
                        Une question ? Une suggestion ? Notre équipe est à votre disposition pour vous aider dans les plus brefs délais.
                    </p>
                </motion.div>

                <div className="flex flex-col lg:flex-row gap-8 max-w-6xl mx-auto">
                    {/* Contact Info Card */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2, duration: 0.5 }}
                        className="lg:w-1/3 bg-blue-600 text-white rounded-2xl shadow-xl overflow-hidden p-8 flex flex-col justify-between relative"
                    >
                        {/* Decorative Circles */}
                        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white opacity-10 rounded-full"></div>
                        <div className="absolute top-10 right-10 w-20 h-20 bg-white opacity-10 rounded-full"></div>

                        <div>
                            <h3 className="text-2xl font-bold mb-6">Nos Coordonnées</h3>
                            <p className="text-blue-100 mb-8">
                                Remplissez le formulaire et notre équipe vous répondra sous 24h.
                            </p>

                            <div className="space-y-6">
                                <div className="flex items-start space-x-4">
                                    <FaMapMarkerAlt className="text-2xl mt-1 text-blue-200" />
                                    <div>
                                        <h4 className="font-semibold text-lg">Notre Adresse</h4>
                                        <p className="text-blue-100">123 Avenue de la Mode, Tunis</p>
                                    </div>
                                </div>
                                <div className="flex items-start space-x-4">
                                    <FaPhoneAlt className="text-2xl mt-1 text-blue-200" />
                                    <div>
                                        <h4 className="font-semibold text-lg">Téléphone</h4>
                                        <p className="text-blue-100">+216 71 123 456</p>
                                    </div>
                                </div>
                                <div className="flex items-start space-x-4">
                                    <FaEnvelope className="text-2xl mt-1 text-blue-200" />
                                    <div>
                                        <h4 className="font-semibold text-lg">Email</h4>
                                        <p className="text-blue-100">contact@steplux.com</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-12">
                            <h4 className="font-semibold text-lg mb-4">Suivez-nous</h4>
                            <div className="flex space-x-4">
                                <a href="#" className="w-10 h-10 rounded-full bg-blue-700 flex items-center justify-center hover:bg-white hover:text-blue-600 transition-all">
                                    <FaFacebook />
                                </a>
                                <a href="#" className="w-10 h-10 rounded-full bg-blue-700 flex items-center justify-center hover:bg-white hover:text-blue-600 transition-all">
                                    <FaInstagram />
                                </a>
                                <a href="#" className="w-10 h-10 rounded-full bg-blue-700 flex items-center justify-center hover:bg-white hover:text-blue-600 transition-all">
                                    <FaTwitter />
                                </a>
                            </div>
                        </div>
                    </motion.div>

                    {/* Form Card */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3, duration: 0.5 }}
                        className="lg:w-2/3 bg-white rounded-2xl shadow-xl p-8 lg:p-12 relative"
                    >
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label htmlFor="nom" className="block text-sm font-medium text-gray-700 mb-1">Votre Nom</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <FaUser className="text-gray-400" />
                                        </div>
                                        <input
                                            type="text"
                                            id="nom"
                                            name="nom"
                                            value={formData.nom}
                                            onChange={handleChange}
                                            required
                                            className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                            placeholder="John Doe"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Votre Email</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <FaEnvelope className="text-gray-400" />
                                        </div>
                                        <input
                                            type="email"
                                            id="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            required
                                            className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                            placeholder="john@example.com"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label htmlFor="sujet" className="block text-sm font-medium text-gray-700 mb-1">Sujet</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <FaTag className="text-gray-400" />
                                    </div>
                                    <input
                                        type="text"
                                        id="sujet"
                                        name="sujet"
                                        value={formData.sujet}
                                        onChange={handleChange}
                                        required
                                        className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                        placeholder="Comment pouvons-nous vous aider ?"
                                    />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                                <textarea
                                    id="message"
                                    name="message"
                                    value={formData.message}
                                    onChange={handleChange}
                                    required
                                    rows="5"
                                    className="block w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                    placeholder="Écrivez votre message ici..."
                                ></textarea>
                            </div>

                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className={`
                                        flex items-center px-8 py-4 rounded-lg text-white font-semibold shadow-lg transform transition-all 
                                        ${loading ? "bg-gray-400 cursor-not-allowed" : "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 hover:-translate-y-1"}
                                    `}
                                >
                                    {loading ? (
                                        "Envoi en cours..."
                                    ) : (
                                        <>
                                            Envoyer le message <FaPaperPlane className="ml-2" />
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
