// src/components/Navbar.jsx
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FiShoppingCart,
  FiUser,
  FiHeart,
  FiMenu,
  FiSearch,
  FiChevronDown,
  FiHome,
  FiBell
} from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { api } from "../api/axios";

export default function Navbar() {
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem("token"));
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [userInfo, setUserInfo] = useState({
    role: localStorage.getItem("userRole") || "client",
    prenom: "",
    photo: ""
  });

  // Notifications state
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);

  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();

  // Fetch updated user info from DB on mount to ensure role/name is correct
  useEffect(() => {
    const fetchUserInfo = async () => {
      if (isLoggedIn) {
        try {
          const res = await api.get("/users/profile");
          setUserInfo({
            role: res.data.role,
            prenom: res.data.prenom,
            photo: res.data.photo
          });
          // Update localStorage to keep it in sync
          localStorage.setItem("userRole", res.data.role);

          // Fetch notifications
          const notifRes = await api.get("/notifications");
          setNotifications(notifRes.data.notifications);
          setUnreadCount(notifRes.data.unreadCount);

        } catch (err) {
          console.error("Error fetching user info in Navbar", err);
          // If token invalid, maybe logout? For now just keep local state.
        }
      }
    };
    fetchUserInfo();
  }, [isLoggedIn]);

  const markAsRead = async () => {
    if (unreadCount > 0) {
      try {
        await api.put("/notifications/all/read");
        setUnreadCount(0);
        // Optimistically update local state
        setNotifications(notifs => notifs.map(n => ({ ...n, isRead: true })));
      } catch (err) {
        console.error("Failed to mark notifications read", err);
      }
    }
  };

  const toggleNotifications = () => {
    if (!showNotifications) {
      markAsRead();
    }
    setShowNotifications(!showNotifications);
    setShowUserMenu(false); // Close other menu
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userRole");
    setIsLoggedIn(false);
    setUserInfo({ role: "client", prenom: "", photo: "" });
    window.location.href = "/";
  };

  // Close menu when clicking outside
  const menuRef = React.useRef(null);
  const notifRef = React.useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const getPhotoUrl = (photo) => {
    if (!photo || photo === "default.png") return null;
    return photo.startsWith('http') ? photo : `http://localhost:5000/uploads/${photo}`;
  };

  return (
    <nav className="bg-white shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">

          {/* Logo et Menu Mobile */}
          <div className="flex items-center space-x-4">
            <button
              className="md:hidden text-2xl text-gray-700"
              onClick={() => setShowMobileMenu(!showMobileMenu)}
            >
              <FiMenu />
            </button>

            <Link to="/" className="flex items-center space-x-2">
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 flex items-center justify-center">
                <span className="text-white font-bold text-lg">SL</span>
              </div>
              <div>
                <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  StepLux
                </div>
                <div className="text-xs text-gray-500">Chaussures Premium</div>
              </div>
            </Link>
          </div>

          {/* Navigation Desktop */}
          <div className="hidden md:flex gap-8 text-gray-700 font-medium">
            <Link to="/" className="flex items-center hover:text-blue-600 transition-all hover:scale-105">
              <FiHome className="mr-2" /> Accueil
            </Link>
            <Link to="/femme" className="hover:text-pink-600 transition-all hover:scale-105">
              Femme
            </Link>
            <Link to="/homme" className="hover:text-blue-600 transition-all hover:scale-105">
              Homme
            </Link>
            <Link to="/kids" className="hover:text-green-600 transition-all hover:scale-105">
              Kids
            </Link>
            <Link to="/contact" className="hover:text-purple-600 transition-all hover:scale-105">
              Contact
            </Link>
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-4">
            {/* Search Mobile */}
            <button className="md:hidden text-xl text-gray-700">
              <FiSearch />
            </button>

            {/* Notifications */}
            {isLoggedIn && (
              <div className="relative" ref={notifRef}>
                <button
                  onClick={toggleNotifications}
                  className="relative text-xl text-gray-700 hover:text-yellow-600 transition-colors mt-1"
                >
                  <FiBell />
                  {unreadCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                </button>

                <AnimatePresence>
                  {showNotifications && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute right-0 mt-2 w-80 bg-white shadow-xl rounded-xl border border-gray-100 z-50 overflow-hidden"
                    >
                      <div className="p-3 border-b bg-gray-50 flex justify-between items-center">
                        <h3 className="font-bold text-gray-700">Notifications</h3>
                        <span className="text-xs text-gray-500">{notifications.length} récentes</span>
                      </div>
                      <div className="max-h-80 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="p-6 text-center text-gray-500 text-sm">Aucune notification</div>
                        ) : (
                          notifications.map(notif => (
                            <div key={notif._id} className={`p-4 border-b hover:bg-gray-50 text-sm ${!notif.isRead ? 'bg-blue-50/50' : ''}`}>
                              <p className="text-gray-800 font-medium mb-1">{notif.message}</p>
                              <span className="text-xs text-gray-400">{new Date(notif.createdAt).toLocaleDateString()} {new Date(notif.createdAt).toLocaleTimeString()}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Favoris */}
            <Link
              to="/favoris"
              className="relative text-xl text-gray-700 hover:text-red-500 transition-colors"
            >
              <FiHeart />
              {wishlistCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Panier */}
            <Link
              to="/panier"
              className="relative text-xl text-gray-700 hover:text-blue-600 transition-colors"
            >
              <FiShoppingCart />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Profil */}
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center space-x-2 text-gray-700 hover:text-blue-600 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center overflow-hidden border border-white shadow-sm">
                  {getPhotoUrl(userInfo.photo) ? (
                    <img src={getPhotoUrl(userInfo.photo)} alt="Profil" className="w-full h-full object-cover" />
                  ) : (
                    <FiUser className="text-white" />
                  )}
                </div>
                <span className="hidden md:inline font-medium">
                  {isLoggedIn ? (userInfo.prenom ? `Bonjour, ${userInfo.prenom}` : "Mon Compte") : "Connexion"}
                </span>
                <FiChevronDown />
              </button>

              {/* Menu utilisateur */}
              <AnimatePresence>
                {showUserMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute right-0 mt-2 w-48 bg-white shadow-xl rounded-lg py-2 z-50"
                  >
                    {isLoggedIn ? (
                      <>
                        <div className="px-4 py-2 border-b">
                          <div className="font-semibold text-gray-900">
                            {userInfo.prenom ? `Bonjour, ${userInfo.prenom}` : "Bonjour,"}
                          </div>
                          <div className="text-xs text-gray-500 uppercase font-bold tracking-wider mt-1">
                            {userInfo.role}
                          </div>
                        </div>

                        {["admin", "vendeur"].includes(userInfo.role) && (
                          <Link to="/dashboard" className="block px-4 py-2 hover:bg-gray-100 text-blue-600 font-medium">
                            Tableau de bord
                          </Link>
                        )}

                        <Link to="/mes-commandes" className="block px-4 py-2 hover:bg-gray-100">Mes commandes</Link>
                        <Link to="/favoris" className="block px-4 py-2 hover:bg-gray-100">Mes favoris</Link>
                        <Link to="/profil" className="block px-4 py-2 hover:bg-gray-100">Mon profil</Link>



                        <button
                          onClick={handleLogout}
                          className="block w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 mt-2"
                        >
                          Déconnexion
                        </button>
                      </>
                    ) : (
                      <>
                        <Link to="/login" className="block px-4 py-2 hover:bg-gray-100">Connexion</Link>
                        <Link to="/register" className="block px-4 py-2 hover:bg-gray-100">Inscription</Link>
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Search Bar Mobile */}
        <div className="md:hidden mt-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Rechercher des chaussures..."
              className="w-full px-4 py-2 pl-12 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <FiSearch className="absolute left-4 top-3 text-gray-400" />
          </div>
        </div>

        {/* Mobile Menu */}
        {showMobileMenu && (
          <div className="md:hidden bg-white px-4 py-4 space-y-3 shadow-lg">
            <Link to="/" className="block py-1 border-b">Accueil</Link>
            <Link to="/femme" className="block py-1 border-b">Femme</Link>
            <Link to="/homme" className="block py-1 border-b">Homme</Link>
            <Link to="/kids" className="block py-1 border-b">Kids</Link>
            <Link to="/contact" className="block py-1 border-b">Contact</Link>
          </div>
        )}

      </div>
    </nav>
  );
}
