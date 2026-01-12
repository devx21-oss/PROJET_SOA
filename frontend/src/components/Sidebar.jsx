// src/components/Sidebar.jsx
import React from "react";
import {
  FaUsers,
  FaShoppingCart,
  FaMoneyBillWave,
  FaTags,
  FaBoxes,
  FaFileInvoice,
  FaChartLine,
  FaBell,
  FaSignOutAlt,
  FaUserCircle,
  FaTimes,
  FaHome,
  FaTshirt,
  FaChild,
  FaShoppingBag,
  FaStar,
  FaCog
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";

export default function Sidebar({ activeTab, onChangeTab, isOpen, setIsOpen, role }) {
  const navigate = useNavigate();

  // 🎯 Tabs pour StepLux (boutique de chaussures)
  const allTabs = [
    // 👑 Admin & Vendeur (Shared Dashboard)
    { name: "Dashboard", icon: <FaHome />, path: "/admin/dashboard", allowedRoles: ["admin", "vendeur"] },
    { name: "Utilisateurs", icon: <FaUsers />, path: "/admin/utilisateurs", allowedRoles: ["admin"] }, // ONLY ADMIN
    { name: "Produits", icon: <FaShoppingBag />, path: "/admin/produits", allowedRoles: ["admin", "vendeur"] },
    { name: "Commandes", icon: <FaShoppingCart />, path: "/admin/commandes", allowedRoles: ["admin", "vendeur"] },
    { name: "Paiements", icon: <FaMoneyBillWave />, path: "/admin/paiements", allowedRoles: ["admin", "vendeur"] },
    { name: "Catégories", icon: <FaTags />, path: "/admin/categories", allowedRoles: ["admin", "vendeur"] },
    { name: "Stock", icon: <FaBoxes />, path: "/admin/stock", allowedRoles: ["admin", "vendeur"] },
    { name: "Fournisseurs", icon: <FaFileInvoice />, path: "/admin/fournisseurs", allowedRoles: ["admin", "vendeur"] },
    { name: "Analytics", icon: <FaChartLine />, path: "/admin/analytics", allowedRoles: ["admin", "vendeur"] },
    { name: "Promotions", icon: <FaStar />, path: "/admin/promotions", allowedRoles: ["admin", "vendeur"] },
    { name: "Notifications", icon: <FaBell />, path: "/admin/notifications", allowedRoles: ["admin", "vendeur"] },
    { name: "Paramètres", icon: <FaCog />, path: "/admin/parametres", allowedRoles: ["admin", "vendeur"] },

    // 👨‍💼 Employé
    { name: "Produits", icon: <FaShoppingBag />, path: "/employe/produits", allowedRoles: ["employe"] },
    { name: "Commandes", icon: <FaShoppingCart />, path: "/employe/commandes", allowedRoles: ["employe"] },
    { name: "Stock", icon: <FaBoxes />, path: "/employe/stock", allowedRoles: ["employe"] },
    { name: "Catégories", icon: <FaTags />, path: "/employe/categories", allowedRoles: ["employe"] },
    { name: "Notifications", icon: <FaBell />, path: "/employe/notifications", allowedRoles: ["employe"] },

    // 👩‍🎓 Client
    { name: "Mon Compte", icon: <FaUserCircle />, path: "/compte", allowedRoles: ["client"] },
    { name: "Mes Commandes", icon: <FaShoppingCart />, path: "/mes-commandes", allowedRoles: ["client"] },
    { name: "Mes Favoris", icon: <FaStar />, path: "/favoris", allowedRoles: ["client"] },
    { name: "Notifications", icon: <FaBell />, path: "/notifications", allowedRoles: ["client"] },

    // 🛒 Fournisseur
    { name: "Commandes", icon: <FaShoppingCart />, path: "/fournisseur/commandes", allowedRoles: ["fournisseur"] },
    { name: "Produits", icon: <FaShoppingBag />, path: "/fournisseur/produits", allowedRoles: ["fournisseur"] },
    { name: "Factures", icon: <FaFileInvoice />, path: "/fournisseur/factures", allowedRoles: ["fournisseur"] },

    // 👤 Profil (pour tous les rôles)
    { name: "Profil", icon: <FaUserCircle />, path: "/profil", allowedRoles: ["admin", "employe", "client", "fournisseur"] },
  ];

  const roleTitles = {
    admin: "Admin StepLux",
    employe: "Employé StepLux",
    client: "Mon Compte StepLux",
    fournisseur: "Fournisseur StepLux",
  };

  const visibleTabs = allTabs.filter((tab) => role && tab.allowedRoles.includes(role));
  const title = role ? roleTitles[role] : "StepLux Dashboard";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userRole");
    navigate("/login");
  };

  return (
    <>
      <aside
        className={`bg-gradient-to-b from-gray-900 to-gray-800 text-gray-100 w-64 flex flex-col min-h-screen fixed top-0 left-0 transform ${isOpen ? "translate-x-0" : "-translate-x-full"
          } md:translate-x-0 transition-transform duration-300 z-50 shadow-2xl`}
      >
        {/* Logo StepLux */}
        <div className="text-center py-6 border-b border-gray-700">
          <div className="md:block hidden">
            <div className="text-3xl font-bold bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
              StepLux
            </div>
            <div className="text-sm text-gray-400 mt-1">Chaussures Premium</div>
          </div>

          <div className="md:hidden flex justify-between items-center px-4">
            <div className="text-xl font-bold text-white">StepLux</div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-xl hover:text-blue-400 transition-colors"
            >
              <FaTimes />
            </button>
          </div>
        </div>

        {/* Informations utilisateur */}
        <div className="p-4 border-b border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
              <FaUserCircle className="text-white text-xl" />
            </div>
            <div>
              <div className="font-semibold text-white">
                {role === "admin" ? "Administrateur" :
                  role === "employe" ? "Employé" :
                    role === "client" ? "Client" : "Fournisseur"}
              </div>
              <div className="text-xs text-gray-400">{role}</div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex flex-col flex-grow p-4 space-y-1">
          {visibleTabs.map(({ name, icon, path }) => (
            <button
              key={name}
              className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${activeTab === name
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg"
                  : "hover:bg-gray-700 text-gray-300 hover:pl-5"
                }`}
              onClick={() => {
                onChangeTab(name);
                navigate(path);
                setIsOpen(false);
              }}
            >
              <span className="text-lg">{icon}</span>
              <span className="font-medium">{name}</span>
            </button>
          ))}

          {/* Bouton Déconnexion */}
          <div className="mt-auto pt-4 border-t border-gray-700">
            <button
              onClick={handleLogout}
              className="flex items-center space-x-3 px-4 py-3 rounded-lg bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 transition-all duration-200 w-full group"
            >
              <FaSignOutAlt className="text-lg group-hover:rotate-12 transition-transform" />
              <span className="font-medium">Déconnexion</span>
            </button>
          </div>
        </nav>
      </aside>

      {/* Overlay pour mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 md:hidden z-40"
          onClick={() => setIsOpen(false)}
        ></div>
      )}
    </>
  );
}