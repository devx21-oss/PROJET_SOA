import React, { useEffect, useState } from "react";
import { api } from "../api/axios";
import { 
  FaEdit, 
  FaTrash, 
  FaPlus, 
  FaSearch, 
  FaTimes, 
  FaInfoCircle,
  FaSave,
  FaSpinner
} from "react-icons/fa";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

// Skeleton loader
const CategorySkeleton = () => (
  <div className="animate-pulse bg-white rounded-xl shadow-sm p-6">
    <div className="flex justify-between items-center">
      <div className="w-1/2">
        <div className="h-6 bg-gray-300 rounded mb-2"></div>
        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
      </div>
      <div className="flex space-x-2">
        <div className="h-8 w-8 bg-gray-300 rounded"></div>
        <div className="h-8 w-8 bg-gray-300 rounded"></div>
      </div>
    </div>
  </div>
);

// Modal de confirmation
const ConfirmationModal = ({ isOpen, onClose, onConfirm, title, message }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-lg max-w-md w-full">
        <div className="p-6">
          <div className="flex items-center mb-4">
            <FaInfoCircle className="h-6 w-6 text-yellow-500 mr-3" />
            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          </div>
          
          <p className="text-gray-600 mb-6">{message}</p>
          
          <div className="flex justify-end space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Annuler
            </button>
            <button
              onClick={onConfirm}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Confirmer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Modal d'édition/ajout
const CategoryFormModal = ({ category, onClose, onSubmit, loading }) => {
  const [formData, setFormData] = useState({
    nom: category?.nom || "",
    description: category?.description || ""
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.nom.trim()) {
      toast.error("Le nom de la catégorie est requis");
      return;
    }
    
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-gray-900">
              {category ? "Modifier la catégorie" : "Nouvelle catégorie"}
            </h3>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 p-1 rounded-full hover:bg-gray-100"
              disabled={loading}
            >
              <FaTimes className="w-5 h-5" />
            </button>
          </div>
          
          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nom de la catégorie *
                </label>
                <input
                  type="text"
                  required
                  value={formData.nom}
                  onChange={(e) => setFormData({...formData, nom: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Ex: Sneakers, Chaussures de sport..."
                />
                <p className="mt-1 text-xs text-gray-500">
                  Le nom doit être unique
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Description de la catégorie..."
                />
              </div>
            </div>
            
            <div className="mt-8 flex space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                disabled={loading}
              >
                Annuler
              </button>
              <button
                type="submit"
                className="flex-1 flex items-center justify-center px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all disabled:opacity-50"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <FaSpinner className="animate-spin mr-2" />
                    {category ? "Modification..." : "Création..."}
                  </>
                ) : (
                  <>
                    <FaSave className="mr-2" />
                    {category ? "Modifier" : "Créer"}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default function GestionCategories() {
  const [categories, setCategories] = useState([]);
  const [filteredCategories, setFilteredCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showFormModal, setShowFormModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [editingCategory, setEditingCategory] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);

  // Récupérer les catégories
  const fetchCategories = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const res = await api.get("/categories", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCategories(res.data);
      setFilteredCategories(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur lors du chargement des catégories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Filtre de recherche
  useEffect(() => {
    if (searchTerm.trim() === "") {
      setFilteredCategories(categories);
    } else {
      const term = searchTerm.toLowerCase();
      const filtered = categories.filter(category =>
        category.nom.toLowerCase().includes(term) ||
        (category.description && category.description.toLowerCase().includes(term))
      );
      setFilteredCategories(filtered);
    }
  }, [searchTerm, categories]);

  // Créer une catégorie
  const handleCreateCategory = async (formData) => {
    try {
      setIsSubmitting(true);
      const token = localStorage.getItem("token");
      await api.post("/categories", formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Catégorie créée avec succès");
      setShowFormModal(false);
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur lors de la création");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Modifier une catégorie
  const handleUpdateCategory = async (formData) => {
    try {
      setIsSubmitting(true);
      const token = localStorage.getItem("token");
      await api.put(`/categories/${editingCategory._id}`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Catégorie modifiée avec succès");
      setShowFormModal(false);
      setEditingCategory(null);
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur lors de la modification");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Supprimer une catégorie
  const handleDeleteCategory = async () => {
    try {
      const token = localStorage.getItem("token");
      await api.delete(`/categories/${categoryToDelete._id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success(`Catégorie "${categoryToDelete.nom}" supprimée`);
      setShowDeleteModal(false);
      setCategoryToDelete(null);
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur lors de la suppression");
    }
  };

  // Ouvrir modal de modification
  const openEditModal = (category) => {
    setEditingCategory(category);
    setShowFormModal(true);
  };

  // Ouvrir modal de création
  const openCreateModal = () => {
    setEditingCategory(null);
    setShowFormModal(true);
  };

  // Ouvrir modal de suppression
  const openDeleteModal = (category) => {
    setCategoryToDelete(category);
    setShowDeleteModal(true);
  };

  // Formater la date
  const formatDate = (dateString) => {
    try {
      return format(new Date(dateString), "dd MMMM yyyy", { locale: fr });
    } catch {
      return dateString;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <ToastContainer position="top-right" autoClose={3000} />

      {/* Header */}
      <div className="mb-6 bg-white rounded-xl shadow-sm p-4 md:p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
              📁 Gestion des catégories
            </h1>
            <p className="mt-1 text-gray-600">
              Gérez les catégories de produits de votre boutique
            </p>
          </div>
          <button
            onClick={openCreateModal}
            className="mt-4 md:mt-0 flex items-center justify-center gap-2 px-4 md:px-6 py-2 md:py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all shadow-md hover:shadow-lg"
          >
            <FaPlus className="text-sm" /> Nouvelle catégorie
          </button>
        </div>

        {/* Barre de recherche */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FaSearch className="h-4 md:h-5 w-4 md:w-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Rechercher une catégorie..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 md:py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
            >
              <FaTimes className="h-4 w-4 text-gray-400 hover:text-gray-600" />
            </button>
          )}
        </div>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="text-sm font-medium text-gray-500">Total catégories</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {categories.length}
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="text-sm font-medium text-gray-500">Catégories visibles</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {filteredCategories.length}
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="text-sm font-medium text-gray-500">Dernière mise à jour</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {new Date().toLocaleDateString('fr-FR')}
          </div>
        </div>
      </div>

      {/* Liste des catégories */}
      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <CategorySkeleton key={i} />
          ))}
        </div>
      ) : filteredCategories.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl shadow-sm">
          <div className="mx-auto h-24 w-24 text-gray-400 mb-4">
            <svg className="w-full h-full" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900">
            {searchTerm ? "Aucune catégorie trouvée" : "Aucune catégorie"}
          </h3>
          <p className="mt-1 text-gray-500">
            {searchTerm 
              ? "Essayez avec d'autres termes de recherche" 
              : "Commencez par créer votre première catégorie"}
          </p>
          {!searchTerm && (
            <button
              onClick={openCreateModal}
              className="mt-4 inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
            >
              <FaPlus className="mr-2" /> Créer une catégorie
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCategories.map((category) => (
            <div
              key={category._id}
              className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className="p-4 md:p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {category.nom}
                    </h3>
                    {category.description && (
                      <p className="text-gray-600 text-sm line-clamp-2">
                        {category.description}
                      </p>
                    )}
                  </div>
                  <div className="flex space-x-1">
                    <button
                      onClick={() => openEditModal(category)}
                      className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg"
                      title="Modifier"
                    >
                      <FaEdit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => openDeleteModal(category)}
                      className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg"
                      title="Supprimer"
                    >
                      <FaTrash className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                
                <div className="border-t pt-3">
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>Créée le</span>
                    <span className="font-medium">
                      {formatDate(category.dateAjout)}
                    </span>
                  </div>
                  <div className="mt-2 text-xs text-gray-500">
                    <span className="inline-block px-2 py-1 bg-gray-100 rounded">
                      {category._id.substring(0, 8)}...
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal d'ajout/modification */}
      {showFormModal && (
        <CategoryFormModal
          category={editingCategory}
          onClose={() => {
            setShowFormModal(false);
            setEditingCategory(null);
          }}
          onSubmit={editingCategory ? handleUpdateCategory : handleCreateCategory}
          loading={isSubmitting}
        />
      )}

      {/* Modal de confirmation de suppression */}
      <ConfirmationModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setCategoryToDelete(null);
        }}
        onConfirm={handleDeleteCategory}
        title="Confirmer la suppression"
        message={`Êtes-vous sûr de vouloir supprimer la catégorie "${categoryToDelete?.nom}" ? Cette action est irréversible.`}
      />
    </div>
  );
}