import React, { useState, useEffect, useCallback, useMemo } from "react";
import { api } from "../api/axios";
import { 
  FiEdit, 
  FiTrash2, 
  FiPlus, 
  FiSearch, 
  FiX, 
  FiChevronLeft, 
  FiChevronRight, 
  FiInfo, 
  FiImage,
  FiFilter,
  FiDollarSign,
  FiPackage,
  FiUsers,
  FiTrendingUp
} from "react-icons/fi";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const GestionProduits = () => {
  const [produits, setProduits] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [selectedProduit, setSelectedProduit] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [genreFilter, setGenreFilter] = useState("");
  const [sousCategorieFilter, setSousCategorieFilter] = useState("");
  const [sortField, setSortField] = useState("dateAjout");
  const [sortOrder, setSortOrder] = useState("desc");

  const [formData, setFormData] = useState({
    nomProduit: "",
    description: "",
    prix: 0,
    stock: 0,
    image: "",
    genre: "",
    sousCategorie: "",
    couleurs: [],
    pointures: [],
    categoryId: ""
  });

  const [couleurInput, setCouleurInput] = useState("");
  const [pointureInput, setPointureInput] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [formErrors, setFormErrors] = useState({});

  // Utilisation de useCallback pour mémoriser les fonctions
  const fetchProduits = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (genreFilter) params.append('genre', genreFilter);
      if (sousCategorieFilter) params.append('sousCategorie', sousCategorieFilter);
      
      const res = await api.get(`/products?${params.toString()}`);
      // Trier localement pour l'instant (le backend ne supporte pas encore le tri)
      const sortedProduits = [...res.data].sort((a, b) => {
        if (sortField === "prix") {
          return sortOrder === "asc" ? a.prix - b.prix : b.prix - a.prix;
        } else if (sortField === "stock") {
          return sortOrder === "asc" ? a.stock - b.stock : b.stock - a.stock;
        } else {
          return sortOrder === "asc" 
            ? new Date(a.dateAjout) - new Date(b.dateAjout)
            : new Date(b.dateAjout) - new Date(a.dateAjout);
        }
      });
      setProduits(sortedProduits);
    } catch (err) {
      console.error(err);
      setError("Erreur lors du chargement des produits");
      toast.error("Erreur lors du chargement des produits");
    } finally {
      setLoading(false);
    }
  }, [genreFilter, sousCategorieFilter, sortField, sortOrder]);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await api.get("/categories");
      setCategories(Array.isArray(res.data) ? res.data : res.data.categories || []);
    } catch (err) {
      console.error(err);
      setCategories([]);
      setError("Erreur lors du chargement des catégories");
      toast.error("Erreur lors du chargement des catégories");
    }
  }, []);

  useEffect(() => {
    fetchProduits();
    fetchCategories();
  }, [fetchProduits, fetchCategories]);

  // Validation du formulaire
  const validateForm = () => {
    const errors = {};
    
    if (!formData.nomProduit.trim()) errors.nomProduit = "Le nom du produit est requis";
    if (!formData.description.trim()) errors.description = "La description est requise";
    if (formData.prix <= 0) errors.prix = "Le prix doit être supérieur à 0";
    if (formData.stock < 0) errors.stock = "Le stock ne peut pas être négatif";
    if (!formData.image.trim()) errors.image = "L'image est requise";
    if (!formData.genre) errors.genre = "Le genre est requis";
    if (!formData.sousCategorie.trim()) errors.sousCategorie = "La sous-catégorie est requise";
    if (!formData.categoryId) errors.categoryId = "La catégorie est requise";
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    
    if (type === "number") {
      setFormData({ ...formData, [name]: parseFloat(value) || 0 });
    } else if (name === "image") {
      // Gestion simple d'URL d'image pour l'instant
      setFormData({ ...formData, [name]: value });
    } else {
      setFormData({ ...formData, [name]: value });
    }
    
    // Effacer l'erreur du champ quand l'utilisateur commence à taper
    if (formErrors[name]) {
      setFormErrors({ ...formErrors, [name]: "" });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error("Veuillez corriger les erreurs dans le formulaire");
      return;
    }
    
    setError(null);
    try {
      const productData = {
        ...formData,
        couleurs: formData.couleurs,
        pointures: formData.pointures
      };

      if (editingId) {
        await api.put(`/products/${editingId}`, productData);
        toast.success("Produit mis à jour avec succès");
      } else {
        await api.post("/products", productData);
        toast.success("Produit ajouté avec succès");
      }

      resetForm();
      fetchProduits();
    } catch (err) {
      console.error(err);
      const errorMsg = err.response?.data?.message || "Une erreur est survenue";
      setError(errorMsg);
      toast.error(errorMsg);
    }
  };

  const handleEdit = (produit) => {
    setEditingId(produit._id);
    setFormData({
      nomProduit: produit.nomProduit,
      description: produit.description,
      prix: produit.prix,
      stock: produit.stock,
      image: produit.image,
      genre: produit.genre,
      sousCategorie: produit.sousCategorie,
      couleurs: produit.couleurs || [],
      pointures: produit.pointures || [],
      categoryId: produit.categoryId._id || produit.categoryId
    });
    setShowForm(true);
    setImagePreview(produit.image);
  };

  const handleDeleteClick = (id) => {
    setDeleteId(id);
    setShowDeleteConfirm(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      await api.delete(`/products/${deleteId}`);
      toast.success("Produit supprimé avec succès");
      fetchProduits();
    } catch (err) {
      console.error(err);
      setError("Erreur lors de la suppression du produit");
      toast.error("Erreur lors de la suppression du produit");
    } finally {
      setShowDeleteConfirm(false);
      setDeleteId(null);
    }
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const resetForm = () => {
    setFormData({ 
      nomProduit: "",
      description: "",
      prix: 0,
      stock: 0,
      image: "",
      genre: "",
      sousCategorie: "",
      couleurs: [],
      pointures: [],
      categoryId: ""
    });
    setCouleurInput("");
    setPointureInput("");
    setEditingId(null);
    setShowForm(false);
    setFormErrors({});
    setImagePreview(null);
  };

  const showDetails = (produit) => {
    setSelectedProduit(produit);
  };

  // Gestion des couleurs
  const addCouleur = () => {
    if (couleurInput.trim() && !formData.couleurs.includes(couleurInput.trim())) {
      setFormData({
        ...formData,
        couleurs: [...formData.couleurs, couleurInput.trim()]
      });
      setCouleurInput("");
    }
  };

  const removeCouleur = (couleur) => {
    setFormData({
      ...formData,
      couleurs: formData.couleurs.filter(c => c !== couleur)
    });
  };

  // Gestion des pointures
  const addPointure = () => {
    const pointure = parseFloat(pointureInput);
    if (!isNaN(pointure) && !formData.pointures.includes(pointure)) {
      setFormData({
        ...formData,
        pointures: [...formData.pointures, pointure]
      });
      setPointureInput("");
    }
  };

  const removePointure = (pointure) => {
    setFormData({
      ...formData,
      pointures: formData.pointures.filter(p => p !== pointure)
    });
  };

  // Statistiques
  const stats = useMemo(() => {
    return {
      total: produits.length,
      enStock: produits.filter(p => p.stock > 0).length,
      rupture: produits.filter(p => p.stock === 0).length,
      valeurStock: produits.reduce((sum, p) => sum + (p.prix * p.stock), 0),
      categories: new Set(produits.map(p => p.genre)).size
    };
  }, [produits]);

  // Options pour les filtres
  const genres = useMemo(() => 
    Array.from(new Set(produits.map(p => p.genre))).filter(Boolean),
    [produits]
  );

  const sousCategories = useMemo(() => 
    Array.from(new Set(produits.map(p => p.sousCategorie))).filter(Boolean),
    [produits]
  );

  // Formatage du prix
  const formatPrix = (prix) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(prix);
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <ToastContainer position="top-right" autoClose={3000} />
      
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Gestion des Produits</h1>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-blue-500">
          <div className="flex items-center">
            <FiPackage className="text-blue-500 mr-3" size={24} />
            <div>
              <h3 className="text-sm font-medium text-gray-500">Total produits</h3>
              <p className="text-2xl font-bold">{stats.total}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-green-500">
          <div className="flex items-center">
            <FiTrendingUp className="text-green-500 mr-3" size={24} />
            <div>
              <h3 className="text-sm font-medium text-gray-500">En stock</h3>
              <p className="text-2xl font-bold">{stats.enStock}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-red-500">
          <div className="flex items-center">
            <FiUsers className="text-red-500 mr-3" size={24} />
            <div>
              <h3 className="text-sm font-medium text-gray-500">Rupture</h3>
              <p className="text-2xl font-bold">{stats.rupture}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-yellow-500">
          <div className="flex items-center">
            <FiDollarSign className="text-yellow-500 mr-3" size={24} />
            <div>
              <h3 className="text-sm font-medium text-gray-500">Valeur stock</h3>
              <p className="text-2xl font-bold">{formatPrix(stats.valeurStock)}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-purple-500">
          <div className="flex items-center">
            <FiFilter className="text-purple-500 mr-3" size={24} />
            <div>
              <h3 className="text-sm font-medium text-gray-500">Genres</h3>
              <p className="text-2xl font-bold">{stats.categories}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filtres et recherche */}
      <div className="bg-white p-4 rounded-lg shadow-sm mb-6">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
          {/* Barre de recherche */}
          <div className="relative flex-grow">
            <FiSearch className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher un produit..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border border-gray-300 p-2 pl-10 w-full rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Filtres */}
          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            <select
              value={genreFilter}
              onChange={(e) => setGenreFilter(e.target.value)}
              className="border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Tous les genres</option>
              {genres.map(genre => (
                <option key={genre} value={genre}>{genre}</option>
              ))}
            </select>

            <select
              value={sousCategorieFilter}
              onChange={(e) => setSousCategorieFilter(e.target.value)}
              className="border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Toutes les sous-catégories</option>
              {sousCategories.map(sc => (
                <option key={sc} value={sc}>{sc}</option>
              ))}
            </select>

            <select
              value={`${sortField}-${sortOrder}`}
              onChange={(e) => {
                const [field, order] = e.target.value.split('-');
                setSortField(field);
                setSortOrder(order);
              }}
              className="border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="dateAjout-desc">Plus récents</option>
              <option value="dateAjout-asc">Plus anciens</option>
              <option value="prix-desc">Prix décroissant</option>
              <option value="prix-asc">Prix croissant</option>
              <option value="stock-desc">Stock décroissant</option>
              <option value="stock-asc">Stock croissant</option>
            </select>

            <button 
              onClick={() => setShowForm(!showForm)} 
              className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2 rounded-lg hover:from-blue-700 hover:to-indigo-700 flex items-center gap-2 justify-center whitespace-nowrap"
            >
              <FiPlus /> {showForm ? "Masquer" : "Nouveau produit"}
            </button>
          </div>
        </div>
      </div>

      {/* Formulaire */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md mb-6 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold">{editingId ? "Modifier le produit" : "Ajouter un nouveau produit"}</h2>
            <button type="button" onClick={resetForm} className="text-gray-500 hover:text-gray-700">
              <FiX size={20} />
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Colonne gauche */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nom du produit *</label>
                <input 
                  type="text" 
                  name="nomProduit" 
                  value={formData.nomProduit} 
                  onChange={handleChange} 
                  placeholder="Nom du produit" 
                  className={`border ${formErrors.nomProduit ? 'border-red-500' : 'border-gray-300'} p-2 w-full rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent`} 
                />
                {formErrors.nomProduit && <p className="mt-1 text-sm text-red-600">{formErrors.nomProduit}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
                <textarea 
                  name="description" 
                  value={formData.description} 
                  onChange={handleChange} 
                  placeholder="Description du produit" 
                  rows="3"
                  className={`border ${formErrors.description ? 'border-red-500' : 'border-gray-300'} p-2 w-full rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent`} 
                />
                {formErrors.description && <p className="mt-1 text-sm text-red-600">{formErrors.description}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Prix *</label>
                <input 
                  type="number" 
                  name="prix" 
                  value={formData.prix} 
                  onChange={handleChange} 
                  placeholder="Prix" 
                  step="0.01"
                  min="0"
                  className={`border ${formErrors.prix ? 'border-red-500' : 'border-gray-300'} p-2 w-full rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent`} 
                />
                {formErrors.prix && <p className="mt-1 text-sm text-red-600">{formErrors.prix}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Stock *</label>
                <input 
                  type="number" 
                  name="stock" 
                  value={formData.stock} 
                  onChange={handleChange} 
                  placeholder="Quantité en stock" 
                  min="0"
                  className={`border ${formErrors.stock ? 'border-red-500' : 'border-gray-300'} p-2 w-full rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent`} 
                />
                {formErrors.stock && <p className="mt-1 text-sm text-red-600">{formErrors.stock}</p>}
              </div>
            </div>

            {/* Colonne droite */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">URL de l'image *</label>
                <input 
                  type="text" 
                  name="image" 
                  value={formData.image} 
                  onChange={handleChange} 
                  placeholder="https://exemple.com/image.jpg" 
                  className={`border ${formErrors.image ? 'border-red-500' : 'border-gray-300'} p-2 w-full rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent`} 
                />
                {formErrors.image && <p className="mt-1 text-sm text-red-600">{formErrors.image}</p>}
                {formData.image && (
                  <div className="mt-2">
                    <img 
                      src={formData.image} 
                      alt="Aperçu" 
                      className="w-24 h-24 object-cover rounded border"
                      onError={(e) => {
                        e.target.src = "https://via.placeholder.com/150?text=Image+non+disponible";
                      }}
                    />
                  </div>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Genre *</label>
                <select 
                  name="genre" 
                  value={formData.genre} 
                  onChange={handleChange} 
                  className={`border ${formErrors.genre ? 'border-red-500' : 'border-gray-300'} p-2 w-full rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                >
                  <option value="">-- Choisir un genre --</option>
                  <option value="femme">Femme</option>
                  <option value="homme">Homme</option>
                  <option value="enfant">Enfant</option>
                  <option value="unisex">Unisexe</option>
                </select>
                {formErrors.genre && <p className="mt-1 text-sm text-red-600">{formErrors.genre}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sous-catégorie *</label>
                <input 
                  type="text" 
                  name="sousCategorie" 
                  value={formData.sousCategorie} 
                  onChange={handleChange} 
                  placeholder="Ex: Sneakers, Escarpins, Sandales..." 
                  className={`border ${formErrors.sousCategorie ? 'border-red-500' : 'border-gray-300'} p-2 w-full rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent`} 
                />
                {formErrors.sousCategorie && <p className="mt-1 text-sm text-red-600">{formErrors.sousCategorie}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Catégorie *</label>
                <select 
                  name="categoryId" 
                  value={formData.categoryId} 
                  onChange={handleChange} 
                  className={`border ${formErrors.categoryId ? 'border-red-500' : 'border-gray-300'} p-2 w-full rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                >
                  <option value="">-- Choisir une catégorie --</option>
                  {categories.map(cat => <option key={cat._id} value={cat._id}>{cat.nom}</option>)}
                </select>
                {formErrors.categoryId && <p className="mt-1 text-sm text-red-600">{formErrors.categoryId}</p>}
              </div>
            </div>

            {/* Couleurs */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Couleurs disponibles</label>
              <div className="flex gap-2 mb-2">
                <input 
                  type="text" 
                  value={couleurInput} 
                  onChange={(e) => setCouleurInput(e.target.value)}
                  placeholder="Ajouter une couleur"
                  className="border border-gray-300 p-2 flex-grow rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addCouleur())}
                />
                <button 
                  type="button" 
                  onClick={addCouleur}
                  className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
                >
                  Ajouter
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.couleurs.map((couleur, index) => (
                  <span 
                    key={index} 
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-sm"
                  >
                    {couleur}
                    <button 
                      type="button" 
                      onClick={() => removeCouleur(couleur)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <FiX size={14} />
                    </button>
                  </span>
                ))}
                {formData.couleurs.length === 0 && (
                  <span className="text-gray-500 text-sm">Aucune couleur définie</span>
                )}
              </div>
            </div>

            {/* Pointures */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Pointures disponibles</label>
              <div className="flex gap-2 mb-2">
                <input 
                  type="number" 
                  value={pointureInput} 
                  onChange={(e) => setPointureInput(e.target.value)}
                  placeholder="Ajouter une pointure"
                  step="0.5"
                  className="border border-gray-300 p-2 flex-grow rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addPointure())}
                />
                <button 
                  type="button" 
                  onClick={addPointure}
                  className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
                >
                  Ajouter
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.pointures.map((pointure, index) => (
                  <span 
                    key={index} 
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-green-100 text-green-800 text-sm"
                  >
                    {pointure}
                    <button 
                      type="button" 
                      onClick={() => removePointure(pointure)}
                      className="text-green-600 hover:text-green-800"
                    >
                      <FiX size={14} />
                    </button>
                  </span>
                ))}
                {formData.pointures.length === 0 && (
                  <span className="text-gray-500 text-sm">Aucune pointure définie</span>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex gap-2 pt-2">
            <button 
              type="submit" 
              className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2 rounded-lg hover:from-blue-700 hover:to-indigo-700 flex items-center gap-2"
            >
              {editingId ? "Mettre à jour" : "Ajouter le produit"}
            </button>
            <button 
              type="button" 
              onClick={resetForm}
              className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600"
            >
              Annuler
            </button>
          </div>
        </form>
      )}

      {/* Tableau des produits */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
            <p className="mt-2">Chargement des produits...</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Image</th>
                    <th 
                      className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                      onClick={() => handleSort("nomProduit")}
                    >
                      Produit {sortField === "nomProduit" && (sortOrder === "asc" ? "↑" : "↓")}
                    </th>
                    <th 
                      className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                      onClick={() => handleSort("prix")}
                    >
                      Prix {sortField === "prix" && (sortOrder === "asc" ? "↑" : "↓")}
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Genre</th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sous-catégorie</th>
                    <th 
                      className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                      onClick={() => handleSort("stock")}
                    >
                      Stock {sortField === "stock" && (sortOrder === "asc" ? "↑" : "↓")}
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {produits.filter(p => 
                    p.nomProduit.toLowerCase().includes(search.toLowerCase()) ||
                    p.description.toLowerCase().includes(search.toLowerCase())
                  ).map((produit) => (
                    <tr key={produit._id} className="hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <img 
                          src={produit.image} 
                          alt={produit.nomProduit} 
                          className="w-12 h-12 object-cover rounded"
                          onError={(e) => {
                            e.target.src = "https://via.placeholder.com/150?text=Image+manquante";
                          }}
                        />
                      </td>
                      <td className="py-3 px-4 font-medium">
                        <button 
                          onClick={() => showDetails(produit)}
                          className="text-blue-600 hover:text-blue-800 hover:underline text-left"
                        >
                          {produit.nomProduit}
                        </button>
                        <div className="text-xs text-gray-500 truncate max-w-xs">
                          {produit.description.substring(0, 50)}...
                        </div>
                      </td>
                      <td className="py-3 px-4 font-semibold text-green-600">
                        {formatPrix(produit.prix)}
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full capitalize">
                          {produit.genre}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {produit.sousCategorie}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${produit.stock > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                          {produit.stock} unités
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <button 
                            onClick={() => handleEdit(produit)} 
                            className="text-blue-600 hover:text-blue-800 p-1 rounded hover:bg-blue-50"
                            aria-label="Modifier"
                            title="Modifier"
                          >
                            <FiEdit size={18} />
                          </button>
                          <button 
                            onClick={() => handleDeleteClick(produit._id)} 
                            className="text-red-600 hover:text-red-800 p-1 rounded hover:bg-red-50"
                            aria-label="Supprimer"
                            title="Supprimer"
                          >
                            <FiTrash2 size={18} />
                          </button>
                          <button 
                            onClick={() => showDetails(produit)} 
                            className="text-gray-600 hover:text-gray-800 p-1 rounded hover:bg-gray-50"
                            aria-label="Détails"
                            title="Détails"
                          >
                            <FiInfo size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {produits.length === 0 && (
                    <tr>
                      <td colSpan="7" className="py-6 px-4 text-center text-gray-500">
                        {search ? "Aucun produit ne correspond à votre recherche" : "Aucun produit enregistré"}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Modal de confirmation de suppression */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-medium mb-4">Confirmer la suppression</h3>
            <p className="text-gray-600 mb-6">Êtes-vous sûr de vouloir supprimer ce produit ? Cette action est irréversible.</p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                Annuler
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de détails */}
      {selectedProduit && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">Détails du produit</h3>
              <button onClick={() => setSelectedProduit(null)} className="text-gray-500 hover:text-gray-700">
                <FiX size={24} />
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Colonne gauche - Image et infos principales */}
              <div>
                <div className="mb-4">
                  <img 
                    src={selectedProduit.image} 
                    alt={selectedProduit.nomProduit} 
                    className="w-full h-64 object-cover rounded-lg shadow-md"
                    onError={(e) => {
                      e.target.src = "https://via.placeholder.com/400?text=Image+non+disponible";
                    }}
                  />
                </div>
                
                <div className="space-y-3">
                  <div>
                    <h4 className="text-lg font-semibold">{selectedProduit.nomProduit}</h4>
                    <p className="text-gray-600">{selectedProduit.description}</p>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-gray-600">Prix:</span>
                      <span className="ml-2 font-semibold text-xl text-green-600">
                        {formatPrix(selectedProduit.prix)}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600">Stock:</span>
                      <span className={`ml-2 font-semibold ${selectedProduit.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {selectedProduit.stock} unités
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Colonne droite - Détails */}
              <div className="space-y-4">
                <div>
                  <h5 className="font-medium text-gray-700 mb-2">Informations</h5>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Genre:</span>
                      <span className="font-medium capitalize">{selectedProduit.genre}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Sous-catégorie:</span>
                      <span className="font-medium">{selectedProduit.sousCategorie}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Catégorie:</span>
                      <span className="font-medium">
                        {selectedProduit.categoryId?.nom || "Non spécifiée"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Date d'ajout:</span>
                      <span className="font-medium">
                        {new Date(selectedProduit.dateAjout).toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Couleurs */}
                <div>
                  <h5 className="font-medium text-gray-700 mb-2">Couleurs disponibles</h5>
                  <div className="flex flex-wrap gap-2">
                    {selectedProduit.couleurs && selectedProduit.couleurs.length > 0 ? (
                      selectedProduit.couleurs.map((couleur, index) => (
                        <span 
                          key={index} 
                          className="px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-sm"
                        >
                          {couleur}
                        </span>
                      ))
                    ) : (
                      <span className="text-gray-500 text-sm">Aucune couleur définie</span>
                    )}
                  </div>
                </div>

                {/* Pointures */}
                <div>
                  <h5 className="font-medium text-gray-700 mb-2">Pointures disponibles</h5>
                  <div className="flex flex-wrap gap-2">
                    {selectedProduit.pointures && selectedProduit.pointures.length > 0 ? (
                      selectedProduit.pointures.map((pointure, index) => (
                        <span 
                          key={index} 
                          className="px-3 py-1 rounded-full bg-green-100 text-green-800 text-sm"
                        >
                          {pointure}
                        </span>
                      ))
                    ) : (
                      <span className="text-gray-500 text-sm">Aucune pointure définie</span>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-4 border-t">
                  <button
                    onClick={() => {
                      setSelectedProduit(null);
                      handleEdit(selectedProduit);
                    }}
                    className="w-full px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-md hover:from-blue-700 hover:to-indigo-700"
                  >
                    Modifier ce produit
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GestionProduits;