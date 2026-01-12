import React, { useEffect, useState, useCallback, useMemo } from "react";
import { api } from "../api/axios";
import { FaEdit, FaTrash, FaPlus, FaSearch, FaFilter, FaSort, FaUser, FaEnvelope, FaUserTag, FaTimes, FaUserShield, FaUserTie, FaSave, FaEye, FaKey } from "react-icons/fa";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { jwtDecode } from "jwt-decode";

// Skeleton loader
const UserRowSkeleton = () => (
  <tr className="animate-pulse">
    <td className="px-6 py-4 whitespace-nowrap">
      <div className="h-4 bg-gray-300 rounded w-3/4"></div>
    </td>
    <td className="px-6 py-4 whitespace-nowrap">
      <div className="h-4 bg-gray-300 rounded w-2/3"></div>
    </td>
    <td className="px-6 py-4 whitespace-nowrap">
      <div className="h-4 bg-gray-300 rounded w-4/5"></div>
    </td>
    <td className="px-6 py-4 whitespace-nowrap">
      <div className="h-6 bg-gray-300 rounded w-16"></div>
    </td>
    <td className="px-6 py-4 whitespace-nowrap">
      <div className="h-4 bg-gray-300 rounded w-24"></div>
    </td>
    <td className="px-6 py-4 whitespace-nowrap">
      <div className="flex space-x-2">
        <div className="h-8 w-8 bg-gray-300 rounded"></div>
        <div className="h-8 w-8 bg-gray-300 rounded"></div>
      </div>
    </td>
  </tr>
);

// Empty state
const EmptyState = ({ onAddUser }) => (
  <div className="text-center py-12">
    <div className="mx-auto h-24 w-24 text-gray-400">
      <FaUser className="w-full h-full" />
    </div>
    <h3 className="mt-4 text-lg font-medium text-gray-900">Aucun utilisateur</h3>
    <p className="mt-1 text-gray-500">Commencez par ajouter votre premier utilisateur.</p>
    <div className="mt-6">
      <button
        onClick={onAddUser}
        className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
      >
        <FaPlus className="mr-2" />
        Ajouter un utilisateur
      </button>
    </div>
  </div>
);

// Role badge
const RoleBadge = ({ role }) => {
  const roleConfig = {
    admin: { bg: "bg-red-100", text: "text-red-800", icon: <FaUserShield className="mr-1" /> },
    vendeur: { bg: "bg-blue-100", text: "text-blue-800", icon: <FaUserTie className="mr-1" /> },
    client: { bg: "bg-green-100", text: "text-green-800", icon: <FaUser className="mr-1" /> }
  };

  const config = roleConfig[role] || { bg: "bg-gray-100", text: "text-gray-800", icon: <FaUser className="mr-1" /> };

  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
      {config.icon}
      {role}
    </span>
  );
};

// User Details Modal
const UserDetailsModal = ({ user, onClose, onEdit }) => {
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-gray-900">Détails utilisateur</h3>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 p-1 rounded-full hover:bg-gray-100"
            >
              <FaTimes className="w-5 h-5" />
            </button>
          </div>
          
          <div className="flex flex-col items-center mb-6">
            <div className="h-24 w-24 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center">
              <FaUser className="h-12 w-12 text-indigo-600" />
            </div>
            <h2 className="mt-4 text-2xl font-bold text-gray-900">
              {user.prenom} {user.nom}
            </h2>
            <div className="mt-2">
              <RoleBadge role={user.role} />
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-start">
              <FaEnvelope className="text-indigo-500 mr-3 mt-1 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-gray-500">Email</p>
                <p className="text-gray-900 break-all">{user.email}</p>
              </div>
            </div>
            
            <div className="flex items-start">
              <FaUserTag className="text-indigo-500 mr-3 mt-1 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-gray-500">Rôle</p>
                <p className="text-gray-900 capitalize">{user.role}</p>
              </div>
            </div>
            
            <div className="flex items-start">
              <FaUser className="text-indigo-500 mr-3 mt-1 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-gray-500">Membre depuis</p>
                <p className="text-gray-900">{formatDate(user.dateInscription)}</p>
              </div>
            </div>
            
            {user.createdAt && (
              <div className="flex items-start">
                <FaKey className="text-indigo-500 mr-3 mt-1 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-gray-500">Dernière mise à jour</p>
                  <p className="text-gray-900">{formatDate(user.createdAt)}</p>
                </div>
              </div>
            )}
          </div>
          
          <div className="mt-8 flex space-x-3">
            <button
              onClick={() => {
                onClose();
                onEdit(user);
              }}
              className="flex-1 flex items-center justify-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <FaEdit className="mr-2" /> Modifier
            </button>
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Fermer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Create/Edit User Modal
const UserFormModal = ({ user, onClose, onSubmit, currentUserRole }) => {
  const isEditMode = !!user;
  const [formData, setFormData] = useState({
    nom: user?.nom || "",
    prenom: user?.prenom || "",
    email: user?.email || "",
    motDePasse: "",
    role: user?.role || "vendeur"
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Valider le formulaire
    if (!formData.nom || !formData.email) {
      toast.error("Le nom et l'email sont obligatoires");
      return;
    }

    if (!isEditMode && !formData.motDePasse) {
      toast.error("Le mot de passe est obligatoire pour créer un utilisateur");
      return;
    }

    const submitData = { ...formData };
    
    // Si c'est une modification, ne pas envoyer le mot de passe s'il est vide
    if (isEditMode && !submitData.motDePasse) {
      delete submitData.motDePasse;
    }

    onSubmit(submitData, isEditMode);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-gray-900">
              {isEditMode ? "Modifier utilisateur" : "Créer un utilisateur"}
            </h3>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 p-1 rounded-full hover:bg-gray-100"
            >
              <FaTimes className="w-5 h-5" />
            </button>
          </div>
          
          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Prénom
                </label>
                <input
                  type="text"
                  value={formData.prenom}
                  onChange={(e) => setFormData({...formData, prenom: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Prénom (optionnel)"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nom *
                </label>
                <input
                  type="text"
                  required
                  value={formData.nom}
                  onChange={(e) => setFormData({...formData, nom: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Nom"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="email@exemple.com"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {isEditMode ? "Nouveau mot de passe" : "Mot de passe *"}
                </label>
                <input
                  type="password"
                  required={!isEditMode}
                  value={formData.motDePasse}
                  onChange={(e) => setFormData({...formData, motDePasse: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder={isEditMode ? "Laissez vide pour ne pas changer" : "Mot de passe"}
                />
              </div>
              
              {currentUserRole === "admin" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Rôle *
                  </label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({...formData, role: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="client">Client</option>
                    <option value="vendeur">Vendeur</option>
                    <option value="admin">Administrateur</option>
                  </select>
                </div>
              )}
            </div>
            
            <div className="mt-8 flex space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="flex-1 flex items-center justify-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <FaSave className="mr-2" />
                {isEditMode ? "Enregistrer" : "Créer"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default function GestionUtilisateurs() {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFormModal, setShowFormModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'ascending' });
  const [currentUser, setCurrentUser] = useState(null);

  // Get current user from token
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const decoded = jwtDecode(token);
        setCurrentUser(decoded);
      } catch (error) {
        console.error("Erreur de décodage du token:", error);
      }
    }
  }, []);

  // Fetch users
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const res = await api.get("/users", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(res.data);
      setFilteredUsers(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur lors du chargement des utilisateurs");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Filter and sort users
  useEffect(() => {
    let result = users;
    
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(user => 
        user.nom?.toLowerCase().includes(term) || 
        user.prenom?.toLowerCase().includes(term) ||
        user.email?.toLowerCase().includes(term)
      );
    }
    
    if (roleFilter !== "all") {
      result = result.filter(user => user.role === roleFilter);
    }
    
    if (sortConfig.key) {
      result = [...result].sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];
        
        if (aValue < bValue) return sortConfig.direction === 'ascending' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'ascending' ? 1 : -1;
        return 0;
      });
    }
    
    setFilteredUsers(result);
  }, [users, searchTerm, roleFilter, sortConfig]);

  // Get unique roles
  const uniqueRoles = useMemo(() => {
    const roles = [...new Set(users.map(user => user.role))];
    return roles.sort();
  }, [users]);

  // Request sort
  const requestSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  // Create user (admin/vendeur)
  const handleCreateUser = async (userData) => {
    try {
      const token = localStorage.getItem("token");
      const res = await api.post("/users/admin/create-user", userData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success(res.data.message || `Utilisateur créé avec succès`);
      setShowFormModal(false);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur lors de la création");
    }
  };

  // Update user
  const handleUpdateUser = async (userData, isEditMode) => {
    try {
      const token = localStorage.getItem("token");
      const endpoint = isEditMode ? `/users/${editingUser._id}` : "/users/admin/create-user";
      
      if (isEditMode) {
        await api.put(endpoint, userData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success("Utilisateur modifié avec succès");
      } else {
        await api.post(endpoint, userData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success(`Utilisateur ${userData.role} créé avec succès`);
      }
      
      setShowFormModal(false);
      setEditingUser(null);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur lors de l'enregistrement");
    }
  };

  // Delete user
  const handleDeleteUser = async (id) => {
    if (!window.confirm("Voulez-vous vraiment supprimer cet utilisateur ?")) return;
    
    setDeletingId(id);
    try {
      const token = localStorage.getItem("token");
      await api.delete(`/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Utilisateur supprimé avec succès");
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur lors de la suppression");
    } finally {
      setDeletingId(null);
    }
  };

  // Open user details
  const viewUserDetails = (user) => {
    setSelectedUser(user);
    setShowDetailsModal(true);
  };

  // Open edit modal
  const openEditModal = (user) => {
    setEditingUser(user);
    setShowFormModal(true);
  };

  // Open create modal
  const openCreateModal = () => {
    setEditingUser(null);
    setShowFormModal(true);
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <ToastContainer position="top-right" autoClose={3000} closeOnClick pauseOnHover />

      {/* Header */}
      <div className="mb-6 md:mb-8 bg-white rounded-xl shadow-sm p-4 md:p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4 md:mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Gestion des utilisateurs</h1>
            <p className="mt-1 md:mt-2 text-gray-600">Administrez les comptes utilisateurs (admin, vendeurs, clients)</p>
          </div>
          {currentUser?.role === "admin" && (
            <button
              onClick={openCreateModal}
              className="mt-4 md:mt-0 flex items-center justify-center gap-2 px-4 md:px-6 py-2 md:py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            >
              <FaPlus className="text-sm" /> Nouvel utilisateur
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
          <div className="relative rounded-md shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FaSearch className="h-4 md:h-5 w-4 md:w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Rechercher par nom, prénom ou email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-9 md:pl-10 pr-3 py-2 md:py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm md:text-base"
            />
          </div>

          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FaFilter className="h-4 md:h-5 w-4 md:w-5 text-gray-400" />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="block w-full pl-9 md:pl-10 pr-3 py-2 md:py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none bg-white text-sm md:text-base"
            >
              <option value="all">Tous les rôles</option>
              <option value="admin">Administrateurs</option>
              <option value="vendeur">Vendeurs</option>
              <option value="client">Clients</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="mb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
        <p className="text-gray-600 text-sm md:text-base">
          {filteredUsers.length} {filteredUsers.length === 1 ? 'utilisateur' : 'utilisateurs'} trouvés
        </p>
        {(searchTerm || roleFilter !== 'all') && (
          <button
            onClick={() => {
              setSearchTerm('');
              setRoleFilter('all');
            }}
            className="text-sm text-indigo-600 hover:text-indigo-800 flex items-center"
          >
            <FaTimes className="mr-1" /> Réinitialiser
          </button>
        )}
      </div>

      {/* Table */}
      {loading ? (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nom</th>
                  <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                  <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rôle</th>
                  <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Inscription</th>
                  <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {[...Array(5)].map((_, i) => <UserRowSkeleton key={i} />)}
              </tbody>
            </table>
          </div>
        </div>
      ) : filteredUsers.length === 0 ? (
        <EmptyState onAddUser={openCreateModal} />
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th 
                    className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer"
                    onClick={() => requestSort('nom')}
                  >
                    <div className="flex items-center">
                      Nom
                      <FaSort className="ml-1 text-gray-400" />
                    </div>
                  </th>
                  <th 
                    className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer"
                    onClick={() => requestSort('email')}
                  >
                    <div className="flex items-center">
                      Email
                      <FaSort className="ml-1 text-gray-400" />
                    </div>
                  </th>
                  <th 
                    className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer"
                    onClick={() => requestSort('role')}
                  >
                    <div className="flex items-center">
                      Rôle
                      <FaSort className="ml-1 text-gray-400" />
                    </div>
                  </th>
                  <th 
                    className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer"
                    onClick={() => requestSort('dateInscription')}
                  >
                    <div className="flex items-center">
                      Inscription
                      <FaSort className="ml-1 text-gray-400" />
                    </div>
                  </th>
                  <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {filteredUsers.map((user) => (
                  <tr key={user._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 md:px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-8 md:h-10 w-8 md:w-10 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center">
                          <FaUser className="h-4 md:h-5 w-4 md:w-5 text-indigo-600" />
                        </div>
                        <div className="ml-3 md:ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {user.prenom} {user.nom}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 flex items-center">
                        <FaEnvelope className="mr-2 text-gray-400 hidden md:block" />
                        <span className="text-xs md:text-sm break-all">{user.email}</span>
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-4 whitespace-nowrap">
                      <RoleBadge role={user.role} />
                    </td>
                    <td className="px-4 md:px-6 py-4 whitespace-nowrap text-xs md:text-sm text-gray-500">
                      {formatDate(user.dateInscription)}
                    </td>
                    <td className="px-4 md:px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2 md:space-x-3">
                        <button
                          onClick={() => viewUserDetails(user)}
                          className="text-indigo-600 hover:text-indigo-900 p-1 md:p-2 rounded-full hover:bg-indigo-50"
                          title="Voir détails"
                        >
                          <FaEye className="w-3 h-3 md:w-4 md:h-4" />
                        </button>
                        <button
                          onClick={() => openEditModal(user)}
                          className="text-blue-600 hover:text-blue-900 p-1 md:p-2 rounded-full hover:bg-blue-50"
                          title="Modifier"
                        >
                          <FaEdit className="w-3 h-3 md:w-4 md:h-4" />
                        </button>
                        {currentUser?.role === "admin" && (
                          <button
                            onClick={() => handleDeleteUser(user._id)}
                            disabled={deletingId === user._id}
                            className="text-red-600 hover:text-red-900 p-1 md:p-2 rounded-full hover:bg-red-50 disabled:opacity-50"
                            title="Supprimer"
                          >
                            {deletingId === user._id ? (
                              <div className="w-3 h-3 md:w-4 md:h-4 border-t-2 border-red-600 rounded-full animate-spin"></div>
                            ) : (
                              <FaTrash className="w-3 h-3 md:w-4 md:h-4" />
                            )}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* User Details Modal */}
      {showDetailsModal && selectedUser && (
        <UserDetailsModal
          user={selectedUser}
          onClose={() => setShowDetailsModal(false)}
          onEdit={openEditModal}
        />
      )}

      {/* User Form Modal */}
      {showFormModal && (
        <UserFormModal
          user={editingUser}
          onClose={() => {
            setShowFormModal(false);
            setEditingUser(null);
          }}
          onSubmit={handleUpdateUser}
          currentUserRole={currentUser?.role}
        />
      )}
    </div>
  );
}