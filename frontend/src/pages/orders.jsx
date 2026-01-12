import React, { useState, useEffect, useCallback, useMemo } from "react";
import { api } from "../api/axios";
import { 
  FiEye, 
  FiSearch, 
  FiFilter, 
  FiPackage, 
  FiTruck, 
  FiCheckCircle, 
  FiClock, 
  FiXCircle,
  FiUser,
  FiDollarSign,
  FiCalendar,
  FiMapPin,
  FiCreditCard,
  FiEdit2,
  FiRefreshCw,
  FiDownload
} from "react-icons/fi";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const GestionCommandes = () => {
  const [commandes, setCommandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [statutFilter, setStatutFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [selectedCommande, setSelectedCommande] = useState(null);
  const [showStatutModal, setShowStatutModal] = useState(false);
  const [newStatut, setNewStatut] = useState("");
  const [currentUserRole, setCurrentUserRole] = useState("admin"); // À récupérer depuis le token
  const [stats, setStats] = useState({
    total: 0,
    enCours: 0,
    confirmees: 0,
    expediees: 0,
    livrees: 0,
    annulees: 0,
    chiffreAffaires: 0
  });

  // Options de statut pour la mise à jour
  const statutOptions = [
    { value: "en cours", label: "En cours", color: "bg-yellow-100 text-yellow-800" },
    { value: "confirmée", label: "Confirmée", color: "bg-blue-100 text-blue-800" },
    { value: "expédiée", label: "Expédiée", color: "bg-purple-100 text-purple-800" },
    { value: "livrée", label: "Livrée", color: "bg-green-100 text-green-800" },
    { value: "annulée", label: "Annulée", color: "bg-red-100 text-red-800" }
  ];

  // Utilisation de useCallback pour mémoriser les fonctions
  const fetchCommandes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("token");
      const endpoint = currentUserRole === "admin" ? "/orders" : "/orders/mes-commandes";
      
      const res = await api.get(endpoint, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setCommandes(res.data);
      calculateStats(res.data);
    } catch (err) {
      console.error(err);
      setError("Erreur lors du chargement des commandes");
      toast.error("Erreur lors du chargement des commandes");
    } finally {
      setLoading(false);
    }
  }, [currentUserRole]);

  useEffect(() => {
    fetchCommandes();
  }, [fetchCommandes]);

  const calculateStats = (data) => {
    const total = data.length;
    const enCours = data.filter(c => c.status === "en cours").length;
    const confirmees = data.filter(c => c.status === "confirmée").length;
    const expediees = data.filter(c => c.status === "expédiée").length;
    const livrees = data.filter(c => c.status === "livrée").length;
    const annulees = data.filter(c => c.status === "annulée").length;
    const chiffreAffaires = data
      .filter(c => c.status !== "annulée")
      .reduce((sum, c) => sum + c.total, 0);

    setStats({
      total,
      enCours,
      confirmees,
      expediees,
      livrees,
      annulees,
      chiffreAffaires
    });
  };

  // Filtrage des commandes
  const filteredCommandes = useMemo(() => {
    return commandes.filter(commande => {
      const matchesSearch = 
        search === "" ||
        commande._id.toLowerCase().includes(search.toLowerCase()) ||
        commande.user?.nom?.toLowerCase().includes(search.toLowerCase()) ||
        commande.user?.email?.toLowerCase().includes(search.toLowerCase()) ||
        commande.adresseLivraison.toLowerCase().includes(search.toLowerCase());

      const matchesStatut = !statutFilter || commande.status === statutFilter;
      
      const matchesDate = !dateFilter || 
        format(new Date(commande.createdAt), 'yyyy-MM-dd') === dateFilter;

      return matchesSearch && matchesStatut && matchesDate;
    });
  }, [commandes, search, statutFilter, dateFilter]);

  // Mise à jour du statut d'une commande
  const handleUpdateStatut = async () => {
    if (!selectedCommande || !newStatut) return;
    
    try {
      const token = localStorage.getItem("token");
      await api.put(`/orders/${selectedCommande._id}/statut`, {
        status: newStatut
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      toast.success("Statut mis à jour avec succès");
      setShowStatutModal(false);
      fetchCommandes();
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur lors de la mise à jour");
    }
  };

  // Ouvrir modal de mise à jour de statut
  const openStatutModal = (commande) => {
    setSelectedCommande(commande);
    setNewStatut(commande.status);
    setShowStatutModal(true);
  };

  // Afficher les détails d'une commande
  const showDetails = (commande) => {
    setSelectedCommande(commande);
  };

  // Exporter les données
  const handleExport = () => {
    const data = filteredCommandes.map(c => ({
      id: c._id,
      client: c.user?.nom || c.user?.email || "Client",
      total: c.total,
      statut: c.status,
      adresse: c.adresseLivraison,
      date: format(new Date(c.createdAt), 'dd/MM/yyyy HH:mm'),
      items: c.items.length
    }));

    const dataStr = JSON.stringify(data, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `commandes-stepLux-${format(new Date(), 'yyyy-MM-dd')}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    toast.success("Export des données lancé");
  };

  // Formater le montant
  const formatMontant = (montant) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(montant);
  };

  // Formater la date
  const formatDate = (dateString) => {
    return format(new Date(dateString), 'dd MMM yyyy HH:mm', { locale: fr });
  };

  // Obtenir la couleur en fonction du statut
  const getStatutColor = (statut) => {
    const option = statutOptions.find(s => s.value === statut);
    return option ? option.color : "bg-gray-100 text-gray-800";
  };

  // Obtenir l'icône en fonction du statut
  const getStatutIcon = (statut) => {
    switch (statut) {
      case "en cours": return <FiClock className="mr-2" />;
      case "confirmée": return <FiCheckCircle className="mr-2" />;
      case "expédiée": return <FiTruck className="mr-2" />;
      case "livrée": return <FiPackage className="mr-2" />;
      case "annulée": return <FiXCircle className="mr-2" />;
      default: return null;
    }
  };

  // Obtenir l'icône en fonction du mode de paiement
  const getPaymentIcon = (mode) => {
    switch (mode) {
      case "carte": return <FiCreditCard className="mr-2" />;
      case "paypal": return <FiDollarSign className="mr-2" />;
      case "livraison": return <FiPackage className="mr-2" />;
      default: return null;
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <ToastContainer position="top-right" autoClose={3000} />
      
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Gestion des Commandes</h1>
        <p className="text-gray-600 mt-2">
          {currentUserRole === "admin" 
            ? "Suivez toutes les commandes de votre boutique" 
            : "Consultez l'historique de vos commandes"}
        </p>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-2 md:grid-cols-7 gap-3 mb-6">
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-blue-500">
          <div className="flex flex-col">
            <h3 className="text-sm font-medium text-gray-500">Total</h3>
            <p className="text-2xl font-bold">{stats.total}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-yellow-500">
          <div className="flex flex-col">
            <h3 className="text-sm font-medium text-gray-500">En cours</h3>
            <p className="text-2xl font-bold">{stats.enCours}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-blue-500">
          <div className="flex flex-col">
            <h3 className="text-sm font-medium text-gray-500">Confirmées</h3>
            <p className="text-2xl font-bold">{stats.confirmees}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-purple-500">
          <div className="flex flex-col">
            <h3 className="text-sm font-medium text-gray-500">Expédiées</h3>
            <p className="text-2xl font-bold">{stats.expediees}</p>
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
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-green-600 md:col-span-2 lg:col-span-1">
          <div className="flex flex-col">
            <h3 className="text-sm font-medium text-gray-500">Chiffre d'affaires</h3>
            <p className="text-xl font-bold">{formatMontant(stats.chiffreAffaires)}</p>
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
              placeholder="Rechercher par ID, client ou adresse..."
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

            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />

            <div className="flex gap-2">
              <button 
                onClick={() => {
                  setSearch("");
                  setStatutFilter("");
                  setDateFilter("");
                }}
                className="flex items-center gap-2 px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                <FiRefreshCw /> Réinitialiser
              </button>
              
              {currentUserRole === "admin" && (
                <button 
                  onClick={handleExport}
                  className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  <FiDownload /> Exporter
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tableau des commandes */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
            <p className="mt-2">Chargement des commandes...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center text-red-600">
            {error}
          </div>
        ) : filteredCommandes.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            Aucune commande trouvée
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      N° Commande
                    </th>
                    {currentUserRole === "admin" && (
                      <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Client
                      </th>
                    )}
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Total
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Statut
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Mode paiement
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredCommandes.map((commande) => (
                    <tr key={commande._id} className="hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="font-medium text-gray-900">
                          #{commande._id.substring(0, 8).toUpperCase()}
                        </div>
                        <div className="text-xs text-gray-500">
                          {commande.items.length} article(s)
                        </div>
                      </td>
                      
                      {currentUserRole === "admin" && (
                        <td className="py-3 px-4">
                          <div className="flex items-center">
                            <FiUser className="text-gray-400 mr-2" />
                            <div>
                              <div className="font-medium">{commande.user?.nom || "Client"}</div>
                              <div className="text-xs text-gray-500">{commande.user?.email}</div>
                            </div>
                          </div>
                        </td>
                      )}
                      
                      <td className="py-3 px-4">
                        <div className="font-semibold text-green-600">
                          {formatMontant(commande.total)}
                        </div>
                      </td>
                      
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatutColor(commande.status)}`}>
                          {getStatutIcon(commande.status)}
                          {commande.status}
                        </span>
                      </td>
                      
                      <td className="py-3 px-4">
                        <div className="flex items-center text-sm">
                          {getPaymentIcon(commande.modePaiement)}
                          <span className="capitalize">{commande.modePaiement}</span>
                        </div>
                      </td>
                      
                      <td className="py-3 px-4">
                        <div className="flex items-center">
                          <FiCalendar className="text-gray-400 mr-2" />
                          <div className="text-sm">
                            {formatDate(commande.createdAt)}
                          </div>
                        </div>
                      </td>
                      
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <button 
                            onClick={() => showDetails(commande)} 
                            className="flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 text-sm"
                          >
                            <FiEye size={14} /> Détails
                          </button>
                          
                          {(currentUserRole === "admin" || currentUserRole === "vendeur") && commande.status !== "annulée" && (
                            <button 
                              onClick={() => openStatutModal(commande)} 
                              className="flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-700 rounded hover:bg-purple-200 text-sm"
                            >
                              <FiEdit2 size={14} /> Statut
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {/* Résumé */}
            <div className="px-4 py-3 bg-gray-50 border-t border-gray-200">
              <div className="flex justify-between items-center">
                <div className="text-sm text-gray-700">
                  Affichage de <span className="font-medium">{filteredCommandes.length}</span> commandes
                </div>
                <div className="text-sm font-semibold text-gray-900">
                  Total filtré: {formatMontant(
                    filteredCommandes.reduce((sum, c) => sum + c.total, 0)
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Modal de détails */}
      {selectedCommande && !showStatutModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-xl font-bold">Détails de la commande</h3>
                <p className="text-gray-600">#{selectedCommande._id.substring(0, 8).toUpperCase()}</p>
              </div>
              <button 
                onClick={() => setSelectedCommande(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                <FiXCircle size={24} />
              </button>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Informations principales */}
              <div className="lg:col-span-2 space-y-6">
                {/* Produits */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-700 mb-3">Articles commandés</h4>
                  <div className="space-y-3">
                    {selectedCommande.items.map((item, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-white rounded border">
                        <div className="flex items-center">
                          {item.product?.image && (
                            <img 
                              src={item.product.image} 
                              alt={item.product.nomProduit}
                              className="w-12 h-12 object-cover rounded mr-3"
                              onError={(e) => {
                                e.target.src = "https://via.placeholder.com/150?text=Image";
                              }}
                            />
                          )}
                          <div>
                            <div className="font-medium">{item.product?.nomProduit || "Produit"}</div>
                            <div className="text-sm text-gray-500">
                              {item.quantity} × {formatMontant(item.price)}
                            </div>
                          </div>
                        </div>
                        <div className="font-semibold">
                          {formatMontant(item.price * item.quantity)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Total et statut */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-medium text-gray-700 mb-2">Total</h4>
                    <div className="text-2xl font-bold text-green-600">
                      {formatMontant(selectedCommande.total)}
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-medium text-gray-700 mb-2">Statut</h4>
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatutColor(selectedCommande.status)}`}>
                      {getStatutIcon(selectedCommande.status)}
                      {selectedCommande.status}
                    </span>
                  </div>
                </div>
              </div>

              {/* Informations secondaires */}
              <div className="space-y-6">
                {/* Client */}
                {currentUserRole === "admin" && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-medium text-gray-700 mb-3">Informations client</h4>
                    <div className="space-y-2">
                      <div className="flex items-center">
                        <FiUser className="text-gray-400 mr-2" />
                        <div>
                          <div className="font-medium">{selectedCommande.user?.nom || "Client"}</div>
                          <div className="text-sm text-gray-500">{selectedCommande.user?.email}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Livraison */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-700 mb-3">Livraison</h4>
                  <div className="space-y-2">
                    <div className="flex items-start">
                      <FiMapPin className="text-gray-400 mr-2 mt-1" />
                      <div>
                        <div className="font-medium">Adresse</div>
                        <div className="text-sm text-gray-600">{selectedCommande.adresseLivraison}</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Paiement */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-700 mb-3">Paiement</h4>
                  <div className="space-y-2">
                    <div className="flex items-center">
                      {getPaymentIcon(selectedCommande.modePaiement)}
                      <div>
                        <div className="font-medium capitalize">{selectedCommande.modePaiement}</div>
                        <div className="text-sm text-gray-500">
                          {selectedCommande.modePaiement === "livraison" ? "Paiement à la livraison" : "Paiement en ligne"}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Dates */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-700 mb-3">Dates</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Créée le:</span>
                      <span className="font-medium">{formatDate(selectedCommande.createdAt)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Mise à jour:</span>
                      <span className="font-medium">{formatDate(selectedCommande.updatedAt)}</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="space-y-2">
                  {(currentUserRole === "admin" || currentUserRole === "vendeur") && (
                    <button
                      onClick={() => {
                        setSelectedCommande(null);
                        openStatutModal(selectedCommande);
                      }}
                      className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                    >
                      Modifier le statut
                    </button>
                  )}
                  
                  <button
                    onClick={() => setSelectedCommande(null)}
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
      {showStatutModal && selectedCommande && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">Modifier le statut</h3>
              <button 
                onClick={() => setShowStatutModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <FiXCircle size={24} />
              </button>
            </div>
            
            <div className="mb-6">
              <p className="text-gray-600 mb-4">
                Commande <strong>#{selectedCommande._id.substring(0, 8).toUpperCase()}</strong>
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
                      {getStatutIcon(option.value)}
                      {option.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>
            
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
        <h3 className="font-semibold text-blue-800 mb-2">Informations sur les statuts</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center">
              <span className="w-3 h-3 rounded-full bg-yellow-500 mr-2"></span>
              <span className="text-sm"><strong>En cours</strong> : Commande créée, en attente de traitement</span>
            </div>
            <div className="flex items-center">
              <span className="w-3 h-3 rounded-full bg-blue-500 mr-2"></span>
              <span className="text-sm"><strong>Confirmée</strong> : Paiement validé, en préparation</span>
            </div>
            <div className="flex items-center">
              <span className="w-3 h-3 rounded-full bg-purple-500 mr-2"></span>
              <span className="text-sm"><strong>Expédiée</strong> : Commande envoyée au transporteur</span>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center">
              <span className="w-3 h-3 rounded-full bg-green-500 mr-2"></span>
              <span className="text-sm"><strong>Livrée</strong> : Commande remise au client</span>
            </div>
            <div className="flex items-center">
              <span className="w-3 h-3 rounded-full bg-red-500 mr-2"></span>
              <span className="text-sm"><strong>Annulée</strong> : Commande annulée par le client ou le système</span>
            </div>
            {currentUserRole === "admin" && (
              <div className="text-sm text-blue-600 mt-2">
                Vous pouvez modifier le statut des commandes en cours, confirmées ou expédiées.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GestionCommandes;