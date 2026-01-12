import React, { useState, useEffect, useCallback, useMemo } from "react";
import { api } from "../api/axios";
import { 
  FiEye, 
  FiSearch, 
  FiFilter, 
  FiTruck, 
  FiPackage, 
  FiUser, 
  FiMapPin, 
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiXCircle,
  FiPlus,
  FiEdit2,
  FiRefreshCw,
  FiNavigation,
  FiDollarSign,
  FiInfo,
  FiExternalLink
} from "react-icons/fi";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { format, differenceInDays, isAfter } from 'date-fns';
import { fr } from 'date-fns/locale';

const GestionLivraisons = () => {
  const [livraisons, setLivraisons] = useState([]);
  const [commandesDisponibles, setCommandesDisponibles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingCommandes, setLoadingCommandes] = useState(false);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [statutFilter, setStatutFilter] = useState("");
  const [livreurFilter, setLivreurFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [selectedLivraison, setSelectedLivraison] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showStatutModal, setShowStatutModal] = useState(false);
  const [newStatut, setNewStatut] = useState("");
  const [currentUserRole, setCurrentUserRole] = useState("admin"); // À récupérer depuis le token
  const [formData, setFormData] = useState({
    orderId: "",
    livreur: "",
    dateLivraisonEstimee: ""
  });

  const [stats, setStats] = useState({
    total: 0,
    enPreparation: 0,
    enRoute: 0,
    livrees: 0,
    annulees: 0,
    retards: 0
  });

  // Options de statut
  const statutOptions = [
    { value: "en préparation", label: "En préparation", color: "bg-yellow-100 text-yellow-800", icon: <FiPackage className="mr-2" /> },
    { value: "en route", label: "En route", color: "bg-blue-100 text-blue-800", icon: <FiTruck className="mr-2" /> },
    { value: "livré", label: "Livré", color: "bg-green-100 text-green-800", icon: <FiCheckCircle className="mr-2" /> },
    { value: "annulé", label: "Annulé", color: "bg-red-100 text-red-800", icon: <FiXCircle className="mr-2" /> }
  ];

  // Livreurs disponibles
  const livreurs = [
    "Mohamed Ali",
    "Sami Ben Ahmed",
    "Fatma Chouchen",
    "Karim Bouazizi",
    "Nadia Trabelsi",
    "Hichem Mansouri"
  ];

  // Fetch livraisons
  const fetchLivraisons = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("token");
      const endpoint = currentUserRole === "admin" ? "/delivery" : "/delivery/mes-livraisons";
      
      const res = await api.get(endpoint, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setLivraisons(res.data);
      calculateStats(res.data);
    } catch (err) {
      console.error(err);
      setError("Erreur lors du chargement des livraisons");
      toast.error("Erreur lors du chargement des livraisons");
    } finally {
      setLoading(false);
    }
  }, [currentUserRole]);

  // Fetch commandes disponibles pour livraison
  const fetchCommandesDisponibles = useCallback(async () => {
    if (currentUserRole !== "admin" && currentUserRole !== "vendeur") return;
    
    setLoadingCommandes(true);
    try {
      const token = localStorage.getItem("token");
      const res = await api.get("/orders", {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Filtrer les commandes qui n'ont pas encore de livraison
      const commandesAvecLivraison = livraisons.map(l => l.order?._id);
      const commandesDispo = res.data.filter(order => 
        order.status === "confirmée" && !commandesAvecLivraison.includes(order._id)
      );
      
      setCommandesDisponibles(commandesDispo);
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors du chargement des commandes");
    } finally {
      setLoadingCommandes(false);
    }
  }, [currentUserRole, livraisons]);

  useEffect(() => {
    fetchLivraisons();
  }, [fetchLivraisons]);

  useEffect(() => {
    if (currentUserRole === "admin" || currentUserRole === "vendeur") {
      fetchCommandesDisponibles();
    }
  }, [currentUserRole, fetchCommandesDisponibles]);

  const calculateStats = (data) => {
    const total = data.length;
    const enPreparation = data.filter(l => l.status === "en préparation").length;
    const enRoute = data.filter(l => l.status === "en route").length;
    const livrees = data.filter(l => l.status === "livré").length;
    const annulees = data.filter(l => l.status === "annulé").length;
    
    // Calcul des retards (date de livraison estimée dépassée)
    const retards = data.filter(l => {
      if (!l.dateLivraisonEstimee || l.status === "livré" || l.status === "annulé") return false;
      return isAfter(new Date(), new Date(l.dateLivraisonEstimee));
    }).length;

    setStats({
      total,
      enPreparation,
      enRoute,
      livrees,
      annulees,
      retards
    });
  };

  // Filtrage des livraisons
  const filteredLivraisons = useMemo(() => {
    return livraisons.filter(livraison => {
      const matchesSearch = 
        search === "" ||
        livraison.order?._id?.toLowerCase().includes(search.toLowerCase()) ||
        livraison.livreur.toLowerCase().includes(search.toLowerCase()) ||
        livraison.adresseLivraison.toLowerCase().includes(search.toLowerCase()) ||
        livraison.order?.user?.nom?.toLowerCase().includes(search.toLowerCase());

      const matchesStatut = !statutFilter || livraison.status === statutFilter;
      const matchesLivreur = !livreurFilter || livraison.livreur === livreurFilter;
      
      const matchesDate = !dateFilter || 
        format(new Date(livraison.createdAt), 'yyyy-MM-dd') === dateFilter;

      return matchesSearch && matchesStatut && matchesLivreur && matchesDate;
    });
  }, [livraisons, search, statutFilter, livreurFilter, dateFilter]);

  // Créer une nouvelle livraison
  const handleCreateLivraison = async () => {
    if (!formData.orderId) {
      toast.error("Veuillez sélectionner une commande");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      await api.post("/delivery", formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      toast.success("Livraison créée avec succès");
      setShowCreateModal(false);
      setFormData({ orderId: "", livreur: "", dateLivraisonEstimee: "" });
      fetchLivraisons();
      fetchCommandesDisponibles();
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur lors de la création");
    }
  };

  // Mettre à jour le statut d'une livraison
  const handleUpdateStatut = async () => {
    if (!selectedLivraison || !newStatut) return;
    
    try {
      const token = localStorage.getItem("token");
      await api.put(`/delivery/${selectedLivraison._id}/statut`, {
        status: newStatut
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      toast.success("Statut mis à jour avec succès");
      setShowStatutModal(false);
      fetchLivraisons();
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur lors de la mise à jour");
    }
  };

  // Ouvrir modal de création
  const openCreateModal = () => {
    setShowCreateModal(true);
  };

  // Ouvrir modal de mise à jour de statut
  const openStatutModal = (livraison) => {
    setSelectedLivraison(livraison);
    setNewStatut(livraison.status);
    setShowStatutModal(true);
  };

  // Afficher les détails d'une livraison
  const showDetails = (livraison) => {
    setSelectedLivraison(livraison);
  };

  // Vérifier si une livraison est en retard
  const isEnRetard = (livraison) => {
    if (!livraison.dateLivraisonEstimee || 
        livraison.status === "livré" || 
        livraison.status === "annulé") {
      return false;
    }
    return isAfter(new Date(), new Date(livraison.dateLivraisonEstimee));
  };

  // Formater la date
  const formatDate = (dateString) => {
    if (!dateString) return "Non définie";
    return format(new Date(dateString), 'dd MMM yyyy HH:mm', { locale: fr });
  };

  // Formater la date relative
  const formatRelativeDate = (dateString) => {
    if (!dateString) return "";
    const diffDays = differenceInDays(new Date(dateString), new Date());
    if (diffDays === 0) return "Aujourd'hui";
    if (diffDays === 1) return "Demain";
    if (diffDays === -1) return "Hier";
    if (diffDays > 0) return `Dans ${diffDays} jours`;
    if (diffDays < 0) return `Il y a ${Math.abs(diffDays)} jours`;
    return formatDate(dateString);
  };

  // Formater le montant
  const formatMontant = (montant) => {
    if (!montant) return "N/A";
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(montant);
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <ToastContainer position="top-right" autoClose={3000} />
      
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Gestion des Livraisons</h1>
            <p className="text-gray-600 mt-2">
              {currentUserRole === "admin" 
                ? "Suivez et gérez toutes les livraisons" 
                : "Suivez l'état de vos livraisons"}
            </p>
          </div>
          
          {(currentUserRole === "admin" || currentUserRole === "vendeur") && (
            <button 
              onClick={openCreateModal}
              className="mt-4 md:mt-0 flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700"
            >
              <FiPlus /> Nouvelle livraison
            </button>
          )}
        </div>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3 mb-6">
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-blue-500">
          <div className="flex flex-col">
            <h3 className="text-sm font-medium text-gray-500">Total</h3>
            <p className="text-2xl font-bold">{stats.total}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-yellow-500">
          <div className="flex flex-col">
            <h3 className="text-sm font-medium text-gray-500">En préparation</h3>
            <p className="text-2xl font-bold">{stats.enPreparation}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-blue-500">
          <div className="flex flex-col">
            <h3 className="text-sm font-medium text-gray-500">En route</h3>
            <p className="text-2xl font-bold">{stats.enRoute}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-green-500">
          <div className="flex flex-col">
            <h3 className="text-sm font-medium text-gray-500">Livrées</h3>
            <p className="text-2xl font-bold">{stats.livrees}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-red-500">
          <div className="flex flex-col">
            <h3 className="text-sm font-medium text-gray-500">Annulées</h3>
            <p className="text-2xl font-bold">{stats.annulees}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-orange-500">
          <div className="flex flex-col">
            <h3 className="text-sm font-medium text-gray-500">En retard</h3>
            <p className="text-2xl font-bold">{stats.retards}</p>
          </div>
        </div>
      </div>

      {/* Filtres et recherche */}
      <div className="bg-white p-4 rounded-lg shadow-sm mb-6">
        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center">
          {/* Barre de recherche */}
          <div className="relative flex-grow">
            <FiSearch className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher par ID commande, livreur ou adresse..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border border-gray-300 p-2 pl-10 w-full rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Filtres */}
          <div className="flex flex-wrap gap-2 w-full lg:w-auto">
            <select
              value={statutFilter}
              onChange={(e) => setStatutFilter(e.target.value)}
              className="border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Tous les statuts</option>
              {statutOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <select
              value={livreurFilter}
              onChange={(e) => setLivreurFilter(e.target.value)}
              className="border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Tous les livreurs</option>
              {livreurs.map(livreur => (
                <option key={livreur} value={livreur}>{livreur}</option>
              ))}
            </select>

            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />

            <button 
              onClick={() => {
                setSearch("");
                setStatutFilter("");
                setLivreurFilter("");
                setDateFilter("");
              }}
              className="flex items-center gap-2 px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              <FiRefreshCw /> Réinitialiser
            </button>
          </div>
        </div>
      </div>

      {/* Tableau des livraisons */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden mb-8">
        {loading ? (
          <div className="p-8 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
            <p className="mt-2">Chargement des livraisons...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center text-red-600">
            {error}
          </div>
        ) : filteredLivraisons.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <FiTruck className="mx-auto text-gray-400 mb-4" size={48} />
            <p className="text-lg mb-2">Aucune livraison trouvée</p>
            <p className="text-sm text-gray-600">
              {search || statutFilter || livreurFilter || dateFilter
                ? "Essayez de modifier vos critères de recherche"
                : currentUserRole === "admin"
                  ? "Commencez par créer une nouvelle livraison"
                  : "Aucune livraison n'est associée à votre compte"}
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Commande
                    </th>
                    {currentUserRole === "admin" && (
                      <>
                        <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Client
                        </th>
                        <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Montant
                        </th>
                      </>
                    )}
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Livreur
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Statut
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Livraison estimée
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredLivraisons.map((livraison) => {
                    const enRetard = isEnRetard(livraison);
                    
                    return (
                      <tr key={livraison._id} className="hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <div className="font-medium text-gray-900">
                            #{livraison.order?._id?.substring(0, 8).toUpperCase()}
                          </div>
                          <div className="text-xs text-gray-500">
                            {formatDate(livraison.createdAt)}
                          </div>
                        </td>
                        
                        {currentUserRole === "admin" && (
                          <>
                            <td className="py-3 px-4">
                              <div className="flex items-center">
                                <FiUser className="text-gray-400 mr-2" />
                                <div>
                                  <div className="font-medium">{livraison.order?.user?.nom || "Client"}</div>
                                  <div className="text-xs text-gray-500">{livraison.order?.user?.email}</div>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-semibold text-green-600">
                                {formatMontant(livraison.order?.total)}
                              </div>
                            </td>
                          </>
                        )}
                        
                        <td className="py-3 px-4">
                          <div className="flex items-center">
                            <FiTruck className="text-gray-400 mr-2" />
                            <span className={livraison.livreur === "Non assigné" ? "text-gray-500" : "font-medium"}>
                              {livraison.livreur}
                            </span>
                          </div>
                        </td>
                        
                        <td className="py-3 px-4">
                          <div className="relative">
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${statutOptions.find(s => s.value === livraison.status)?.color}`}>
                              {statutOptions.find(s => s.value === livraison.status)?.icon}
                              {livraison.status}
                            </span>
                            {enRetard && (
                              <div className="absolute -top-2 -right-2">
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                  Retard
                                </span>
                              </div>
                            )}
                          </div>
                        </td>
                        
                        <td className="py-3 px-4">
                          <div className="flex items-center">
                            <FiCalendar className="text-gray-400 mr-2" />
                            <div>
                              <div className="text-sm">{formatDate(livraison.dateLivraisonEstimee)}</div>
                              <div className={`text-xs ${enRetard ? 'text-red-600' : 'text-gray-500'}`}>
                                {enRetard ? 'En retard' : formatRelativeDate(livraison.dateLivraisonEstimee)}
                              </div>
                            </div>
                          </div>
                        </td>
                        
                        <td className="py-3 px-4">
                          <div className="flex gap-2">
                            <button 
                              onClick={() => showDetails(livraison)} 
                              className="flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 text-sm"
                            >
                              <FiEye size={14} /> Détails
                            </button>
                            
                            {(currentUserRole === "admin" || currentUserRole === "vendeur") && livraison.status !== "livré" && livraison.status !== "annulé" && (
                              <button 
                                onClick={() => openStatutModal(livraison)} 
                                className="flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-700 rounded hover:bg-purple-200 text-sm"
                              >
                                <FiEdit2 size={14} /> Statut
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            
            {/* Résumé */}
            <div className="px-4 py-3 bg-gray-50 border-t border-gray-200">
              <div className="flex justify-between items-center">
                <div className="text-sm text-gray-700">
                  Affichage de <span className="font-medium">{filteredLivraisons.length}</span> livraisons
                </div>
                {stats.retards > 0 && (
                  <div className="text-sm font-semibold text-red-600">
                    ⚠️ {stats.retards} livraison(s) en retard
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Modal de création de livraison */}
      {showCreateModal && (currentUserRole === "admin" || currentUserRole === "vendeur") && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">Nouvelle livraison</h3>
              <button 
                onClick={() => {
                  setShowCreateModal(false);
                  setFormData({ orderId: "", livreur: "", dateLivraisonEstimee: "" });
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <FiXCircle size={24} />
              </button>
            </div>
            
            <div className="space-y-4">
              {/* Sélection de commande */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Commande *
                </label>
                {loadingCommandes ? (
                  <div className="text-center py-4">
                    <div className="inline-block animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-blue-500"></div>
                    <p className="mt-2 text-sm text-gray-500">Chargement des commandes...</p>
                  </div>
                ) : commandesDisponibles.length === 0 ? (
                  <div className="text-center py-4 text-gray-500">
                    <FiInfo className="mx-auto mb-2" />
                    <p>Aucune commande disponible pour livraison</p>
                    <p className="text-sm">Toutes les commandes ont déjà une livraison associée</p>
                  </div>
                ) : (
                  <select
                    value={formData.orderId}
                    onChange={(e) => setFormData({...formData, orderId: e.target.value})}
                    className="border border-gray-300 p-2 w-full rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">-- Sélectionner une commande --</option>
                    {commandesDisponibles.map(commande => (
                      <option key={commande._id} value={commande._id}>
                        #{commande._id.substring(0, 8)} - {formatMontant(commande.total)} - {commande.user?.nom || "Client"}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Livreur */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Livreur
                </label>
                <select
                  value={formData.livreur}
                  onChange={(e) => setFormData({...formData, livreur: e.target.value})}
                  className="border border-gray-300 p-2 w-full rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Non assigné</option>
                  {livreurs.map(livreur => (
                    <option key={livreur} value={livreur}>{livreur}</option>
                  ))}
                </select>
              </div>

              {/* Date de livraison estimée */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date de livraison estimée
                </label>
                <input
                  type="datetime-local"
                  value={formData.dateLivraisonEstimee}
                  onChange={(e) => setFormData({...formData, dateLivraisonEstimee: e.target.value})}
                  className="border border-gray-300 p-2 w-full rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  min={format(new Date(), "yyyy-MM-dd'T'HH:mm")}
                />
              </div>

              {/* Informations */}
              {formData.orderId && commandesDisponibles.find(c => c._id === formData.orderId) && (
                <div className="bg-blue-50 p-3 rounded-lg">
                  <h4 className="font-medium text-blue-800 mb-2">Informations de la commande</h4>
                  {(() => {
                    const commande = commandesDisponibles.find(c => c._id === formData.orderId);
                    return (
                      <div className="text-sm text-blue-700 space-y-1">
                        <div><strong>Client:</strong> {commande.user?.nom || "Non spécifié"}</div>
                        <div><strong>Total:</strong> {formatMontant(commande.total)}</div>
                        <div><strong>Adresse:</strong> {commande.adresseLivraison}</div>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
            
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setFormData({ orderId: "", livreur: "", dateLivraisonEstimee: "" });
                }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Annuler
              </button>
              <button
                onClick={handleCreateLivraison}
                disabled={!formData.orderId || loadingCommandes}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Créer la livraison
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de détails */}
      {selectedLivraison && !showStatutModal && !showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-xl font-bold">Détails de la livraison</h3>
                <p className="text-gray-600">#{selectedLivraison.order?._id?.substring(0, 8).toUpperCase()}</p>
              </div>
              <button 
                onClick={() => setSelectedLivraison(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                <FiXCircle size={24} />
              </button>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Colonne gauche - Informations principales */}
              <div className="space-y-4">
                {/* Statut */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-700 mb-2">Statut</h4>
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statutOptions.find(s => s.value === selectedLivraison.status)?.color}`}>
                    {statutOptions.find(s => s.value === selectedLivraison.status)?.icon}
                    {selectedLivraison.status}
                  </span>
                  {isEnRetard(selectedLivraison) && (
                    <div className="mt-2 text-red-600 text-sm">
                      ⚠️ Cette livraison est en retard
                    </div>
                  )}
                </div>

                {/* Livreur */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-700 mb-2">Livreur</h4>
                  <div className="flex items-center">
                    <FiUser className="text-gray-400 mr-2" />
                    <div>
                      <div className="font-medium">{selectedLivraison.livreur}</div>
                      {selectedLivraison.livreur === "Non assigné" && (
                        <div className="text-sm text-yellow-600">À assigner</div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Adresse */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-700 mb-2">Adresse de livraison</h4>
                  <div className="flex items-start">
                    <FiMapPin className="text-gray-400 mr-2 mt-1" />
                    <div className="text-sm text-gray-600">{selectedLivraison.adresseLivraison}</div>
                  </div>
                </div>
              </div>

              {/* Colonne droite - Dates et informations */}
              <div className="space-y-4">
                {/* Dates */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-700 mb-2">Dates</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Créée le:</span>
                      <span className="font-medium">{formatDate(selectedLivraison.createdAt)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Mise à jour:</span>
                      <span className="font-medium">{formatDate(selectedLivraison.updatedAt)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Livraison estimée:</span>
                      <span className={`font-medium ${isEnRetard(selectedLivraison) ? 'text-red-600' : ''}`}>
                        {formatDate(selectedLivraison.dateLivraisonEstimee)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Informations commande */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-700 mb-2">Informations commande</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">N° Commande:</span>
                      <span className="font-medium">#{selectedLivraison.order?._id?.substring(0, 8)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Statut commande:</span>
                      <span className="font-medium">{selectedLivraison.order?.status}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total:</span>
                      <span className="font-semibold text-green-600">
                        {formatMontant(selectedLivraison.order?.total)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Client (admin seulement) */}
                {currentUserRole === "admin" && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-medium text-gray-700 mb-2">Client</h4>
                    <div className="flex items-center">
                      <FiUser className="text-gray-400 mr-2" />
                      <div>
                        <div className="font-medium">{selectedLivraison.order?.user?.nom || "Client"}</div>
                        <div className="text-sm text-gray-500">{selectedLivraison.order?.user?.email}</div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="space-y-2">
                  {(currentUserRole === "admin" || currentUserRole === "vendeur") && selectedLivraison.status !== "livré" && selectedLivraison.status !== "annulé" && (
                    <button
                      onClick={() => {
                        setSelectedLivraison(null);
                        openStatutModal(selectedLivraison);
                      }}
                      className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                    >
                      Modifier le statut
                    </button>
                  )}
                  
                  <button
                    onClick={() => setSelectedLivraison(null)}
                    className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    Fermer
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de mise à jour de statut */}
      {showStatutModal && selectedLivraison && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">Mettre à jour le statut</h3>
              <button 
                onClick={() => setShowStatutModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <FiXCircle size={24} />
              </button>
            </div>
            
            <div className="mb-6">
              <p className="text-gray-600 mb-4">
                Livraison pour la commande <strong>#{selectedLivraison.order?._id?.substring(0, 8).toUpperCase()}</strong>
              </p>
              
              <div className="space-y-3">
                {statutOptions.map((option) => (
                  <label 
                    key={option.value}
                    className={`flex items-center p-3 rounded-lg cursor-pointer border ${newStatut === option.value ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'}`}
                  >
                    <input
                      type="radio"
                      name="statut"
                      value={option.value}
                      checked={newStatut === option.value}
                      onChange={(e) => setNewStatut(e.target.value)}
                      className="mr-3"
                    />
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${option.color}`}>
                      {option.icon}
                      {option.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>
            
            {newStatut === "livré" && (
              <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-lg text-sm">
                <FiInfo className="inline mr-2" />
                En marquant comme "livré", vous confirmez que la commande a été remise au client.
              </div>
            )}
            
            <div className="flex gap-3">
              <button
                onClick={() => setShowStatutModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Annuler
              </button>
              <button
                onClick={handleUpdateStatut}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Mettre à jour
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Section informations */}
      <div className="mt-8 p-6 bg-blue-50 rounded-lg border border-blue-200">
        <h3 className="font-semibold text-blue-800 mb-3">Guide des statuts de livraison</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <div className="flex items-start">
              <div className="w-3 h-3 rounded-full bg-yellow-500 mt-1 mr-3"></div>
              <div>
                <strong>En préparation</strong>
                <p className="text-sm text-gray-600">La commande est en cours de préparation pour l'expédition.</p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="w-3 h-3 rounded-full bg-blue-500 mt-1 mr-3"></div>
              <div>
                <strong>En route</strong>
                <p className="text-sm text-gray-600">La commande a été prise en charge par le livreur et est en transit.</p>
              </div>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-start">
              <div className="w-3 h-3 rounded-full bg-green-500 mt-1 mr-3"></div>
              <div>
                <strong>Livré</strong>
                <p className="text-sm text-gray-600">La commande a été remise avec succès au client.</p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="w-3 h-3 rounded-full bg-red-500 mt=1 mr-3"></div>
              <div>
                <strong>Annulé</strong>
                <p className="text-sm text-gray-600">La livraison a été annulée avant ou pendant le processus.</p>
              </div>
            </div>
          </div>
        </div>
        
        {(currentUserRole === "admin" || currentUserRole === "vendeur") && (
          <div className="mt-4 pt-4 border-t border-blue-200">
            <p className="text-sm text-blue-700">
              <strong>Note :</strong> Vous pouvez créer des livraisons uniquement pour les commandes au statut "confirmée". 
              Le statut de la commande sera automatiquement mis à jour en "expédiée" lors de la création d'une livraison.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default GestionLivraisons;