// src/components/DashboardLayoutRoute.jsx
import React from "react";
import Layout from "./Layout";
import ProtectedRoute from "./ProtectedRoute";
import { useLocation } from "react-router-dom";

export default function DashboardLayoutRoute({ children, allowedRoles }) {
  const location = useLocation();
  const userRole = localStorage.getItem("userRole") || "client";
  
  // Déterminer l'onglet actif basé sur l'URL
  const getActiveTabFromPath = () => {
    const path = location.pathname;
    
    if (path.includes("/admin/dashboard")) return "Dashboard";
    if (path.includes("/admin/utilisateurs")) return "Utilisateurs";
    if (path.includes("/admin/produits")) return "Produits";
    if (path.includes("/admin/commandes")) return "Commandes";
    if (path.includes("/mes-commandes")) return "Mes Commandes";
    if (path.includes("/favoris")) return "Mes Favoris";
    if (path.includes("/profil")) return "Profil";
    
    return "Dashboard";
  };

  return (
    <ProtectedRoute allowedRoles={allowedRoles}>
      <Layout 
        activeTab={getActiveTabFromPath()} 
        role={userRole}
      >
        {children}
      </Layout>
    </ProtectedRoute>
  );
}